import type {
  CategoryBreakdown,
  CurrencyCode,
  CurrencyConfig,
  Expense,
  ExpenseCategory,
  Friend,
  PersonBalance,
  Settlement,
  Transfer,
  Trip,
  TripSummary,
} from '../types/trip';

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  INR: { code: 'INR', symbol: '₹', label: 'INR (₹)', decimals: 2 },
  USD: { code: 'USD', symbol: '$', label: 'USD ($)', decimals: 2 },
  EUR: { code: 'EUR', symbol: '€', label: 'EUR (€)', decimals: 2 },
  GBP: { code: 'GBP', symbol: '£', label: 'GBP (£)', decimals: 2 },
  JPY: { code: 'JPY', symbol: '¥', label: 'JPY (¥)', decimals: 0 },
  CAD: { code: 'CAD', symbol: 'C$', label: 'CAD (C$)', decimals: 2 },
  AUD: { code: 'AUD', symbol: 'A$', label: 'AUD (A$)', decimals: 2 },
};

export const CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  lodging: 'Lodging',
  meals: 'Meals',
  transit: 'Transit',
  other: 'Other',
};

export const FRIEND_COLORS = [
  '#143A2B', // Deep forest pine
  '#8A6A34', // Antique ochre gold
  '#1C3D39', // Deep spruce teal
  '#4B2626', // Espresso mahogany
  '#6F3434', // Warm terracotta wine
  '#2E4E3F', // Moss pine
  '#7A542E', // Burnished bronze
  '#3A3548', // Deep plum slate
];

/**
 * Convert a human-readable amount string/number into integer minor units (cents).
 * Note: For zero-decimal currencies like JPY, 1 unit = 100 internal minor units is avoided;
 * instead we treat all internal integers as "cents" (1/100 of major unit) for 2-decimal currencies,
 * and for JPY we still round major units cleanly using CurrencyConfig.decimals.
 */
export function parseAmountToCents(raw: string | number, currency: CurrencyCode = 'INR'): number | null {
  const cleaned = typeof raw === 'number' ? String(raw) : raw.replace(/,/g, '').trim();
  if (!cleaned) return null;
  const num = Number(cleaned);
  if (!Number.isFinite(num) || num <= 0) return null;
  const decimals = CURRENCIES[currency].decimals;
  if (decimals === 0) {
    return Math.round(num) * 100;
  }
  return Math.round(num * 100);
}

/**
 * Format integer minor units (paise/cents) into a readable currency string.
 */
export function formatCents(
  cents: number,
  currency: CurrencyCode = 'INR',
  options?: { showSign?: boolean }
): string {
  const cfg = CURRENCIES[currency] ?? CURRENCIES.INR;
  const isNegative = cents < 0;
  const absCents = Math.abs(cents);
  const major = absCents / 100;
  const locale = cfg.code === 'INR' ? 'en-IN' : 'en-US';

  const formattedNumber = new Intl.NumberFormat(locale, {
    minimumFractionDigits: cfg.decimals,
    maximumFractionDigits: cfg.decimals,
  }).format(cfg.decimals === 0 ? Math.round(major) : major);

  const prefix = isNegative ? '-' : options?.showSign && cents > 0 ? '+' : '';
  return `${prefix}${cfg.symbol}${formattedNumber}`;
}

/**
 * Deterministically split an expense into per-participant integer cents.
 * Guarantees sum(returned shares) === expense.amountCents when valid.
 */
export function computeExpenseShares(expense: Expense): Record<string, number> {
  const shares: Record<string, number> = {};
  const uniqueParticipants = Array.from(new Set(expense.participantIds));
  if (uniqueParticipants.length === 0 || expense.amountCents <= 0) {
    return shares;
  }

  if (expense.splitMode === 'custom' && expense.customSharesCents) {
    for (const pid of uniqueParticipants) {
      const val = Math.max(0, Math.round(expense.customSharesCents[pid] ?? 0));
      shares[pid] = val;
    }
    return shares;
  }

  // Equal split with deterministic remainder distribution
  const count = uniqueParticipants.length;
  const base = Math.floor(expense.amountCents / count);
  let remainder = expense.amountCents - base * count;

  for (const pid of uniqueParticipants) {
    const extra = remainder > 0 ? 1 : 0;
    if (remainder > 0) remainder -= 1;
    shares[pid] = base + extra;
  }

  return shares;
}

export interface ExpenseValidationInput {
  title: string;
  amountCents: number | null;
  paidById: string;
  participantIds: string[];
  splitMode: 'equal' | 'custom';
  customSharesCents?: Record<string, number>;
  validFriendIds: string[];
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function validateExpenseInput(input: ExpenseValidationInput): ValidationResult {
  const errors: Record<string, string> = {};
  const friendSet = new Set(input.validFriendIds);

  if (!input.title.trim()) {
    errors.title = 'Enter a receipt description.';
  }

  if (input.amountCents === null || !Number.isFinite(input.amountCents) || input.amountCents <= 0) {
    errors.amount = 'Enter a valid amount greater than 0.';
  }

  if (!input.paidById || !friendSet.has(input.paidById)) {
    errors.paidById = 'Choose who paid for this receipt.';
  }

  const validParticipants = input.participantIds.filter((id) => friendSet.has(id));
  if (validParticipants.length === 0) {
    errors.participants = 'Select at least one person who participated.';
  }

  if (input.splitMode === 'custom' && input.amountCents && input.amountCents > 0 && validParticipants.length > 0) {
    let customSum = 0;
    let hasNegative = false;
    for (const pid of validParticipants) {
      const share = input.customSharesCents?.[pid] ?? 0;
      if (share < 0) hasNegative = true;
      customSum += Math.round(share);
    }
    if (hasNegative) {
      errors.customShares = 'Individual shares cannot be negative.';
    } else if (customSum !== input.amountCents) {
      const diff = input.amountCents - customSum;
      errors.customShares =
        diff > 0
          ? `Custom shares are short by ${formatCents(diff, 'USD').replace('$', '')} units.`
          : `Custom shares exceed total by ${formatCents(Math.abs(diff), 'USD').replace('$', '')} units.`;
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Compute per-person paid, share, settlements, and net balance in integer cents.
 */
export function computeBalances(
  friends: Friend[],
  expenses: Expense[],
  settlements: Settlement[] = []
): PersonBalance[] {
  const map = new Map<string, PersonBalance>();

  for (const friend of friends) {
    map.set(friend.id, {
      friendId: friend.id,
      name: friend.name,
      color: friend.color,
      paidCents: 0,
      shareCents: 0,
      settledOutCents: 0,
      settledInCents: 0,
      netCents: 0,
    });
  }

  for (const expense of expenses) {
    const payer = map.get(expense.paidById);
    if (payer) {
      payer.paidCents += expense.amountCents;
    }

    const shares = computeExpenseShares(expense);
    for (const [pid, shareCents] of Object.entries(shares)) {
      const participant = map.get(pid);
      if (participant) {
        participant.shareCents += shareCents;
      }
    }
  }

  for (const s of settlements) {
    const sender = map.get(s.fromId);
    const receiver = map.get(s.toId);
    if (sender && receiver && s.amountCents > 0) {
      sender.settledOutCents += s.amountCents;
      receiver.settledInCents += s.amountCents;
    }
  }

  const results: PersonBalance[] = [];
  for (const entry of map.values()) {
    entry.netCents =
      entry.paidCents - entry.shareCents + entry.settledOutCents - entry.settledInCents;
    results.push(entry);
  }

  return results;
}

/**
 * Greedy settlement matching for a single zero-sum group of balances.
 */
function settleGroupGreedy(
  group: Array<{ friendId: string; name: string; netCents: number }>
): Transfer[] {
  const debtors = group
    .filter((p) => p.netCents < 0)
    .map((p) => ({ id: p.friendId, name: p.name, amount: -p.netCents }))
    .sort((a, b) => b.amount - a.amount || a.name.localeCompare(b.name));

  const creditors = group
    .filter((p) => p.netCents > 0)
    .map((p) => ({ id: p.friendId, name: p.name, amount: p.netCents }))
    .sort((a, b) => b.amount - a.amount || a.name.localeCompare(b.name));

  const transfers: Transfer[] = [];
  let i = 0;
  let j = 0;

  while (i < debtors.length && j < creditors.length) {
    const d = debtors[i];
    const c = creditors[j];
    const pay = Math.min(d.amount, c.amount);

    if (pay > 0) {
      transfers.push({
        fromId: d.id,
        fromName: d.name,
        toId: c.id,
        toName: c.name,
        amountCents: pay,
      });
    }

    d.amount -= pay;
    c.amount -= pay;

    if (d.amount === 0) i++;
    if (c.amount === 0) j++;
  }

  return transfers;
}

/**
 * Compute the minimum number of transfers required to settle all balances to zero.
 *
 * Uses exact subset-sum partitioning (DP over bitmasks) for up to 14 active non-zero
 * participants to maximize the number of disjoint zero-sum subsets (each subset of size k
 * settles in k-1 transfers, giving the exact global minimum N - maxSubsets transfers).
 * Falls back to greedy matching for larger groups (>14 active non-zero accounts).
 */
export function computeMinimumTransfers(balances: PersonBalance[]): Transfer[] {
  const active = balances
    .filter((b) => b.netCents !== 0)
    .map((b) => ({
      friendId: b.friendId,
      name: b.name,
      netCents: b.netCents,
    }));

  if (active.length <= 1) return [];

  // Guard: if sum isn't 0 (e.g., corrupted data with missing friend), fallback gracefully
  const totalNet = active.reduce((acc, p) => acc + p.netCents, 0);
  if (totalNet !== 0) {
    return settleGroupGreedy(active);
  }

  const n = active.length;
  if (n > 14) {
    return settleGroupGreedy(active);
  }

  const totalMasks = 1 << n;
  const subsetSum = new Int32Array(totalMasks);
  for (let mask = 1; mask < totalMasks; mask++) {
    const lsb = mask & -mask;
    const idx = Math.clz32(lsb) ^ 31;
    subsetSum[mask] = subsetSum[mask ^ lsb] + active[idx].netCents;
  }

  // dp[mask] = max number of disjoint non-empty zero-sum subsets partitioning mask (0 if invalid)
  const dp = new Int8Array(totalMasks);
  const splitChoice = new Int32Array(totalMasks);

  // Collect all valid non-empty zero-sum masks
  const zeroMasks: number[] = [];
  for (let mask = 1; mask < totalMasks; mask++) {
    if (subsetSum[mask] === 0) {
      zeroMasks.push(mask);
      dp[mask] = 1;
      splitChoice[mask] = mask;
    }
  }

  for (const mask of zeroMasks) {
    // Enumerate proper submasks of mask that also sum to 0
    for (let sub = (mask - 1) & mask; sub > 0; sub = (sub - 1) & mask) {
      if (subsetSum[sub] === 0 && dp[sub] > 0 && dp[mask ^ sub] > 0) {
        const candidate = dp[sub] + dp[mask ^ sub];
        if (candidate > dp[mask]) {
          dp[mask] = candidate;
          splitChoice[mask] = sub;
        }
      }
    }
  }

  // Reconstruct optimal disjoint zero-sum subsets
  const subsets: number[] = [];
  const stack: number[] = [totalMasks - 1];
  while (stack.length > 0) {
    const current = stack.pop()!;
    const choice = splitChoice[current];
    if (choice === current || choice === 0) {
      subsets.push(current);
    } else {
      stack.push(choice);
      stack.push(current ^ choice);
    }
  }

  const transfers: Transfer[] = [];
  for (const mask of subsets) {
    const group: Array<{ friendId: string; name: string; netCents: number }> = [];
    for (let i = 0; i < n; i++) {
      if ((mask & (1 << i)) !== 0) {
        group.push(active[i]);
      }
    }
    transfers.push(...settleGroupGreedy(group));
  }

  return transfers.sort(
    (a, b) => b.amountCents - a.amountCents || a.fromName.localeCompare(b.fromName)
  );
}

/**
 * Count how many direct pairwise debts exist before simplifying across the group.
 */
export function countPairwiseDebts(expenses: Expense[]): number {
  const pairNet = new Map<string, number>();
  for (const exp of expenses) {
    const shares = computeExpenseShares(exp);
    for (const [pid, share] of Object.entries(shares)) {
      if (pid === exp.paidById || share <= 0) continue;
      const [a, b] = pid < exp.paidById ? [pid, exp.paidById] : [exp.paidById, pid];
      const key = `${a}::${b}`;
      const sign = pid === a ? 1 : -1; // positive means a owes b
      pairNet.set(key, (pairNet.get(key) ?? 0) + sign * share);
    }
  }
  let count = 0;
  for (const val of pairNet.values()) {
    if (val !== 0) count++;
  }
  return count;
}

export function computeTripSummary(trip: Trip): TripSummary {
  const categoryTotals: CategoryBreakdown = {};
  const subFields = trip.subFields ?? [];

  for (const sf of subFields) {
    categoryTotals[sf.id] = 0;
  }

  let totalSpendCents = 0;
  for (const exp of trip.expenses) {
    totalSpendCents += exp.amountCents;
    categoryTotals[exp.category] = (categoryTotals[exp.category] ?? 0) + exp.amountCents;
  }

  let topCategory: TripSummary['topCategory'] = null;
  for (const [id, amountCents] of Object.entries(categoryTotals)) {
    if (amountCents > 0 && (!topCategory || amountCents > topCategory.amountCents)) {
      const match = subFields.find((s) => s.id === id);
      const label =
        match?.label ??
        id
          .split(/[-_]+/)
          .filter(Boolean)
          .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
          .join(' ');
      topCategory = { id, label: label || 'Other', amountCents };
    }
  }

  const balances = computeBalances(trip.friends, trip.expenses, trip.settlements);
  const transfers = computeMinimumTransfers(balances);
  const pairwiseTransferCount = countPairwiseDebts(trip.expenses);
  const averagePerPersonCents =
    trip.friends.length > 0 ? Math.round(totalSpendCents / trip.friends.length) : 0;

  return {
    totalSpendCents,
    averagePerPersonCents,
    expenseCount: trip.expenses.length,
    categoryTotals,
    topCategory,
    balances,
    transfers,
    pairwiseTransferCount,
  };
}

/**
 * Generate a plain-text settlement summary suitable for sharing in group chat.
 */
export function buildShareableSummaryText(trip: Trip, summary: TripSummary): string {
  const fieldPrefix = trip.fieldLabel ? `[${trip.fieldLabel}] ` : '';
  const lines: string[] = [
    `${fieldPrefix}${trip.name} — Split Summary`,
    `Total Spend: ${formatCents(summary.totalSpendCents, trip.currency)} (${summary.expenseCount} receipts)`,
    '',
    'Per-Person Balances:',
  ];

  for (const b of summary.balances) {
    const status =
      b.netCents > 0
        ? `is owed ${formatCents(b.netCents, trip.currency)}`
        : b.netCents < 0
        ? `owes ${formatCents(Math.abs(b.netCents), trip.currency)}`
        : 'is settled';
    lines.push(`- ${b.name}: ${status} (paid ${formatCents(b.paidCents, trip.currency)}, share ${formatCents(b.shareCents, trip.currency)})`);
  }

  lines.push('');
  lines.push('Minimum Transfers to Settle Up:');
  if (summary.transfers.length === 0) {
    lines.push('- Everyone is settled up.');
  } else {
    for (const t of summary.transfers) {
      lines.push(`- ${t.fromName} pays ${t.toName}: ${formatCents(t.amountCents, trip.currency)}`);
    }
  }

  return lines.join('\n');
}

export type ExpenseCategory = string;

export type SplitMode = 'equal' | 'custom';

export type CurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP' | 'JPY' | 'CAD' | 'AUD';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  label: string;
  decimals: number;
}

export interface SubFieldOption {
  id: string;
  label: string;
}

export interface FieldTemplate {
  id: string;
  label: string;
  subtitle: string;
  placeholderName: string;
  placeholderExpense: string;
  subFields: SubFieldOption[];
  isCustom?: boolean;
}

export interface Friend {
  id: string;
  name: string;
  color: string;
  /** Optional UPI ID (e.g. name@okaxis) or payment link used to generate a scannable QR */
  paymentId?: string;
  /** Optional uploaded QR code image stored as a compact data URL */
  paymentQrImage?: string;
}

export interface Expense {
  id: string;
  title: string;
  amountCents: number;
  category: ExpenseCategory;
  date: string; // YYYY-MM-DD
  paidById: string;
  splitMode: SplitMode;
  participantIds: string[];
  /** Used when splitMode === 'custom': maps friendId -> share in cents */
  customSharesCents?: Record<string, number>;
  notes?: string;
}

export interface Settlement {
  id: string;
  fromId: string;
  toId: string;
  amountCents: number;
  date: string; // YYYY-MM-DD
  note?: string;
}

export interface Trip {
  id: string;
  name: string;
  /** Layer 1: Ledger field/category (e.g. 'travel', 'food', 'project', or custom id) */
  fieldId: string;
  /** Display name of the field (e.g. 'Travel', 'Food', 'Project', or custom label) */
  fieldLabel: string;
  /** Layer 2: Personalized expense sub-fields for this ledger */
  subFields: SubFieldOption[];
  currency: CurrencyCode;
  friends: Friend[];
  expenses: Expense[];
  settlements: Settlement[];
  createdAt: string;
}

export interface PersonBalance {
  friendId: string;
  name: string;
  color: string;
  paidCents: number;
  shareCents: number;
  settledOutCents: number;
  settledInCents: number;
  /** Positive means others owe this person; negative means this person owes others */
  netCents: number;
}

export interface Transfer {
  fromId: string;
  fromName: string;
  toId: string;
  toName: string;
  amountCents: number;
}

export type CategoryBreakdown = Record<string, number>;

export interface TopCategoryInfo {
  id: string;
  label: string;
  amountCents: number;
}

export interface TripSummary {
  totalSpendCents: number;
  averagePerPersonCents: number;
  expenseCount: number;
  categoryTotals: CategoryBreakdown;
  topCategory: TopCategoryInfo | null;
  balances: PersonBalance[];
  transfers: Transfer[];
  pairwiseTransferCount: number;
}

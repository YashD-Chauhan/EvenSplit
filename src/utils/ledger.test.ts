import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildShareableSummaryText,
  computeBalances,
  computeExpenseShares,
  computeMinimumTransfers,
  computeTripSummary,
  formatCents,
  parseAmountToCents,
  validateExpenseInput,
} from './ledger';
import { buildPaymentQrPayload, hasPaymentQr, isUpiUri } from './payment';
import type { Expense, Friend, PersonBalance, Trip } from '../types/trip';

const sampleFriends: Friend[] = [
  { id: 'a', name: 'Alice', color: '#143A2B' },
  { id: 'b', name: 'Bob', color: '#8A6A34' },
  { id: 'c', name: 'Carol', color: '#1C3D39' },
  { id: 'd', name: 'Dave', color: '#4B2626' },
  { id: 'e', name: 'Eve', color: '#6F3434' },
];

test('parseAmountToCents and formatCents handle INR, standard, and zero-decimal currencies', () => {
  assert.equal(parseAmountToCents('124.50', 'USD'), 12450);
  assert.equal(parseAmountToCents('1,200.05', 'USD'), 120005);
  assert.equal(parseAmountToCents('1,83,550', 'INR'), 18355000);
  assert.equal(parseAmountToCents('0', 'INR'), null);
  assert.equal(parseAmountToCents('-10', 'INR'), null);
  assert.equal(parseAmountToCents('abc', 'INR'), null);
  assert.equal(parseAmountToCents('3500', 'JPY'), 350000);

  assert.equal(formatCents(18355000, 'INR'), '₹1,83,550.00');
  assert.equal(formatCents(-4525, 'INR'), '-₹45.25');
  assert.equal(formatCents(12450, 'USD'), '$124.50');
  assert.equal(formatCents(-4525, 'USD'), '-$45.25');
  assert.equal(formatCents(4525, 'USD', { showSign: true }), '+$45.25');
  assert.equal(formatCents(350000, 'JPY'), '¥3,500');
});

test('computeExpenseShares distributes equal split remainders without losing cents', () => {
  const expense: Expense = {
    id: 'e1',
    title: 'Shared Cab',
    amountCents: 10000,
    category: 'transit',
    date: '2026-10-14',
    paidById: 'a',
    splitMode: 'equal',
    participantIds: ['a', 'b', 'c'],
  };

  const shares = computeExpenseShares(expense);
  const sum = Object.values(shares).reduce((acc, v) => acc + v, 0);
  assert.equal(sum, 10000);
  assert.deepEqual(Object.values(shares).sort((x, y) => y - x), [3334, 3333, 3333]);
});

test('validateExpenseInput catches missing fields and mismatched custom shares', () => {
  const validFriendIds = ['a', 'b', 'c'];

  const emptyResult = validateExpenseInput({
    title: '   ',
    amountCents: null,
    paidById: '',
    participantIds: [],
    splitMode: 'equal',
    validFriendIds,
  });
  assert.equal(emptyResult.valid, false);
  assert.ok(emptyResult.errors.title);
  assert.ok(emptyResult.errors.amount);
  assert.ok(emptyResult.errors.paidById);
  assert.ok(emptyResult.errors.participants);

  const badCustom = validateExpenseInput({
    title: 'Dinner',
    amountCents: 10000,
    paidById: 'a',
    participantIds: ['a', 'b'],
    splitMode: 'custom',
    customSharesCents: { a: 6000, b: 3000 },
    validFriendIds,
  });
  assert.equal(badCustom.valid, false);
  assert.ok(badCustom.errors.customShares);

  const goodCustom = validateExpenseInput({
    title: 'Dinner',
    amountCents: 10000,
    paidById: 'a',
    participantIds: ['a', 'b'],
    splitMode: 'custom',
    customSharesCents: { a: 6500, b: 3500 },
    validFriendIds,
  });
  assert.equal(goodCustom.valid, true);
});

test('computeBalances accurately handles partial participation and settlements', () => {
  const expenses: Expense[] = [
    {
      id: '1',
      title: 'Hotel',
      amountCents: 30000,
      category: 'lodging',
      date: '2026-10-14',
      paidById: 'a',
      splitMode: 'equal',
      participantIds: ['a', 'b', 'c'],
    },
    {
      id: '2',
      title: 'Dinner',
      amountCents: 6000,
      category: 'meals',
      date: '2026-10-15',
      paidById: 'b',
      splitMode: 'equal',
      participantIds: ['b', 'c'],
    },
  ];

  const balances = computeBalances(sampleFriends.slice(0, 3), expenses);
  const byId = Object.fromEntries(balances.map((b) => [b.friendId, b]));

  assert.equal(byId.a.paidCents, 30000);
  assert.equal(byId.a.shareCents, 10000);
  assert.equal(byId.a.netCents, 20000);

  assert.equal(byId.b.paidCents, 6000);
  assert.equal(byId.b.shareCents, 13000);
  assert.equal(byId.b.netCents, -7000);

  assert.equal(byId.c.paidCents, 0);
  assert.equal(byId.c.shareCents, 13000);
  assert.equal(byId.c.netCents, -13000);

  const netSum = balances.reduce((acc, b) => acc + b.netCents, 0);
  assert.equal(netSum, 0);

  const afterSettlement = computeBalances(sampleFriends.slice(0, 3), expenses, [
    {
      id: 's1',
      fromId: 'b',
      toId: 'a',
      amountCents: 7000,
      date: '2026-10-16',
    },
  ]);
  const afterById = Object.fromEntries(afterSettlement.map((b) => [b.friendId, b]));
  assert.equal(afterById.b.netCents, 0);
  assert.equal(afterById.a.netCents, 13000);
  assert.equal(afterById.c.netCents, -13000);
});

test('computeMinimumTransfers finds exact global minimum using zero-sum subset partitioning', () => {
  const balances: PersonBalance[] = [
    { friendId: 'a', name: 'Alice', color: '#000', paidCents: 0, shareCents: 6000, settledInCents: 0, settledOutCents: 0, netCents: -6000 },
    { friendId: 'b', name: 'Bob', color: '#000', paidCents: 0, shareCents: 5000, settledInCents: 0, settledOutCents: 0, netCents: -5000 },
    { friendId: 'c', name: 'Carol', color: '#000', paidCents: 0, shareCents: 4000, settledInCents: 0, settledOutCents: 0, netCents: -4000 },
    { friendId: 'd', name: 'Dave', color: '#000', paidCents: 9000, shareCents: 0, settledInCents: 0, settledOutCents: 0, netCents: 9000 },
    { friendId: 'e', name: 'Eve', color: '#000', paidCents: 6000, shareCents: 0, settledInCents: 0, settledOutCents: 0, netCents: 6000 },
  ];

  const transfers = computeMinimumTransfers(balances);
  assert.equal(transfers.length, 3);

  const residual = new Map(balances.map((b) => [b.friendId, b.netCents]));
  for (const t of transfers) {
    assert.ok(t.amountCents > 0);
    assert.notEqual(t.fromId, t.toId);
    residual.set(t.fromId, (residual.get(t.fromId) ?? 0) + t.amountCents);
    residual.set(t.toId, (residual.get(t.toId) ?? 0) - t.amountCents);
  }
  for (const [, rem] of residual) {
    assert.equal(rem, 0);
  }
});

test('trip summary balances conserve paise and support custom fields and sub-fields', () => {
  const trip: Trip = {
    id: 'trip-test',
    name: 'AI Build Weekend',
    fieldId: 'hackathon',
    fieldLabel: 'Hackathon',
    subFields: [
      { id: 'hardware', label: 'Hardware' },
      { id: 'snacks', label: 'Snacks' },
      { id: 'cloud', label: 'Cloud Credits' },
    ],
    currency: 'INR',
    createdAt: '2026-12-15',
    friends: sampleFriends.slice(0, 3),
    expenses: [
      {
        id: 'e1',
        title: 'Sensor & Microcontroller Kit',
        amountCents: 1800000,
        category: 'hardware',
        date: '2026-12-15',
        paidById: 'a',
        splitMode: 'equal',
        participantIds: ['a', 'b', 'c'],
      },
      {
        id: 'e2',
        title: 'Midnight Pizza & Coffee',
        amountCents: 450000,
        category: 'snacks',
        date: '2026-12-15',
        paidById: 'b',
        splitMode: 'equal',
        participantIds: ['a', 'b', 'c'],
      },
    ],
    settlements: [],
  };

  const summary = computeTripSummary(trip);
  assert.equal(summary.expenseCount, 2);
  assert.equal(summary.totalSpendCents, 2250000);
  assert.equal(summary.topCategory?.id, 'hardware');
  assert.equal(summary.topCategory?.label, 'Hardware');
  assert.equal(summary.topCategory?.amountCents, 1800000);
  assert.equal(summary.categoryTotals.snacks, 450000);
  assert.equal(summary.categoryTotals.cloud, 0);
  assert.equal(
    summary.balances.reduce((acc, b) => acc + b.netCents, 0),
    0
  );

  const settledTrip: Trip = {
    ...trip,
    settlements: summary.transfers.map((t, i) => ({
      id: `s-${i}`,
      fromId: t.fromId,
      toId: t.toId,
      amountCents: t.amountCents,
      date: '2026-12-16',
    })),
  };
  const settledSummary = computeTripSummary(settledTrip);
  assert.equal(settledSummary.transfers.length, 0);
  for (const b of settledSummary.balances) {
    assert.equal(b.netCents, 0);
  }

  const shareText = buildShareableSummaryText(trip, summary);
  assert.ok(shareText.includes('[Hackathon] AI Build Weekend'));
  assert.ok(shareText.includes('₹22,500.00'));
});

test('buildPaymentQrPayload formats UPI IDs with exact INR amounts and preserves URLs', () => {
  const upiWithAmount = buildPaymentQrPayload({
    recipientName: 'Aarav Sharma',
    paymentId: 'aarav@okaxis',
    amountCents: 500050,
    currency: 'INR',
    note: 'Goa Weekend settlement',
  });
  assert.ok(upiWithAmount);
  assert.equal(isUpiUri(upiWithAmount), true);
  assert.ok(upiWithAmount.includes('pa=aarav%40okaxis'));
  assert.ok(upiWithAmount.includes('am=5000.50'));
  assert.ok(upiWithAmount.includes('cu=INR'));

  const upiWithoutAmount = buildPaymentQrPayload({
    recipientName: 'Meera',
    paymentId: 'meera@ybl',
    currency: 'INR',
  });
  assert.ok(upiWithoutAmount);
  assert.ok(upiWithoutAmount.includes('pa=meera%40ybl'));
  assert.equal(upiWithoutAmount.includes('am='), false);

  const rawLink = buildPaymentQrPayload({
    recipientName: 'Meera',
    paymentId: 'https://paypal.me/meera',
    amountCents: 2500,
    currency: 'USD',
  });
  assert.equal(rawLink, 'https://paypal.me/meera');
  assert.equal(isUpiUri(rawLink), false);

  assert.equal(buildPaymentQrPayload({ recipientName: 'Empty', paymentId: '   ' }), null);

  assert.equal(hasPaymentQr({ paymentId: 'aarav@okaxis' }), true);
  assert.equal(hasPaymentQr({ paymentQrImage: 'data:image/jpeg;base64,abc' }), true);
  assert.equal(hasPaymentQr({ paymentId: '   ' }), false);
  assert.equal(hasPaymentQr(null), false);
});

test('preset fields and custom sub-field helpers normalize layers cleanly', async () => {
  const { PRESET_FIELDS, createSubFieldOption, getSubFieldLabel, normalizeTripLayers } =
    await import('./fields');

  const ids = PRESET_FIELDS.map((f) => f.id);
  assert.deepEqual(ids, ['travel', 'food', 'project']);

  const food = PRESET_FIELDS.find((f) => f.id === 'food')!;
  assert.ok(food.subFields.some((s) => s.label === 'Mains'));
  assert.ok(food.subFields.some((s) => s.label === 'Drinks'));

  const project = PRESET_FIELDS.find((f) => f.id === 'project')!;
  assert.ok(project.subFields.some((s) => s.label === 'Supplies'));
  assert.ok(project.subFields.some((s) => s.label === 'Software'));

  const added = createSubFieldOption('Venue & Decor', food.subFields);
  assert.deepEqual(added, { id: 'venue-decor', label: 'Venue & Decor' });
  assert.equal(createSubFieldOption('mains', food.subFields), null);

  assert.equal(getSubFieldLabel(food.subFields, 'tip-tax'), 'Tip & Tax');
  assert.equal(getSubFieldLabel(food.subFields, 'extra-fees'), 'Extra Fees');

  const legacyTrip = {
    id: 'legacy-1',
    name: 'Old Trip',
    currency: 'INR',
    friends: [],
    expenses: [],
    settlements: [],
    createdAt: '2026-10-01',
  } as unknown as Trip;

  const migrated = normalizeTripLayers(legacyTrip);
  assert.equal(migrated.fieldId, 'travel');
  assert.equal(migrated.fieldLabel, 'Travel');
  assert.equal(migrated.subFields.length, 4);
});

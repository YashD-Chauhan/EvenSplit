import React, { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import type {
  CurrencyCode,
  Expense,
  FieldTemplate,
  Friend,
  SubFieldOption,
  Transfer,
  Trip,
} from './types/trip';
import {
  buildShareableSummaryText,
  computeTripSummary,
  FRIEND_COLORS,
} from './utils/ledger';
import {
  createSubFieldOption,
  getFieldTemplate,
  getSubFieldLabel,
  PRESET_FIELDS,
} from './utils/fields';
import {
  getMsUntilNextDayChange,
  loadThemeModePreference,
  resolveSeasonalTheme,
  resolveThemeMode,
  saveThemeModePreference,
  type ThemeMode,
  type ThemeModePreference,
} from './utils/themes';
import { generateId, loadAppState, saveAppState } from './utils/storage';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { MetricsStrip } from './components/MetricsStrip';
import {
  ExpenseLedger,
  type CategoryFilter,
  type SortOption,
} from './components/ExpenseLedger';
import { BalancesAndTransfers } from './components/BalancesAndTransfers';
import { ExpenseModal } from './components/ExpenseModal';
import { NewTripModal } from './components/NewTripModal';
import { PaymentQrModal } from './components/PaymentQrModal';
import { SeasonalBackdrop } from './components/SeasonalBackdrop';
import {
  WelcomeSetup,
  type CreateLedgerPayload,
} from './components/WelcomeSetup';

function getTodayIso(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

interface QrModalState {
  open: boolean;
  friendId: string | null;
  transfer: Transfer | null;
  initialMode: 'pay' | 'edit';
}

export default function App() {
  const [appState, setAppState] = useState(() => loadAppState());
  const [showStartScreen, setShowStartScreen] = useState(true);
  const [now, setNow] = useState(() => new Date());
  const [modePreference, setModePreference] = useState<ThemeModePreference>(() =>
    loadThemeModePreference()
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('date_desc');
  const [selectedFriendId, setSelectedFriendId] = useState<string | null>(null);

  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [newTripModalOpen, setNewTripModalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState<'receipts' | 'balances'>('receipts');
  const [copied, setCopied] = useState(false);
  const [qrModal, setQrModal] = useState<QrModalState>({
    open: false,
    friendId: null,
    transfer: null,
    initialMode: 'pay',
  });

  // Automatically check time changes at midnight, on interval, and on tab focus
  useEffect(() => {
    const syncClock = () => setNow(new Date());
    const midnightTimer = window.setTimeout(
      syncClock,
      getMsUntilNextDayChange(now)
    );
    const interval = window.setInterval(syncClock, 60_000);
    const onVisible = () => {
      if (document.visibilityState === 'visible') syncClock();
    };
    window.addEventListener('focus', syncClock);
    document.addEventListener('visibilitychange', onVisible);

    return () => {
      window.clearTimeout(midnightTimer);
      window.clearInterval(interval);
      window.removeEventListener('focus', syncClock);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [now]);

  const urlSearch = typeof window !== 'undefined' ? window.location.search : '';
  const activeTheme = useMemo(
    () =>
      resolveSeasonalTheme({
        now,
        search: urlSearch,
      }),
    [now, urlSearch]
  );
  const activeMode = useMemo(
    () => resolveThemeMode(activeTheme, modePreference),
    [activeTheme, modePreference]
  );

  useLayoutEffect(() => {
    document.documentElement.setAttribute('data-seasonal-theme', activeTheme.id);
    document.documentElement.setAttribute('data-theme-mode', activeMode);
  }, [activeTheme.id, activeMode]);

  const handleChangeThemeMode = (mode: ThemeMode) => {
    const root = document.documentElement;
    root.classList.add('theme-switching');
    setModePreference(mode);
    saveThemeModePreference(mode);
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        root.classList.remove('theme-switching');
      });
    });
  };

  useEffect(() => {
    saveAppState(appState);
  }, [appState]);

  const activeTrip = useMemo<Trip | null>(() => {
    if (appState.trips.length === 0) return null;
    return (
      appState.trips.find((t) => t.id === appState.activeTripId) ??
      appState.trips[0]
    );
  }, [appState]);

  const summary = useMemo(
    () => (activeTrip ? computeTripSummary(activeTrip) : null),
    [activeTrip]
  );

  const filteredExpenses = useMemo(() => {
    if (!activeTrip) return [];
    const query = searchQuery.trim().toLowerCase();
    const friendNameById = new Map(
      activeTrip.friends.map((f) => [f.id, f.name.toLowerCase()])
    );

    const list = activeTrip.expenses.filter((exp) => {
      if (categoryFilter !== 'all' && exp.category !== categoryFilter) {
        return false;
      }
      if (
        selectedFriendId &&
        exp.paidById !== selectedFriendId &&
        !exp.participantIds.includes(selectedFriendId)
      ) {
        return false;
      }
      if (query) {
        const payerName = friendNameById.get(exp.paidById) ?? '';
        const subFieldLabel = getSubFieldLabel(
          activeTrip.subFields,
          exp.category
        ).toLowerCase();
        const matchesText =
          exp.title.toLowerCase().includes(query) ||
          exp.category.toLowerCase().includes(query) ||
          subFieldLabel.includes(query) ||
          payerName.includes(query) ||
          (exp.notes?.toLowerCase().includes(query) ?? false);
        if (!matchesText) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'amount_desc') return b.amountCents - a.amountCents;
      if (sortBy === 'amount_asc') return a.amountCents - b.amountCents;
      return b.date.localeCompare(a.date);
    });
  }, [activeTrip, categoryFilter, searchQuery, selectedFriendId, sortBy]);

  const updateActiveTrip = (updater: (trip: Trip) => Trip) => {
    setAppState((prev) => ({
      ...prev,
      trips: prev.trips.map((t) =>
        t.id === prev.activeTripId ? updater(t) : t
      ),
    }));
  };

  const handleSelectTrip = (tripId: string) => {
    setAppState((prev) => ({ ...prev, activeTripId: tripId }));
    setSelectedFriendId(null);
    setCategoryFilter('all');
    setSearchQuery('');
    setShowStartScreen(false);
  };

  const handleCreateLedger = (payload: CreateLedgerPayload) => {
    const newTrip: Trip = {
      id: generateId('trip'),
      name: payload.name,
      fieldId: payload.fieldId,
      fieldLabel: payload.fieldLabel,
      subFields: payload.subFields.map((s) => ({ ...s })),
      currency: payload.currency,
      createdAt: getTodayIso(),
      friends: payload.travelers.map((t, idx) => ({
        id: generateId('f'),
        name: t.name,
        color: FRIEND_COLORS[idx % FRIEND_COLORS.length],
        paymentId: t.paymentId,
        paymentQrImage: t.paymentQrImage,
      })),
      expenses: [],
      settlements: [],
    };

    setAppState((prev) => {
      let nextCustomFields = prev.customFields;
      if (payload.isCustomField) {
        const alreadyPreset = PRESET_FIELDS.some(
          (f) => f.id === payload.fieldId
        );
        if (!alreadyPreset) {
          const newTemplate: FieldTemplate = {
            id: payload.fieldId,
            label: payload.fieldLabel,
            subtitle: 'Custom field',
            placeholderName: `e.g. ${payload.name}`,
            placeholderExpense: `e.g. ${payload.subFields
              .slice(0, 3)
              .map((s) => s.label)
              .join(', ')}`,
            subFields: payload.subFields.map((s) => ({ ...s })),
            isCustom: true,
          };
          const existsIdx = prev.customFields.findIndex(
            (f) => f.id === payload.fieldId
          );
          if (existsIdx >= 0) {
            nextCustomFields = prev.customFields.map((f, i) =>
              i === existsIdx ? newTemplate : f
            );
          } else {
            nextCustomFields = [...prev.customFields, newTemplate];
          }
        }
      }

      return {
        trips: [newTrip, ...prev.trips],
        activeTripId: newTrip.id,
        customFields: nextCustomFields,
      };
    });

    setSelectedFriendId(null);
    setCategoryFilter('all');
    setSearchQuery('');
    setMobileTab('receipts');
    setShowStartScreen(false);
  };

  const handleDeleteTrip = (tripId: string) => {
    setAppState((prev) => {
      const remaining = prev.trips.filter((t) => t.id !== tripId);
      if (remaining.length === 0) {
        return { ...prev, trips: [], activeTripId: '' };
      }
      const nextActive =
        prev.activeTripId === tripId ? remaining[0].id : prev.activeTripId;
      return { ...prev, trips: remaining, activeTripId: nextActive };
    });
    setSelectedFriendId(null);
    setCategoryFilter('all');
  };

  const handleRenameTrip = (newName: string) => {
    updateActiveTrip((trip) => ({ ...trip, name: newName }));
  };

  const handleChangeCurrency = (currency: CurrencyCode) => {
    updateActiveTrip((trip) => ({ ...trip, currency }));
  };

  const handleAddSubField = (rawLabel: string): SubFieldOption | null => {
    if (!activeTrip) return null;
    const created = createSubFieldOption(rawLabel, activeTrip.subFields);
    if (!created) return null;

    setAppState((prev) => ({
      ...prev,
      trips: prev.trips.map((t) =>
        t.id === prev.activeTripId
          ? { ...t, subFields: [...t.subFields, created] }
          : t
      ),
      customFields: prev.customFields.map((cf) =>
        cf.id === activeTrip.fieldId &&
        !cf.subFields.some((s) => s.id === created.id)
          ? { ...cf, subFields: [...cf.subFields, created] }
          : cf
      ),
    }));
    return created;
  };

  const handleAddFriend = (rawName: string): string | null => {
    if (!activeTrip) return null;
    const trimmed = rawName.trim();
    if (!trimmed) return 'Enter a name.';
    if (
      activeTrip.friends.some(
        (f) => f.name.toLowerCase() === trimmed.toLowerCase()
      )
    ) {
      return `${trimmed} is already in this ledger.`;
    }
    const color = FRIEND_COLORS[activeTrip.friends.length % FRIEND_COLORS.length];
    updateActiveTrip((trip) => ({
      ...trip,
      friends: [
        ...trip.friends,
        { id: generateId('f'), name: trimmed, color },
      ],
    }));
    return null;
  };

  const handleRemoveFriend = (friendId: string): string | null => {
    if (!activeTrip) return null;
    const usedInExpense = activeTrip.expenses.some(
      (e) => e.paidById === friendId || e.participantIds.includes(friendId)
    );
    const usedInSettlement = activeTrip.settlements.some(
      (s) => s.fromId === friendId || s.toId === friendId
    );
    if (usedInExpense || usedInSettlement) {
      return 'Remove or edit their receipts first before removing this member.';
    }
    updateActiveTrip((trip) => ({
      ...trip,
      friends: trip.friends.filter((f) => f.id !== friendId),
    }));
    if (selectedFriendId === friendId) {
      setSelectedFriendId(null);
    }
    return null;
  };

  const handleSaveFriendPaymentInfo = (
    friendId: string,
    info: { paymentId?: string; paymentQrImage?: string }
  ) => {
    updateActiveTrip((trip) => ({
      ...trip,
      friends: trip.friends.map((f) =>
        f.id === friendId
          ? {
              ...f,
              paymentId: info.paymentId,
              paymentQrImage: info.paymentQrImage,
            }
          : f
      ),
    }));
  };

  const handleOpenFriendQr = (friendOrId: Friend | string) => {
    const fid = typeof friendOrId === 'string' ? friendOrId : friendOrId.id;
    setQrModal({
      open: true,
      friendId: fid,
      transfer: null,
      initialMode: 'pay',
    });
  };

  const handlePayTransferQr = (transfer: Transfer) => {
    setQrModal({
      open: true,
      friendId: transfer.toId,
      transfer,
      initialMode: 'pay',
    });
  };

  const handleSaveExpense = (
    expenseData: Omit<Expense, 'id'>,
    existingId?: string
  ) => {
    updateActiveTrip((trip) => {
      if (existingId) {
        return {
          ...trip,
          expenses: trip.expenses.map((e) =>
            e.id === existingId ? { ...expenseData, id: existingId } : e
          ),
        };
      }
      return {
        ...trip,
        expenses: [{ ...expenseData, id: generateId('exp') }, ...trip.expenses],
      };
    });
  };

  const handleDeleteExpense = (expenseId: string) => {
    updateActiveTrip((trip) => ({
      ...trip,
      expenses: trip.expenses.filter((e) => e.id !== expenseId),
    }));
  };

  const handleMarkSettled = (transfer: Transfer) => {
    updateActiveTrip((trip) => ({
      ...trip,
      settlements: [
        {
          id: generateId('set'),
          fromId: transfer.fromId,
          toId: transfer.toId,
          amountCents: transfer.amountCents,
          date: getTodayIso(),
        },
        ...trip.settlements,
      ],
    }));
  };

  const handleDeleteSettlement = (settlementId: string) => {
    updateActiveTrip((trip) => ({
      ...trip,
      settlements: trip.settlements.filter((s) => s.id !== settlementId),
    }));
  };

  const handleCopySummary = async () => {
    if (!activeTrip || !summary) return;
    const text = buildShareableSummaryText(activeTrip, summary);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  // Begin on the starting setup screen on initial load or when no ledgers exist
  if (showStartScreen || !activeTrip || !summary) {
    return (
      <div className="relative min-h-screen seasonal-canvas-bg text-[var(--t-text)]">
        <SeasonalBackdrop themeId={activeTheme.id} mode={activeMode} now={now} />
        <div className="relative z-10">
          <WelcomeSetup
            customFields={appState.customFields}
            savedTrips={appState.trips}
            activeTheme={activeTheme}
            activeMode={activeMode}
            onChangeThemeMode={handleChangeThemeMode}
            onCreateTrip={handleCreateLedger}
            onOpenSavedTrip={handleSelectTrip}
            onDeleteSavedTrip={handleDeleteTrip}
          />
        </div>
      </div>
    );
  }

  const activeTemplate = getFieldTemplate(
    activeTrip.fieldId,
    appState.customFields
  );

  const qrModalFriend = qrModal.friendId
    ? activeTrip.friends.find((f) => f.id === qrModal.friendId) ?? null
    : null;

  return (
    <div className="relative min-h-screen flex seasonal-canvas-bg text-[var(--t-text)]">
      <SeasonalBackdrop themeId={activeTheme.id} mode={activeMode} now={now} />

      <Sidebar
        trips={appState.trips}
        activeTrip={activeTrip}
        activeTheme={activeTheme}
        activeMode={activeMode}
        onChangeThemeMode={handleChangeThemeMode}
        onBackToStart={() => setShowStartScreen(true)}
        onSelectTrip={handleSelectTrip}
        onOpenNewTrip={() => setNewTripModalOpen(true)}
        onDeleteTrip={handleDeleteTrip}
        onAddFriend={handleAddFriend}
        onRemoveFriend={handleRemoveFriend}
        onOpenFriendQr={handleOpenFriendQr}
        onChangeCurrency={handleChangeCurrency}
        selectedFriendId={selectedFriendId}
        onSelectFriendFilter={setSelectedFriendId}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="relative z-10 flex-1 min-w-0 flex flex-col">
        <TopBar
          fieldLabel={activeTrip.fieldLabel}
          tripName={activeTrip.name}
          activeTheme={activeTheme}
          activeMode={activeMode}
          now={now}
          onRenameTrip={handleRenameTrip}
          onAddExpense={() => {
            setEditingExpense(null);
            setExpenseModalOpen(true);
          }}
          onCopySummary={handleCopySummary}
          copied={copied}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="flex-1 w-full max-w-[1260px] mx-auto px-3 sm:px-6 lg:px-8 py-3 sm:py-6 space-y-3 sm:space-y-6">
          <MetricsStrip
            summary={summary}
            currency={activeTrip.currency}
            friendCount={activeTrip.friends.length}
          />

          {/* Mobile/tablet quick view toggle (< xl) */}
          <div
            role="tablist"
            aria-label="Ledger sections"
            className="xl:hidden grid grid-cols-2 gap-1 p-0.5 sm:p-1 bg-[var(--t-surface-alt)] border border-[var(--t-border)] rounded-lg"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mobileTab === 'receipts'}
              onClick={() => setMobileTab('receipts')}
              className={`h-8 sm:h-9 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap ${
                mobileTab === 'receipts'
                  ? 'bg-[var(--t-primary)] text-[var(--t-primary-fg)] shadow-xs'
                  : 'text-[var(--t-text-secondary)] hover:text-[var(--t-heading)]'
              }`}
            >
              Receipts ({activeTrip.expenses.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mobileTab === 'balances'}
              onClick={() => setMobileTab('balances')}
              className={`h-8 sm:h-9 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap ${
                mobileTab === 'balances'
                  ? 'bg-[var(--t-primary)] text-[var(--t-primary-fg)] shadow-xs'
                  : 'text-[var(--t-text-secondary)] hover:text-[var(--t-heading)]'
              }`}
            >
              Balances &amp; Settle ({summary.transfers.length})
            </button>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 sm:gap-6 items-start">
            <div
              className={`xl:col-span-7 min-w-0 ${
                mobileTab === 'receipts' ? 'block' : 'hidden xl:block'
              }`}
            >
              <ExpenseLedger
                expenses={filteredExpenses}
                allExpenseCount={activeTrip.expenses.length}
                settlements={activeTrip.settlements}
                friends={activeTrip.friends}
                subFields={activeTrip.subFields}
                fieldLabel={activeTrip.fieldLabel}
                currency={activeTrip.currency}
                themeId={activeTheme.id}
                themeMode={activeMode}
                now={now}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                categoryFilter={categoryFilter}
                onCategoryFilterChange={setCategoryFilter}
                sortBy={sortBy}
                onSortChange={setSortBy}
                selectedFriendId={selectedFriendId}
                onClearFriendFilter={() => setSelectedFriendId(null)}
                onAddSubField={handleAddSubField}
                onAddExpense={() => {
                  setEditingExpense(null);
                  setExpenseModalOpen(true);
                }}
                onEditExpense={(exp) => {
                  setEditingExpense(exp);
                  setExpenseModalOpen(true);
                }}
                onDeleteExpense={handleDeleteExpense}
                onDeleteSettlement={handleDeleteSettlement}
              />
            </div>

            <div
              className={`xl:col-span-5 min-w-0 xl:sticky xl:top-[88px] ${
                mobileTab === 'balances' ? 'block' : 'hidden xl:block'
              }`}
            >
              <BalancesAndTransfers
                friends={activeTrip.friends}
                balances={summary.balances}
                transfers={summary.transfers}
                pairwiseTransferCount={summary.pairwiseTransferCount}
                currency={activeTrip.currency}
                themeId={activeTheme.id}
                themeMode={activeMode}
                now={now}
                selectedFriendId={selectedFriendId}
                onSelectFriendFilter={(fid) => {
                  setSelectedFriendId(fid);
                  if (fid) setMobileTab('receipts');
                }}
                onOpenFriendQr={handleOpenFriendQr}
                onPayTransferQr={handlePayTransferQr}
                onMarkSettled={handleMarkSettled}
                onCopySummary={handleCopySummary}
                copied={copied}
              />
            </div>
          </div>
        </main>
      </div>

      <ExpenseModal
        open={expenseModalOpen}
        editingExpense={editingExpense}
        friends={activeTrip.friends}
        subFields={activeTrip.subFields}
        fieldLabel={activeTrip.fieldLabel}
        placeholderExpense={activeTemplate?.placeholderExpense}
        currency={activeTrip.currency}
        onAddSubField={handleAddSubField}
        onClose={() => {
          setExpenseModalOpen(false);
          setEditingExpense(null);
        }}
        onSave={handleSaveExpense}
      />

      <NewTripModal
        open={newTripModalOpen}
        customFields={appState.customFields}
        onClose={() => setNewTripModalOpen(false)}
        onCreate={handleCreateLedger}
      />

      <PaymentQrModal
        open={qrModal.open}
        friend={qrModalFriend}
        tripName={activeTrip.name}
        currency={activeTrip.currency}
        qrDarkColor={activeTheme.qrDarkColor}
        transfer={qrModal.transfer}
        initialMode={qrModal.initialMode}
        onClose={() =>
          setQrModal((prev) => ({ ...prev, open: false, transfer: null }))
        }
        onSavePaymentInfo={handleSaveFriendPaymentInfo}
        onMarkSettled={handleMarkSettled}
      />
    </div>
  );
}

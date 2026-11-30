import { useCallback, useEffect, useMemo, useState } from 'react';
import { Calendar, Menu, Plus } from 'lucide-react';
import { AnalysisView } from './components/AnalysisView';
import { BudgetsView } from './components/BudgetsView';
import { DashboardView } from './components/DashboardView';
import { ReportsView } from './components/ReportsView';
import { Sidebar } from './components/Sidebar';
import { ToastItem, ToastNotification } from './components/ToastNotification';
import { TransactionModal } from './components/TransactionModal';
import { TransactionsView } from './components/TransactionsView';
import {
  INITIAL_BUDGETS,
  INITIAL_TRANSACTIONS,
  loadBudgets,
  loadTransactions,
  saveBudgets,
  saveTransactions,
} from './data/mockData';
import {
  BudgetMap,
  ExpenseCategoryId,
  NavSection,
  Transaction,
} from './types/finance';
import {
  CATEGORIES,
  formatBulanTahun,
  formatRupiah,
  getMonthKey,
} from './utils/format';

const SECTION_TITLES: Record<NavSection, string> = {
  dashboard: 'Dashboard Keuangan',
  transaksi: 'Transaksi & Riwayat',
  anggaran: 'Manajemen Anggaran',
  analisis: 'Analisis Keuangan',
  laporan: 'Laporan Keuangan',
};

const DEFAULT_ACTIVE_MONTH = '2026-11';
const DEFAULT_TX_DATE = '2026-11-30';

export default function App() {
  const [transactions, setTransactions] = useState<Transaction[]>(() =>
    loadTransactions()
  );
  const [budgets, setBudgets] = useState<BudgetMap>(() => loadBudgets());
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [activeMonth, setActiveMonth] = useState<string>(DEFAULT_ACTIVE_MONTH);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // Modal state
  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);

  useEffect(() => {
    saveTransactions(transactions);
  }, [transactions]);

  useEffect(() => {
    saveBudgets(budgets);
  }, [budgets]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastItem, 'id'>) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { ...toast, id }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 5000);
    },
    []
  );

  const availableMonths = useMemo(() => {
    const set = new Set<string>([DEFAULT_ACTIVE_MONTH, activeMonth]);
    for (const tx of transactions) {
      set.add(getMonthKey(tx.date));
    }
    return Array.from(set).sort().reverse();
  }, [transactions, activeMonth]);

  const handleSaveTransaction = (
    data: Omit<Transaction, 'id' | 'createdAt'>,
    existingId?: string
  ) => {
    let nextTransactions: Transaction[];
    if (existingId) {
      nextTransactions = transactions.map((tx) =>
        tx.id === existingId ? { ...tx, ...data } : tx
      );
      pushToast({
        variant: 'success',
        title: 'Transaksi berhasil diperbarui',
        message: `${CATEGORIES[data.category].label} · ${formatRupiah(data.amount)} (${data.description})`,
      });
    } else {
      const newTx: Transaction = {
        ...data,
        id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        createdAt: new Date().toISOString(),
      };
      nextTransactions = [newTx, ...transactions];
      pushToast({
        variant: 'success',
        title: 'Transaksi berhasil ditambahkan',
        message: `${data.type === 'pemasukan' ? '+' : '-'}${formatRupiah(
          data.amount
        )} pada kategori ${CATEGORIES[data.category].label}.`,
      });
    }

    setTransactions(nextTransactions);

    const txMonth = getMonthKey(data.date);
    if (!existingId && txMonth !== activeMonth) {
      setActiveMonth(txMonth);
    }

    // Check budget threshold when saving an expense
    if (data.type === 'pengeluaran') {
      const expCat = data.category as ExpenseCategoryId;
      const limit = budgets[expCat] ?? 0;
      if (limit > 0) {
        const monthSpent = nextTransactions
          .filter(
            (t) =>
              t.type === 'pengeluaran' &&
              t.category === expCat &&
              getMonthKey(t.date) === txMonth
          )
          .reduce((sum, t) => sum + t.amount, 0);
        const pct = (monthSpent / limit) * 100;

        if (pct > 100) {
          pushToast({
            variant: 'warning',
            title: `Anggaran ${CATEGORIES[expCat].label} terlampaui`,
            message: `Total pengeluaran ${formatRupiah(
              monthSpent
            )} telah melebihi batas bulanan ${formatRupiah(limit)} (${pct.toFixed(0)}%).`,
          });
        } else if (pct >= 80) {
          pushToast({
            variant: 'warning',
            title: `Anggaran ${CATEGORIES[expCat].label} hampir mencapai batas`,
            message: `Pemakaian mencapai ${pct.toFixed(
              0
            )}% (${formatRupiah(monthSpent)} dari ${formatRupiah(limit)}).`,
          });
        }
      }
    }

    setEditingTx(null);
  };

  const handleDeleteTransaction = (id: string) => {
    const target = transactions.find((t) => t.id === id);
    setTransactions((prev) => prev.filter((tx) => tx.id !== id));
    if (target) {
      pushToast({
        variant: 'info',
        title: 'Transaksi dihapus',
        message: `${target.description} (${formatRupiah(target.amount)}) telah dihapus.`,
      });
    }
  };

  const handleUpdateBudget = (category: ExpenseCategoryId, newLimit: number) => {
    setBudgets((prev) => ({ ...prev, [category]: newLimit }));
    pushToast({
      variant: 'success',
      title: 'Batas anggaran diperbarui',
      message: `Anggaran ${CATEGORIES[category].label} diatur menjadi ${formatRupiah(
        newLimit
      )} per bulan.`,
    });
  };

  const handleResetSimulation = () => {
    setTransactions(INITIAL_TRANSACTIONS);
    setBudgets(INITIAL_BUDGETS);
    setActiveMonth(DEFAULT_ACTIVE_MONTH);
    pushToast({
      variant: 'info',
      title: 'Data simulasi dipulihkan',
      message: 'Seluruh transaksi dan anggaran dikembalikan ke data simulasi awal.',
    });
  };

  const openNewTransactionModal = () => {
    setEditingTx(null);
    setIsTxModalOpen(true);
  };

  const openEditTransactionModal = (tx: Transaction) => {
    setEditingTx(tx);
    setIsTxModalOpen(true);
  };

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] text-[#0B1F3A]">
      {/* Left Navigation Sidebar */}
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onResetSimulation={handleResetSimulation}
        transactionCount={transactions.length}
      />

      {/* Main Content Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Header */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 py-3.5 backdrop-blur-xs sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setIsSidebarOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-[#0B1F3A] hover:bg-slate-50 lg:hidden"
              aria-label="Buka menu navigasi"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-lg font-bold tracking-tight text-[#0B1F3A] truncate sm:text-xl">
                {SECTION_TITLES[activeSection]}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {activeSection !== 'transaksi' && (
              <div className="hidden sm:flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5">
                <Calendar className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                <select
                  value={activeMonth}
                  onChange={(e) => setActiveMonth(e.target.value)}
                  aria-label="Pilih bulan laporan"
                  className="bg-transparent text-xs font-semibold text-[#0B1F3A] focus:outline-none cursor-pointer"
                >
                  {availableMonths.map((mk) => (
                    <option key={mk} value={mk}>
                      {formatBulanTahun(mk)}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <button
              type="button"
              onClick={openNewTransactionModal}
              className="inline-flex items-center gap-2 rounded-lg bg-[#10B981] px-4 py-2 text-xs font-bold text-[#071426] hover:bg-[#059669] hover:text-white transition-colors whitespace-nowrap shrink-0 sm:text-sm"
            >
              <Plus className="h-4 w-4 shrink-0" />
              <span>Tambah Transaksi</span>
            </button>
          </div>
        </header>

        {/* Simulation Notice & Mobile Month Selector */}
        <div className="border-b border-slate-200/80 bg-white px-4 py-2.5 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            Data awal merupakan <strong className="font-semibold text-[#0B1F3A]">data simulasi</strong> · Perubahan tersimpan otomatis di penyimpanan lokal
          </span>

          {activeSection !== 'transaksi' && (
            <div className="flex sm:hidden items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              <select
                value={activeMonth}
                onChange={(e) => setActiveMonth(e.target.value)}
                aria-label="Pilih bulan aktif"
                className="rounded border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-[#0B1F3A]"
              >
                {availableMonths.map((mk) => (
                  <option key={mk} value={mk}>
                    {formatBulanTahun(mk)}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Active View Viewport */}
        <main className="mx-auto w-full max-w-[1320px] flex-1 p-4 sm:p-6 lg:p-8">
          {activeSection === 'dashboard' && (
            <DashboardView
              transactions={transactions}
              budgets={budgets}
              activeMonth={activeMonth}
              onNavigate={setActiveSection}
              onOpenNewTransaction={openNewTransactionModal}
            />
          )}

          {activeSection === 'transaksi' && (
            <TransactionsView
              transactions={transactions}
              onOpenNewTransaction={openNewTransactionModal}
              onEditTransaction={openEditTransactionModal}
              onDeleteTransaction={handleDeleteTransaction}
            />
          )}

          {activeSection === 'anggaran' && (
            <BudgetsView
              transactions={transactions}
              budgets={budgets}
              activeMonth={activeMonth}
              onUpdateBudget={handleUpdateBudget}
            />
          )}

          {activeSection === 'analisis' && (
            <AnalysisView
              transactions={transactions}
              budgets={budgets}
              activeMonth={activeMonth}
            />
          )}

          {activeSection === 'laporan' && (
            <ReportsView
              transactions={transactions}
              budgets={budgets}
              activeMonth={activeMonth}
            />
          )}
        </main>
      </div>

      {/* Add / Edit Transaction Modal */}
      <TransactionModal
        isOpen={isTxModalOpen}
        onClose={() => {
          setIsTxModalOpen(false);
          setEditingTx(null);
        }}
        onSave={handleSaveTransaction}
        editingTransaction={editingTx}
        defaultDate={
          activeMonth === DEFAULT_ACTIVE_MONTH
            ? DEFAULT_TX_DATE
            : `${activeMonth}-15`
        }
      />

      {/* Toast Notifications */}
      <ToastNotification toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

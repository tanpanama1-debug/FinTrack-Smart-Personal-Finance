import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  ChevronRight,
  Plus,
  TrendingDown,
  Wallet,
} from 'lucide-react';
import { BudgetMap, NavSection, Transaction } from '../types/finance';
import {
  CATEGORIES,
  EXPENSE_CATEGORIES,
  formatBulanTahun,
  formatRupiah,
  formatTanggal,
  getMonthKey,
} from '../utils/format';
import { CategoryIcon } from './CategoryIcon';
import { CashflowBarChart, CategoryDonutChart } from './FinancialCharts';

interface DashboardViewProps {
  transactions: Transaction[];
  budgets: BudgetMap;
  activeMonth: string;
  onNavigate: (section: NavSection) => void;
  onOpenNewTransaction: () => void;
}

function getPreviousMonthKey(monthKey: string): string {
  const [yStr, mStr] = monthKey.split('-');
  let y = parseInt(yStr, 10);
  let m = parseInt(mStr, 10) - 1;
  if (m === 0) {
    m = 12;
    y -= 1;
  }
  return `${y}-${String(m).padStart(2, '0')}`;
}

function calcPercentChange(current: number, previous: number): number | null {
  if (previous === 0) return null;
  return ((current - previous) / Math.abs(previous)) * 100;
}

export function DashboardView({
  transactions,
  budgets,
  activeMonth,
  onNavigate,
  onOpenNewTransaction,
}: DashboardViewProps) {
  const prevMonth = getPreviousMonthKey(activeMonth);

  // All-time total balance up to activeMonth end & up to prevMonth end
  const totalBalance = transactions.reduce(
    (acc, t) => (t.type === 'pemasukan' ? acc + t.amount : acc - t.amount),
    0
  );

  const prevEndBalance = transactions
    .filter((t) => getMonthKey(t.date) <= prevMonth)
    .reduce(
      (acc, t) => (t.type === 'pemasukan' ? acc + t.amount : acc - t.amount),
      0
    );

  // Active month & previous month metrics
  const monthTransactions = transactions.filter(
    (t) => getMonthKey(t.date) === activeMonth
  );
  const prevMonthTransactions = transactions.filter(
    (t) => getMonthKey(t.date) === prevMonth
  );

  const monthIncome = monthTransactions
    .filter((t) => t.type === 'pemasukan')
    .reduce((sum, t) => sum + t.amount, 0);
  const prevIncome = prevMonthTransactions
    .filter((t) => t.type === 'pemasukan')
    .reduce((sum, t) => sum + t.amount, 0);

  const monthExpense = monthTransactions
    .filter((t) => t.type === 'pengeluaran')
    .reduce((sum, t) => sum + t.amount, 0);
  const prevExpense = prevMonthTransactions
    .filter((t) => t.type === 'pengeluaran')
    .reduce((sum, t) => sum + t.amount, 0);

  const balancePctChange = calcPercentChange(totalBalance, prevEndBalance);
  const incomePctChange = calcPercentChange(monthIncome, prevIncome);
  const expensePctChange = calcPercentChange(monthExpense, prevExpense);

  const totalMonthlyBudget = EXPENSE_CATEGORIES.reduce(
    (sum, cat) => sum + (budgets[cat] ?? 0),
    0
  );
  const remainingBudget = totalMonthlyBudget - monthExpense;
  const budgetUsedPct =
    totalMonthlyBudget > 0 ? (monthExpense / totalMonthlyBudget) * 100 : 0;
  const budgetRemainingPct = Math.max(0, 100 - budgetUsedPct);

  const expenseRatioPct = monthIncome > 0 ? (monthExpense / monthIncome) * 100 : 0;

  // Budget breakdown for all categories
  const budgetSummaries = EXPENSE_CATEGORIES.map((catId) => {
    const spent = monthTransactions
      .filter((t) => t.type === 'pengeluaran' && t.category === catId)
      .reduce((sum, t) => sum + t.amount, 0);
    const count = monthTransactions.filter(
      (t) => t.type === 'pengeluaran' && t.category === catId
    ).length;
    const limit = budgets[catId] ?? 0;
    const remaining = limit - spent;
    const pct = limit > 0 ? (spent / limit) * 100 : spent > 0 ? 100 : 0;
    const shareOfExpense = monthExpense > 0 ? (spent / monthExpense) * 100 : 0;
    return {
      catId,
      meta: CATEGORIES[catId],
      spent,
      count,
      limit,
      remaining,
      pct,
      shareOfExpense,
    };
  });

  // Categories near or over budget (>= 80%)
  const warningCategories = budgetSummaries
    .filter((c) => c.pct >= 80 && c.spent > 0)
    .sort((a, b) => b.pct - a.pct);

  // Dominant expense categories ranked
  const rankedExpenses = [...budgetSummaries]
    .filter((c) => c.spent > 0)
    .sort((a, b) => b.spent - a.spent);
  const topExpenseCategory = rankedExpenses[0] ?? null;

  // Recent 5 transactions
  const recentTransactions = [...transactions]
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5);

  return (
    <div className="space-y-8">
      {/* Alert Banner when any category approaches/exceeds budget limit */}
      {warningCategories.length > 0 && (
        <div
          role="status"
          className="flex flex-col gap-3 rounded-xl border border-amber-300 bg-amber-50/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle
              className="mt-0.5 h-5 w-5 shrink-0 text-amber-600"
              aria-hidden="true"
            />
            <div className="text-xs leading-relaxed text-[#0B1F3A]">
              <p className="font-semibold">
                Peringatan Batas Anggaran · {formatBulanTahun(activeMonth)}
              </p>
              <p className="mt-0.5 text-slate-700">
                {warningCategories
                  .map(
                    (c) =>
                      `${c.meta.label} (${c.pct.toFixed(0)}% terpakai${
                        c.remaining < 0 ? ', melebihi batas' : ''
                      })`
                  )
                  .join(' · ')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('anggaran')}
            className="inline-flex items-center gap-1 self-start rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#0B1F3A] hover:bg-amber-50 sm:self-center whitespace-nowrap shrink-0"
          >
            Tinjau Anggaran
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* BAGIAN 1: RINGKASAN KEUANGAN */}
      <section aria-labelledby="sec-ringkasan">
        <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 id="sec-ringkasan" className="font-display text-base font-bold text-[#0B1F3A]">
              01. Ringkasan Keuangan
            </h2>
            <p className="text-xs text-slate-500">
              Posisi saldo dan perbandingan performa bulan {formatBulanTahun(activeMonth)} terhadap {formatBulanTahun(prevMonth, true)}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {/* Card 1: Total Saldo */}
          <article className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">
                  Total Saldo Saat Ini
                </span>
                <Wallet className="h-4 w-4 text-[#0B1F3A]" aria-hidden="true" />
              </div>
              <p className="mt-3 font-display text-2xl font-bold tracking-tight text-[#0B1F3A] tabular-nums">
                {formatRupiah(totalBalance)}
              </p>
            </div>
            <div className="mt-4 border-t border-slate-100 pt-3 flex items-center justify-between text-xs tabular-nums">
              <span className="text-slate-500">Perubahan saldo</span>
              {balancePctChange !== null ? (
                <span
                  className={`font-semibold ${
                    balancePctChange >= 0 ? 'text-[#059669]' : 'text-rose-600'
                  }`}
                >
                  {balancePctChange >= 0 ? '+' : ''}
                  {balancePctChange.toFixed(1)}% vs {formatBulanTahun(prevMonth, true)}
                </span>
              ) : (
                <span className="text-slate-400">Periode awal</span>
              )}
            </div>
          </article>

          {/* Card 2: Total Pemasukan */}
          <article className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">
                  Total Pemasukan
                </span>
                <ArrowDownLeft className="h-4 w-4 text-[#059669]" aria-hidden="true" />
              </div>
              <p className="mt-3 font-display text-2xl font-bold tracking-tight text-[#059669] tabular-nums">
                {formatRupiah(monthIncome)}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {monthTransactions.filter((t) => t.type === 'pemasukan').length} transaksi masuk · {formatBulanTahun(activeMonth, true)}
              </p>
            </div>
            <div className="mt-4 border-t border-slate-100 pt-3 flex items-center justify-between text-xs tabular-nums">
              <span className="text-slate-500">Vs bulan lalu</span>
              {incomePctChange !== null ? (
                <span
                  className={`font-semibold ${
                    incomePctChange >= 0 ? 'text-[#059669]' : 'text-rose-600'
                  }`}
                >
                  {incomePctChange >= 0 ? '+' : ''}
                  {incomePctChange.toFixed(1)}% ({formatRupiah(monthIncome - prevIncome, true)})
                </span>
              ) : (
                <span className="text-slate-400">Belum ada pembanding</span>
              )}
            </div>
          </article>

          {/* Card 3: Total Pengeluaran */}
          <article className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">
                  Total Pengeluaran
                </span>
                <ArrowUpRight className="h-4 w-4 text-[#0B1F3A]" aria-hidden="true" />
              </div>
              <p className="mt-3 font-display text-2xl font-bold tracking-tight text-[#0B1F3A] tabular-nums">
                {formatRupiah(monthExpense)}
              </p>
              <p className="mt-1 text-xs text-slate-500 tabular-nums">
                {monthIncome > 0
                  ? `${expenseRatioPct.toFixed(1)}% dari pemasukan bulan ini`
                  : `${monthTransactions.filter((t) => t.type === 'pengeluaran').length} transaksi keluar`}
              </p>
            </div>
            <div className="mt-4 border-t border-slate-100 pt-3 flex items-center justify-between text-xs tabular-nums">
              <span className="text-slate-500">Vs bulan lalu</span>
              {expensePctChange !== null ? (
                <span
                  className={`font-semibold ${
                    expensePctChange <= 0 ? 'text-[#059669]' : 'text-amber-600'
                  }`}
                >
                  {expensePctChange >= 0 ? '+' : ''}
                  {expensePctChange.toFixed(1)}% ({formatRupiah(monthExpense - prevExpense, true)})
                </span>
              ) : (
                <span className="text-slate-400">Belum ada pembanding</span>
              )}
            </div>
          </article>

          {/* Card 4: Sisa Anggaran Bulanan */}
          <article className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">
                  Sisa Anggaran Bulanan
                </span>
                <span
                  className={`text-xs font-semibold ${
                    remainingBudget < 0
                      ? 'text-rose-600'
                      : budgetUsedPct >= 80
                      ? 'text-amber-600'
                      : 'text-[#059669]'
                  }`}
                >
                  {remainingBudget < 0
                    ? 'Melebihi Batas'
                    : budgetUsedPct >= 80
                    ? 'Hampir Habis'
                    : 'Aman'}
                </span>
              </div>
              <p
                className={`mt-3 font-display text-2xl font-bold tracking-tight tabular-nums ${
                  remainingBudget < 0 ? 'text-rose-600' : 'text-[#0B1F3A]'
                }`}
              >
                {formatRupiah(remainingBudget)}
              </p>
              <p className="mt-1 text-xs text-slate-500 tabular-nums">
                Tersisa {budgetRemainingPct.toFixed(0)}% dari pagu {formatRupiah(totalMonthlyBudget)}
              </p>
            </div>
            <div className="mt-4 border-t border-slate-100 pt-3 space-y-1.5">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    remainingBudget < 0
                      ? 'bg-rose-600'
                      : budgetUsedPct >= 80
                      ? 'bg-amber-500'
                      : 'bg-[#10B981]'
                  }`}
                  style={{ width: `${Math.min(100, Math.max(0, budgetUsedPct))}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
                <span>Terpakai {budgetUsedPct.toFixed(1)}%</span>
                <span>{formatRupiah(monthExpense)}</span>
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* BAGIAN 2: GRAFIK PEMASUKAN & PENGELUARAN */}
      <section aria-labelledby="sec-grafik">
        <div className="mb-4">
          <h2 id="sec-grafik" className="font-display text-base font-bold text-[#0B1F3A]">
            02. Grafik Pemasukan &amp; Pengeluaran
          </h2>
          <p className="text-xs text-slate-500">
            Visualisasi perkembangan arus kas bulanan dan komposisi pengeluaran per kategori
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7">
            <CashflowBarChart transactions={transactions} activeMonth={activeMonth} />
          </div>
          <div className="lg:col-span-5">
            <CategoryDonutChart transactions={transactions} activeMonth={activeMonth} />
          </div>
        </div>
      </section>

      {/* BAGIAN 3: ANGGARAN BULANAN & KATEGORI PENGELUARAN TERBESAR */}
      <section aria-labelledby="sec-anggaran">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <h2 id="sec-anggaran" className="font-display text-base font-bold text-[#0B1F3A]">
              03. Penggunaan Anggaran &amp; Kategori Dominan
            </h2>
            <p className="text-xs text-slate-500">
              Pantau realisasi anggaran terpakai vs sisa anggaran serta pos pengeluaran terbesar bulan ini
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('anggaran')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#059669] hover:text-[#047857] whitespace-nowrap shrink-0"
          >
            Atur Anggaran
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
          {/* Progress Bar Anggaran Bulanan */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
              <div>
                <h3 className="font-display text-sm font-bold text-[#0B1F3A]">
                  Realisasi Anggaran per Kategori
                </h3>
                <p className="text-xs text-slate-500">
                  Total terpakai {formatRupiah(monthExpense)} dari pagu {formatRupiah(totalMonthlyBudget)}
                </p>
              </div>
              <span className="text-xs font-semibold text-[#0B1F3A] tabular-nums">
                Sisa: {formatRupiah(remainingBudget)}
              </span>
            </div>

            <div className="mt-4 divide-y divide-slate-100">
              {budgetSummaries.map((item) => {
                const isOver = item.remaining < 0;
                const isNear = !isOver && item.pct >= 80;

                return (
                  <div key={item.catId} className="py-3.5 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${item.meta.tintBg}`}
                        >
                          <CategoryIcon category={item.catId} className="h-3.5 w-3.5" />
                        </span>
                        <span className="font-semibold text-[#0B1F3A] truncate">
                          {item.meta.label}
                        </span>
                        <span
                          className={`text-[11px] font-semibold shrink-0 ${
                            isOver
                              ? 'text-rose-600'
                              : isNear
                              ? 'text-amber-600'
                              : 'text-[#059669]'
                          }`}
                        >
                          · {isOver ? 'Melebihi Batas' : isNear ? 'Hampir Batas' : 'Aman'}
                        </span>
                      </div>

                      <span className="font-semibold text-[#0B1F3A] tabular-nums shrink-0">
                        {item.pct.toFixed(0)}%
                      </span>
                    </div>

                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isOver
                            ? 'bg-rose-600'
                            : isNear
                            ? 'bg-amber-500'
                            : 'bg-[#10B981]'
                        }`}
                        style={{ width: `${Math.min(100, item.pct)}%` }}
                      />
                    </div>

                    <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
                      <span>
                        Terpakai:{' '}
                        <strong className="font-semibold text-[#0B1F3A]">
                          {formatRupiah(item.spent)}
                        </strong>
                      </span>
                      <span>
                        {isOver ? 'Kelebihan: ' : 'Sisa: '}
                        <strong
                          className={`font-semibold ${
                            isOver ? 'text-rose-600' : 'text-[#059669]'
                          }`}
                        >
                          {formatRupiah(Math.abs(item.remaining))}
                        </strong>{' '}
                        dari {formatRupiah(item.limit)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Kategori Pengeluaran Terbesar */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-bold text-[#0B1F3A]">
                  Kategori Pengeluaran Terbesar
                </h3>
                <TrendingDown className="h-4 w-4 text-[#0B1F3A]" aria-hidden="true" />
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                Sumber pengeluaran paling dominan pada {formatBulanTahun(activeMonth)}
              </p>

              {topExpenseCategory ? (
                <div className="mt-5 space-y-5">
                  <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-5">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${topExpenseCategory.meta.tintBg}`}
                      >
                        <CategoryIcon
                          category={topExpenseCategory.catId}
                          className="h-6 w-6"
                        />
                      </span>
                      <div className="min-w-0">
                        <p className="font-display text-lg font-bold text-[#0B1F3A] truncate">
                          {topExpenseCategory.meta.label}
                        </p>
                        <p className="text-xs text-slate-500 tabular-nums">
                          {topExpenseCategory.count} transaksi ·{' '}
                          {topExpenseCategory.shareOfExpense.toFixed(1)}% dari total pengeluaran
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0 tabular-nums">
                      <p className="font-display text-lg font-bold text-[#0B1F3A]">
                        {formatRupiah(topExpenseCategory.spent)}
                      </p>
                    </div>
                  </div>

                  {/* Top 3 Comparison List */}
                  <div>
                    <p className="text-xs font-semibold text-slate-600 mb-3">
                      3 Kategori Pengeluaran Tertinggi
                    </p>
                    <div className="space-y-3">
                      {rankedExpenses.slice(0, 3).map((cat, idx) => (
                        <div key={cat.catId} className="space-y-1">
                          <div className="flex items-center justify-between text-xs tabular-nums">
                            <span className="font-medium text-[#0B1F3A]">
                              {idx + 1}. {cat.meta.label}
                            </span>
                            <span className="text-slate-600">
                              <strong className="font-semibold text-[#0B1F3A]">
                                {formatRupiah(cat.spent)}
                              </strong>{' '}
                              ({cat.shareOfExpense.toFixed(1)}%)
                            </span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full transition-all duration-300"
                              style={{
                                width: `${Math.min(100, cat.shareOfExpense)}%`,
                                backgroundColor: cat.meta.color,
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <p className="mt-8 text-sm text-slate-500">
                  Belum ada pengeluaran tercatat di bulan ini.
                </p>
              )}
            </div>

            <div className="mt-6 border-t border-slate-100 pt-4 flex items-center justify-between">
              <span className="text-xs text-slate-500">
                Ingin melihat saran efisiensi?
              </span>
              <button
                type="button"
                onClick={() => onNavigate('analisis')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#059669] hover:text-[#047857]"
              >
                Buka Analisis
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* BAGIAN 4: RIWAYAT TRANSAKSI TERBARU */}
      <section aria-labelledby="sec-riwayat" className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-200 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 id="sec-riwayat" className="font-display text-base font-bold text-[#0B1F3A]">
              04. Riwayat Transaksi Terbaru
            </h2>
            <p className="text-xs text-slate-500">
              5 transaksi terakhir yang tercatat di akun Anda
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onOpenNewTransaction}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              Tambah
            </button>
            <button
              type="button"
              onClick={() => onNavigate('transaksi')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#059669] hover:text-[#047857] whitespace-nowrap shrink-0"
            >
              Lihat Semua Riwayat
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {recentTransactions.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-slate-600">
              Belum ada transaksi tercatat
            </p>
            <button
              type="button"
              onClick={onOpenNewTransaction}
              className="mt-3 rounded-lg bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#122E54]"
            >
              Catat Transaksi Pertama
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-500">
                  <th className="py-3 pl-6 pr-4">Tanggal</th>
                  <th className="py-3 px-4">Keterangan</th>
                  <th className="py-3 px-4">Kategori</th>
                  <th className="py-3 px-4">Jenis</th>
                  <th className="py-3 pl-4 pr-6 text-right">Nominal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentTransactions.map((tx) => {
                  const cat = CATEGORIES[tx.category];
                  const isIncome = tx.type === 'pemasukan';
                  return (
                    <tr key={tx.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 pl-6 pr-4 text-xs text-slate-500 tabular-nums whitespace-nowrap">
                        {formatTanggal(tx.date, true)}
                      </td>
                      <td className="py-3 px-4 font-medium text-[#0B1F3A] max-w-xs truncate">
                        {tx.description}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
                          <span
                            className={`flex h-6 w-6 items-center justify-center rounded-md ${cat.tintBg}`}
                          >
                            <CategoryIcon category={tx.category} className="h-3.5 w-3.5" />
                          </span>
                          {cat.label}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs whitespace-nowrap">
                        <span
                          className={`font-medium ${
                            isIncome ? 'text-[#059669]' : 'text-slate-600'
                          }`}
                        >
                          {isIncome ? 'Pemasukan' : 'Pengeluaran'}
                        </span>
                      </td>
                      <td
                        className={`py-3 pl-4 pr-6 text-right font-semibold tabular-nums whitespace-nowrap ${
                          isIncome ? 'text-[#059669]' : 'text-[#0B1F3A]'
                        }`}
                      >
                        {isIncome
                          ? formatRupiah(tx.amount, true)
                          : formatRupiah(-tx.amount)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

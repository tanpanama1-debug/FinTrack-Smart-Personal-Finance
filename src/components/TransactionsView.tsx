import { useMemo, useState } from 'react';
import { Pencil, Plus, RotateCcw, Search, Trash2 } from 'lucide-react';
import { CategoryId, Transaction, TransactionType } from '../types/finance';
import {
  CATEGORIES,
  formatBulanTahun,
  formatRupiah,
  formatTanggal,
  getMonthKey,
} from '../utils/format';
import { CategoryIcon } from './CategoryIcon';

interface TransactionsViewProps {
  transactions: Transaction[];
  onOpenNewTransaction: () => void;
  onEditTransaction: (tx: Transaction) => void;
  onDeleteTransaction: (id: string) => void;
}

export function TransactionsView({
  transactions,
  onOpenNewTransaction,
  onEditTransaction,
  onDeleteTransaction,
}: TransactionsViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'semua' | TransactionType>('semua');
  const [categoryFilter, setCategoryFilter] = useState<'semua' | CategoryId>('semua');
  const [monthFilter, setMonthFilter] = useState<string>('semua');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const availableMonths = useMemo(() => {
    const set = new Set<string>();
    for (const tx of transactions) {
      set.add(getMonthKey(tx.date));
    }
    return Array.from(set).sort().reverse();
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...transactions]
      .filter((tx) => {
        if (typeFilter !== 'semua' && tx.type !== typeFilter) return false;
        if (categoryFilter !== 'semua' && tx.category !== categoryFilter) return false;
        if (monthFilter !== 'semua' && getMonthKey(tx.date) !== monthFilter) return false;
        if (dateFrom && tx.date < dateFrom) return false;
        if (dateTo && tx.date > dateTo) return false;
        if (q) {
          const catLabel = CATEGORIES[tx.category].label.toLowerCase();
          const matchDesc = tx.description.toLowerCase().includes(q);
          const matchCat = catLabel.includes(q);
          const matchAmt = String(tx.amount).includes(q);
          if (!matchDesc && !matchCat && !matchAmt) return false;
        }
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  }, [transactions, searchQuery, typeFilter, categoryFilter, monthFilter, dateFrom, dateTo]);

  const summary = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const tx of filteredTransactions) {
      if (tx.type === 'pemasukan') income += tx.amount;
      else expense += tx.amount;
    }
    return { income, expense, net: income - expense };
  }, [filteredTransactions]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    typeFilter !== 'semua' ||
    categoryFilter !== 'semua' ||
    monthFilter !== 'semua' ||
    dateFrom !== '' ||
    dateTo !== '';

  const handleResetFilters = () => {
    setSearchQuery('');
    setTypeFilter('semua');
    setCategoryFilter('semua');
    setMonthFilter('semua');
    setDateFrom('');
    setDateTo('');
  };

  return (
    <div className="space-y-6">
      {/* Filter & Search Panel */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-base font-bold text-[#0B1F3A]">
              Daftar &amp; Filter Transaksi
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Cari dan saring riwayat berdasarkan jenis transaksi, kategori, maupun tanggal
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenNewTransaction}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#122E54] transition-colors whitespace-nowrap shrink-0 sm:text-sm"
          >
            <Plus className="h-4 w-4" />
            Tambah Transaksi
          </button>
        </div>

        {/* Labeled Filter Grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12">
          {/* Search Input */}
          <div className="lg:col-span-4">
            <label htmlFor="tx-search" className="block text-xs font-semibold text-slate-600 mb-1.5">
              Kata Kunci
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="tx-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari keterangan atau nominal..."
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-[#0B1F3A] placeholder:text-slate-400 focus:border-[#10B981] focus:outline-none focus:ring-2 focus:ring-[#10B981]/20"
              />
            </div>
          </div>

          {/* Type Segmented Control */}
          <div className="lg:col-span-3">
            <span className="block text-xs font-semibold text-slate-600 mb-1.5">
              Jenis Transaksi
            </span>
            <div
              className="grid grid-cols-3 rounded-lg bg-slate-100 p-1"
              role="group"
              aria-label="Filter jenis transaksi"
            >
              {(['semua', 'pemasukan', 'pengeluaran'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTypeFilter(t)}
                  className={`rounded-md py-1.5 text-xs font-medium capitalize transition-colors whitespace-nowrap ${
                    typeFilter === t
                      ? 'bg-white text-[#0B1F3A] shadow-xs font-semibold'
                      : 'text-slate-600 hover:text-[#0B1F3A]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Category Dropdown */}
          <div className="lg:col-span-2">
            <label htmlFor="tx-cat-filter" className="block text-xs font-semibold text-slate-600 mb-1.5">
              Kategori
            </label>
            <select
              id="tx-cat-filter"
              value={categoryFilter}
              onChange={(e) =>
                setCategoryFilter(e.target.value as 'semua' | CategoryId)
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B1F3A] focus:border-[#10B981] focus:outline-none focus:ring-2 focus:ring-[#10B981]/20"
            >
              <option value="semua">Semua Kategori</option>
              {Object.values(CATEGORIES).map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          {/* Date Range */}
          <div className="lg:col-span-3">
            <span className="block text-xs font-semibold text-slate-600 mb-1.5">
              Rentang Tanggal
            </span>
            <div className="flex items-center gap-2">
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => {
                  setDateFrom(e.target.value);
                  setMonthFilter('semua');
                }}
                aria-label="Dari tanggal"
                className="w-full min-w-0 rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-[#0B1F3A] tabular-nums focus:border-[#10B981] focus:outline-none"
              />
              <span className="text-xs text-slate-400 shrink-0">–</span>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => {
                  setDateTo(e.target.value);
                  setMonthFilter('semua');
                }}
                aria-label="Sampai tanggal"
                className="w-full min-w-0 rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-[#0B1F3A] tabular-nums focus:border-[#10B981] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Quick Month Filter + Result Summary */}
        <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setMonthFilter('semua');
                setDateFrom('');
                setDateTo('');
              }}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                monthFilter === 'semua' && !dateFrom && !dateTo
                  ? 'bg-[#0B1F3A] text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Semua Bulan
            </button>
            {availableMonths.map((mk) => (
              <button
                key={mk}
                type="button"
                onClick={() => {
                  setMonthFilter(mk);
                  setDateFrom('');
                  setDateTo('');
                }}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  monthFilter === mk
                    ? 'bg-[#0B1F3A] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {formatBulanTahun(mk, true)}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs tabular-nums">
            <span className="text-slate-500">
              {filteredTransactions.length} hasil · Masuk:{' '}
              <strong className="font-semibold text-[#059669]">
                {formatRupiah(summary.income)}
              </strong>{' '}
              · Keluar:{' '}
              <strong className="font-semibold text-[#0B1F3A]">
                {formatRupiah(summary.expense)}
              </strong>
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1 font-semibold text-[#059669] hover:text-[#047857]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Transactions List / Table */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        {filteredTransactions.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="text-sm font-semibold text-[#0B1F3A]">
              Tidak ada transaksi yang sesuai filter
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {hasActiveFilters
                ? 'Ubah kata kunci pencarian, kategori, atau rentang tanggal Anda.'
                : 'Mulai catat pemasukan dan pengeluaran Anda hari ini.'}
            </p>
            <div className="mt-4 flex items-center justify-center gap-3">
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Atur Ulang Filter
                </button>
              )}
              <button
                type="button"
                onClick={onOpenNewTransaction}
                className="rounded-lg bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#122E54]"
              >
                Tambah Transaksi
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-500">
                    <th className="py-3.5 pl-6 pr-4">Tanggal</th>
                    <th className="py-3.5 px-4">Keterangan</th>
                    <th className="py-3.5 px-4">Kategori</th>
                    <th className="py-3.5 px-4">Jenis</th>
                    <th className="py-3.5 px-4 text-right">Nominal</th>
                    <th className="py-3.5 pl-4 pr-6 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredTransactions.map((tx) => {
                    const cat = CATEGORIES[tx.category];
                    const isIncome = tx.type === 'pemasukan';
                    const isConfirming = confirmDeleteId === tx.id;

                    return (
                      <tr
                        key={tx.id}
                        className="hover:bg-slate-50/80 transition-colors"
                      >
                        <td className="py-3.5 pl-6 pr-4 text-xs text-slate-600 tabular-nums whitespace-nowrap">
                          {formatTanggal(tx.date, true)}
                        </td>
                        <td className="py-3.5 px-4 font-medium text-[#0B1F3A] max-w-xs truncate">
                          {tx.description}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
                            <span
                              className={`flex h-6 w-6 items-center justify-center rounded-md ${cat.tintBg}`}
                            >
                              <CategoryIcon category={tx.category} className="h-3.5 w-3.5" />
                            </span>
                            {cat.label}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-xs whitespace-nowrap">
                          <span
                            className={`font-semibold ${
                              isIncome ? 'text-[#059669]' : 'text-slate-600'
                            }`}
                          >
                            {isIncome ? 'Pemasukan' : 'Pengeluaran'}
                          </span>
                        </td>
                        <td
                          className={`py-3.5 px-4 text-right font-semibold tabular-nums whitespace-nowrap ${
                            isIncome ? 'text-[#059669]' : 'text-[#0B1F3A]'
                          }`}
                        >
                          {isIncome
                            ? formatRupiah(tx.amount, true)
                            : formatRupiah(-tx.amount)}
                        </td>
                        <td className="py-3.5 pl-4 pr-6 text-right whitespace-nowrap">
                          {isConfirming ? (
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteTransaction(tx.id);
                                  setConfirmDeleteId(null);
                                }}
                                className="rounded-md bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-700"
                              >
                                Hapus
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100"
                              >
                                Batal
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => onEditTransaction(tx)}
                                className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-[#0B1F3A] transition-colors"
                                aria-label={`Ubah transaksi ${tx.description}`}
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(tx.id)}
                                className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                                aria-label={`Hapus transaksi ${tx.description}`}
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <div className="divide-y divide-slate-100 md:hidden">
              {filteredTransactions.map((tx) => {
                const cat = CATEGORIES[tx.category];
                const isIncome = tx.type === 'pemasukan';
                const isConfirming = confirmDeleteId === tx.id;

                return (
                  <div key={tx.id} className="p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${cat.tintBg}`}
                        >
                          <CategoryIcon category={tx.category} className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#0B1F3A] truncate">
                            {tx.description}
                          </p>
                          <p className="text-xs text-slate-500">
                            {cat.label} · {formatTanggal(tx.date, true)} ·{' '}
                            {isIncome ? 'Pemasukan' : 'Pengeluaran'}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`text-sm font-bold tabular-nums shrink-0 ${
                          isIncome ? 'text-[#059669]' : 'text-[#0B1F3A]'
                        }`}
                      >
                        {isIncome
                          ? formatRupiah(tx.amount, true)
                          : formatRupiah(-tx.amount)}
                      </span>
                    </div>

                    <div className="flex items-center justify-end gap-2">
                      {isConfirming ? (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteTransaction(tx.id);
                              setConfirmDeleteId(null);
                            }}
                            className="rounded-md bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white"
                          >
                            Konfirmasi Hapus
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-md border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600"
                          >
                            Batal
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => onEditTransaction(tx)}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600"
                          >
                            <Pencil className="h-3 w-3" />
                            Ubah
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(tx.id)}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-rose-600"
                          >
                            <Trash2 className="h-3 w-3" />
                            Hapus
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </section>
    </div>
  );
}

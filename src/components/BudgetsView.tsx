import { useState } from 'react';
import { Check, Pencil, X } from 'lucide-react';
import { BudgetMap, ExpenseCategoryId, Transaction } from '../types/finance';
import {
  CATEGORIES,
  EXPENSE_CATEGORIES,
  formatBulanTahun,
  formatRupiah,
  getMonthKey,
} from '../utils/format';
import { CategoryIcon } from './CategoryIcon';

interface BudgetsViewProps {
  transactions: Transaction[];
  budgets: BudgetMap;
  activeMonth: string;
  onUpdateBudget: (category: ExpenseCategoryId, newLimit: number) => void;
}

export function BudgetsView({
  transactions,
  budgets,
  activeMonth,
  onUpdateBudget,
}: BudgetsViewProps) {
  const [editingCat, setEditingCat] = useState<ExpenseCategoryId | null>(null);
  const [draftAmount, setDraftAmount] = useState('');

  const monthExpenses = transactions.filter(
    (t) => t.type === 'pengeluaran' && getMonthKey(t.date) === activeMonth
  );

  const categoryStats = EXPENSE_CATEGORIES.map((catId) => {
    const spent = monthExpenses
      .filter((t) => t.category === catId)
      .reduce((sum, t) => sum + t.amount, 0);
    const limit = budgets[catId] ?? 0;
    const remaining = limit - spent;
    const pct = limit > 0 ? (spent / limit) * 100 : spent > 0 ? 100 : 0;
    return {
      catId,
      meta: CATEGORIES[catId],
      spent,
      limit,
      remaining,
      pct,
    };
  });

  const totalBudget = categoryStats.reduce((sum, c) => sum + c.limit, 0);
  const totalSpent = categoryStats.reduce((sum, c) => sum + c.spent, 0);
  const totalRemaining = totalBudget - totalSpent;
  const totalPct = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;

  const startEditing = (catId: ExpenseCategoryId, currentLimit: number) => {
    setEditingCat(catId);
    setDraftAmount(String(currentLimit));
  };

  const commitEdit = (catId: ExpenseCategoryId) => {
    const parsed = parseInt(draftAmount.replace(/\D/g, ''), 10);
    if (!Number.isNaN(parsed) && parsed >= 0) {
      onUpdateBudget(catId, parsed);
    }
    setEditingCat(null);
  };

  return (
    <div className="space-y-6">
      {/* Overall Budget Summary */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
              Manajemen Anggaran Bulanan
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Atur batas pengeluaran tiap kategori dan pantau realisasi untuk{' '}
              {formatBulanTahun(activeMonth)}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 tabular-nums">
            <div>
              <span className="block text-xs text-slate-500">Total Batas Anggaran</span>
              <span className="font-display text-lg font-bold text-[#0B1F3A]">
                {formatRupiah(totalBudget)}
              </span>
            </div>
            <div>
              <span className="block text-xs text-slate-500">Total Terpakai</span>
              <span className="font-display text-lg font-bold text-[#0B1F3A]">
                {formatRupiah(totalSpent)}
              </span>
            </div>
            <div>
              <span className="block text-xs text-slate-500">Sisa Anggaran</span>
              <span
                className={`font-display text-lg font-bold ${
                  totalRemaining < 0 ? 'text-rose-600' : 'text-[#059669]'
                }`}
              >
                {formatRupiah(totalRemaining)}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-5">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-medium text-slate-600">
              Akumulasi Pemakaian Anggaran Bulan Ini
            </span>
            <span className="font-semibold text-[#0B1F3A] tabular-nums">
              {totalPct.toFixed(1)}%
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                totalRemaining < 0
                  ? 'bg-rose-600'
                  : totalPct >= 80
                  ? 'bg-amber-500'
                  : 'bg-[#10B981]'
              }`}
              style={{ width: `${Math.min(100, Math.max(0, totalPct))}%` }}
            />
          </div>
        </div>
      </section>

      {/* Category Budget Cards Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {categoryStats.map((item) => {
          const isEditing = editingCat === item.catId;
          const isOver = item.remaining < 0;
          const isNear = !isOver && item.pct >= 80;

          const statusLabel = isOver
            ? 'Melebihi Batas'
            : isNear
            ? 'Mendekati Batas'
            : 'Aman';

          const statusClass = isOver
            ? 'text-rose-600'
            : isNear
            ? 'text-amber-600'
            : 'text-[#059669]';

          return (
            <article
              key={item.catId}
              className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${item.meta.tintBg}`}
                    >
                      <CategoryIcon category={item.catId} className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-display text-sm font-bold text-[#0B1F3A] truncate">
                        {item.meta.label}
                      </h3>
                      <p className={`text-xs font-semibold ${statusClass}`}>
                        {statusLabel} · {item.pct.toFixed(0)}%
                      </p>
                    </div>
                  </div>

                  {!isEditing && (
                    <button
                      type="button"
                      onClick={() => startEditing(item.catId, item.limit)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-[#0B1F3A] shrink-0 transition-colors"
                    >
                      <Pencil className="h-3 w-3" />
                      Ubah Batas
                    </button>
                  )}
                </div>

                <p className="mt-3 text-xs text-slate-500 leading-relaxed">
                  {item.meta.description}
                </p>

                {isEditing && (
                  <div className="mt-4 space-y-2 border-t border-slate-100 pt-3">
                    <label
                      htmlFor={`budget-input-${item.catId}`}
                      className="block text-xs font-semibold text-[#0B1F3A]"
                    >
                      Batas Bulanan Baru (Rp)
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        id={`budget-input-${item.catId}`}
                        type="text"
                        inputMode="numeric"
                        value={
                          draftAmount
                            ? new Intl.NumberFormat('id-ID').format(
                                parseInt(draftAmount.replace(/\D/g, ''), 10) || 0
                              )
                            : ''
                        }
                        onChange={(e) =>
                          setDraftAmount(e.target.value.replace(/\D/g, ''))
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-semibold text-[#0B1F3A] tabular-nums focus:border-[#10B981] focus:outline-none"
                        autoFocus
                      />
                      <button
                        type="button"
                        onClick={() => commitEdit(item.catId)}
                        className="rounded-lg bg-[#10B981] p-2 text-[#071426] hover:bg-[#059669] hover:text-white transition-colors"
                        aria-label="Simpan batas anggaran"
                      >
                        <Check className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingCat(null)}
                        className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-50"
                        aria-label="Batal ubah batas anggaran"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 space-y-2.5">
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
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

                <div className="flex items-center justify-between text-xs tabular-nums">
                  <span className="text-slate-500">
                    Terpakai:{' '}
                    <strong className="font-semibold text-[#0B1F3A]">
                      {formatRupiah(item.spent)}
                    </strong>
                  </span>
                  <span className="text-slate-500">
                    Batas:{' '}
                    <strong className="font-semibold text-[#0B1F3A]">
                      {formatRupiah(item.limit)}
                    </strong>
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs tabular-nums">
                  <span className="text-slate-500">
                    {isOver ? 'Kelebihan Pengeluaran' : 'Sisa Anggaran'}
                  </span>
                  <span
                    className={`font-semibold ${
                      isOver ? 'text-rose-600' : 'text-[#059669]'
                    }`}
                  >
                    {isOver
                      ? formatRupiah(Math.abs(item.remaining))
                      : formatRupiah(item.remaining)}
                  </span>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

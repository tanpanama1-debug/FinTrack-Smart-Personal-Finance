import { useMemo } from 'react';
import { AlertTriangle, CheckCircle2, Lightbulb, TrendingDown } from 'lucide-react';
import { BudgetMap, ExpenseCategoryId, Transaction } from '../types/finance';
import {
  CATEGORIES,
  EXPENSE_CATEGORIES,
  formatBulanTahun,
  formatRupiah,
  getMonthKey,
} from '../utils/format';
import { CategoryIcon } from './CategoryIcon';

interface AnalysisViewProps {
  transactions: Transaction[];
  budgets: BudgetMap;
  activeMonth: string;
}

interface Recommendation {
  title: string;
  actionStep: string;
  potentialSaving: number | null;
  priority: 'tinggi' | 'sedang' | 'baik';
}

export function AnalysisView({
  transactions,
  budgets,
  activeMonth,
}: AnalysisViewProps) {
  const analysis = useMemo(() => {
    const monthTx = transactions.filter((t) => getMonthKey(t.date) === activeMonth);
    const totalIncome = monthTx
      .filter((t) => t.type === 'pemasukan')
      .reduce((sum, t) => sum + t.amount, 0);
    const totalExpense = monthTx
      .filter((t) => t.type === 'pengeluaran')
      .reduce((sum, t) => sum + t.amount, 0);

    const netCashflow = totalIncome - totalExpense;
    const expenseRatio = totalIncome > 0 ? (totalExpense / totalIncome) * 100 : 0;
    const savingsRate =
      totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome) * 100 : 0;

    const totalBudget = EXPENSE_CATEGORIES.reduce(
      (sum, cat) => sum + (budgets[cat] ?? 0),
      0
    );
    const remainingBudget = totalBudget - totalExpense;

    const categoryBreakdown = EXPENSE_CATEGORIES.map((catId) => {
      const amount = monthTx
        .filter((t) => t.type === 'pengeluaran' && t.category === catId)
        .reduce((sum, t) => sum + t.amount, 0);
      const count = monthTx.filter(
        (t) => t.type === 'pengeluaran' && t.category === catId
      ).length;
      const limit = budgets[catId] ?? 0;
      const sharePct = totalExpense > 0 ? (amount / totalExpense) * 100 : 0;
      const budgetPct = limit > 0 ? (amount / limit) * 100 : 0;
      return {
        catId,
        meta: CATEGORIES[catId],
        amount,
        count,
        limit,
        sharePct,
        budgetPct,
      };
    }).sort((a, b) => b.amount - a.amount);

    const topCategory = categoryBreakdown.find((c) => c.amount > 0) ?? null;

    let healthStatus: 'Sehat' | 'Waspada' | 'Defisit' = 'Sehat';
    let conclusionHeadline = 'Pengelolaan keuangan bulan ini berjalan sangat baik.';
    if (totalIncome === 0 && totalExpense === 0) {
      healthStatus = 'Waspada';
      conclusionHeadline = 'Belum ada catatan transaksi yang cukup pada bulan ini.';
    } else if (netCashflow < 0) {
      healthStatus = 'Defisit';
      conclusionHeadline =
        'Pengeluaran melebihi pemasukan sehingga arus kas mengalami defisit.';
    } else if (savingsRate < 20) {
      healthStatus = 'Waspada';
      conclusionHeadline =
        'Arus kas masih positif, tetapi porsi tabungan masih di bawah target sehat 20%.';
    }

    const takeaways: string[] = [];
    if (totalIncome > 0) {
      takeaways.push(
        `Anda menyisihkan ${savingsRate.toFixed(1)}% dari pemasukan (${formatRupiah(
          netCashflow
        )}) sebagai tabungan bersih bulan ${formatBulanTahun(activeMonth)}.`
      );
    }
    if (topCategory) {
      takeaways.push(
        `Sumber pengeluaran terbesar berasal dari ${topCategory.meta.label} sebesar ${formatRupiah(
          topCategory.amount
        )} (${topCategory.sharePct.toFixed(1)}% dari total belanja).`
      );
    }
    takeaways.push(
      remainingBudget >= 0
        ? `Total pengeluaran masih terkendali di bawah pagu anggaran dengan sisa ${formatRupiah(
            remainingBudget
          )}.`
        : `Total pengeluaran melampaui pagu anggaran bulanan sebesar ${formatRupiah(
            Math.abs(remainingBudget)
          )}.`
    );

    const recommendations: Recommendation[] = [];

    const highBudgetCats = categoryBreakdown.filter((c) => c.budgetPct >= 80 && c.amount > 0);
    for (const item of highBudgetCats.slice(0, 2)) {
      const isOver = item.budgetPct > 100;
      const savingTarget = isOver
        ? item.amount - item.limit
        : Math.round(item.amount * 0.15);
      recommendations.push({
        title: isOver
          ? `Hentikan sementara belanja non-darurat di kategori ${item.meta.label}`
          : `Kendalikan kategori ${item.meta.label} (${item.budgetPct.toFixed(0)}% dari anggaran)`,
        actionStep: isOver
          ? `Pengeluaran ${item.meta.label} melewati batas bulanan sebesar ${formatRupiah(
              savingTarget
            )}. Tunda transaksi tambahan hingga bulan depan.`
          : `Sisa anggaran ${item.meta.label} tinggal ${formatRupiah(
              item.limit - item.amount
            )}. Terapkan batas harian lebih ketat agar tidak melampaui pagu.`,
        potentialSaving: savingTarget,
        priority: isOver ? 'tinggi' : 'sedang',
      });
    }

    const discretionaryTargets: ExpenseCategoryId[] = ['hiburan', 'belanja', 'makanan'];
    const topDiscretionary = categoryBreakdown.find(
      (c) => discretionaryTargets.includes(c.catId) && c.amount > 0
    );
    if (topDiscretionary) {
      const trim10 = Math.round(topDiscretionary.amount * 0.1);
      recommendations.push({
        title: `Kurangi 10% pengeluaran rutin pada ${topDiscretionary.meta.label}`,
        actionStep: `Dengan menurunkan frekuensi pembelian impulsif atau makan di luar sebesar 10% pada kategori ${topDiscretionary.meta.label}, Anda langsung menambah tabungan bulanan tanpa mengganggu kebutuhan pokok.`,
        potentialSaving: trim10,
        priority: 'sedang',
      });
    }

    if (totalIncome > 0 && savingsRate >= 20) {
      recommendations.push({
        title: 'Sisihkan surplus di awal bulan ke rekening terpisah',
        actionStep: `Pertahankan rasio tabungan ${savingsRate.toFixed(
          1
        )}% dengan memindahkan ${formatRupiah(
          netCashflow
        )} ke instrumen dana darurat atau investasi rutin begitu gaji diterima.`,
        potentialSaving: null,
        priority: 'baik',
      });
    } else if (totalIncome > 0 && netCashflow >= 0) {
      const targetSavings = Math.round(totalIncome * 0.2);
      const gap = Math.max(0, targetSavings - netCashflow);
      recommendations.push({
        title: 'Naikkan porsi tabungan menuju target ideal 20%',
        actionStep: `Kurangi pos hiburan atau belanja sebesar ${formatRupiah(
          gap
        )} agar total tabungan bulanan mencapai minimal ${formatRupiah(targetSavings)}.`,
        potentialSaving: gap,
        priority: 'tinggi',
      });
    }

    return {
      totalIncome,
      totalExpense,
      netCashflow,
      expenseRatio,
      savingsRate,
      categoryBreakdown,
      topCategory,
      healthStatus,
      conclusionHeadline,
      takeaways,
      recommendations,
    };
  }, [transactions, budgets, activeMonth]);

  return (
    <div className="space-y-6">
      {/* Kesimpulan Kondisi Keuangan */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-3 max-w-2xl">
            <div className="flex items-center gap-2.5">
              {analysis.healthStatus === 'Sehat' ? (
                <CheckCircle2 className="h-5 w-5 text-[#059669] shrink-0" />
              ) : (
                <AlertTriangle
                  className={`h-5 w-5 shrink-0 ${
                    analysis.healthStatus === 'Defisit'
                      ? 'text-rose-600'
                      : 'text-amber-600'
                  }`}
                />
              )}
              <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                Kesimpulan Kondisi Keuangan: {analysis.healthStatus}
              </h2>
            </div>

            <p className="text-sm font-medium text-[#0B1F3A]">
              {analysis.conclusionHeadline}
            </p>

            <ul className="space-y-1.5 text-xs text-slate-600 leading-relaxed list-disc pl-4">
              {analysis.takeaways.map((point, i) => (
                <li key={i}>{point}</li>
              ))}
            </ul>
          </div>

          <div className="grid grid-cols-3 gap-4 border-t border-slate-100 pt-4 lg:border-t-0 lg:pt-0 lg:text-right shrink-0 tabular-nums">
            <div>
              <span className="block text-xs text-slate-500">Rasio Pengeluaran</span>
              <span className="mt-1 block font-display text-xl font-bold text-[#0B1F3A]">
                {analysis.expenseRatio.toFixed(1)}%
              </span>
            </div>
            <div>
              <span className="block text-xs text-slate-500">Rasio Tabungan</span>
              <span
                className={`mt-1 block font-display text-xl font-bold ${
                  analysis.savingsRate >= 20
                    ? 'text-[#059669]'
                    : analysis.savingsRate < 0
                    ? 'text-rose-600'
                    : 'text-amber-600'
                }`}
              >
                {analysis.savingsRate.toFixed(1)}%
              </span>
            </div>
            <div>
              <span className="block text-xs text-slate-500">Surplus Bersih</span>
              <span
                className={`mt-1 block font-display text-xl font-bold ${
                  analysis.netCashflow >= 0 ? 'text-[#059669]' : 'text-rose-600'
                }`}
              >
                {formatRupiah(analysis.netCashflow)}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Kategori Pengeluaran Terbesar & Persentase Pengeluaran */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-[#0B1F3A]">
                Kategori Pengeluaran Terbesar
              </h3>
              <TrendingDown className="h-4 w-4 text-[#0B1F3A]" aria-hidden="true" />
            </div>

            {analysis.topCategory ? (
              <div className="mt-5 space-y-5">
                <div className="flex items-center gap-3.5">
                  <span
                    className={`flex h-12 w-12 items-center justify-center rounded-xl ${analysis.topCategory.meta.tintBg}`}
                  >
                    <CategoryIcon
                      category={analysis.topCategory.catId}
                      className="h-6 w-6"
                    />
                  </span>
                  <div>
                    <p className="font-display text-xl font-bold text-[#0B1F3A]">
                      {analysis.topCategory.meta.label}
                    </p>
                    <p className="text-xs text-slate-500">
                      {analysis.topCategory.count} transaksi pada {formatBulanTahun(activeMonth)}
                    </p>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-4 space-y-2.5 text-sm tabular-nums">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Total Terpakai</span>
                    <span className="font-bold text-[#0B1F3A]">
                      {formatRupiah(analysis.topCategory.amount)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Porsi dari Total Belanja</span>
                    <span className="font-semibold text-[#0B1F3A]">
                      {analysis.topCategory.sharePct.toFixed(1)}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Pemakaian Anggaran</span>
                    <span
                      className={`font-semibold ${
                        analysis.topCategory.budgetPct > 100
                          ? 'text-rose-600'
                          : analysis.topCategory.budgetPct >= 80
                          ? 'text-amber-600'
                          : 'text-[#059669]'
                      }`}
                    >
                      {analysis.topCategory.budgetPct.toFixed(0)}% dari{' '}
                      {formatRupiah(analysis.topCategory.limit)}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <p className="mt-6 text-sm text-slate-500">
                Belum ada pengeluaran tercatat pada bulan ini.
              </p>
            )}
          </div>

          <p className="mt-6 border-t border-slate-100 pt-4 text-xs text-slate-500 leading-relaxed">
            Mengetahui pos pengeluaran paling dominan membantu Anda memfokuskan penghematan pada kategori yang paling berdampak.
          </p>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <h3 className="font-display text-base font-bold text-[#0B1F3A]">
            Persentase Pengeluaran per Kategori
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Peringkat kontribusi pengeluaran dari yang terbesar hingga terkecil
          </p>

          <div className="mt-5 space-y-4">
            {analysis.categoryBreakdown.map((item) => (
              <div key={item.catId} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="h-2.5 w-2.5 rounded-sm shrink-0"
                      style={{ backgroundColor: item.meta.color }}
                      aria-hidden="true"
                    />
                    <span className="font-semibold text-[#0B1F3A] truncate">
                      {item.meta.label}
                    </span>
                    <span className="text-slate-400 shrink-0">
                      · {item.count} transaksi
                    </span>
                  </div>
                  <div className="flex items-center gap-3 tabular-nums shrink-0">
                    <span className="font-semibold text-[#0B1F3A]">
                      {formatRupiah(item.amount)}
                    </span>
                    <span className="w-12 text-right font-medium text-slate-500">
                      {item.sharePct.toFixed(1)}%
                    </span>
                  </div>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.min(100, item.sharePct)}%`,
                      backgroundColor: item.meta.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Rekomendasi Penghematan */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex items-center gap-2.5">
          <Lightbulb className="h-5 w-5 text-[#059669]" aria-hidden="true" />
          <div>
            <h3 className="font-display text-base font-bold text-[#0B1F3A]">
              Rekomendasi Penghematan Praktis
            </h3>
            <p className="text-xs text-slate-500">
              Langkah konkret yang disusun dari pola transaksi dan realisasi anggaran Anda
            </p>
          </div>
        </div>

        <div className="mt-5 divide-y divide-slate-100">
          {analysis.recommendations.length === 0 ? (
            <p className="py-4 text-sm text-slate-500">
              Tambahkan transaksi pemasukan dan pengeluaran untuk memperoleh rekomendasi penghematan otomatis.
            </p>
          ) : (
            analysis.recommendations.map((rec, idx) => (
              <div
                key={idx}
                className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                    <span className="text-slate-400 tabular-nums">
                      0{idx + 1}.
                    </span>
                    <span
                      className={
                        rec.priority === 'tinggi'
                          ? 'text-rose-600'
                          : rec.priority === 'sedang'
                          ? 'text-amber-600'
                          : 'text-[#059669]'
                      }
                    >
                      {rec.priority === 'tinggi'
                        ? 'Prioritas Tinggi'
                        : rec.priority === 'sedang'
                        ? 'Peluang Efisiensi'
                        : 'Pertahankan'}
                    </span>
                    <span className="text-slate-300" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-sm font-semibold text-[#0B1F3A]">
                      {rec.title}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed pl-6">
                    {rec.actionStep}
                  </p>
                </div>

                {rec.potentialSaving !== null && rec.potentialSaving > 0 && (
                  <div className="pl-6 sm:pl-0 sm:text-right shrink-0 tabular-nums">
                    <span className="block text-[11px] text-slate-400">
                      Potensi Hemat / Bulan
                    </span>
                    <span className="font-display text-sm font-bold text-[#059669]">
                      {formatRupiah(rec.potentialSaving)}
                    </span>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

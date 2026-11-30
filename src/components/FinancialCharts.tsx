import { useMemo, useState } from 'react';
import { CategoryId, Transaction } from '../types/finance';
import {
  CATEGORIES,
  EXPENSE_CATEGORIES,
  formatBulanTahun,
  formatCompactRupiah,
  formatRupiah,
  getMonthKey,
} from '../utils/format';

interface CashflowBarChartProps {
  transactions: Transaction[];
  activeMonth: string;
}

interface BarBucket {
  key: string;
  label: string;
  sublabel: string;
  pemasukan: number;
  pengeluaran: number;
  net: number;
}

export function CashflowBarChart({ transactions, activeMonth }: CashflowBarChartProps) {
  const [period, setPeriod] = useState<'bulanan' | 'mingguan'>('bulanan');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const buckets: BarBucket[] = useMemo(() => {
    if (period === 'mingguan') {
      const monthTx = transactions.filter((t) => getMonthKey(t.date) === activeMonth);
      const weeks: BarBucket[] = [
        { key: 'w1', label: 'Minggu 1', sublabel: 'Tgl 1–7', pemasukan: 0, pengeluaran: 0, net: 0 },
        { key: 'w2', label: 'Minggu 2', sublabel: 'Tgl 8–14', pemasukan: 0, pengeluaran: 0, net: 0 },
        { key: 'w3', label: 'Minggu 3', sublabel: 'Tgl 15–21', pemasukan: 0, pengeluaran: 0, net: 0 },
        { key: 'w4', label: 'Minggu 4', sublabel: 'Tgl 22–28', pemasukan: 0, pengeluaran: 0, net: 0 },
        { key: 'w5', label: 'Minggu 5', sublabel: 'Tgl 29–31', pemasukan: 0, pengeluaran: 0, net: 0 },
      ];
      for (const tx of monthTx) {
        const day = parseInt(tx.date.split('-')[2] || '1', 10);
        const weekIdx = Math.min(4, Math.floor((day - 1) / 7));
        if (tx.type === 'pemasukan') {
          weeks[weekIdx].pemasukan += tx.amount;
        } else {
          weeks[weekIdx].pengeluaran += tx.amount;
        }
      }
      return weeks.map((w) => ({ ...w, net: w.pemasukan - w.pengeluaran }));
    }

    // Bulanan: group by month, sorted ascending, up to last 6 months
    const monthMap = new Map<string, { pemasukan: number; pengeluaran: number }>();
    for (const tx of transactions) {
      const mk = getMonthKey(tx.date);
      const current = monthMap.get(mk) ?? { pemasukan: 0, pengeluaran: 0 };
      if (tx.type === 'pemasukan') {
        current.pemasukan += tx.amount;
      } else {
        current.pengeluaran += tx.amount;
      }
      monthMap.set(mk, current);
    }

    const sortedKeys = Array.from(monthMap.keys()).sort().slice(-6);
    return sortedKeys.map((mk) => {
      const val = monthMap.get(mk)!;
      return {
        key: mk,
        label: formatBulanTahun(mk, true),
        sublabel: formatBulanTahun(mk),
        pemasukan: val.pemasukan,
        pengeluaran: val.pengeluaran,
        net: val.pemasukan - val.pengeluaran,
      };
    });
  }, [transactions, activeMonth, period]);

  const maxValue = useMemo(() => {
    const rawMax = Math.max(
      1_000_000,
      ...buckets.flatMap((b) => [b.pemasukan, b.pengeluaran])
    );
    const magnitude = Math.pow(10, Math.floor(Math.log10(rawMax)));
    return Math.ceil(rawMax / magnitude) * magnitude;
  }, [buckets]);

  const averages = useMemo(() => {
    if (buckets.length === 0) return { avgIn: 0, avgOut: 0 };
    const totalIn = buckets.reduce((s, b) => s + b.pemasukan, 0);
    const totalOut = buckets.reduce((s, b) => s + b.pengeluaran, 0);
    return {
      avgIn: totalIn / buckets.length,
      avgOut: totalOut / buckets.length,
    };
  }, [buckets]);

  const ticks = [1, 0.75, 0.5, 0.25, 0];

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between h-full">
      <div>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-display text-base font-semibold text-[#0B1F3A]">
              Perkembangan Pemasukan &amp; Pengeluaran
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              {period === 'bulanan'
                ? 'Perbandingan arus kas dari bulan ke bulan'
                : `Distribusi arus kas mingguan · ${formatBulanTahun(activeMonth)}`}
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#10B981]" aria-hidden="true" />
                Pemasukan
              </span>
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#0B1F3A]" aria-hidden="true" />
                Pengeluaran
              </span>
            </div>

            <div
              className="inline-flex items-center rounded-lg bg-slate-100 p-1"
              role="group"
              aria-label="Pilih periode grafik"
            >
              <button
                type="button"
                onClick={() => setPeriod('bulanan')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  period === 'bulanan'
                    ? 'bg-white text-[#0B1F3A] shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-[#0B1F3A]'
                }`}
              >
                Bulanan
              </button>
              <button
                type="button"
                onClick={() => setPeriod('mingguan')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  period === 'mingguan'
                    ? 'bg-white text-[#0B1F3A] shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-[#0B1F3A]'
                }`}
              >
                Mingguan
              </button>
            </div>
          </div>
        </div>

        {/* Chart Area */}
        <div className="mt-7">
          <div className="relative h-64 w-full">
            {/* Y-axis gridlines */}
            <div className="absolute inset-0 flex flex-col justify-between pb-9 pointer-events-none">
              {ticks.map((t) => (
                <div key={t} className="flex items-center gap-3">
                  <span className="w-16 text-right text-[11px] text-slate-400 tabular-nums shrink-0">
                    {t === 0 ? 'Rp 0' : formatCompactRupiah(maxValue * t)}
                  </span>
                  <div className="h-px flex-1 bg-slate-100" />
                </div>
              ))}
            </div>

            {/* Bars Container */}
            <div className="relative z-10 flex h-full items-end gap-2 sm:gap-4 pl-20 pb-9">
              {buckets.map((bucket, idx) => {
                const incPct = Math.max(0, (bucket.pemasukan / maxValue) * 100);
                const expPct = Math.max(0, (bucket.pengeluaran / maxValue) * 100);
                const isHovered = hoveredIdx === idx;
                const isCurrentActiveMonth =
                  period === 'bulanan' && bucket.key === activeMonth;

                return (
                  <div
                    key={bucket.key}
                    className="relative flex h-full flex-1 flex-col items-center justify-end group"
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                  >
                    {/* Hover Tooltip */}
                    {isHovered && (
                      <div className="absolute -top-2 z-20 -translate-y-full rounded-lg border border-slate-200 bg-[#0B1F3A] px-3.5 py-2.5 text-xs text-white shadow-lg whitespace-nowrap pointer-events-none">
                        <p className="font-semibold text-white">
                          {bucket.sublabel}
                        </p>
                        <div className="mt-1.5 space-y-0.5 tabular-nums">
                          <p className="text-[#34D399]">
                            Masuk: {formatRupiah(bucket.pemasukan)}
                          </p>
                          <p className="text-slate-200">
                            Keluar: {formatRupiah(bucket.pengeluaran)}
                          </p>
                          <p className="border-t border-white/15 pt-1 font-semibold text-white">
                            Selisih: {formatRupiah(bucket.net, true)}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Paired Bars */}
                    <div
                      className={`flex h-full w-full max-w-[84px] items-end justify-center gap-2 rounded-t-lg px-2 transition-colors ${
                        isCurrentActiveMonth
                          ? 'bg-slate-50/90'
                          : 'group-hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex h-full w-1/2 max-w-[26px] flex-col items-center justify-end">
                        {bucket.pemasukan > 0 && (
                          <span className="mb-1 hidden sm:block text-[10px] font-medium text-[#059669] tabular-nums whitespace-nowrap">
                            {formatCompactRupiah(bucket.pemasukan).replace('Rp ', '')}
                          </span>
                        )}
                        <div
                          className="w-full rounded-t-md bg-[#10B981] transition-all duration-300"
                          style={{
                            height: `${bucket.pemasukan > 0 ? Math.max(incPct, 4) : 0}%`,
                          }}
                        />
                      </div>

                      <div className="flex h-full w-1/2 max-w-[26px] flex-col items-center justify-end">
                        {bucket.pengeluaran > 0 && (
                          <span className="mb-1 hidden sm:block text-[10px] font-medium text-[#0B1F3A] tabular-nums whitespace-nowrap">
                            {formatCompactRupiah(bucket.pengeluaran).replace('Rp ', '')}
                          </span>
                        )}
                        <div
                          className="w-full rounded-t-md bg-[#0B1F3A] transition-all duration-300"
                          style={{
                            height: `${bucket.pengeluaran > 0 ? Math.max(expPct, 4) : 0}%`,
                          }}
                        />
                      </div>
                    </div>

                    {/* X-axis label */}
                    <div className="absolute -bottom-9 left-0 right-0 text-center">
                      <span
                        className={`block text-xs truncate ${
                          isCurrentActiveMonth
                            ? 'font-bold text-[#0B1F3A]'
                            : 'font-medium text-slate-600'
                        }`}
                      >
                        {bucket.label}
                      </span>
                      <span
                        className={`block text-[10px] tabular-nums ${
                          bucket.net >= 0 ? 'text-[#059669]' : 'text-rose-600'
                        }`}
                      >
                        {bucket.net >= 0 ? '+' : ''}
                        {formatCompactRupiah(bucket.net).replace('Rp ', '')}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Concise Period Averages Footer */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4 text-xs tabular-nums">
        <div>
          <span className="text-slate-500">
            Rata-rata Pemasukan ({period === 'bulanan' ? 'per bulan' : 'per minggu'}):{' '}
          </span>
          <strong className="font-semibold text-[#059669]">
            {formatRupiah(averages.avgIn)}
          </strong>
        </div>
        <div>
          <span className="text-slate-500">
            Rata-rata Pengeluaran ({period === 'bulanan' ? 'per bulan' : 'per minggu'}):{' '}
          </span>
          <strong className="font-semibold text-[#0B1F3A]">
            {formatRupiah(averages.avgOut)}
          </strong>
        </div>
      </div>
    </section>
  );
}

interface CategoryDonutChartProps {
  transactions: Transaction[];
  activeMonth: string;
}

export function CategoryDonutChart({ transactions, activeMonth }: CategoryDonutChartProps) {
  const [hoveredCat, setHoveredCat] = useState<CategoryId | null>(null);

  const breakdown = useMemo(() => {
    const totals = new Map<CategoryId, number>();
    for (const cat of EXPENSE_CATEGORIES) {
      totals.set(cat, 0);
    }
    const monthExpenses = transactions.filter(
      (t) => t.type === 'pengeluaran' && getMonthKey(t.date) === activeMonth
    );
    let grandTotal = 0;
    for (const tx of monthExpenses) {
      totals.set(tx.category, (totals.get(tx.category) ?? 0) + tx.amount);
      grandTotal += tx.amount;
    }

    const items = EXPENSE_CATEGORIES.map((catId) => {
      const amount = totals.get(catId) ?? 0;
      const pct = grandTotal > 0 ? (amount / grandTotal) * 100 : 0;
      return {
        ...CATEGORIES[catId],
        amount,
        pct,
      };
    })
      .filter((item) => item.amount > 0)
      .sort((a, b) => b.amount - a.amount);

    return { items, grandTotal };
  }, [transactions, activeMonth]);

  const radius = 64;
  const strokeWidth = 22;
  const circumference = 2 * Math.PI * radius;

  let cumulativeOffset = 0;

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col h-full">
      <div>
        <h3 className="font-display text-base font-semibold text-[#0B1F3A]">
          Distribusi Pengeluaran Kategori
        </h3>
        <p className="mt-0.5 text-xs text-slate-500">
          Proporsi belanja · {formatBulanTahun(activeMonth)}
        </p>
      </div>

      {breakdown.grandTotal === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center py-12 text-center">
          <p className="text-sm font-medium text-slate-600">
            Belum ada pengeluaran di bulan ini
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Catat transaksi pengeluaran untuk melihat proporsi kategori.
          </p>
        </div>
      ) : (
        <div className="mt-6 flex flex-1 flex-col items-center justify-center gap-6 sm:flex-row lg:flex-col xl:flex-row">
          {/* SVG Donut */}
          <div className="relative h-44 w-44 shrink-0 flex items-center justify-center">
            <svg
              viewBox="0 0 180 180"
              className="h-full w-full -rotate-90"
              role="img"
              aria-label="Grafik lingkaran pengeluaran per kategori"
            >
              <circle
                cx="90"
                cy="90"
                r={radius}
                fill="none"
                stroke="#F1F5F9"
                strokeWidth={strokeWidth}
              />
              {breakdown.items.map((item) => {
                const dashLength = (item.pct / 100) * circumference;
                const dashOffset = -cumulativeOffset;
                cumulativeOffset += dashLength;
                const isDimmed = hoveredCat !== null && hoveredCat !== item.id;

                return (
                  <circle
                    key={item.id}
                    cx="90"
                    cy="90"
                    r={radius}
                    fill="none"
                    stroke={item.color}
                    strokeWidth={hoveredCat === item.id ? strokeWidth + 4 : strokeWidth}
                    strokeDasharray={`${Math.max(dashLength - 2, 1)} ${circumference}`}
                    strokeDashoffset={dashOffset}
                    className="transition-all duration-200 cursor-pointer"
                    style={{ opacity: isDimmed ? 0.35 : 1 }}
                    onMouseEnter={() => setHoveredCat(item.id)}
                    onMouseLeave={() => setHoveredCat(null)}
                  />
                );
              })}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-4">
              <span className="text-[11px] font-medium text-slate-500">
                {hoveredCat ? CATEGORIES[hoveredCat].label : 'Total Keluar'}
              </span>
              <span className="mt-0.5 font-display text-sm font-bold text-[#0B1F3A] tabular-nums">
                {hoveredCat
                  ? formatCompactRupiah(
                      breakdown.items.find((i) => i.id === hoveredCat)?.amount ?? 0
                    )
                  : formatCompactRupiah(breakdown.grandTotal)}
              </span>
            </div>
          </div>

          {/* Legend */}
          <ul className="w-full space-y-2 flex-1">
            {breakdown.items.map((item) => (
              <li
                key={item.id}
                onMouseEnter={() => setHoveredCat(item.id)}
                onMouseLeave={() => setHoveredCat(null)}
                className={`flex items-center justify-between gap-2 rounded-md px-2 py-1.5 text-xs transition-colors cursor-default ${
                  hoveredCat === item.id ? 'bg-slate-50' : ''
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="h-2.5 w-2.5 rounded-sm shrink-0"
                    style={{ backgroundColor: item.color }}
                    aria-hidden="true"
                  />
                  <span className="font-medium text-slate-700 truncate">
                    {item.label}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0 tabular-nums">
                  <span className="font-semibold text-[#0B1F3A]">
                    {formatRupiah(item.amount)}
                  </span>
                  <span className="w-10 text-right text-slate-400">
                    {item.pct.toFixed(0)}%
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

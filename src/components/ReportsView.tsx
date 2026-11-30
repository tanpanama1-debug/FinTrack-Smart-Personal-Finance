import { useMemo, useState } from 'react';
import { Download, FileText, Presentation, Printer } from 'lucide-react';
import { BudgetMap, Transaction } from '../types/finance';
import {
  CATEGORIES,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  formatBulanTahun,
  formatRupiah,
  getMonthKey,
} from '../utils/format';
import {
  generateDocxBlob,
  generatePptxBlob,
  triggerBlobDownload,
} from '../utils/reportGenerator';

interface ReportsViewProps {
  transactions: Transaction[];
  budgets: BudgetMap;
  activeMonth: string;
}

export function ReportsView({
  transactions,
  budgets,
  activeMonth,
}: ReportsViewProps) {
  const [nama, setNama] = useState('');
  const [nim, setNim] = useState('');
  const [kelas, setKelas] = useState('');
  const [downloadingDocx, setDownloadingDocx] = useState(false);
  const [downloadingPptx, setDownloadingPptx] = useState(false);
  const [downloadStatus, setDownloadStatus] = useState('');

  const handleDownloadDocx = async () => {
    try {
      setDownloadingDocx(true);
      setDownloadStatus('Menyiapkan file Word (.docx)...');
      const blob = await generateDocxBlob({ nama, nim, kelas });
      triggerBlobDownload(blob, 'Laporan_Tugas_FinTrack.docx');
      setDownloadStatus('File Laporan_Tugas_FinTrack.docx berhasil dibuat dan diunduh.');
    } catch (err) {
      console.error('Gagal membuat file .docx:', err);
      setDownloadStatus('Gagal membuat file .docx. Silakan coba lagi.');
    } finally {
      setDownloadingDocx(false);
    }
  };

  const handleDownloadPptx = async () => {
    try {
      setDownloadingPptx(true);
      setDownloadStatus('Menyiapkan file PowerPoint (.pptx)...');
      const blob = await generatePptxBlob({ nama, nim, kelas });
      triggerBlobDownload(blob, 'Presentasi_Tugas_FinTrack.pptx');
      setDownloadStatus('File Presentasi_Tugas_FinTrack.pptx berhasil dibuat dan diunduh.');
    } catch (err) {
      console.error('Gagal membuat file .pptx:', err);
      setDownloadStatus('Gagal membuat file .pptx. Silakan coba lagi.');
    } finally {
      setDownloadingPptx(false);
    }
  };

  const report = useMemo(() => {
    const monthTx = transactions.filter((t) => getMonthKey(t.date) === activeMonth);

    const incomeRows = INCOME_CATEGORIES.map((catId) => {
      const items = monthTx.filter(
        (t) => t.type === 'pemasukan' && t.category === catId
      );
      const total = items.reduce((sum, t) => sum + t.amount, 0);
      return {
        catId,
        label: CATEGORIES[catId].label,
        count: items.length,
        total,
      };
    });

    const expenseRows = EXPENSE_CATEGORIES.map((catId) => {
      const items = monthTx.filter(
        (t) => t.type === 'pengeluaran' && t.category === catId
      );
      const total = items.reduce((sum, t) => sum + t.amount, 0);
      const budget = budgets[catId] ?? 0;
      const variance = budget - total;
      return {
        catId,
        label: CATEGORIES[catId].label,
        count: items.length,
        total,
        budget,
        variance,
      };
    });

    const totalIncome = incomeRows.reduce((s, r) => s + r.total, 0);
    const totalExpense = expenseRows.reduce((s, r) => s + r.total, 0);
    const totalBudget = expenseRows.reduce((s, r) => s + r.budget, 0);
    const netSurplus = totalIncome - totalExpense;
    const savingsRate = totalIncome > 0 ? (netSurplus / totalIncome) * 100 : 0;
    const budgetEfficiency = totalBudget - totalExpense;

    return {
      monthTx,
      incomeRows,
      expenseRows,
      totalIncome,
      totalExpense,
      totalBudget,
      netSurplus,
      savingsRate,
      budgetEfficiency,
    };
  }, [transactions, budgets, activeMonth]);

  const handleDownloadCsv = () => {
    const header = ['Tanggal', 'Jenis', 'Kategori', 'Keterangan', 'Nominal (Rp)'];
    const rows = [...report.monthTx]
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((tx) => [
        tx.date,
        tx.type === 'pemasukan' ? 'Pemasukan' : 'Pengeluaran',
        CATEGORIES[tx.category].label,
        `"${tx.description.replace(/"/g, '""')}"`,
        String(tx.amount),
      ]);

    const summaryRows = [
      [],
      ['Ringkasan Laporan', formatBulanTahun(activeMonth)],
      ['Total Pemasukan', String(report.totalIncome)],
      ['Total Pengeluaran', String(report.totalExpense)],
      ['Surplus / Defisit Bersih', String(report.netSurplus)],
    ];

    const csvContent =
      '\uFEFF' +
      [header.join(','), ...rows.map((r) => r.join(',')), ...summaryRows.map((r) => r.join(','))].join(
        '\n'
      );

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `FinTrack-Laporan-${activeMonth}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
              Laporan Keuangan Bulanan
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Periode {formatBulanTahun(activeMonth)} · {report.monthTx.length} transaksi tercatat
            </p>
          </div>
          <div className="flex items-center gap-2.5 no-print">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <Printer className="h-4 w-4" />
              Cetak Laporan
            </button>
            <button
              type="button"
              onClick={handleDownloadCsv}
              className="inline-flex items-center gap-2 rounded-lg bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#122E54] transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="h-4 w-4" />
              Unduh CSV
            </button>
          </div>
        </div>

        {/* Executive Summary Strip */}
        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-4 tabular-nums">
          <div>
            <span className="text-xs text-slate-500">Total Pemasukan</span>
            <p className="mt-1 font-display text-lg font-bold text-[#059669]">
              {formatRupiah(report.totalIncome)}
            </p>
          </div>
          <div>
            <span className="text-xs text-slate-500">Total Pengeluaran</span>
            <p className="mt-1 font-display text-lg font-bold text-[#0B1F3A]">
              {formatRupiah(report.totalExpense)}
            </p>
          </div>
          <div>
            <span className="text-xs text-slate-500">Surplus / Defisit Bersih</span>
            <p
              className={`mt-1 font-display text-lg font-bold ${
                report.netSurplus >= 0 ? 'text-[#059669]' : 'text-rose-600'
              }`}
            >
              {formatRupiah(report.netSurplus, true)}
            </p>
          </div>
          <div>
            <span className="text-xs text-slate-500">Tingkat Tabungan</span>
            <p className="mt-1 font-display text-lg font-bold text-[#0B1F3A]">
              {report.savingsRate.toFixed(1)}%
            </p>
          </div>
        </div>
      </section>

      {/* Income Breakdown Table */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="border-b border-slate-200 px-6 py-4">
          <h3 className="font-display text-base font-semibold text-[#0B1F3A]">
            Rincian Pemasukan
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-500">
                <th className="py-3 pl-6 pr-4">Kategori Pemasukan</th>
                <th className="py-3 px-4 text-right">Jumlah Transaksi</th>
                <th className="py-3 px-4 text-right">Proporsi</th>
                <th className="py-3 pl-4 pr-6 text-right">Total Nominal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              {report.incomeRows.map((row) => {
                const share =
                  report.totalIncome > 0 ? (row.total / report.totalIncome) * 100 : 0;
                return (
                  <tr key={row.catId}>
                    <td className="py-3 pl-6 pr-4 font-medium text-[#0B1F3A]">
                      {row.label}
                    </td>
                    <td className="py-3 px-4 text-right text-slate-600">
                      {row.count}
                    </td>
                    <td className="py-3 px-4 text-right text-slate-600">
                      {share.toFixed(1)}%
                    </td>
                    <td className="py-3 pl-4 pr-6 text-right font-semibold text-[#059669]">
                      {formatRupiah(row.total)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t border-slate-200 bg-slate-50/50 font-bold text-[#0B1F3A] tabular-nums">
                <td className="py-3 pl-6 pr-4">Total Pemasukan</td>
                <td className="py-3 px-4 text-right">
                  {report.incomeRows.reduce((s, r) => s + r.count, 0)}
                </td>
                <td className="py-3 px-4 text-right">100%</td>
                <td className="py-3 pl-4 pr-6 text-right text-[#059669]">
                  {formatRupiah(report.totalIncome)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      {/* Expense vs Budget Variance Table */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="border-b border-slate-200 px-6 py-4">
          <h3 className="font-display text-base font-semibold text-[#0B1F3A]">
            Rincian Pengeluaran &amp; Realisasi Anggaran
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-500">
                <th className="py-3 pl-6 pr-4">Kategori Pengeluaran</th>
                <th className="py-3 px-4 text-right">Transaksi</th>
                <th className="py-3 px-4 text-right">Anggaran</th>
                <th className="py-3 px-4 text-right">Realisasi</th>
                <th className="py-3 pl-4 pr-6 text-right">Selisih Anggaran</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              {report.expenseRows.map((row) => (
                <tr key={row.catId}>
                  <td className="py-3 pl-6 pr-4 font-medium text-[#0B1F3A]">
                    {row.label}
                  </td>
                  <td className="py-3 px-4 text-right text-slate-600">
                    {row.count}
                  </td>
                  <td className="py-3 px-4 text-right text-slate-600">
                    {formatRupiah(row.budget)}
                  </td>
                  <td className="py-3 px-4 text-right font-semibold text-[#0B1F3A]">
                    {formatRupiah(row.total)}
                  </td>
                  <td
                    className={`py-3 pl-4 pr-6 text-right font-semibold ${
                      row.variance >= 0 ? 'text-[#059669]' : 'text-rose-600'
                    }`}
                  >
                    {row.variance >= 0
                      ? `+${formatRupiah(row.variance)}`
                      : formatRupiah(row.variance)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-slate-200 bg-slate-50/50 font-bold text-[#0B1F3A] tabular-nums">
                <td className="py-3 pl-6 pr-4">Total Pengeluaran</td>
                <td className="py-3 px-4 text-right">
                  {report.expenseRows.reduce((s, r) => s + r.count, 0)}
                </td>
                <td className="py-3 px-4 text-right">
                  {formatRupiah(report.totalBudget)}
                </td>
                <td className="py-3 px-4 text-right">
                  {formatRupiah(report.totalExpense)}
                </td>
                <td
                  className={`py-3 pl-4 pr-6 text-right ${
                    report.budgetEfficiency >= 0 ? 'text-[#059669]' : 'text-rose-600'
                  }`}
                >
                  {report.budgetEfficiency >= 0
                    ? `+${formatRupiah(report.budgetEfficiency)}`
                    : formatRupiah(report.budgetEfficiency)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      {/* Financial Management Summary */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h3 className="font-display text-base font-semibold text-[#0B1F3A]">
          Ringkasan Hasil Pengelolaan Keuangan
        </h3>
        <p className="mt-2 text-sm text-slate-600 leading-relaxed">
          Pada periode <strong className="text-[#0B1F3A]">{formatBulanTahun(activeMonth)}</strong>,
          total pemasukan tercatat sebesar{' '}
          <strong className="text-[#059669] tabular-nums">
            {formatRupiah(report.totalIncome)}
          </strong>{' '}
          dengan total pengeluaran sebesar{' '}
          <strong className="text-[#0B1F3A] tabular-nums">
            {formatRupiah(report.totalExpense)}
          </strong>
          . Hasil pengelolaan menghasilkan{' '}
          <strong
            className={`tabular-nums ${
              report.netSurplus >= 0 ? 'text-[#059669]' : 'text-rose-600'
            }`}
          >
            {report.netSurplus >= 0 ? 'surplus bersih ' : 'defisit bersih '}
            {formatRupiah(Math.abs(report.netSurplus))}
          </strong>{' '}
          (tingkat tabungan {report.savingsRate.toFixed(1)}%). Secara keseluruhan, realisasi belanja{' '}
          {report.budgetEfficiency >= 0
            ? `berada ${formatRupiah(report.budgetEfficiency)} di bawah total pagu anggaran bulanan.`
            : `melampaui total pagu anggaran bulanan sebesar ${formatRupiah(
                Math.abs(report.budgetEfficiency)
              )}.`}
        </p>
      </section>

      {/* Dokumen Laporan Tugas (.docx & .pptx) */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-5 no-print">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h3 className="font-display text-base font-semibold text-[#0B1F3A]">
              Dokumen Laporan Tugas (.docx &amp; .pptx)
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Isi identitas Anda (opsional, bisa juga diisi nanti di file) lalu klik tombol unduh untuk menghasilkan file Word (.docx) dan PowerPoint (.pptx).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleDownloadDocx}
              disabled={downloadingDocx}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-50 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
            >
              <FileText className="h-4 w-4 text-[#0B1F3A]" />
              {downloadingDocx ? 'Menyiapkan .docx...' : 'Unduh Laporan (.docx)'}
            </button>
            <button
              type="button"
              onClick={handleDownloadPptx}
              disabled={downloadingPptx}
              className="inline-flex items-center gap-2 rounded-lg bg-[#10B981] px-4 py-2 text-xs font-bold text-[#071426] hover:bg-[#059669] hover:text-white disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
            >
              <Presentation className="h-4 w-4" />
              {downloadingPptx ? 'Menyiapkan .pptx...' : 'Unduh Presentasi (.pptx)'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-3">
          <div>
            <label htmlFor="rpt-nama" className="block text-xs font-semibold text-slate-600 mb-1">
              Nama Lengkap
            </label>
            <input
              id="rpt-nama"
              type="text"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              placeholder="Contoh: Putri Atifa Nuraini"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-[#0B1F3A] placeholder:text-slate-400 focus:border-[#10B981] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="rpt-nim" className="block text-xs font-semibold text-slate-600 mb-1">
              NIM
            </label>
            <input
              id="rpt-nim"
              type="text"
              value={nim}
              onChange={(e) => setNim(e.target.value)}
              placeholder="Contoh: 1414425133"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-[#0B1F3A] placeholder:text-slate-400 focus:border-[#10B981] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="rpt-kelas" className="block text-xs font-semibold text-slate-600 mb-1">
              Kelas
            </label>
            <input
              id="rpt-kelas"
              type="text"
              value={kelas}
              onChange={(e) => setKelas(e.target.value)}
              placeholder="Contoh: D"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-[#0B1F3A] placeholder:text-slate-400 focus:border-[#10B981] focus:outline-none"
            />
          </div>
        </div>

        {downloadStatus && (
          <p
            className={`text-xs font-medium ${
              downloadStatus.startsWith('Gagal') ? 'text-rose-600' : 'text-[#059669]'
            }`}
            role="status"
          >
            {downloadStatus}
          </p>
        )}
      </section>
    </div>
  );
}

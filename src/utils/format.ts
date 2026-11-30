import { CategoryId, CategoryMeta, ExpenseCategoryId } from '../types/finance';

export const CATEGORIES: Record<CategoryId, CategoryMeta> = {
  makanan: {
    id: 'makanan',
    label: 'Makanan',
    type: 'pengeluaran',
    color: '#0B1F3A',
    tintBg: 'bg-[#0B1F3A]/8 text-[#0B1F3A]',
    description: 'Konsumsi harian, bahan makanan, kopi, dan makan di luar',
  },
  transportasi: {
    id: 'transportasi',
    label: 'Transportasi',
    type: 'pengeluaran',
    color: '#10B981',
    tintBg: 'bg-[#10B981]/12 text-[#047857]',
    description: 'BBM, KRL/MRT, ojek online, parkir, dan tol',
  },
  pendidikan: {
    id: 'pendidikan',
    label: 'Pendidikan',
    type: 'pengeluaran',
    color: '#2563EB',
    tintBg: 'bg-[#2563EB]/10 text-[#1D4ED8]',
    description: 'Kursus, buku, seminar, dan perlengkapan belajar',
  },
  kesehatan: {
    id: 'kesehatan',
    label: 'Kesehatan',
    type: 'pengeluaran',
    color: '#0D9488',
    tintBg: 'bg-[#0D9488]/10 text-[#0F766E]',
    description: 'Obat, vitamin, pemeriksaan medis, dan olahraga',
  },
  belanja: {
    id: 'belanja',
    label: 'Belanja',
    type: 'pengeluaran',
    color: '#D97706',
    tintBg: 'bg-[#D97706]/12 text-[#B45309]',
    description: 'Kebutuhan rumah tangga, pakaian, dan elektronik',
  },
  hiburan: {
    id: 'hiburan',
    label: 'Hiburan',
    type: 'pengeluaran',
    color: '#6366F1',
    tintBg: 'bg-[#6366F1]/10 text-[#4338CA]',
    description: 'Langganan streaming, bioskop, dan rekreasi akhir pekan',
  },
  gaji: {
    id: 'gaji',
    label: 'Gaji',
    type: 'pemasukan',
    color: '#059669',
    tintBg: 'bg-[#10B981]/12 text-[#047857]',
    description: 'Penghasilan tetap bulanan dan tunjangan kerja',
  },
  pendapatan_lainnya: {
    id: 'pendapatan_lainnya',
    label: 'Pendapatan Lainnya',
    type: 'pemasukan',
    color: '#0284C7',
    tintBg: 'bg-[#0284C7]/10 text-[#0369A1]',
    description: 'Proyek lepas, dividen investasi, bonus, atau pengembalian dana',
  },
};

export const EXPENSE_CATEGORIES: ExpenseCategoryId[] = [
  'makanan',
  'transportasi',
  'pendidikan',
  'kesehatan',
  'belanja',
  'hiburan',
];

export const INCOME_CATEGORIES: CategoryId[] = ['gaji', 'pendapatan_lainnya'];

export function formatRupiah(amount: number, showSign = false): string {
  const abs = Math.abs(Math.round(amount));
  const formatted = new Intl.NumberFormat('id-ID').format(abs);
  if (amount < 0) return `-Rp ${formatted}`;
  if (showSign && amount > 0) return `+Rp ${formatted}`;
  return `Rp ${formatted}`;
}

export function formatCompactRupiah(amount: number): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  if (abs >= 1_000_000_000) {
    return `${sign}Rp ${(abs / 1_000_000_000).toFixed(1).replace('.', ',')} M`;
  }
  if (abs >= 1_000_000) {
    const val = abs / 1_000_000;
    return `${sign}Rp ${(Number.isInteger(val) ? val.toString() : val.toFixed(1).replace('.', ','))} jt`;
  }
  if (abs >= 1_000) {
    return `${sign}Rp ${Math.round(abs / 1_000)} rb`;
  }
  return `${sign}Rp ${abs}`;
}

const BULAN_INDO = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const BULAN_SINGKAT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

export function formatTanggal(dateStr: string, short = false): string {
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const [y, m, d] = parts;
  const monthIdx = parseInt(m, 10) - 1;
  const monthName = (short ? BULAN_SINGKAT : BULAN_INDO)[monthIdx] ?? m;
  return `${parseInt(d, 10)} ${monthName} ${y}`;
}

export function formatBulanTahun(monthKey: string, short = false): string {
  const [y, m] = monthKey.split('-');
  const monthIdx = parseInt(m, 10) - 1;
  const monthName = (short ? BULAN_SINGKAT : BULAN_INDO)[monthIdx] ?? m;
  return `${monthName} ${y}`;
}

export function getMonthKey(dateStr: string): string {
  return dateStr.slice(0, 7);
}

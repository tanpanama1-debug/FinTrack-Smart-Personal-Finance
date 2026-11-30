import { BudgetMap, Transaction } from '../types/finance';

export const STORAGE_KEYS = {
  transactions: 'fintrack_transactions_v1',
  budgets: 'fintrack_budgets_v1',
};

export const INITIAL_BUDGETS: BudgetMap = {
  makanan: 3000000,
  transportasi: 1400000,
  pendidikan: 1500000,
  kesehatan: 1200000,
  belanja: 2200000,
  hiburan: 1300000,
};

export const INITIAL_TRANSACTIONS: Transaction[] = [
  // November 2026 (Bulan Aktif)
  {
    id: 'sim-nov-01',
    type: 'pemasukan',
    amount: 12500000,
    category: 'gaji',
    date: '2026-11-01',
    description: 'Gaji Pokok & Tunjangan Bulanan',
    createdAt: '2026-11-01T08:30:00Z',
  },
  {
    id: 'sim-nov-02',
    type: 'pengeluaran',
    amount: 645000,
    category: 'makanan',
    date: '2026-11-03',
    description: 'Belanja bahan makanan mingguan & buah segar',
    createdAt: '2026-11-03T17:15:00Z',
  },
  {
    id: 'sim-nov-03',
    type: 'pengeluaran',
    amount: 320000,
    category: 'transportasi',
    date: '2026-11-04',
    description: 'Isi saldo KRL/MRT & BBM kendaraan',
    createdAt: '2026-11-04T09:10:00Z',
  },
  {
    id: 'sim-nov-04',
    type: 'pengeluaran',
    amount: 850000,
    category: 'pendidikan',
    date: '2026-11-06',
    description: 'Langganan platform kursus analisis data',
    createdAt: '2026-11-06T14:20:00Z',
  },
  {
    id: 'sim-nov-05',
    type: 'pengeluaran',
    amount: 1180000,
    category: 'belanja',
    date: '2026-11-08',
    description: 'Perlengkapan rumah tangga & kebutuhan dapur',
    createdAt: '2026-11-08T16:40:00Z',
  },
  {
    id: 'sim-nov-06',
    type: 'pengeluaran',
    amount: 475000,
    category: 'makanan',
    date: '2026-11-10',
    description: 'Makan siang kerja & kopi mingguan',
    createdAt: '2026-11-10T12:45:00Z',
  },
  {
    id: 'sim-nov-07',
    type: 'pemasukan',
    amount: 2750000,
    category: 'pendapatan_lainnya',
    date: '2026-11-12',
    description: 'Imbal jasa proyek desain UI lepas',
    createdAt: '2026-11-12T15:00:00Z',
  },
  {
    id: 'sim-nov-08',
    type: 'pengeluaran',
    amount: 420000,
    category: 'kesehatan',
    date: '2026-11-14',
    description: 'Vitamin harian & keanggotaan pusat kebugaran',
    createdAt: '2026-11-14T10:30:00Z',
  },
  {
    id: 'sim-nov-09',
    type: 'pengeluaran',
    amount: 345000,
    category: 'hiburan',
    date: '2026-11-15',
    description: 'Tiket bioskop & paket streaming keluarga',
    createdAt: '2026-11-15T19:20:00Z',
  },
  {
    id: 'sim-nov-10',
    type: 'pengeluaran',
    amount: 790000,
    category: 'makanan',
    date: '2026-11-17',
    description: 'Belanja grosir sembako & makan malam keluarga',
    createdAt: '2026-11-17T18:50:00Z',
  },
  {
    id: 'sim-nov-11',
    type: 'pengeluaran',
    amount: 410000,
    category: 'transportasi',
    date: '2026-11-19',
    description: 'Transportasi daring & tarif tol antar kota',
    createdAt: '2026-11-19T11:15:00Z',
  },
  {
    id: 'sim-nov-12',
    type: 'pengeluaran',
    amount: 960000,
    category: 'belanja',
    date: '2026-11-21',
    description: 'Sepatu kerja & aksesori meja kerja',
    createdAt: '2026-11-21T15:35:00Z',
  },
  {
    id: 'sim-nov-13',
    type: 'pengeluaran',
    amount: 265000,
    category: 'pendidikan',
    date: '2026-11-23',
    description: 'Pembelian dua buku referensi manajemen produk',
    createdAt: '2026-11-23T13:10:00Z',
  },
  {
    id: 'sim-nov-14',
    type: 'pengeluaran',
    amount: 690000,
    category: 'makanan',
    date: '2026-11-25',
    description: 'Konsumsi mingguan & katering makan siang',
    createdAt: '2026-11-25T12:15:00Z',
  },
  {
    id: 'sim-nov-15',
    type: 'pengeluaran',
    amount: 315000,
    category: 'kesehatan',
    date: '2026-11-26',
    description: 'Konsultasi dokter gigi rutin',
    createdAt: '2026-11-26T16:00:00Z',
  },
  {
    id: 'sim-nov-16',
    type: 'pengeluaran',
    amount: 485000,
    category: 'hiburan',
    date: '2026-11-28',
    description: 'Kunjungan pameran seni & rekreasi akhir pekan',
    createdAt: '2026-11-28T17:45:00Z',
  },
  {
    id: 'sim-nov-17',
    type: 'pengeluaran',
    amount: 285000,
    category: 'transportasi',
    date: '2026-11-29',
    description: 'Pengisian bahan bakar & cuci kendaraan',
    createdAt: '2026-11-29T10:20:00Z',
  },
  {
    id: 'sim-nov-18',
    type: 'pengeluaran',
    amount: 210000,
    category: 'makanan',
    date: '2026-11-30',
    description: 'Sarapan & keperluan pantry kantor rumah',
    createdAt: '2026-11-30T08:45:00Z',
  },

  // Oktober 2026
  {
    id: 'sim-oct-01',
    type: 'pemasukan',
    amount: 12500000,
    category: 'gaji',
    date: '2026-10-01',
    description: 'Gaji Pokok & Tunjangan Bulanan',
    createdAt: '2026-10-01T08:30:00Z',
  },
  {
    id: 'sim-oct-02',
    type: 'pemasukan',
    amount: 1850000,
    category: 'pendapatan_lainnya',
    date: '2026-10-14',
    description: 'Dividen reksa dana & konsultasi singkat',
    createdAt: '2026-10-14T11:00:00Z',
  },
  {
    id: 'sim-oct-03',
    type: 'pengeluaran',
    amount: 2680000,
    category: 'makanan',
    date: '2026-10-18',
    description: 'Total konsumsi & belanja bahan makanan Oktober',
    createdAt: '2026-10-18T19:00:00Z',
  },
  {
    id: 'sim-oct-04',
    type: 'pengeluaran',
    amount: 1120000,
    category: 'transportasi',
    date: '2026-10-20',
    description: 'Komuter harian & perjalanan dinas lokal',
    createdAt: '2026-10-20T09:00:00Z',
  },
  {
    id: 'sim-oct-05',
    type: 'pengeluaran',
    amount: 1950000,
    category: 'belanja',
    date: '2026-10-22',
    description: 'Peralatan elektronik kerja & kebutuhan rumah',
    createdAt: '2026-10-22T15:30:00Z',
  },
  {
    id: 'sim-oct-06',
    type: 'pengeluaran',
    amount: 980000,
    category: 'pendidikan',
    date: '2026-10-24',
    description: 'Lokakarya produktivitas & materi belajar',
    createdAt: '2026-10-24T13:00:00Z',
  },
  {
    id: 'sim-oct-07',
    type: 'pengeluaran',
    amount: 640000,
    category: 'kesehatan',
    date: '2026-10-26',
    description: 'Cek laboratorium rutin & suplemen',
    createdAt: '2026-10-26T10:15:00Z',
  },
  {
    id: 'sim-oct-08',
    type: 'pengeluaran',
    amount: 790000,
    category: 'hiburan',
    date: '2026-10-29',
    description: 'Rekreasi akhir pekan & langganan digital',
    createdAt: '2026-10-29T20:00:00Z',
  },

  // September 2026
  {
    id: 'sim-sep-01',
    type: 'pemasukan',
    amount: 12500000,
    category: 'gaji',
    date: '2026-09-01',
    description: 'Gaji Pokok & Tunjangan Bulanan',
    createdAt: '2026-09-01T08:30:00Z',
  },
  {
    id: 'sim-sep-02',
    type: 'pemasukan',
    amount: 1400000,
    category: 'pendapatan_lainnya',
    date: '2026-09-16',
    description: 'Proyek audit aksesibilitas situs web',
    createdAt: '2026-09-16T14:00:00Z',
  },
  {
    id: 'sim-sep-03',
    type: 'pengeluaran',
    amount: 2540000,
    category: 'makanan',
    date: '2026-09-19',
    description: 'Belanja dapur & konsumsi harian September',
    createdAt: '2026-09-19T18:00:00Z',
  },
  {
    id: 'sim-sep-04',
    type: 'pengeluaran',
    amount: 1050000,
    category: 'transportasi',
    date: '2026-09-21',
    description: 'BBM & transportasi umum bulanan',
    createdAt: '2026-09-21T08:30:00Z',
  },
  {
    id: 'sim-sep-05',
    type: 'pengeluaran',
    amount: 1620000,
    category: 'belanja',
    date: '2026-09-24',
    description: 'Kebutuhan rumah tangga & pakaian kerja',
    createdAt: '2026-09-24T16:15:00Z',
  },
  {
    id: 'sim-sep-06',
    type: 'pengeluaran',
    amount: 750000,
    category: 'pendidikan',
    date: '2026-09-26',
    description: 'Sertifikasi daring & buku cetak',
    createdAt: '2026-09-26T11:30:00Z',
  },
  {
    id: 'sim-sep-07',
    type: 'pengeluaran',
    amount: 580000,
    category: 'kesehatan',
    date: '2026-09-28',
    description: 'Keanggotaan olahraga & obat ringan',
    createdAt: '2026-09-28T09:45:00Z',
  },
  {
    id: 'sim-sep-08',
    type: 'pengeluaran',
    amount: 680000,
    category: 'hiburan',
    date: '2026-09-29',
    description: 'Konser akustik & langganan hiburan',
    createdAt: '2026-09-29T21:00:00Z',
  },
];

export function loadTransactions(): Transaction[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.transactions);
    if (!raw) return INITIAL_TRANSACTIONS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
    return INITIAL_TRANSACTIONS;
  } catch {
    return INITIAL_TRANSACTIONS;
  }
}

export function saveTransactions(transactions: Transaction[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.transactions, JSON.stringify(transactions));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadBudgets(): BudgetMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.budgets);
    if (!raw) return INITIAL_BUDGETS;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      return { ...INITIAL_BUDGETS, ...parsed };
    }
    return INITIAL_BUDGETS;
  } catch {
    return INITIAL_BUDGETS;
  }
}

export function saveBudgets(budgets: BudgetMap): void {
  try {
    localStorage.setItem(STORAGE_KEYS.budgets, JSON.stringify(budgets));
  } catch {
    // Ignore storage quota errors
  }
}

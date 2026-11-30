export type TransactionType = 'pemasukan' | 'pengeluaran';

export type ExpenseCategoryId =
  | 'makanan'
  | 'transportasi'
  | 'pendidikan'
  | 'kesehatan'
  | 'belanja'
  | 'hiburan';

export type IncomeCategoryId = 'gaji' | 'pendapatan_lainnya';

export type CategoryId = ExpenseCategoryId | IncomeCategoryId;

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  type: TransactionType;
  color: string;
  tintBg: string;
  description: string;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: CategoryId;
  date: string; // YYYY-MM-DD
  description: string;
  createdAt: string;
}

export type BudgetMap = Record<ExpenseCategoryId, number>;

export type NavSection =
  | 'dashboard'
  | 'transaksi'
  | 'anggaran'
  | 'analisis'
  | 'laporan';

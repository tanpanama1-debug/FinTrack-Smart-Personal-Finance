import { FormEvent, useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { CategoryId, Transaction, TransactionType } from '../types/finance';
import {
  CATEGORIES,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  formatRupiah,
} from '../utils/format';
import { CategoryIcon } from './CategoryIcon';

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Omit<Transaction, 'id' | 'createdAt'>, existingId?: string) => void;
  editingTransaction?: Transaction | null;
  defaultDate: string;
}

const PRESET_AMOUNTS = [25000, 50000, 100000, 500000];

export function TransactionModal({
  isOpen,
  onClose,
  onSave,
  editingTransaction,
  defaultDate,
}: TransactionModalProps) {
  const [type, setType] = useState<TransactionType>('pengeluaran');
  const [amountStr, setAmountStr] = useState('');
  const [category, setCategory] = useState<CategoryId>('makanan');
  const [date, setDate] = useState(defaultDate);
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      if (editingTransaction) {
        setType(editingTransaction.type);
        setAmountStr(String(editingTransaction.amount));
        setCategory(editingTransaction.category);
        setDate(editingTransaction.date);
        setDescription(editingTransaction.description);
      } else {
        setType('pengeluaran');
        setAmountStr('');
        setCategory('makanan');
        setDate(defaultDate);
        setDescription('');
      }
      setError('');
    }
  }, [isOpen, editingTransaction, defaultDate]);

  if (!isOpen) return null;

  const availableCategories =
    type === 'pemasukan' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleTypeChange = (nextType: TransactionType) => {
    setType(nextType);
    const validList =
      nextType === 'pemasukan' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    if (!validList.includes(category)) {
      setCategory(validList[0]);
    }
  };

  const parsedAmount = parseInt(amountStr.replace(/\D/g, ''), 10) || 0;

  const handleAddPreset = (preset: number) => {
    setAmountStr(String(parsedAmount + preset));
    setError('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (parsedAmount <= 0) {
      setError('Masukkan nominal transaksi lebih dari Rp 0.');
      return;
    }
    if (!date) {
      setError('Pilih tanggal transaksi terlebih dahulu.');
      return;
    }
    const finalDescription =
      description.trim() || `${CATEGORIES[category].label}`;

    onSave(
      {
        type,
        amount: parsedAmount,
        category,
        date,
        description: finalDescription,
      },
      editingTransaction?.id
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#071426]/60 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tx-modal-title"
    >
      <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white shadow-xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 id="tx-modal-title" className="font-display text-lg font-bold text-[#0B1F3A]">
              {editingTransaction ? 'Ubah Transaksi' : 'Tambah Transaksi'}
            </h2>
            <p className="text-xs text-slate-500">
              Catat pemasukan atau pengeluaran dalam hitungan detik
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-[#0B1F3A] transition-colors"
            aria-label="Tutup formulir transaksi"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* 1. Jenis Transaksi */}
          <div className="grid grid-cols-2 gap-2 rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => handleTypeChange('pengeluaran')}
              className={`rounded-md py-2 text-sm font-medium transition-colors ${
                type === 'pengeluaran'
                  ? 'bg-[#0B1F3A] text-white font-semibold'
                  : 'text-slate-600 hover:text-[#0B1F3A]'
              }`}
            >
              Pengeluaran
            </button>
            <button
              type="button"
              onClick={() => handleTypeChange('pemasukan')}
              className={`rounded-md py-2 text-sm font-medium transition-colors ${
                type === 'pemasukan'
                  ? 'bg-[#10B981] text-[#071426] font-semibold'
                  : 'text-slate-600 hover:text-[#0B1F3A]'
              }`}
            >
              Pemasukan
            </button>
          </div>

          {/* 2. Nominal */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="tx-amount" className="text-xs font-semibold text-slate-700">
                Nominal
              </label>
              {parsedAmount > 0 && (
                <button
                  type="button"
                  onClick={() => setAmountStr('')}
                  className="text-xs font-medium text-slate-400 hover:text-rose-600"
                >
                  Hapus nominal
                </button>
              )}
            </div>
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-base font-bold text-slate-400">
                Rp
              </span>
              <input
                id="tx-amount"
                type="text"
                inputMode="numeric"
                value={
                  parsedAmount > 0
                    ? new Intl.NumberFormat('id-ID').format(parsedAmount)
                    : ''
                }
                onChange={(e) => {
                  const digits = e.target.value.replace(/\D/g, '');
                  setAmountStr(digits);
                  setError('');
                }}
                placeholder="0"
                className="w-full rounded-lg border border-slate-300 py-3 pl-12 pr-4 text-xl font-bold text-[#0B1F3A] tabular-nums placeholder:text-slate-300 focus:border-[#10B981] focus:outline-none focus:ring-2 focus:ring-[#10B981]/20"
                autoFocus
              />
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {PRESET_AMOUNTS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handleAddPreset(preset)}
                    className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-slate-300 hover:bg-slate-100 tabular-nums transition-colors"
                  >
                    +{preset / 1000}rb
                  </button>
                ))}
              </div>
              {parsedAmount > 0 && (
                <span className="text-xs font-semibold text-[#059669] tabular-nums">
                  {formatRupiah(parsedAmount)}
                </span>
              )}
            </div>
          </div>

          {/* 3. Kategori (1-Click Visual Grid) */}
          <div>
            <span className="block text-xs font-semibold text-slate-700 mb-2">
              Pilih Kategori
            </span>
            <div
              className={`grid gap-2 ${
                availableCategories.length === 2 ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3'
              }`}
            >
              {availableCategories.map((catId) => {
                const cat = CATEGORIES[catId];
                const isSelected = category === catId;
                return (
                  <button
                    key={catId}
                    type="button"
                    onClick={() => setCategory(catId)}
                    className={`flex items-center gap-2.5 rounded-lg border px-3 py-2.5 text-left text-xs font-medium transition-colors ${
                      isSelected
                        ? 'border-[#0B1F3A] bg-[#0B1F3A]/5 text-[#0B1F3A] font-semibold'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md ${cat.tintBg}`}
                    >
                      <CategoryIcon category={catId} className="h-3.5 w-3.5" />
                    </span>
                    <span className="truncate">{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Tanggal & Keterangan */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-5">
            <div className="sm:col-span-2">
              <label htmlFor="tx-date" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Tanggal
              </label>
              <input
                id="tx-date"
                type="date"
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  setError('');
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B1F3A] tabular-nums focus:border-[#10B981] focus:outline-none focus:ring-2 focus:ring-[#10B981]/20"
              />
            </div>

            <div className="sm:col-span-3">
              <label htmlFor="tx-desc" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Keterangan <span className="font-normal text-slate-400">(opsional)</span>
              </label>
              <input
                id="tx-desc"
                type="text"
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  setError('');
                }}
                placeholder={`Contoh: ${CATEGORIES[category].label}`}
                maxLength={120}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0B1F3A] placeholder:text-slate-400 focus:border-[#10B981] focus:outline-none focus:ring-2 focus:ring-[#10B981]/20"
              />
            </div>
          </div>

          {error && (
            <p className="rounded-lg bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700" role="alert">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#10B981] px-5 py-2 text-sm font-bold text-[#071426] hover:bg-[#059669] hover:text-white transition-colors"
            >
              {editingTransaction ? 'Simpan Perubahan' : 'Simpan Transaksi'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

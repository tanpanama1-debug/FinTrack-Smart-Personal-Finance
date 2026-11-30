import {
  LayoutDashboard,
  ArrowLeftRight,
  Wallet,
  TrendingUp,
  FileSpreadsheet,
  RotateCcw,
  X,
} from 'lucide-react';
import { NavSection } from '../types/finance';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  isOpen: boolean;
  onClose: () => void;
  onResetSimulation: () => void;
  transactionCount: number;
}

const NAV_ITEMS: { id: NavSection; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'transaksi', label: 'Transaksi', icon: ArrowLeftRight },
  { id: 'anggaran', label: 'Anggaran', icon: Wallet },
  { id: 'analisis', label: 'Analisis Keuangan', icon: TrendingUp },
  { id: 'laporan', label: 'Laporan Keuangan', icon: FileSpreadsheet },
];

export function Sidebar({
  activeSection,
  onSelectSection,
  isOpen,
  onClose,
  onResetSimulation,
  transactionCount,
}: SidebarProps) {
  const handleSelect = (id: NavSection) => {
    onSelectSection(id);
    onClose();
  };

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#071426]/60 backdrop-blur-[1px] lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-[#0B1F3A] text-white transition-transform duration-200 ease-out lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Navigasi utama"
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between px-6 py-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#10B981] text-[#071426] font-display font-bold text-lg shrink-0">
              FT
            </div>
            <div className="min-w-0">
              <span className="block font-display text-base font-bold tracking-tight text-white whitespace-nowrap">
                FinTrack
              </span>
              <span className="block text-xs text-slate-300 whitespace-nowrap">
                Smart Personal Finance
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-300 hover:bg-white/10 hover:text-white lg:hidden focus-visible:outline-2 focus-visible:outline-[#10B981]"
            aria-label="Tutup menu navigasi"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#10B981] ${
                  isActive
                    ? 'bg-[#10B981] text-[#071426] font-semibold'
                    : 'text-slate-200 hover:bg-white/8 hover:text-white'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive ? 'text-[#071426]' : 'text-slate-300'
                  }`}
                  aria-hidden="true"
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Simulation Mode Info & Reset */}
        <div className="border-t border-white/10 p-4 space-y-3">
          <div className="rounded-lg bg-white/5 px-3.5 py-3 text-xs text-slate-300 leading-relaxed">
            <p className="font-semibold text-white">Mode Simulasi Lokal</p>
            <p className="mt-1 text-slate-300">
              Data awal merupakan data simulasi ({transactionCount} catatan) dan disimpan otomatis di perangkat Anda.
            </p>
          </div>
          <button
            type="button"
            onClick={onResetSimulation}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-white/10 hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-[#10B981]"
          >
            <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="whitespace-nowrap">Reset Data Simulasi</span>
          </button>
        </div>
      </aside>
    </>
  );
}

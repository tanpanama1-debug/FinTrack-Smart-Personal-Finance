// Generates crisp 1200x760 PNG data URLs from pure SVG mockups of FinTrack Design 1 & Design 2
// so PPTX slides always contain accurate, high-resolution visual previews.

function createFallbackPngDataUrl(width = 1200, height = 760): string {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = '#0B1F3A';
    ctx.fillRect(0, 0, 220, height);
    ctx.fillStyle = '#10B981';
    ctx.fillRect(220, 0, width - 220, 6);
    ctx.fillStyle = '#0B1F3A';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('FinTrack – Smart Personal Finance', 260, 120);
  }
  return canvas.toDataURL('image/png');
}

function svgToPngDataUrl(svgString: string, width = 1200, height = 760): Promise<string> {
  const safeSvg = svgString.replace(
    /&(?!amp;|lt;|gt;|quot;|apos;|#\d+;|#x[\da-fA-F]+;)/g,
    '&amp;'
  );
  return new Promise((resolve) => {
    let settled = false;
    const svgBlob = new Blob([safeSvg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const finish = (dataUrl: string) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      URL.revokeObjectURL(url);
      resolve(dataUrl);
    };
    const timer = window.setTimeout(() => {
      finish(createFallbackPngDataUrl(width, height));
    }, 3000);

    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          finish(createFallbackPngDataUrl(width, height));
          return;
        }
        ctx.fillStyle = '#F8FAFC';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        finish(canvas.toDataURL('image/png'));
      } catch {
        finish(createFallbackPngDataUrl(width, height));
      }
    };
    img.onerror = () => {
      finish(createFallbackPngDataUrl(width, height));
    };
    img.src = url;
  });
}

function appShellSvg(activeNavIdx: number, headerTitle: string, bodyContent: string): string {
  const navItems = ['Dashboard', 'Transaksi', 'Anggaran', 'Analisis Keuangan', 'Laporan Keuangan'];
  const navMarkup = navItems
    .map((label, idx) => {
      const y = 132 + idx * 48;
      const active = idx === activeNavIdx;
      return `
        <rect x="18" y="${y}" width="184" height="38" rx="8" fill="${active ? '#10B981' : 'transparent'}" />
        <text x="36" y="${y + 24}" font-family="Segoe UI, Arial, sans-serif" font-size="14" font-weight="${active ? '700' : '500'}" fill="${active ? '#071426' : '#E2E8F0'}">${label}</text>
      `;
    })
    .join('');

  return `
    <svg xmlns="http://www.w3.org/2000/svg" width="1200" height="760" viewBox="0 0 1200 760">
      <rect width="1200" height="760" fill="#F8FAFC" />
      <!-- Left Navy Sidebar -->
      <rect x="0" y="0" width="220" height="760" fill="#0B1F3A" />
      <rect x="20" y="24" width="36" height="36" rx="8" fill="#10B981" />
      <text x="38" y="48" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="15" font-weight="800" fill="#071426">FT</text>
      <text x="68" y="40" font-family="Segoe UI, Arial, sans-serif" font-size="16" font-weight="700" fill="#FFFFFF">FinTrack</text>
      <text x="68" y="57" font-family="Segoe UI, Arial, sans-serif" font-size="11" fill="#94A3B8">Smart Personal Finance</text>
      <line x1="0" y1="84" x2="220" y2="84" stroke="#1E3A5F" stroke-width="1" />
      ${navMarkup}
      <!-- Sim Notice -->
      <rect x="18" y="655" width="184" height="76" rx="8" fill="#122E54" />
      <text x="30" y="678" font-family="Segoe UI, Arial, sans-serif" font-size="11" font-weight="700" fill="#FFFFFF">Mode Simulasi Lokal</text>
      <text x="30" y="698" font-family="Segoe UI, Arial, sans-serif" font-size="10" fill="#CBD5E1">Data awal simulasi tersimpan</text>
      <text x="30" y="713" font-family="Segoe UI, Arial, sans-serif" font-size="10" fill="#CBD5E1">otomatis di localStorage</text>

      <!-- Top Header -->
      <rect x="220" y="0" width="980" height="68" fill="#FFFFFF" />
      <line x1="220" y1="68" x2="1200" y2="68" stroke="#E2E8F0" stroke-width="1" />
      <text x="252" y="42" font-family="Segoe UI, Arial, sans-serif" font-size="20" font-weight="700" fill="#0B1F3A">${headerTitle}</text>
      <rect x="875" y="18" width="128" height="34" rx="8" fill="#F8FAFC" stroke="#E2E8F0" />
      <text x="939" y="40" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="12" font-weight="600" fill="#0B1F3A">November 2026</text>
      <rect x="1016" y="18" width="152" height="34" rx="8" fill="#10B981" />
      <text x="1092" y="40" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="12" font-weight="700" fill="#071426">+ Tambah Transaksi</text>

      ${bodyContent}
    </svg>
  `;
}

export interface SlideMockups {
  design1Dashboard: string;
  design1BudgetsTx: string;
  design2Summary: string;
  design2Charts: string;
  design2BudgetsDominant: string;
  design2HistoryAnalysis: string;
}

export async function generateAllSlideMockups(): Promise<SlideMockups> {
  // 1. Desain Pertama - Dashboard awal (belum ada % perubahan MoM & sekat bagian)
  const d1DashBody = `
    <!-- 4 KPI Cards (Desain Pertama - tanpa % perubahan MoM) -->
    <rect x="252" y="96" width="218" height="114" rx="10" fill="#FFFFFF" stroke="#E2E8F0" />
    <text x="270" y="122" font-family="Segoe UI, Arial, sans-serif" font-size="12" fill="#64748B">Total Saldo Saat Ini</text>
    <text x="270" y="158" font-family="Segoe UI, Arial, sans-serif" font-size="21" font-weight="700" fill="#0B1F3A">Rp 18.285.000</text>
    <text x="270" y="188" font-family="Segoe UI, Arial, sans-serif" font-size="11" fill="#059669">Arus kas Nov: +Rp 6.605.000</text>

    <rect x="486" y="96" width="218" height="114" rx="10" fill="#FFFFFF" stroke="#E2E8F0" />
    <text x="504" y="122" font-family="Segoe UI, Arial, sans-serif" font-size="12" fill="#64748B">Total Pemasukan</text>
    <text x="504" y="158" font-family="Segoe UI, Arial, sans-serif" font-size="21" font-weight="700" fill="#059669">Rp 15.250.000</text>
    <text x="504" y="188" font-family="Segoe UI, Arial, sans-serif" font-size="11" fill="#64748B">November 2026 · 2 transaksi</text>

    <rect x="720" y="96" width="218" height="114" rx="10" fill="#FFFFFF" stroke="#E2E8F0" />
    <text x="738" y="122" font-family="Segoe UI, Arial, sans-serif" font-size="12" fill="#64748B">Total Pengeluaran</text>
    <text x="738" y="158" font-family="Segoe UI, Arial, sans-serif" font-size="21" font-weight="700" fill="#0B1F3A">Rp 8.645.000</text>
    <text x="738" y="188" font-family="Segoe UI, Arial, sans-serif" font-size="11" fill="#64748B">56,7% dari pemasukan</text>

    <rect x="954" y="96" width="218" height="114" rx="10" fill="#FFFFFF" stroke="#E2E8F0" />
    <text x="972" y="122" font-family="Segoe UI, Arial, sans-serif" font-size="12" fill="#64748B">Sisa Anggaran Bulanan</text>
    <text x="972" y="158" font-family="Segoe UI, Arial, sans-serif" font-size="21" font-weight="700" fill="#0B1F3A">Rp 1.955.000</text>
    <rect x="972" y="178" width="180" height="6" rx="3" fill="#F1F5F9" />
    <rect x="972" y="178" width="146" height="6" rx="3" fill="#F59E0B" />

    <!-- Charts Row (Mingguan default) -->
    <rect x="252" y="232" width="528" height="260" rx="10" fill="#FFFFFF" stroke="#E2E8F0" />
    <text x="274" y="262" font-family="Segoe UI, Arial, sans-serif" font-size="15" font-weight="700" fill="#0B1F3A">Perbandingan Pemasukan &amp; Pengeluaran</text>
    <text x="274" y="280" font-family="Segoe UI, Arial, sans-serif" font-size="11" fill="#64748B">Distribusi mingguan · November 2026</text>
    <rect x="310" y="310" width="26" height="140" rx="4" fill="#10B981" />
    <rect x="342" y="420" width="26" height="30" rx="4" fill="#0B1F3A" />
    <rect x="415" y="410" width="26" height="40" rx="4" fill="#10B981" />
    <rect x="447" y="400" width="26" height="50" rx="4" fill="#0B1F3A" />
    <rect x="520" y="446" width="26" height="4" rx="2" fill="#10B981" />
    <rect x="552" y="414" width="26" height="36" rx="4" fill="#0B1F3A" />
    <rect x="625" y="446" width="26" height="4" rx="2" fill="#10B981" />
    <rect x="657" y="418" width="26" height="32" rx="4" fill="#0B1F3A" />
    <text x="339" y="472" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="11" fill="#64748B">M1</text>
    <text x="444" y="472" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="11" fill="#64748B">M2</text>
    <text x="549" y="472" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="11" fill="#64748B">M3</text>
    <text x="654" y="472" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="11" fill="#64748B">M4</text>

    <!-- Donut Chart -->
    <rect x="800" y="232" width="372" height="260" rx="10" fill="#FFFFFF" stroke="#E2E8F0" />
    <text x="822" y="262" font-family="Segoe UI, Arial, sans-serif" font-size="15" font-weight="700" fill="#0B1F3A">Pengeluaran per Kategori</text>
    <circle cx="905" cy="382" r="54" fill="none" stroke="#F1F5F9" stroke-width="22" />
    <circle cx="905" cy="382" r="54" fill="none" stroke="#0B1F3A" stroke-width="22" stroke-dasharray="110 340" transform="rotate(-90 905 382)" />
    <circle cx="905" cy="382" r="54" fill="none" stroke="#D97706" stroke-width="22" stroke-dasharray="84 340" stroke-dashoffset="-112" transform="rotate(-90 905 382)" />
    <circle cx="905" cy="382" r="54" fill="none" stroke="#2563EB" stroke-width="22" stroke-dasharray="48 340" stroke-dashoffset="-198" transform="rotate(-90 905 382)" />
    <circle cx="905" cy="382" r="54" fill="none" stroke="#10B981" stroke-width="22" stroke-dasharray="90 340" stroke-dashoffset="-248" transform="rotate(-90 905 382)" />
    <text x="905" y="378" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="11" fill="#64748B">Total</text>
    <text x="905" y="395" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="13" font-weight="700" fill="#0B1F3A">Rp 8,6 jt</text>
    <text x="995" y="346" font-family="Segoe UI, Arial, sans-serif" font-size="11" fill="#0B1F3A">■ Makanan (32%)</text>
    <text x="995" y="372" font-family="Segoe UI, Arial, sans-serif" font-size="11" fill="#0B1F3A">■ Belanja (25%)</text>
    <text x="995" y="398" font-family="Segoe UI, Arial, sans-serif" font-size="11" fill="#0B1F3A">■ Pendidikan (13%)</text>
    <text x="995" y="424" font-family="Segoe UI, Arial, sans-serif" font-size="11" fill="#0B1F3A">■ Transportasi (12%)</text>

    <!-- Bottom Mixed Row -->
    <rect x="252" y="512" width="420" height="218" rx="10" fill="#FFFFFF" stroke="#E2E8F0" />
    <text x="274" y="542" font-family="Segoe UI, Arial, sans-serif" font-size="14" font-weight="700" fill="#0B1F3A">Pemantauan Anggaran</text>
    <text x="274" y="576" font-family="Segoe UI, Arial, sans-serif" font-size="12" fill="#0B1F3A">Belanja · Rp 2.140.000 / Rp 2.200.000 (97%)</text>
    <rect x="274" y="586" width="370" height="7" rx="3" fill="#F1F5F9" />
    <rect x="274" y="586" width="358" height="7" rx="3" fill="#F59E0B" />
    <text x="274" y="622" font-family="Segoe UI, Arial, sans-serif" font-size="12" fill="#0B1F3A">Makanan · Rp 2.810.000 / Rp 3.000.000 (94%)</text>
    <rect x="274" y="632" width="370" height="7" rx="3" fill="#F1F5F9" />
    <rect x="274" y="632" width="345" height="7" rx="3" fill="#F59E0B" />
    <text x="274" y="668" font-family="Segoe UI, Arial, sans-serif" font-size="12" fill="#0B1F3A">Pendidikan · Rp 1.115.000 / Rp 1.500.000 (74%)</text>
    <rect x="274" y="678" width="370" height="7" rx="3" fill="#F1F5F9" />
    <rect x="274" y="678" width="274" height="7" rx="3" fill="#10B981" />

    <rect x="692" y="512" width="480" height="218" rx="10" fill="#FFFFFF" stroke="#E2E8F0" />
    <text x="714" y="542" font-family="Segoe UI, Arial, sans-serif" font-size="14" font-weight="700" fill="#0B1F3A">Transaksi Terbaru</text>
    <text x="714" y="578" font-family="Segoe UI, Arial, sans-serif" font-size="12" fill="#0B1F3A">Sarapan &amp; keperluan pantry</text>
    <text x="1146" y="578" text-anchor="end" font-family="Segoe UI, Arial, sans-serif" font-size="12" font-weight="700" fill="#0B1F3A">-Rp 210.000</text>
    <line x1="714" y1="594" x2="1146" y2="594" stroke="#F1F5F9" />
    <text x="714" y="618" font-family="Segoe UI, Arial, sans-serif" font-size="12" fill="#0B1F3A">Pengisian bahan bakar &amp; cuci</text>
    <text x="1146" y="618" text-anchor="end" font-family="Segoe UI, Arial, sans-serif" font-size="12" font-weight="700" fill="#0B1F3A">-Rp 285.000</text>
    <line x1="714" y1="634" x2="1146" y2="634" stroke="#F1F5F9" />
    <text x="714" y="658" font-family="Segoe UI, Arial, sans-serif" font-size="12" fill="#0B1F3A">Pameran seni &amp; rekreasi</text>
    <text x="1146" y="658" text-anchor="end" font-family="Segoe UI, Arial, sans-serif" font-size="12" font-weight="700" fill="#0B1F3A">-Rp 485.000</text>
    <line x1="714" y1="674" x2="1146" y2="674" stroke="#F1F5F9" />
    <text x="714" y="698" font-family="Segoe UI, Arial, sans-serif" font-size="12" fill="#0B1F3A">Imbal jasa proyek desain UI</text>
    <text x="1146" y="698" text-anchor="end" font-family="Segoe UI, Arial, sans-serif" font-size="12" font-weight="700" fill="#059669">+Rp 2.750.000</text>
  `;

  // 2. Desain Pertama - Transaksi & Anggaran awal
  const d1TxBody = `
    <rect x="252" y="96" width="920" height="128" rx="10" fill="#FFFFFF" stroke="#E2E8F0" />
    <text x="276" y="128" font-family="Segoe UI, Arial, sans-serif" font-size="15" font-weight="700" fill="#0B1F3A">Riwayat &amp; Filter Transaksi</text>
    <rect x="276" y="148" width="270" height="36" rx="8" fill="#F8FAFC" stroke="#CBD5E1" />
    <text x="292" y="170" font-family="Segoe UI, Arial, sans-serif" font-size="12" fill="#94A3B8">Cari keterangan, kategori, nominal...</text>
    <rect x="562" y="148" width="210" height="36" rx="8" fill="#F1F5F9" />
    <rect x="566" y="152" width="66" height="28" rx="6" fill="#FFFFFF" />
    <text x="599" y="170" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="11" font-weight="700" fill="#0B1F3A">Semua</text>
    <text x="668" y="170" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="11" fill="#64748B">Masuk</text>
    <text x="734" y="170" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="11" fill="#64748B">Keluar</text>
    <rect x="788" y="148" width="160" height="36" rx="8" fill="#FFFFFF" stroke="#CBD5E1" />
    <text x="804" y="170" font-family="Segoe UI, Arial, sans-serif" font-size="12" fill="#0B1F3A">Semua Kategori ▾</text>
    <rect x="962" y="148" width="188" height="36" rx="8" fill="#FFFFFF" stroke="#CBD5E1" />
    <text x="1056" y="170" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="11" fill="#64748B">01/11/2026 – 30/11/2026</text>

    <rect x="252" y="244" width="920" height="486" rx="10" fill="#FFFFFF" stroke="#E2E8F0" />
    <rect x="252" y="244" width="920" height="44" rx="10" fill="#F8FAFC" />
    <text x="278" y="271" font-family="Segoe UI, Arial, sans-serif" font-size="12" font-weight="700" fill="#64748B">Tanggal</text>
    <text x="410" y="271" font-family="Segoe UI, Arial, sans-serif" font-size="12" font-weight="700" fill="#64748B">Keterangan</text>
    <text x="730" y="271" font-family="Segoe UI, Arial, sans-serif" font-size="12" font-weight="700" fill="#64748B">Kategori</text>
    <text x="900" y="271" font-family="Segoe UI, Arial, sans-serif" font-size="12" font-weight="700" fill="#64748B">Jenis</text>
    <text x="1140" y="271" text-anchor="end" font-family="Segoe UI, Arial, sans-serif" font-size="12" font-weight="700" fill="#64748B">Nominal</text>

    ${[
      ['30 Nov 2026', 'Sarapan &amp; keperluan pantry kantor rumah', 'Makanan', 'Pengeluaran', '-Rp 210.000', false],
      ['29 Nov 2026', 'Pengisian bahan bakar &amp; cuci kendaraan', 'Transportasi', 'Pengeluaran', '-Rp 285.000', false],
      ['28 Nov 2026', 'Kunjungan pameran seni &amp; rekreasi', 'Hiburan', 'Pengeluaran', '-Rp 485.000', false],
      ['26 Nov 2026', 'Konsultasi dokter gigi rutin', 'Kesehatan', 'Pengeluaran', '-Rp 315.000', false],
      ['25 Nov 2026', 'Konsumsi mingguan &amp; katering makan siang', 'Makanan', 'Pengeluaran', '-Rp 690.000', false],
      ['21 Nov 2026', 'Sepatu kerja &amp; aksesori meja kerja', 'Belanja', 'Pengeluaran', '-Rp 960.000', false],
      ['12 Nov 2026', 'Imbal jasa proyek desain UI lepas', 'Pendapatan Lainnya', 'Pemasukan', '+Rp 2.750.000', true],
      ['01 Nov 2026', 'Gaji Pokok &amp; Tunjangan Bulanan', 'Gaji', 'Pemasukan', '+Rp 12.500.000', true],
    ]
      .map((r, i) => {
        const y = 324 + i * 50;
        return `
          <text x="278" y="${y}" font-family="Segoe UI, Arial, sans-serif" font-size="12" fill="#64748B">${r[0]}</text>
          <text x="410" y="${y}" font-family="Segoe UI, Arial, sans-serif" font-size="13" font-weight="600" fill="#0B1F3A">${r[1]}</text>
          <text x="730" y="${y}" font-family="Segoe UI, Arial, sans-serif" font-size="12" fill="#475569">${r[2]}</text>
          <text x="900" y="${y}" font-family="Segoe UI, Arial, sans-serif" font-size="12" font-weight="600" fill="${r[5] ? '#059669' : '#64748B'}">${r[3]}</text>
          <text x="1140" y="${y}" text-anchor="end" font-family="Segoe UI, Arial, sans-serif" font-size="13" font-weight="700" fill="${r[5] ? '#059669' : '#0B1F3A'}">${r[4]}</text>
          <line x1="276" y1="${y + 18}" x2="1146" y2="${y + 18}" stroke="#F1F5F9" />
        `;
      })
      .join('')}
  `;

  // 3. Desain Akhir - Bagian 01: Ringkasan Keuangan + Peringatan Anggaran + % Perubahan
  const d2SummaryBody = `
    <!-- Budget Warning Banner -->
    <rect x="252" y="92" width="920" height="58" rx="10" fill="#FFFBEB" stroke="#FCD34D" />
    <text x="280" y="116" font-family="Segoe UI, Arial, sans-serif" font-size="13" font-weight="700" fill="#0B1F3A">⚠ Peringatan Batas Anggaran · November 2026</text>
    <text x="280" y="136" font-family="Segoe UI, Arial, sans-serif" font-size="11" fill="#475569">Belanja (97% terpakai) · Makanan (94% terpakai)</text>
    <rect x="1032" y="106" width="118" height="30" rx="6" fill="#FFFFFF" stroke="#FCD34D" />
    <text x="1091" y="125" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="11" font-weight="700" fill="#0B1F3A">Tinjau Anggaran ›</text>

    <!-- Section 01 Title -->
    <text x="252" y="182" font-family="Segoe UI, Arial, sans-serif" font-size="16" font-weight="700" fill="#0B1F3A">01. Ringkasan Keuangan</text>
    <text x="252" y="200" font-family="Segoe UI, Arial, sans-serif" font-size="11" fill="#64748B">Posisi saldo dan perbandingan performa November 2026 terhadap Okt 2026</text>

    <!-- 4 Informative KPI Cards with MoM % -->
    <rect x="252" y="218" width="218" height="148" rx="10" fill="#FFFFFF" stroke="#E2E8F0" />
    <text x="270" y="244" font-family="Segoe UI, Arial, sans-serif" font-size="12" font-weight="600" fill="#64748B">Total Saldo Saat Ini</text>
    <text x="270" y="282" font-family="Segoe UI, Arial, sans-serif" font-size="21" font-weight="700" fill="#0B1F3A">Rp 18.285.000</text>
    <line x1="270" y1="322" x2="452" y2="322" stroke="#F1F5F9" />
    <text x="270" y="346" font-family="Segoe UI, Arial, sans-serif" font-size="11" fill="#64748B">Perubahan</text>
    <text x="452" y="346" text-anchor="end" font-family="Segoe UI, Arial, sans-serif" font-size="11" font-weight="700" fill="#059669">+56,5% vs Okt 2026</text>

    <rect x="486" y="218" width="218" height="148" rx="10" fill="#FFFFFF" stroke="#E2E8F0" />
    <text x="504" y="244" font-family="Segoe UI, Arial, sans-serif" font-size="12" font-weight="600" fill="#64748B">Total Pemasukan</text>
    <text x="504" y="282" font-family="Segoe UI, Arial, sans-serif" font-size="21" font-weight="700" fill="#059669">Rp 15.250.000</text>
    <text x="504" y="304" font-family="Segoe UI, Arial, sans-serif" font-size="11" fill="#64748B">2 transaksi masuk · Nov 2026</text>
    <line x1="504" y1="322" x2="686" y2="322" stroke="#F1F5F9" />
    <text x="504" y="346" font-family="Segoe UI, Arial, sans-serif" font-size="11" fill="#64748B">Vs bulan lalu</text>
    <text x="686" y="346" text-anchor="end" font-family="Segoe UI, Arial, sans-serif" font-size="11" font-weight="700" fill="#059669">+6,3% (+Rp 900 rb)</text>

    <rect x="720" y="218" width="218" height="148" rx="10" fill="#FFFFFF" stroke="#E2E8F0" />
    <text x="738" y="244" font-family="Segoe UI, Arial, sans-serif" font-size="12" font-weight="600" fill="#64748B">Total Pengeluaran</text>
    <text x="738" y="282" font-family="Segoe UI, Arial, sans-serif" font-size="21" font-weight="700" fill="#0B1F3A">Rp 8.645.000</text>
    <text x="738" y="304" font-family="Segoe UI, Arial, sans-serif" font-size="11" fill="#64748B">56,7% dari pemasukan bulan ini</text>
    <line x1="738" y1="322" x2="920" y2="322" stroke="#F1F5F9" />
    <text x="738" y="346" font-family="Segoe UI, Arial, sans-serif" font-size="11" fill="#64748B">Vs bulan lalu</text>
    <text x="920" y="346" text-anchor="end" font-family="Segoe UI, Arial, sans-serif" font-size="11" font-weight="700" fill="#D97706">+5,9% (+Rp 485 rb)</text>

    <rect x="954" y="218" width="218" height="148" rx="10" fill="#FFFFFF" stroke="#E2E8F0" />
    <text x="972" y="244" font-family="Segoe UI, Arial, sans-serif" font-size="12" font-weight="600" fill="#64748B">Sisa Anggaran Bulanan</text>
    <text x="1154" y="244" text-anchor="end" font-family="Segoe UI, Arial, sans-serif" font-size="11" font-weight="700" fill="#D97706">Hampir Habis</text>
    <text x="972" y="282" font-family="Segoe UI, Arial, sans-serif" font-size="21" font-weight="700" fill="#0B1F3A">Rp 1.755.000</text>
    <text x="972" y="304" font-family="Segoe UI, Arial, sans-serif" font-size="11" fill="#64748B">Tersisa 17% dari pagu Rp 10,4 jt</text>
    <rect x="972" y="324" width="182" height="7" rx="3.5" fill="#F1F5F9" />
    <rect x="972" y="324" width="151" height="7" rx="3.5" fill="#F59E0B" />
    <text x="972" y="350" font-family="Segoe UI, Arial, sans-serif" font-size="10" fill="#64748B">Terpakai 83,1%</text>
    <text x="1154" y="350" text-anchor="end" font-family="Segoe UI, Arial, sans-serif" font-size="10" fill="#64748B">Rp 8.645.000</text>

    <!-- Section 02 Preview below -->
    <text x="252" y="404" font-family="Segoe UI, Arial, sans-serif" font-size="16" font-weight="700" fill="#0B1F3A">02. Grafik Pemasukan &amp; Pengeluaran</text>
    <rect x="252" y="424" width="560" height="300" rx="10" fill="#FFFFFF" stroke="#E2E8F0" />
    <text x="276" y="454" font-family="Segoe UI, Arial, sans-serif" font-size="14" font-weight="700" fill="#0B1F3A">Perkembangan Pemasukan &amp; Pengeluaran Bulanan</text>
    <rect x="330" y="510" width="44" height="165" rx="5" fill="#10B981" />
    <rect x="382" y="590" width="44" height="85" rx="5" fill="#0B1F3A" />
    <text x="378" y="698" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="12" fill="#475569">Sep 2026 (+6,7 jt)</text>
    <rect x="500" y="505" width="44" height="170" rx="5" fill="#10B981" />
    <rect x="552" y="578" width="44" height="97" rx="5" fill="#0B1F3A" />
    <text x="548" y="698" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="12" fill="#475569">Okt 2026 (+6,2 jt)</text>
    <rect x="670" y="492" width="44" height="183" rx="5" fill="#10B981" />
    <rect x="722" y="572" width="44" height="103" rx="5" fill="#0B1F3A" />
    <text x="718" y="698" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="12" font-weight="700" fill="#0B1F3A">Nov 2026 (+6,6 jt)</text>

    <rect x="832" y="424" width="340" height="300" rx="10" fill="#FFFFFF" stroke="#E2E8F0" />
    <text x="854" y="454" font-family="Segoe UI, Arial, sans-serif" font-size="14" font-weight="700" fill="#0B1F3A">Distribusi Pengeluaran</text>
    <circle cx="1002" cy="564" r="62" fill="none" stroke="#F1F5F9" stroke-width="24" />
    <circle cx="1002" cy="564" r="62" fill="none" stroke="#0B1F3A" stroke-width="24" stroke-dasharray="126 390" transform="rotate(-90 1002 564)" />
    <circle cx="1002" cy="564" r="62" fill="none" stroke="#D97706" stroke-width="24" stroke-dasharray="96 390" stroke-dashoffset="-128" transform="rotate(-90 1002 564)" />
    <circle cx="1002" cy="564" r="62" fill="none" stroke="#10B981" stroke-width="24" stroke-dasharray="160 390" stroke-dashoffset="-226" transform="rotate(-90 1002 564)" />
    <text x="1002" y="560" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="11" fill="#64748B">Total Keluar</text>
    <text x="1002" y="580" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="14" font-weight="700" fill="#0B1F3A">Rp 8,6 jt</text>
    <text x="860" y="684" font-family="Segoe UI, Arial, sans-serif" font-size="11" fill="#0B1F3A">■ Makanan 33%   ■ Belanja 25%   ■ Lainnya 42%</text>
  `;

  // 4. Desain Akhir - Grafik Perkembangan Bulanan & Proporsi
  const d2ChartsBody = `
    <text x="252" y="106" font-family="Segoe UI, Arial, sans-serif" font-size="17" font-weight="700" fill="#0B1F3A">02. Grafik Pemasukan &amp; Pengeluaran</text>
    <text x="252" y="126" font-family="Segoe UI, Arial, sans-serif" font-size="12" fill="#64748B">Visualisasi perkembangan arus kas bulanan dan komposisi pengeluaran per kategori</text>

    <rect x="252" y="148" width="560" height="572" rx="12" fill="#FFFFFF" stroke="#E2E8F0" />
    <text x="280" y="184" font-family="Segoe UI, Arial, sans-serif" font-size="16" font-weight="700" fill="#0B1F3A">Perkembangan Pemasukan &amp; Pengeluaran</text>
    <text x="280" y="204" font-family="Segoe UI, Arial, sans-serif" font-size="12" fill="#64748B">Perbandingan arus kas dari bulan ke bulan</text>
    <rect x="646" y="168" width="140" height="32" rx="8" fill="#F1F5F9" />
    <rect x="650" y="172" width="66" height="24" rx="6" fill="#FFFFFF" />
    <text x="683" y="188" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="11" font-weight="700" fill="#0B1F3A">Bulanan</text>
    <text x="749" y="188" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="11" fill="#64748B">Mingguan</text>

    <line x1="315" y1="265" x2="782" y2="265" stroke="#F1F5F9" />
    <line x1="315" y1="365" x2="782" y2="365" stroke="#F1F5F9" />
    <line x1="315" y1="465" x2="782" y2="465" stroke="#F1F5F9" />
    <line x1="315" y1="565" x2="782" y2="565" stroke="#E2E8F0" />
    <text x="305" y="269" text-anchor="end" font-family="Segoe UI, Arial, sans-serif" font-size="11" fill="#94A3B8">20 jt</text>
    <text x="305" y="369" text-anchor="end" font-family="Segoe UI, Arial, sans-serif" font-size="11" fill="#94A3B8">13 jt</text>
    <text x="305" y="469" text-anchor="end" font-family="Segoe UI, Arial, sans-serif" font-size="11" fill="#94A3B8">7 jt</text>
    <text x="305" y="569" text-anchor="end" font-family="Segoe UI, Arial, sans-serif" font-size="11" fill="#94A3B8">Rp 0</text>

    <!-- Sep -->
    <text x="372" y="346" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="11" font-weight="600" fill="#059669">13,9 jt</text>
    <rect x="352" y="356" width="40" height="209" rx="5" fill="#10B981" />
    <text x="424" y="446" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="11" font-weight="600" fill="#0B1F3A">7,2 jt</text>
    <rect x="404" y="456" width="40" height="109" rx="5" fill="#0B1F3A" />
    <text x="398" y="592" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="12" fill="#475569">Sep 2026</text>
    <text x="398" y="610" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="11" font-weight="700" fill="#059669">+6,7 jt</text>

    <!-- Okt -->
    <text x="526" y="338" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="11" font-weight="600" fill="#059669">14,4 jt</text>
    <rect x="506" y="348" width="40" height="217" rx="5" fill="#10B981" />
    <text x="578" y="432" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="11" font-weight="600" fill="#0B1F3A">8,2 jt</text>
    <rect x="558" y="442" width="40" height="123" rx="5" fill="#0B1F3A" />
    <text x="552" y="592" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="12" fill="#475569">Okt 2026</text>
    <text x="552" y="610" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="11" font-weight="700" fill="#059669">+6,2 jt</text>

    <!-- Nov -->
    <rect x="646" y="250" width="122" height="330" rx="8" fill="#F8FAFC" />
    <text x="680" y="324" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="11" font-weight="600" fill="#059669">15,3 jt</text>
    <rect x="660" y="334" width="40" height="231" rx="5" fill="#10B981" />
    <text x="732" y="424" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="11" font-weight="600" fill="#0B1F3A">8,6 jt</text>
    <rect x="712" y="434" width="40" height="131" rx="5" fill="#0B1F3A" />
    <text x="706" y="592" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="12" font-weight="700" fill="#0B1F3A">Nov 2026</text>
    <text x="706" y="610" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="11" font-weight="700" fill="#059669">+6,6 jt</text>

    <line x1="280" y1="654" x2="784" y2="654" stroke="#F1F5F9" />
    <text x="280" y="688" font-family="Segoe UI, Arial, sans-serif" font-size="12" fill="#64748B">Rata-rata Masuk: <tspan font-weight="700" fill="#059669">Rp 14.500.000</tspan></text>
    <text x="784" y="688" text-anchor="end" font-family="Segoe UI, Arial, sans-serif" font-size="12" fill="#64748B">Rata-rata Keluar: <tspan font-weight="700" fill="#0B1F3A">Rp 8.008.333</tspan></text>

    <!-- Donut Card -->
    <rect x="832" y="148" width="340" height="572" rx="12" fill="#FFFFFF" stroke="#E2E8F0" />
    <text x="860" y="184" font-family="Segoe UI, Arial, sans-serif" font-size="16" font-weight="700" fill="#0B1F3A">Distribusi Pengeluaran</text>
    <text x="860" y="204" font-family="Segoe UI, Arial, sans-serif" font-size="12" fill="#64748B">Proporsi belanja · November 2026</text>
    <circle cx="1002" cy="346" r="78" fill="none" stroke="#F1F5F9" stroke-width="28" />
    <circle cx="1002" cy="346" r="78" fill="none" stroke="#0B1F3A" stroke-width="28" stroke-dasharray="158 490" transform="rotate(-90 1002 346)" />
    <circle cx="1002" cy="346" r="78" fill="none" stroke="#D97706" stroke-width="28" stroke-dasharray="120 490" stroke-dashoffset="-160" transform="rotate(-90 1002 346)" />
    <circle cx="1002" cy="346" r="78" fill="none" stroke="#2563EB" stroke-width="28" stroke-dasharray="62 490" stroke-dashoffset="-282" transform="rotate(-90 1002 346)" />
    <circle cx="1002" cy="346" r="78" fill="none" stroke="#10B981" stroke-width="28" stroke-dasharray="56 490" stroke-dashoffset="-346" transform="rotate(-90 1002 346)" />
    <circle cx="1002" cy="346" r="78" fill="none" stroke="#6366F1" stroke-width="28" stroke-dasharray="84 490" stroke-dashoffset="-404" transform="rotate(-90 1002 346)" />
    <text x="1002" y="340" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="12" fill="#64748B">Total Keluar</text>
    <text x="1002" y="364" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="17" font-weight="700" fill="#0B1F3A">Rp 8,6 jt</text>

    ${[
      ['#0B1F3A', 'Makanan', 'Rp 2.810.000', '33%'],
      ['#D97706', 'Belanja', 'Rp 2.140.000', '25%'],
      ['#2563EB', 'Pendidikan', 'Rp 1.115.000', '13%'],
      ['#10B981', 'Transportasi', 'Rp 1.015.000', '12%'],
      ['#6366F1', 'Hiburan', 'Rp 830.000', '10%'],
      ['#0D9488', 'Kesehatan', 'Rp 735.000', '9%'],
    ]
      .map((c, idx) => {
        const y = 490 + idx * 36;
        return `
          <rect x="862" y="${y - 10}" width="10" height="10" rx="2" fill="${c[0]}" />
          <text x="882" y="${y}" font-family="Segoe UI, Arial, sans-serif" font-size="12" font-weight="600" fill="#0B1F3A">${c[1]}</text>
          <text x="1102" y="${y}" text-anchor="end" font-family="Segoe UI, Arial, sans-serif" font-size="12" font-weight="700" fill="#0B1F3A">${c[2]}</text>
          <text x="1144" y="${y}" text-anchor="end" font-family="Segoe UI, Arial, sans-serif" font-size="11" fill="#64748B">${c[3]}</text>
        `;
      })
      .join('')}
  `;

  // 5. Desain Akhir - Bagian 03: Progress Bar Anggaran + Kategori Terbesar
  const d2BudgetDominantBody = `
    <text x="252" y="106" font-family="Segoe UI, Arial, sans-serif" font-size="17" font-weight="700" fill="#0B1F3A">03. Penggunaan Anggaran &amp; Kategori Dominan</text>
    <text x="252" y="126" font-family="Segoe UI, Arial, sans-serif" font-size="12" fill="#64748B">Pantau realisasi anggaran terpakai vs sisa anggaran serta pos pengeluaran terbesar</text>

    <!-- Left: Budget Progress Card -->
    <rect x="252" y="148" width="540" height="572" rx="12" fill="#FFFFFF" stroke="#E2E8F0" />
    <text x="278" y="182" font-family="Segoe UI, Arial, sans-serif" font-size="15" font-weight="700" fill="#0B1F3A">Realisasi Anggaran per Kategori</text>
    <text x="766" y="182" text-anchor="end" font-family="Segoe UI, Arial, sans-serif" font-size="12" font-weight="700" fill="#0B1F3A">Sisa: Rp 1.755.000</text>
    <line x1="278" y1="202" x2="766" y2="202" stroke="#F1F5F9" />

    ${[
      ['Makanan', 'Hampir Batas', '#F59E0B', '94%', 'Rp 2.810.000', 'Rp 190.000', 'Rp 3.000.000', 458],
      ['Belanja', 'Hampir Batas', '#F59E0B', '97%', 'Rp 2.140.000', 'Rp 60.000', 'Rp 2.200.000', 474],
      ['Pendidikan', 'Aman', '#10B981', '74%', 'Rp 1.115.000', 'Rp 385.000', 'Rp 1.500.000', 362],
      ['Transportasi', 'Aman', '#10B981', '73%', 'Rp 1.015.000', 'Rp 385.000', 'Rp 1.400.000', 354],
      ['Hiburan', 'Aman', '#10B981', '64%', 'Rp 830.000', 'Rp 470.000', 'Rp 1.300.000', 312],
      ['Kesehatan', 'Aman', '#10B981', '61%', 'Rp 735.000', 'Rp 465.000', 'Rp 1.200.000', 298],
    ]
      .map((b, i) => {
        const y = 232 + i * 80;
        const barW = b[7] as number;
        return `
          <text x="278" y="${y}" font-family="Segoe UI, Arial, sans-serif" font-size="13" font-weight="700" fill="#0B1F3A">${b[0]} <tspan font-size="11" fill="${b[2]}">· ${b[1]}</tspan></text>
          <text x="766" y="${y}" text-anchor="end" font-family="Segoe UI, Arial, sans-serif" font-size="13" font-weight="700" fill="#0B1F3A">${b[3]}</text>
          <rect x="278" y="${y + 10}" width="488" height="9" rx="4.5" fill="#F1F5F9" />
          <rect x="278" y="${y + 10}" width="${barW}" height="9" rx="4.5" fill="${b[2]}" />
          <text x="278" y="${y + 36}" font-family="Segoe UI, Arial, sans-serif" font-size="11" fill="#64748B">Terpakai: <tspan font-weight="700" fill="#0B1F3A">${b[4]}</tspan></text>
          <text x="766" y="${y + 36}" text-anchor="end" font-family="Segoe UI, Arial, sans-serif" font-size="11" fill="#64748B">Sisa: <tspan font-weight="700" fill="#059669">${b[5]}</tspan> dari ${b[6]}</text>
        `;
      })
      .join('')}

    <!-- Right: Kategori Pengeluaran Terbesar -->
    <rect x="812" y="148" width="360" height="572" rx="12" fill="#FFFFFF" stroke="#E2E8F0" />
    <text x="838" y="182" font-family="Segoe UI, Arial, sans-serif" font-size="15" font-weight="700" fill="#0B1F3A">Kategori Pengeluaran Terbesar</text>
    <text x="838" y="202" font-family="Segoe UI, Arial, sans-serif" font-size="12" fill="#64748B">Sumber pengeluaran paling dominan bulan ini</text>

    <rect x="838" y="228" width="52" height="52" rx="12" fill="#0B1F3A" />
    <text x="864" y="260" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="20" fill="#10B981">★</text>
    <text x="904" y="248" font-family="Segoe UI, Arial, sans-serif" font-size="19" font-weight="700" fill="#0B1F3A">Makanan</text>
    <text x="904" y="270" font-family="Segoe UI, Arial, sans-serif" font-size="12" fill="#64748B">5 transaksi · 32,5% dari total keluar</text>
    <text x="838" y="314" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="800" fill="#0B1F3A">Rp 2.810.000</text>
    <line x1="838" y1="336" x2="1146" y2="336" stroke="#F1F5F9" />

    <text x="838" y="370" font-family="Segoe UI, Arial, sans-serif" font-size="13" font-weight="700" fill="#475569">3 Kategori Pengeluaran Tertinggi</text>
    ${[
      ['1. Makanan', 'Rp 2.810.000 (32,5%)', '#0B1F3A', 100],
      ['2. Belanja', 'Rp 2.140.000 (24,8%)', '#D97706', 76],
      ['3. Pendidikan', 'Rp 1.115.000 (12,9%)', '#2563EB', 40],
    ]
      .map((top, i) => {
        const y = 408 + i * 64;
        const w = ((top[3] as number) / 100) * 308;
        return `
          <text x="838" y="${y}" font-family="Segoe UI, Arial, sans-serif" font-size="12" font-weight="600" fill="#0B1F3A">${top[0]}</text>
          <text x="1146" y="${y}" text-anchor="end" font-family="Segoe UI, Arial, sans-serif" font-size="12" font-weight="700" fill="#0B1F3A">${top[1]}</text>
          <rect x="838" y="${y + 12}" width="308" height="8" rx="4" fill="#F1F5F9" />
          <rect x="838" y="${y + 12}" width="${w}" height="8" rx="4" fill="${top[2]}" />
        `;
      })
      .join('')}

    <rect x="838" y="616" width="308" height="76" rx="8" fill="#ECFDF5" />
    <text x="854" y="642" font-family="Segoe UI, Arial, sans-serif" font-size="12" font-weight="700" fill="#059669">Saran Efisiensi Cepat</text>
    <text x="854" y="662" font-family="Segoe UI, Arial, sans-serif" font-size="11" fill="#0B1F3A">Mengurangi 10% pengeluaran Makanan</text>
    <text x="854" y="678" font-family="Segoe UI, Arial, sans-serif" font-size="11" fill="#0B1F3A">menghemat Rp 281.000 per bulan.</text>
  `;

  // 6. Desain Akhir - Analisis Keuangan, Kesimpulan & Rekomendasi + Toast Notifikasi
  const d2AnalysisBody = `
    <rect x="252" y="96" width="920" height="206" rx="12" fill="#FFFFFF" stroke="#E2E8F0" />
    <text x="280" y="132" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="700" fill="#059669">✓ Kesimpulan Kondisi Keuangan: Sehat</text>
    <text x="280" y="160" font-family="Segoe UI, Arial, sans-serif" font-size="14" font-weight="600" fill="#0B1F3A">Pengelolaan keuangan bulan ini berjalan sangat baik.</text>
    <text x="292" y="190" font-family="Segoe UI, Arial, sans-serif" font-size="12" fill="#475569">• Anda menyisihkan 43,3% dari pemasukan (Rp 6.605.000) sebagai tabungan bersih bulan November 2026.</text>
    <text x="292" y="214" font-family="Segoe UI, Arial, sans-serif" font-size="12" fill="#475569">• Sumber pengeluaran terbesar berasal dari Makanan sebesar Rp 2.810.000 (32,5% dari total belanja).</text>
    <text x="292" y="238" font-family="Segoe UI, Arial, sans-serif" font-size="12" fill="#475569">• Total pengeluaran masih terkendali di bawah pagu anggaran dengan sisa Rp 1.755.000.</text>
    <text x="280" y="276" font-family="Segoe UI, Arial, sans-serif" font-size="12" fill="#64748B">Rasio Pengeluaran: <tspan font-weight="700" fill="#0B1F3A">56,7%</tspan>   ·   Rasio Tabungan: <tspan font-weight="700" fill="#059669">43,3%</tspan>   ·   Surplus Bersih: <tspan font-weight="700" fill="#059669">Rp 6.605.000</tspan></text>

    <!-- Rekomendasi Penghematan -->
    <rect x="252" y="322" width="920" height="398" rx="12" fill="#FFFFFF" stroke="#E2E8F0" />
    <text x="280" y="358" font-family="Segoe UI, Arial, sans-serif" font-size="16" font-weight="700" fill="#0B1F3A">Rekomendasi Penghematan Praktis</text>
    <text x="280" y="378" font-family="Segoe UI, Arial, sans-serif" font-size="12" fill="#64748B">Langkah konkret berdasarkan pola transaksi dan realisasi anggaran Anda</text>

    ${[
      ['01.', 'Peluang Efisiensi', '#D97706', 'Kendalikan kategori Belanja (97% dari anggaran)', 'Sisa anggaran Belanja tinggal Rp 60.000. Tahan belanja non-esensial hingga akhir bulan.', 'Rp 321.000'],
      ['02.', 'Peluang Efisiensi', '#D97706', 'Kendalikan kategori Makanan (94% dari anggaran)', 'Kurangi frekuensi makan di luar agar pengeluaran Makanan tidak melewati batas Rp 3.000.000.', 'Rp 421.500'],
      ['03.', 'Pertahankan', '#059669', 'Sisihkan surplus di awal bulan ke rekening terpisah', 'Pertahankan rasio tabungan 43,3% dengan menyisihkan surplus ke dana darurat/investasi.', 'Optimal'],
    ]
      .map((rec, i) => {
        const y = 422 + i * 94;
        return `
          <text x="280" y="${y}" font-family="Segoe UI, Arial, sans-serif" font-size="12" font-weight="700" fill="#94A3B8">${rec[0]}</text>
          <text x="308" y="${y}" font-family="Segoe UI, Arial, sans-serif" font-size="12" font-weight="700" fill="${rec[2]}">${rec[1]}</text>
          <text x="424" y="${y}" font-family="Segoe UI, Arial, sans-serif" font-size="13" font-weight="700" fill="#0B1F3A">· ${rec[3]}</text>
          <text x="308" y="${y + 22}" font-family="Segoe UI, Arial, sans-serif" font-size="12" fill="#475569">${rec[4]}</text>
          <text x="1142" y="${y + 4}" text-anchor="end" font-family="Segoe UI, Arial, sans-serif" font-size="11" fill="#64748B">Potensi Hemat / Bln</text>
          <text x="1142" y="${y + 24}" text-anchor="end" font-family="Segoe UI, Arial, sans-serif" font-size="14" font-weight="700" fill="#059669">${rec[5]}</text>
          <line x1="280" y1="${y + 44}" x2="1142" y2="${y + 44}" stroke="#F1F5F9" />
        `;
      })
      .join('')}

    <!-- Toast Notification Overlay Preview -->
    <rect x="816" y="612" width="340" height="92" rx="10" fill="#FFFFFF" stroke="#10B981" stroke-width="1.5" />
    <text x="838" y="640" font-family="Segoe UI, Arial, sans-serif" font-size="12" font-weight="700" fill="#059669">✓ Transaksi berhasil ditambahkan</text>
    <text x="838" y="662" font-family="Segoe UI, Arial, sans-serif" font-size="11" fill="#475569">-Rp 75.000 pada kategori Makanan.</text>
    <text x="838" y="682" font-family="Segoe UI, Arial, sans-serif" font-size="11" font-weight="600" fill="#D97706">⚠ Anggaran Makanan mencapai 96%</text>
  `;

  const [
    design1Dashboard,
    design1BudgetsTx,
    design2Summary,
    design2Charts,
    design2BudgetsDominant,
    design2HistoryAnalysis,
  ] = await Promise.all([
    svgToPngDataUrl(appShellSvg(0, 'Dashboard Keuangan', d1DashBody)),
    svgToPngDataUrl(appShellSvg(1, 'Transaksi &amp; Riwayat', d1TxBody)),
    svgToPngDataUrl(appShellSvg(0, 'Dashboard Keuangan', d2SummaryBody)),
    svgToPngDataUrl(appShellSvg(0, 'Dashboard Keuangan', d2ChartsBody)),
    svgToPngDataUrl(appShellSvg(2, 'Dashboard Keuangan · Anggaran', d2BudgetDominantBody)),
    svgToPngDataUrl(appShellSvg(3, 'Analisis Keuangan', d2AnalysisBody)),
  ]);

  return {
    design1Dashboard,
    design1BudgetsTx,
    design2Summary,
    design2Charts,
    design2BudgetsDominant,
    design2HistoryAnalysis,
  };
}

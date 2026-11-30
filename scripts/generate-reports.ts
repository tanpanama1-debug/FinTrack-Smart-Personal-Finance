import fs from 'node:fs';
import path from 'node:path';
import {
  AlignmentType,
  BorderStyle,
  Document,
  ImageRun,
  Packer,
  PageBreak,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
import PptxGenJS from 'pptxgenjs';

const ROOT_DIR = process.cwd();
const SCREENSHOT_PATH = path.join(
  ROOT_DIR,
  'public/assets/aistudio/Screenshot__223__2b9cb5b7.png'
);
const OUT_DIR = path.join(ROOT_DIR, 'public/downloads');
const DOCX_OUT = path.join(OUT_DIR, 'Laporan_Tugas_FinTrack.docx');
const PPTX_OUT = path.join(OUT_DIR, 'Presentasi_Tugas_FinTrack.pptx');

function createPlaceholderBox(label: string, caption: string, heightTwips = 3400): (Table | Paragraph)[] {
  const box = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        height: { value: heightTwips, rule: 'atLeast' },
        children: [
          new TableCell({
            verticalAlign: 'center',
            shading: { fill: 'F8FAFC', type: ShadingType.CLEAR },
            borders: {
              top: { style: BorderStyle.DASHED, size: 8, color: '94A3B8' },
              bottom: { style: BorderStyle.DASHED, size: 8, color: '94A3B8' },
              left: { style: BorderStyle.DASHED, size: 8, color: '94A3B8' },
              right: { style: BorderStyle.DASHED, size: 8, color: '94A3B8' },
            },
            margins: { top: 200, bottom: 200, left: 240, right: 240 },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: label,
                    font: 'Times New Roman',
                    size: 22,
                    color: '64748B',
                    italics: true,
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });

  const cap = new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 120, after: 280 },
    children: [
      new TextRun({
        text: caption,
        font: 'Times New Roman',
        size: 24,
        bold: true,
        color: '000000',
      }),
    ],
  });

  return [box, cap];
}

function p(text: string, opts: { bold?: boolean; before?: number; after?: number; indentLeft?: number } = {}) {
  return new Paragraph({
    spacing: {
      before: opts.before ?? 0,
      after: opts.after ?? 140,
      line: 276,
    },
    indent: opts.indentLeft ? { left: opts.indentLeft } : undefined,
    children: [
      new TextRun({
        text,
        font: 'Times New Roman',
        size: 24, // 12pt
        bold: opts.bold ?? false,
        color: '000000',
      }),
    ],
  });
}

function sectionHeading(text: string, pageBreakBefore = false) {
  return new Paragraph({
    pageBreakBefore,
    spacing: { before: 280, after: 160 },
    children: [
      new TextRun({
        text,
        font: 'Times New Roman',
        size: 26, // 13pt
        bold: true,
        color: '000000',
      }),
    ],
  });
}

async function generateDocx(imageBuffer: Buffer) {
  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 1440,
              right: 1440,
              bottom: 1440,
              left: 1440,
            },
          },
        },
        children: [
          // Identitas Tugas (mengikuti format PDF lampiran)
          new Paragraph({
            spacing: { after: 60 },
            children: [
              new TextRun({ text: 'Nama: ', font: 'Times New Roman', size: 24, bold: true }),
              new TextRun({ text: '[Isi Nama Lengkap Anda]', font: 'Times New Roman', size: 24 }),
            ],
          }),
          new Paragraph({
            spacing: { after: 60 },
            children: [
              new TextRun({ text: 'NIM: ', font: 'Times New Roman', size: 24, bold: true }),
              new TextRun({ text: '[Isi NIM Anda]', font: 'Times New Roman', size: 24 }),
            ],
          }),
          new Paragraph({
            spacing: { after: 60 },
            children: [
              new TextRun({ text: 'Kelas: ', font: 'Times New Roman', size: 24, bold: true }),
              new TextRun({ text: '[Isi Kelas Anda]', font: 'Times New Roman', size: 24 }),
            ],
          }),
          new Paragraph({
            spacing: { after: 280 },
            children: [
              new TextRun({ text: 'Tugas: ', font: 'Times New Roman', size: 24, bold: true }),
              new TextRun({ text: 'Aplikasi Komputer', font: 'Times New Roman', size: 24 }),
            ],
          }),

          // 1. Prompt Awal
          sectionHeading('1. Prompt Awal'),
          p(
            'Buatlah sebuah aplikasi web UI/UX dashboard untuk sistem manajemen keuangan pribadi dengan nama FinTrack – Smart Personal Finance. Aplikasi ini dirancang untuk membantu pengguna mencatat, mengelola, dan menganalisis kondisi keuangan pribadi, terutama dalam memantau pemasukan, pengeluaran, saldo, serta anggaran bulanan.'
          ),
          p('Dashboard harus memiliki beberapa fitur utama, yaitu:', { after: 100 }),
          p('1. Dashboard Keuangan: Menampilkan total saldo saat ini, total pemasukan, total pengeluaran, dan sisa anggaran bulanan.', { indentLeft: 360, after: 80 }),
          p('2. Input Transaksi: Menyediakan formulir untuk mencatat transaksi pemasukan dan pengeluaran yang meliputi nominal, kategori, tanggal, dan keterangan.', { indentLeft: 360, after: 80 }),
          p('3. Kategori Transaksi: Mengelompokkan transaksi berdasarkan kategori seperti makanan, transportasi, pendidikan, kesehatan, belanja, hiburan, gaji, dan pendapatan lainnya.', { indentLeft: 360, after: 80 }),
          p('4. Grafik Keuangan: Menampilkan grafik perbandingan pemasukan dan pengeluaran secara mingguan dan bulanan.', { indentLeft: 360, after: 80 }),
          p('5. Manajemen Anggaran: Memungkinkan pengguna menentukan batas anggaran bulanan untuk setiap kategori pengeluaran serta memantau penggunaannya.', { indentLeft: 360, after: 80 }),
          p('6. Riwayat Transaksi: Menampilkan daftar transaksi yang dapat dicari dan difilter berdasarkan tanggal, jenis transaksi, dan kategori.', { indentLeft: 360, after: 80 }),
          p('7. Analisis Keuangan: Menampilkan ringkasan kondisi keuangan, persentase pengeluaran, kategori pengeluaran terbesar, dan rekomendasi penghematan.', { indentLeft: 360, after: 80 }),
          p('8. Laporan Keuangan: Menampilkan laporan pemasukan dan pengeluaran bulanan beserta ringkasan hasil pengelolaan keuangan.', { indentLeft: 360, after: 160 }),
          p(
            'Gunakan desain dashboard dengan konsep Modern Professional yang memiliki karakteristik: kombinasi warna navy blue, putih, dan mint green; tampilan modern, minimalis, profesional, dan mudah dipahami; sidebar navigasi di sebelah kiri; kartu statistik untuk menampilkan informasi keuangan utama; grafik batang dan grafik lingkaran untuk visualisasi keuangan; ikon yang sederhana dan konsisten; tipografi yang jelas dan nyaman dibaca; serta tata letak yang rapi dengan jarak antarelemen yang proporsional.'
          ),
          p(
            'Pastikan aplikasi memiliki tampilan responsif untuk desktop dan perangkat mobile, menggunakan data simulasi dalam mata uang Rupiah (Rp), bersifat interaktif, serta menggunakan penyimpanan lokal agar data transaksi tetap tersedia ketika halaman dimuat ulang.',
            { after: 220 }
          ),

          // Screenshot Prompt Awal
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 120, after: 100 },
            children: [
              new ImageRun({
                type: 'png',
                data: imageBuffer,
                transformation: {
                  width: 560,
                  height: 315,
                },
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 240 },
            children: [
              new TextRun({
                text: 'Bukti Lampiran Prompt Awal',
                font: 'Times New Roman',
                size: 20,
                italics: true,
                color: '475569',
              }),
            ],
          }),

          // 2. Hasil Desain Pertama
          sectionHeading('2. Hasil Desain Pertama', true),
          ...createPlaceholderBox(
            '[ Ruang Kosong — Tempelkan Screenshot Halaman Dashboard Desain Pertama di Sini ]',
            'Gambar 1 (Tampilan Dashboard Keuangan Desain Pertama)',
            3600
          ),
          ...createPlaceholderBox(
            '[ Ruang Kosong — Tempelkan Screenshot Grafik & Pemantauan Anggaran Desain Pertama di Sini ]',
            'Gambar 2 (Grafik Keuangan & Pemantauan Anggaran Desain Pertama)',
            3600
          ),
          ...createPlaceholderBox(
            '[ Ruang Kosong — Tempelkan Screenshot Halaman Transaksi & Manajemen Anggaran Desain Pertama di Sini ]',
            'Gambar 3 (Halaman Transaksi & Manajemen Anggaran Desain Pertama)',
            3400
          ),
          ...createPlaceholderBox(
            '[ Ruang Kosong — Tempelkan Screenshot Analisis & Laporan Keuangan Desain Pertama di Sini ]',
            'Gambar 4 (Analisis & Laporan Keuangan Desain Pertama)',
            3400
          ),

          // 3. Evaluasi Hasil Desain Pertama
          sectionHeading('3. Evaluasi Hasil Desain Pertama', true),
          p(
            'Berdasarkan hasil desain pertama, dashboard FinTrack – Smart Personal Finance sudah menampilkan seluruh fitur utama yang sesuai dengan kebutuhan sistem manajemen keuangan pribadi, antara lain kartu statistik saldo, pemasukan, pengeluaran, sisa anggaran, grafik perbandingan, manajemen anggaran, riwayat transaksi, analisis keuangan, serta laporan bulanan. Identitas visual dengan kombinasi warna navy blue, putih, dan mint green juga sudah terlihat konsisten dan profesional.'
          ),
          p(
            'Namun, setelah ditinjau lebih lanjut, tata letak pada halaman dashboard utama masih dapat dibuat lebih terstruktur dengan memisahkan bagian ringkasan keuangan, grafik perkembangan bulanan, penggunaan anggaran, dan riwayat transaksi ke dalam bagian yang berbeda. Selain itu, kartu statistik perlu dilengkapi persentase perubahan keuangan antarbulan, grafik arus kas perlu memperjelas perkembangan kondisi setiap bulan, formulir tambah transaksi perlu disederhanakan, dan sistem perlu dilengkapi notifikasi keberhasilan transaksi maupun peringatan ketika anggaran mendekati batas.',
            { after: 240 }
          ),

          // 4. Prompt Revisi
          sectionHeading('4. Prompt Revisi'),
          p(
            'Perbaiki desain aplikasi FinTrack – Smart Personal Finance yang telah dibuat sebelumnya dengan mempertahankan konsep Modern Professional dan kombinasi warna navy blue, putih, serta mint green.'
          ),
          p('Lakukan beberapa perbaikan berikut:', { after: 100 }),
          p('1. Rapikan tata letak dashboard agar informasi saldo, pemasukan, pengeluaran, dan sisa anggaran tersusun secara lebih terstruktur.', { indentLeft: 360, after: 60 }),
          p('2. Pisahkan bagian ringkasan keuangan, grafik pemasukan dan pengeluaran, anggaran bulanan, serta riwayat transaksi ke dalam bagian yang berbeda.', { indentLeft: 360, after: 60 }),
          p('3. Buat kartu statistik lebih informatif dengan menampilkan nominal Rupiah dan persentase perubahan keuangan.', { indentLeft: 360, after: 60 }),
          p('4. Perjelas grafik pemasukan dan pengeluaran agar pengguna dapat memahami perkembangan kondisi keuangan setiap bulan.', { indentLeft: 360, after: 60 }),
          p('5. Tambahkan visualisasi penggunaan anggaran dalam bentuk progress bar yang menunjukkan jumlah anggaran terpakai dan sisa anggaran.', { indentLeft: 360, after: 60 }),
          p('6. Perbaiki tampilan kategori pengeluaran terbesar agar pengguna dapat mengetahui sumber pengeluaran yang paling dominan.', { indentLeft: 360, after: 60 }),
          p('7. Sederhanakan formulir tambah transaksi dengan tata letak yang lebih mudah digunakan.', { indentLeft: 360, after: 60 }),
          p('8. Tambahkan notifikasi ketika transaksi berhasil ditambahkan atau ketika anggaran hampir mencapai batas.', { indentLeft: 360, after: 60 }),
          p('9. Perbaiki tampilan riwayat transaksi agar lebih rapi dan mudah dicari berdasarkan kategori, tanggal, dan jenis transaksi.', { indentLeft: 360, after: 60 }),
          p('10. Buat bagian analisis keuangan menampilkan kesimpulan dan rekomendasi penghematan yang mudah dipahami.', { indentLeft: 360, after: 140 }),
          p(
            'Pertahankan seluruh fitur yang sudah tersedia. Pastikan fungsi tombol, navigasi, formulir, grafik, dan penyimpanan data tetap berjalan dengan baik. Jangan mengubah identitas visual utama aplikasi. Fokus pada peningkatan keteraturan tata letak, keterbacaan informasi, konsistensi desain, dan pengalaman pengguna. Hasil akhir harus terlihat lebih profesional, informatif, responsif, dan mudah digunakan dibandingkan desain sebelumnya.',
            { after: 200 }
          ),

          // Ruang Kosong untuk Screenshot Prompt Revisi
          ...createPlaceholderBox(
            '[ Ruang Kosong — Lampirkan Screenshot Prompt Revisi Anda di Sini ]',
            'Lampiran Screenshot Prompt Revisi',
            3200
          ),

          // 5. Hasil Desain Akhir
          sectionHeading('5. Hasil Desain Akhir', true),
          ...createPlaceholderBox(
            '[ Ruang Kosong — Tempelkan Screenshot Ringkasan Keuangan & Peringatan Anggaran Desain Akhir di Sini ]',
            'Gambar 1 (Bagian 01: Ringkasan Keuangan & Persentase Perubahan Bulanan)',
            3500
          ),
          ...createPlaceholderBox(
            '[ Ruang Kosong — Tempelkan Screenshot Grafik Perkembangan Bulanan & Kategori Desain Akhir di Sini ]',
            'Gambar 2 (Bagian 02: Grafik Pemasukan & Pengeluaran serta Distribusi Kategori)',
            3500
          ),
          ...createPlaceholderBox(
            '[ Ruang Kosong — Tempelkan Screenshot Progress Bar Anggaran & Kategori Terbesar Desain Akhir di Sini ]',
            'Gambar 3 (Bagian 03: Penggunaan Anggaran Bulanan & Kategori Pengeluaran Terbesar)',
            3500
          ),
          ...createPlaceholderBox(
            '[ Ruang Kosong — Tempelkan Screenshot Riwayat Transaksi, Filter & Formulir Tambah Transaksi di Sini ]',
            'Gambar 4 (Bagian 04: Riwayat Transaksi, Filter Pencarian & Formulir Sederhana)',
            3500
          ),
          ...createPlaceholderBox(
            '[ Ruang Kosong — Tempelkan Screenshot Halaman Analisis Keuangan & Laporan Keuangan di Sini ]',
            'Gambar 5 (Halaman Analisis Keuangan, Kesimpulan & Rekomendasi Penghematan)',
            3500
          ),
          new Paragraph({
            spacing: { before: 120 },
            children: [new PageBreak()],
          }),
          sectionHeading('Ringkasan Hasil Desain Akhir'),
          p(
            'Pada hasil desain akhir, aplikasi FinTrack – Smart Personal Finance memiliki struktur informasi yang lebih rapi, konsisten, dan mudah dipahami. Seluruh bagian utama di dashboard dipisahkan secara jelas (Ringkasan Keuangan, Grafik Arus Kas & Kategori, Penggunaan Anggaran & Kategori Dominan, serta Riwayat Transaksi Terbaru). Kartu statistik menampilkan nominal Rupiah sekaligus persentase perbandingan terhadap bulan sebelumnya, progress bar anggaran menampilkan nominal terpakai dan sisa anggaran, formulir tambah transaksi disederhanakan dengan pilihan kategori satu klik, dan sistem notifikasi aktif memberi konfirmasi transaksi serta peringatan dini apabila pengeluaran mencapai 80% atau melebihi batas anggaran.'
          ),
        ],
      },
    ],
  });

  const buffer = await Packer.toBuffer(doc);
  fs.writeFileSync(DOCX_OUT, buffer);
}

async function generatePptx(imageBuffer: Buffer) {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_16x9';
  pptx.author = 'FinTrack – Smart Personal Finance';
  pptx.title = 'Laporan Tugas Aplikasi Komputer — FinTrack';

  const NAVY = '0B1F3A';
  const DARK_NAVY = '071426';
  const MINT = '10B981';
  const MINT_DARK = '059669';
  const WHITE = 'FFFFFF';
  const SLATE_BG = 'F8FAFC';
  const SLATE_TEXT = '475569';
  const BORDER = 'CBD5E1';

  const addHeader = (slide: PptxGenJS.Slide, tag: string, title: string) => {
    slide.background = { color: SLATE_BG };
    // Top bar
    slide.addShape(pptx.ShapeType.rect, {
      x: 0,
      y: 0,
      w: 13.33,
      h: 0.95,
      fill: { color: NAVY },
    });
    slide.addShape(pptx.ShapeType.rect, {
      x: 0,
      y: 0.95,
      w: 13.33,
      h: 0.05,
      fill: { color: MINT },
    });
    slide.addText(tag, {
      x: 0.6,
      y: 0.14,
      w: 8,
      h: 0.25,
      fontFace: 'Calibri',
      fontSize: 11,
      bold: true,
      color: MINT,
    });
    slide.addText(title, {
      x: 0.6,
      y: 0.38,
      w: 10.5,
      h: 0.45,
      fontFace: 'Calibri',
      fontSize: 22,
      bold: true,
      color: WHITE,
    });
    slide.addText('FinTrack – Smart Personal Finance', {
      x: 9.8,
      y: 0.35,
      w: 2.9,
      h: 0.3,
      align: 'right',
      fontFace: 'Calibri',
      fontSize: 11,
      color: 'CBD5E1',
    });
  };

  const addFooter = (slide: PptxGenJS.Slide, pageNum: number) => {
    slide.addText('Tugas Aplikasi Komputer · FinTrack – Smart Personal Finance', {
      x: 0.6,
      y: 7.1,
      w: 8,
      h: 0.25,
      fontFace: 'Calibri',
      fontSize: 10,
      color: '64748B',
    });
    slide.addText(`${pageNum} / 9`, {
      x: 11.5,
      y: 7.1,
      w: 1.2,
      h: 0.25,
      align: 'right',
      fontFace: 'Calibri',
      fontSize: 10,
      bold: true,
      color: NAVY,
    });
  };

  const addPlaceholder = (
    slide: PptxGenJS.Slide,
    x: number,
    y: number,
    w: number,
    h: number,
    label: string,
    caption: string
  ) => {
    slide.addShape(pptx.ShapeType.roundRect, {
      x,
      y,
      w,
      h,
      rectRadius: 0.08,
      fill: { color: WHITE },
      line: { color: '94A3B8', width: 1.2, dashType: 'dash' },
    });
    slide.addText(label, {
      x: x + 0.3,
      y: y + h / 2 - 0.35,
      w: w - 0.6,
      h: 0.7,
      align: 'center',
      valign: 'middle',
      fontFace: 'Calibri',
      fontSize: 13,
      italic: true,
      color: '64748B',
    });
    slide.addText(caption, {
      x,
      y: y + h + 0.08,
      w,
      h: 0.32,
      align: 'center',
      fontFace: 'Calibri',
      fontSize: 12,
      bold: true,
      color: NAVY,
    });
  };

  // SLIDE 1: COVER
  const s1 = pptx.addSlide();
  s1.background = { color: NAVY };
  s1.addShape(pptx.ShapeType.rect, {
    x: 0,
    y: 0,
    w: 0.28,
    h: 7.5,
    fill: { color: MINT },
  });
  s1.addText('TUGAS APLIKASI KOMPUTER', {
    x: 1.0,
    y: 1.5,
    w: 10,
    h: 0.35,
    fontFace: 'Calibri',
    fontSize: 14,
    bold: true,
    color: MINT,
    charSpacing: 2,
  });
  s1.addText('FinTrack – Smart Personal Finance', {
    x: 1.0,
    y: 2.0,
    w: 11,
    h: 0.9,
    fontFace: 'Calibri',
    fontSize: 40,
    bold: true,
    color: WHITE,
  });
  s1.addText(
    'Perancangan UI/UX Dashboard Sistem Manajemen Keuangan Pribadi Berbasis Web Interaktif',
    {
      x: 1.0,
      y: 2.95,
      w: 10.5,
      h: 0.7,
      fontFace: 'Calibri',
      fontSize: 18,
      color: 'CBD5E1',
    }
  );
  s1.addShape(pptx.ShapeType.roundRect, {
    x: 1.0,
    y: 4.3,
    w: 6.2,
    h: 1.9,
    rectRadius: 0.08,
    fill: { color: DARK_NAVY },
    line: { color: '1E3A5F', width: 1 },
  });
  s1.addText(
    [
      { text: 'Nama   : ', options: { bold: true, color: MINT } },
      { text: '[Isi Nama Lengkap Anda]\n', options: { color: WHITE } },
      { text: 'NIM      : ', options: { bold: true, color: MINT } },
      { text: '[Isi NIM Anda]\n', options: { color: WHITE } },
      { text: 'Kelas    : ', options: { bold: true, color: MINT } },
      { text: '[Isi Kelas Anda]\n', options: { color: WHITE } },
      { text: 'Tugas   : ', options: { bold: true, color: MINT } },
      { text: 'Aplikasi Komputer', options: { color: WHITE } },
    ],
    {
      x: 1.3,
      y: 4.48,
      w: 5.6,
      h: 1.55,
      fontFace: 'Calibri',
      fontSize: 15,
      lineSpacingMultiple: 1.35,
    }
  );

  // SLIDE 2: 1. PROMPT AWAL (FITUR & KONSEP)
  const s2 = pptx.addSlide();
  addHeader(s2, 'BAGIAN 1', '1. Prompt Awal — Konsep & 8 Fitur Utama');
  s2.addShape(pptx.ShapeType.roundRect, {
    x: 0.6,
    y: 1.25,
    w: 12.1,
    h: 1.1,
    rectRadius: 0.06,
    fill: { color: WHITE },
    line: { color: BORDER, width: 1 },
  });
  s2.addText(
    'Tujuan: Membangun aplikasi web dashboard FinTrack – Smart Personal Finance untuk membantu pengguna mencatat, mengelola, dan menganalisis pemasukan, pengeluaran, saldo, serta anggaran bulanan dalam mata uang Rupiah (Rp) dengan konsep Modern Professional (Navy Blue, Putih, Mint Green).',
    {
      x: 0.85,
      y: 1.37,
      w: 11.6,
      h: 0.85,
      fontFace: 'Calibri',
      fontSize: 13.5,
      color: NAVY,
    }
  );

  const features = [
    ['1. Dashboard Keuangan', 'Menampilkan total saldo saat ini, total pemasukan, total pengeluaran, dan sisa anggaran bulanan.'],
    ['2. Input Transaksi', 'Formulir pencatatan transaksi meliputi nominal, kategori, tanggal, dan keterangan.'],
    ['3. Kategori Transaksi', 'Makanan, transportasi, pendidikan, kesehatan, belanja, hiburan, gaji, dan pendapatan lainnya.'],
    ['4. Grafik Keuangan', 'Grafik perbandingan pemasukan dan pengeluaran secara mingguan dan bulanan serta diagram lingkaran.'],
    ['5. Manajemen Anggaran', 'Menentukan batas anggaran bulanan tiap kategori pengeluaran dan memantau realisasinya.'],
    ['6. Riwayat Transaksi', 'Daftar transaksi yang dapat dicari dan difilter berdasarkan tanggal, jenis, dan kategori.'],
    ['7. Analisis Keuangan', 'Ringkasan kondisi keuangan, persentase pengeluaran, kategori terbesar, dan rekomendasi hemat.'],
    ['8. Laporan Keuangan', 'Laporan pemasukan dan pengeluaran bulanan beserta ringkasan hasil pengelolaan keuangan.'],
  ];

  features.forEach((item, idx) => {
    const col = idx < 4 ? 0 : 1;
    const row = idx % 4;
    const x = col === 0 ? 0.6 : 6.8;
    const y = 2.6 + row * 1.1;
    s2.addShape(pptx.ShapeType.roundRect, {
      x,
      y,
      w: 5.9,
      h: 0.95,
      rectRadius: 0.06,
      fill: { color: WHITE },
      line: { color: BORDER, width: 1 },
    });
    s2.addText(item[0], {
      x: x + 0.2,
      y: y + 0.1,
      w: 5.5,
      h: 0.28,
      fontFace: 'Calibri',
      fontSize: 13,
      bold: true,
      color: MINT_DARK,
    });
    s2.addText(item[1], {
      x: x + 0.2,
      y: y + 0.38,
      w: 5.5,
      h: 0.48,
      fontFace: 'Calibri',
      fontSize: 11.5,
      color: SLATE_TEXT,
    });
  });
  addFooter(s2, 2);

  // SLIDE 3: 1. PROMPT AWAL (LAMPIRAN SCREENSHOT)
  const s3 = pptx.addSlide();
  addHeader(s3, 'BAGIAN 1', '1. Prompt Awal — Lampiran Bukti Prompt');
  s3.addShape(pptx.ShapeType.roundRect, {
    x: 1.15,
    y: 1.25,
    w: 11.03,
    h: 5.55,
    rectRadius: 0.08,
    fill: { color: WHITE },
    line: { color: BORDER, width: 1 },
  });
  s3.addImage({
    data: `data:image/png;base64,${imageBuffer.toString('base64')}`,
    x: 1.9,
    y: 1.38,
    w: 9.53,
    h: 5.36,
  });
  addFooter(s3, 3);

  // SLIDE 4: 2. HASIL DESAIN PERTAMA
  const s4 = pptx.addSlide();
  addHeader(s4, 'BAGIAN 2', '2. Hasil Desain Pertama');
  addPlaceholder(
    s4,
    0.6,
    1.35,
    5.9,
    4.9,
    '[ Ruang Kosong — Tempelkan Screenshot Dashboard Desain Pertama ]',
    'Gambar 1: Dashboard Utama & Kartu Statistik (Desain Pertama)'
  );
  addPlaceholder(
    s4,
    6.83,
    1.35,
    5.9,
    4.9,
    '[ Ruang Kosong — Tempelkan Screenshot Grafik / Fitur Desain Pertama ]',
    'Gambar 2: Grafik Arus Kas, Anggaran & Riwayat (Desain Pertama)'
  );
  addFooter(s4, 4);

  // SLIDE 5: 3. EVALUASI HASIL DESAIN PERTAMA
  const s5 = pptx.addSlide();
  addHeader(s5, 'BAGIAN 3', '3. Evaluasi Hasil Desain Pertama');

  // Left card: Kelebihan
  s5.addShape(pptx.ShapeType.roundRect, {
    x: 0.6,
    y: 1.35,
    w: 5.9,
    h: 5.3,
    rectRadius: 0.08,
    fill: { color: WHITE },
    line: { color: BORDER, width: 1 },
  });
  s5.addText('Hal yang Sudah Baik', {
    x: 0.9,
    y: 1.6,
    w: 5.3,
    h: 0.4,
    fontFace: 'Calibri',
    fontSize: 18,
    bold: true,
    color: MINT_DARK,
  });
  s5.addText(
    [
      { text: '• Seluruh 8 fitur utama telah berfungsi interaktif dengan penyimpanan lokal browser (localStorage).\n\n', options: { color: NAVY } },
      { text: '• Palet warna Navy Blue, Putih, dan Mint Green tampil bersih, modern, dan profesional.\n\n', options: { color: NAVY } },
      { text: '• Data simulasi realistis dalam format Rupiah (Rp) langsung terlihat saat halaman dibuka.\n\n', options: { color: NAVY } },
      { text: '• Sidebar navigasi kiri responsif untuk desktop dan perangkat mobile.', options: { color: NAVY } },
    ],
    {
      x: 0.9,
      y: 2.15,
      w: 5.3,
      h: 4.2,
      fontFace: 'Calibri',
      fontSize: 14,
    }
  );

  // Right card: Aspek Perbaikan
  s5.addShape(pptx.ShapeType.roundRect, {
    x: 6.83,
    y: 1.35,
    w: 5.9,
    h: 5.3,
    rectRadius: 0.08,
    fill: { color: WHITE },
    line: { color: BORDER, width: 1 },
  });
  s5.addText('Aspek yang Perlu Diperbaiki', {
    x: 7.13,
    y: 1.6,
    w: 5.3,
    h: 0.4,
    fontFace: 'Calibri',
    fontSize: 18,
    bold: true,
    color: NAVY,
  });
  s5.addText(
    [
      { text: '• Pembagian bagian di dashboard (ringkasan, grafik, anggaran, riwayat) masih perlu dipisahkan secara lebih tegas.\n\n', options: { color: SLATE_TEXT } },
      { text: '• Kartu statistik perlu menampilkan persentase perubahan keuangan dibanding bulan sebelumnya.\n\n', options: { color: SLATE_TEXT } },
      { text: '• Grafik arus kas perlu memperjelas tren perkembangan tiap bulan.\n\n', options: { color: SLATE_TEXT } },
      { text: '• Formulir tambah transaksi perlu lebih ringkas serta perlu ditambahkan notifikasi transaksi & peringatan batas anggaran.', options: { color: SLATE_TEXT } },
    ],
    {
      x: 7.13,
      y: 2.15,
      w: 5.3,
      h: 4.2,
      fontFace: 'Calibri',
      fontSize: 14,
    }
  );
  addFooter(s5, 5);

  // SLIDE 6: 4. PROMPT REVISI (RINGKASAN + RUANG KOSONG FOTO PROMPT REVISI)
  const s6 = pptx.addSlide();
  addHeader(s6, 'BAGIAN 4', '4. Prompt Revisi — Poin Perbaikan & Lampiran');

  s6.addShape(pptx.ShapeType.roundRect, {
    x: 0.6,
    y: 1.3,
    w: 6.2,
    h: 5.5,
    rectRadius: 0.08,
    fill: { color: WHITE },
    line: { color: BORDER, width: 1 },
  });
  s6.addText('10 Poin Perbaikan pada Prompt Revisi', {
    x: 0.85,
    y: 1.48,
    w: 5.7,
    h: 0.35,
    fontFace: 'Calibri',
    fontSize: 15,
    bold: true,
    color: NAVY,
  });
  s6.addText(
    '1. Merapikan tata letak kartu saldo, pemasukan, pengeluaran, & sisa anggaran.\n' +
      '2. Memisahkan ringkasan, grafik, anggaran bulanan, dan riwayat transaksi.\n' +
      '3. Menambahkan persentase perubahan keuangan pada kartu statistik.\n' +
      '4. Memperjelas grafik pemasukan dan pengeluaran perkembangan bulanan.\n' +
      '5. Menampilkan progress bar anggaran terpakai dan sisa anggaran.\n' +
      '6. Memperjelas tampilan kategori pengeluaran terbesar & paling dominan.\n' +
      '7. Menyederhanakan tata letak formulir tambah transaksi.\n' +
      '8. Menambahkan notifikasi transaksi berhasil & peringatan batas anggaran.\n' +
      '9. Merapikan riwayat transaksi agar mudah dicari (kategori, tanggal, jenis).\n' +
      '10. Menyajikan kesimpulan dan rekomendasi penghematan yang mudah dipahami.',
    {
      x: 0.85,
      y: 1.9,
      w: 5.7,
      h: 4.7,
      fontFace: 'Calibri',
      fontSize: 12,
      color: SLATE_TEXT,
      lineSpacingMultiple: 1.28,
    }
  );

  // Ruang Kosong untuk Screenshot Prompt Revisi
  addPlaceholder(
    s6,
    7.05,
    1.3,
    5.68,
    5.0,
    '[ Ruang Kosong ]\n\nTempelkan Screenshot Prompt Revisi Anda di Sini',
    'Lampiran Screenshot Prompt Revisi'
  );
  addFooter(s6, 6);

  // SLIDE 7: 5. HASIL DESAIN AKHIR (DASHBOARD & GRAFIK)
  const s7 = pptx.addSlide();
  addHeader(s7, 'BAGIAN 5', '5. Hasil Desain Akhir — Dashboard & Grafik');
  addPlaceholder(
    s7,
    0.6,
    1.35,
    5.9,
    4.9,
    '[ Ruang Kosong — Tempelkan Screenshot Bagian 01 Ringkasan Keuangan Desain Akhir ]',
    'Gambar 1: Ringkasan Keuangan & Persentase Perubahan Bulanan'
  );
  addPlaceholder(
    s7,
    6.83,
    1.35,
    5.9,
    4.9,
    '[ Ruang Kosong — Tempelkan Screenshot Bagian 02 Grafik Keuangan Desain Akhir ]',
    'Gambar 2: Grafik Perkembangan Bulanan & Proporsi Kategori'
  );
  addFooter(s7, 7);

  // SLIDE 8: 5. HASIL DESAIN AKHIR (ANGGARAN, TRANSAKSI, ANALISIS)
  const s8 = pptx.addSlide();
  addHeader(s8, 'BAGIAN 5', '5. Hasil Desain Akhir — Anggaran, Transaksi & Analisis');
  addPlaceholder(
    s8,
    0.6,
    1.35,
    5.9,
    4.9,
    '[ Ruang Kosong — Tempelkan Screenshot Progress Bar Anggaran & Kategori Dominan ]',
    'Gambar 3: Anggaran Terpakai vs Sisa & Kategori Terbesar'
  );
  addPlaceholder(
    s8,
    6.83,
    1.35,
    5.9,
    4.9,
    '[ Ruang Kosong — Tempelkan Screenshot Riwayat Transaksi / Analisis Keuangan ]',
    'Gambar 4: Riwayat Transaksi, Notifikasi & Analisis Penghematan'
  );
  addFooter(s8, 8);

  // SLIDE 9: KESIMPULAN
  const s9 = pptx.addSlide();
  s9.background = { color: NAVY };
  s9.addShape(pptx.ShapeType.rect, {
    x: 0,
    y: 0,
    w: 13.33,
    h: 0.12,
    fill: { color: MINT },
  });
  s9.addText('KESIMPULAN', {
    x: 0.8,
    y: 1.1,
    w: 11,
    h: 0.35,
    fontFace: 'Calibri',
    fontSize: 13,
    bold: true,
    color: MINT,
    charSpacing: 2,
  });
  s9.addText('FinTrack – Smart Personal Finance', {
    x: 0.8,
    y: 1.5,
    w: 11.5,
    h: 0.65,
    fontFace: 'Calibri',
    fontSize: 32,
    bold: true,
    color: WHITE,
  });

  const takeaways = [
    ['Tata Letak Terstruktur', 'Pemisahan 4 bagian utama di dashboard membuat informasi saldo, arus kas, anggaran, dan riwayat transaksi cepat dipindai tanpa terasa padat.'],
    ['Informasi Finansial Lebih Jelas', 'Persentase perubahan antarbulan, grafik perkembangan bulanan, serta kategori pengeluaran terbesar memberi gambaran menyeluruh atas kondisi keuangan.'],
    ['Kontrol Anggaran & Notifikasi', 'Progress bar anggaran terpakai vs sisa anggaran serta notifikasi otomatis membantu mencegah pengeluaran melampaui batas bulanan.'],
    ['Pengalaman Pengguna Optimal', 'Formulir satu klik, filter transaksi lengkap, analisis kesimpulan praktis, dan penyimpanan lokal menjadikan aplikasi responsif dan siap pakai.'],
  ];

  takeaways.forEach((item, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = col === 0 ? 0.8 : 6.8;
    const y = 2.55 + row * 1.95;
    s9.addShape(pptx.ShapeType.roundRect, {
      x,
      y,
      w: 5.7,
      h: 1.65,
      rectRadius: 0.08,
      fill: { color: DARK_NAVY },
      line: { color: '1E3A5F', width: 1 },
    });
    s9.addText(item[0], {
      x: x + 0.3,
      y: y + 0.22,
      w: 5.1,
      h: 0.35,
      fontFace: 'Calibri',
      fontSize: 16,
      bold: true,
      color: MINT,
    });
    s9.addText(item[1], {
      x: x + 0.3,
      y: y + 0.62,
      w: 5.1,
      h: 0.9,
      fontFace: 'Calibri',
      fontSize: 12.5,
      color: 'E2E8F0',
    });
  });

  s9.addText('Terima Kasih', {
    x: 0.8,
    y: 6.7,
    w: 11.7,
    h: 0.4,
    align: 'right',
    fontFace: 'Calibri',
    fontSize: 16,
    bold: true,
    color: MINT,
  });

  await pptx.writeFile({ fileName: PPTX_OUT });
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const imageBuffer = fs.readFileSync(SCREENSHOT_PATH);
  await generateDocx(imageBuffer);
  await generatePptx(imageBuffer);
  console.log('Generated:', DOCX_OUT);
  console.log('Generated:', PPTX_OUT);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

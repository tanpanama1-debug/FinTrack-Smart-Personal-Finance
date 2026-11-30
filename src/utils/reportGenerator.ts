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
import { generateAllSlideMockups } from './slideMockups';

export interface StudentMeta {
  nama: string;
  nim: string;
  kelas: string;
}

const PROMPT_IMAGE_URL = '/assets/aistudio/Screenshot__223__2b9cb5b7.png';

async function loadPromptScreenshot(): Promise<{
  bytes: Uint8Array | null;
  base64: string | null;
}> {
  try {
    const res = await fetch(PROMPT_IMAGE_URL);
    if (!res.ok) return { bytes: null, base64: null };
    const buf = await res.arrayBuffer();
    const bytes = new Uint8Array(buf);
    let binary = '';
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      const chunk = bytes.subarray(i, i + chunkSize);
      binary += String.fromCharCode(...chunk);
    }
    const base64 = `data:image/png;base64,${btoa(binary)}`;
    return { bytes, base64 };
  } catch {
    return { bytes: null, base64: null };
  }
}

function createPlaceholderBox(
  label: string,
  caption: string,
  heightTwips = 3400
): (Table | Paragraph)[] {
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

function p(
  text: string,
  opts: { bold?: boolean; before?: number; after?: number; indentLeft?: number } = {}
) {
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
        size: 24,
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
        size: 26,
        bold: true,
        color: '000000',
      }),
    ],
  });
}

export async function generateDocxBlob(meta: StudentMeta): Promise<Blob> {
  const nama = meta.nama.trim() || '[Isi Nama Lengkap Anda]';
  const nim = meta.nim.trim() || '[Isi NIM Anda]';
  const kelas = meta.kelas.trim() || '[Isi Kelas Anda]';

  const [{ bytes }, mockups] = await Promise.all([
    loadPromptScreenshot(),
    generateAllSlideMockups(),
  ]);

  const dataUrlToBytes = (dataUrl: string): Uint8Array => {
    const base64Part = dataUrl.split(',')[1] || '';
    const bin = atob(base64Part);
    const arr = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return arr;
  };

  const makeMockupBlock = (dataUrl: string, caption: string): Paragraph[] => [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 120, after: 100 },
      children: [
        new ImageRun({
          type: 'png',
          data: dataUrlToBytes(dataUrl),
          transformation: {
            width: 550,
            height: 348, // exact 1200:760 aspect ratio
          },
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 260 },
      children: [
        new TextRun({
          text: caption,
          font: 'Times New Roman',
          size: 24,
          bold: true,
          color: '000000',
        }),
      ],
    }),
  ];

  const promptImageBlock: (Table | Paragraph)[] = bytes
    ? [
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 120, after: 100 },
          children: [
            new ImageRun({
              type: 'png',
              data: bytes,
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
      ]
    : createPlaceholderBox(
        '[ Lampiran Screenshot Prompt Awal ]',
        'Bukti Lampiran Prompt Awal',
        3000
      );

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
          new Paragraph({
            spacing: { after: 60 },
            children: [
              new TextRun({ text: 'Nama: ', font: 'Times New Roman', size: 24, bold: true }),
              new TextRun({ text: nama, font: 'Times New Roman', size: 24 }),
            ],
          }),
          new Paragraph({
            spacing: { after: 60 },
            children: [
              new TextRun({ text: 'NIM: ', font: 'Times New Roman', size: 24, bold: true }),
              new TextRun({ text: nim, font: 'Times New Roman', size: 24 }),
            ],
          }),
          new Paragraph({
            spacing: { after: 60 },
            children: [
              new TextRun({ text: 'Kelas: ', font: 'Times New Roman', size: 24, bold: true }),
              new TextRun({ text: kelas, font: 'Times New Roman', size: 24 }),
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
          ...promptImageBlock,

          // 2. Hasil Desain Pertama
          sectionHeading('2. Hasil Desain Pertama', true),
          ...makeMockupBlock(
            mockups.design1Dashboard,
            'Gambar 1 (Tampilan Dashboard Keuangan & Grafik Desain Pertama)'
          ),
          ...makeMockupBlock(
            mockups.design1BudgetsTx,
            'Gambar 2 (Halaman Riwayat Transaksi & Filter Desain Pertama)'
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
          ...makeMockupBlock(
            mockups.design2Summary,
            'Gambar 1 (Bagian 01: Ringkasan Keuangan, Persentase Perubahan & Peringatan Anggaran)'
          ),
          ...makeMockupBlock(
            mockups.design2Charts,
            'Gambar 2 (Bagian 02: Grafik Perkembangan Bulanan & Distribusi Kategori)'
          ),
          ...makeMockupBlock(
            mockups.design2BudgetsDominant,
            'Gambar 3 (Bagian 03: Progress Bar Anggaran Bulanan & Kategori Pengeluaran Terbesar)'
          ),
          ...makeMockupBlock(
            mockups.design2HistoryAnalysis,
            'Gambar 4 (Halaman Analisis Keuangan, Kesimpulan, Rekomendasi & Notifikasi)'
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

  const rawBlob = await Packer.toBlob(doc);
  return new Blob([rawBlob], {
    type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  });
}

export async function generatePptxBlob(meta: StudentMeta): Promise<Blob> {
  const nama = meta.nama.trim() || '[Isi Nama Lengkap Anda]';
  const nim = meta.nim.trim() || '[Isi NIM Anda]';
  const kelas = meta.kelas.trim() || '[Isi Kelas Anda]';

  const [{ base64 }, mockups] = await Promise.all([
    loadPromptScreenshot(),
    generateAllSlideMockups(),
  ]);

  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_16x9'; // 13.333 x 7.500 inches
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
    slide.addShape(pptx.ShapeType.rect, {
      x: 0,
      y: 0,
      w: 13.333,
      h: 0.92,
      fill: { color: NAVY },
    });
    slide.addShape(pptx.ShapeType.rect, {
      x: 0,
      y: 0.92,
      w: 13.333,
      h: 0.05,
      fill: { color: MINT },
    });
    slide.addText(tag, {
      x: 0.6,
      y: 0.13,
      w: 4.0,
      h: 0.22,
      fontFace: 'Calibri',
      fontSize: 10.5,
      bold: true,
      color: MINT,
      margin: 0,
    });
    slide.addText(title, {
      x: 0.6,
      y: 0.36,
      w: 8.6,
      h: 0.44,
      fontFace: 'Calibri',
      fontSize: 20,
      bold: true,
      color: WHITE,
      margin: 0,
      valign: 'middle',
    });
    slide.addText('FinTrack – Smart Personal Finance', {
      x: 9.4,
      y: 0.33,
      w: 3.333,
      h: 0.32,
      align: 'right',
      valign: 'middle',
      fontFace: 'Calibri',
      fontSize: 11,
      color: 'CBD5E1',
      margin: 0,
    });
  };

  const addFooter = (slide: PptxGenJS.Slide, pageNum: number) => {
    slide.addShape(pptx.ShapeType.line, {
      x: 0.6,
      y: 7.0,
      w: 12.133,
      h: 0,
      line: { color: 'E2E8F0', width: 0.75 },
    });
    slide.addText('Tugas Aplikasi Komputer · FinTrack – Smart Personal Finance', {
      x: 0.6,
      y: 7.08,
      w: 8.5,
      h: 0.26,
      fontFace: 'Calibri',
      fontSize: 10,
      color: '64748B',
      margin: 0,
    });
    slide.addText(`Halaman ${pageNum} dari 9`, {
      x: 10.733,
      y: 7.08,
      w: 2.0,
      h: 0.26,
      align: 'right',
      fontFace: 'Calibri',
      fontSize: 10,
      bold: true,
      color: NAVY,
      margin: 0,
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
      y: y + h / 2 - 0.45,
      w: w - 0.6,
      h: 0.9,
      align: 'center',
      valign: 'middle',
      fontFace: 'Calibri',
      fontSize: 13,
      italic: true,
      color: '64748B',
    });
    slide.addText(caption, {
      x,
      y: y + h + 0.1,
      w,
      h: 0.32,
      align: 'center',
      fontFace: 'Calibri',
      fontSize: 11.5,
      bold: true,
      color: NAVY,
      margin: 0,
    });
  };

  const addImageComparisonCard = (
    slide: PptxGenJS.Slide,
    x: number,
    imgData: string,
    title: string,
    subtitle: string
  ) => {
    // Card container: y=1.18 to 6.82 (h=5.64), w=5.91
    const cardW = 5.91;
    slide.addShape(pptx.ShapeType.roundRect, {
      x,
      y: 1.18,
      w: cardW,
      h: 5.64,
      rectRadius: 0.08,
      fill: { color: WHITE },
      line: { color: BORDER, width: 1 },
    });

    // Image frame: 1200x760 -> ratio 1.5789; width 5.59 -> height 3.54
    const imgW = 5.59;
    const imgH = 3.54;
    const imgX = x + (cardW - imgW) / 2;
    const imgY = 1.34;

    slide.addShape(pptx.ShapeType.rect, {
      x: imgX - 0.02,
      y: imgY - 0.02,
      w: imgW + 0.04,
      h: imgH + 0.04,
      fill: { color: 'F1F5F9' },
      line: { color: 'E2E8F0', width: 0.75 },
    });
    slide.addImage({
      data: imgData,
      x: imgX,
      y: imgY,
      w: imgW,
      h: imgH,
    });

    // Divider line
    slide.addShape(pptx.ShapeType.line, {
      x: x + 0.24,
      y: 5.08,
      w: cardW - 0.48,
      h: 0,
      line: { color: 'E2E8F0', width: 0.75 },
    });

    slide.addText(title, {
      x: x + 0.24,
      y: 5.22,
      w: cardW - 0.48,
      h: 0.36,
      fontFace: 'Calibri',
      fontSize: 13.5,
      bold: true,
      color: NAVY,
      margin: 0,
      valign: 'top',
    });
    slide.addText(subtitle, {
      x: x + 0.24,
      y: 5.62,
      w: cardW - 0.48,
      h: 1.0,
      fontFace: 'Calibri',
      fontSize: 11.5,
      color: SLATE_TEXT,
      margin: 0,
      valign: 'top',
      lineSpacingMultiple: 1.2,
    });
  };

  // =========================================================
  // SLIDE 1: COVER (Balanced 2-column executive cover)
  // =========================================================
  const s1 = pptx.addSlide();
  s1.background = { color: NAVY };
  s1.addShape(pptx.ShapeType.rect, {
    x: 0,
    y: 0,
    w: 0.24,
    h: 7.5,
    fill: { color: MINT },
  });

  // Left Column
  s1.addText('TUGAS APLIKASI KOMPUTER', {
    x: 0.85,
    y: 1.05,
    w: 6.4,
    h: 0.3,
    fontFace: 'Calibri',
    fontSize: 12.5,
    bold: true,
    color: MINT,
    charSpacing: 2,
    margin: 0,
  });
  s1.addText('FinTrack – Smart\nPersonal Finance', {
    x: 0.85,
    y: 1.45,
    w: 6.4,
    h: 1.45,
    fontFace: 'Calibri',
    fontSize: 38,
    bold: true,
    color: WHITE,
    margin: 0,
    valign: 'top',
  });
  s1.addText(
    'Perancangan UI/UX Dashboard Sistem Manajemen Keuangan Pribadi Berbasis Web Interaktif',
    {
      x: 0.85,
      y: 3.02,
      w: 6.3,
      h: 0.72,
      fontFace: 'Calibri',
      fontSize: 15,
      color: 'CBD5E1',
      margin: 0,
      valign: 'top',
      lineSpacingMultiple: 1.2,
    }
  );

  // Identity Card (4 aligned rows)
  s1.addShape(pptx.ShapeType.roundRect, {
    x: 0.85,
    y: 4.1,
    w: 6.2,
    h: 2.35,
    rectRadius: 0.08,
    fill: { color: DARK_NAVY },
    line: { color: '1E3A5F', width: 1 },
  });
  const idRows: [string, string][] = [
    ['Nama', nama],
    ['NIM', nim],
    ['Kelas', kelas],
    ['Tugas', 'Aplikasi Komputer'],
  ];
  idRows.forEach(([lbl, val], idx) => {
    const rowY = 4.32 + idx * 0.48;
    s1.addText(lbl, {
      x: 1.15,
      y: rowY,
      w: 1.0,
      h: 0.34,
      fontFace: 'Calibri',
      fontSize: 14,
      bold: true,
      color: MINT,
      margin: 0,
      valign: 'middle',
    });
    s1.addText(`:  ${val}`, {
      x: 2.15,
      y: rowY,
      w: 4.65,
      h: 0.34,
      fontFace: 'Calibri',
      fontSize: 14,
      color: WHITE,
      margin: 0,
      valign: 'middle',
    });
  });

  // Right Column: Crisp Preview Card of FinTrack UI
  s1.addShape(pptx.ShapeType.roundRect, {
    x: 7.45,
    y: 1.35,
    w: 5.25,
    h: 4.55,
    rectRadius: 0.1,
    fill: { color: WHITE },
    line: { color: '1E3A5F', width: 1 },
  });
  s1.addImage({
    data: mockups.design2Summary,
    x: 7.62,
    y: 1.52,
    w: 4.91,
    h: 3.11, // exact 1200:760 ratio
  });
  s1.addText('Pratinjau Antarmuka Akhir FinTrack', {
    x: 7.65,
    y: 4.82,
    w: 4.85,
    h: 0.32,
    fontFace: 'Calibri',
    fontSize: 13.5,
    bold: true,
    color: NAVY,
    margin: 0,
  });
  s1.addText(
    'Konsep Modern Professional · Navy Blue, Putih & Mint Green · Data Simulasi Rupiah (Rp)',
    {
      x: 7.65,
      y: 5.16,
      w: 4.85,
      h: 0.55,
      fontFace: 'Calibri',
      fontSize: 11.5,
      color: SLATE_TEXT,
      margin: 0,
      lineSpacingMultiple: 1.2,
    }
  );

  // =========================================================
  // SLIDE 2: 1. PROMPT AWAL — KONSEP & 8 FITUR UTAMA
  // =========================================================
  const s2 = pptx.addSlide();
  addHeader(s2, 'BAGIAN 1', '1. Prompt Awal — Konsep & 8 Fitur Utama');
  s2.addShape(pptx.ShapeType.roundRect, {
    x: 0.6,
    y: 1.18,
    w: 12.133,
    h: 0.92,
    rectRadius: 0.06,
    fill: { color: WHITE },
    line: { color: BORDER, width: 1 },
  });
  s2.addText(
    [
      { text: 'Tujuan Sistem: ', options: { bold: true, color: NAVY } },
      {
        text: 'Membangun aplikasi web dashboard FinTrack – Smart Personal Finance untuk membantu pengguna mencatat, mengelola, dan menganalisis pemasukan, pengeluaran, saldo, serta anggaran bulanan dalam mata uang Rupiah (Rp) dengan konsep Modern Professional (Navy Blue, Putih, Mint Green).',
        options: { color: SLATE_TEXT },
      },
    ],
    {
      x: 0.85,
      y: 1.25,
      w: 11.633,
      h: 0.78,
      fontFace: 'Calibri',
      fontSize: 12.5,
      valign: 'middle',
      margin: 0,
      lineSpacingMultiple: 1.18,
    }
  );

  const features = [
    ['1. Dashboard Keuangan', 'Menampilkan total saldo saat ini, total pemasukan, total pengeluaran, dan sisa anggaran bulanan.'],
    ['2. Input Transaksi', 'Formulir pencatatan transaksi pemasukan & pengeluaran (nominal, kategori, tanggal, keterangan).'],
    ['3. Kategori Transaksi', 'Makanan, transportasi, pendidikan, kesehatan, belanja, hiburan, gaji, dan pendapatan lainnya.'],
    ['4. Grafik Keuangan', 'Grafik batang perbandingan pemasukan & pengeluaran mingguan/bulanan serta diagram lingkaran.'],
    ['5. Manajemen Anggaran', 'Menentukan batas anggaran bulanan tiap kategori pengeluaran dan memantau penggunaannya.'],
    ['6. Riwayat Transaksi', 'Daftar transaksi yang dapat dicari dan difilter berdasarkan tanggal, jenis, dan kategori.'],
    ['7. Analisis Keuangan', 'Ringkasan kondisi keuangan, persentase pengeluaran, kategori terbesar, dan rekomendasi hemat.'],
    ['8. Laporan Keuangan', 'Laporan pemasukan dan pengeluaran bulanan beserta ringkasan hasil pengelolaan keuangan.'],
  ];

  features.forEach((item, idx) => {
    const col = idx < 4 ? 0 : 1;
    const row = idx % 4;
    const x = col === 0 ? 0.6 : 6.82;
    const y = 2.28 + row * 1.16; // ends at 2.28 + 3*1.16 + 1.02 = 6.78
    s2.addShape(pptx.ShapeType.roundRect, {
      x,
      y,
      w: 5.91,
      h: 1.02,
      rectRadius: 0.06,
      fill: { color: WHITE },
      line: { color: BORDER, width: 1 },
    });
    s2.addText(item[0], {
      x: x + 0.22,
      y: y + 0.12,
      w: 5.47,
      h: 0.26,
      fontFace: 'Calibri',
      fontSize: 12.5,
      bold: true,
      color: MINT_DARK,
      margin: 0,
    });
    s2.addText(item[1], {
      x: x + 0.22,
      y: y + 0.4,
      w: 5.47,
      h: 0.52,
      fontFace: 'Calibri',
      fontSize: 11,
      color: SLATE_TEXT,
      margin: 0,
      valign: 'top',
      lineSpacingMultiple: 1.15,
    });
  });
  addFooter(s2, 2);

  // =========================================================
  // SLIDE 3: 1. PROMPT AWAL — LAMPIRAN BUKTI PROMPT
  // =========================================================
  const s3 = pptx.addSlide();
  addHeader(s3, 'BAGIAN 1', '1. Prompt Awal — Lampiran Bukti Prompt');
  if (base64) {
    // 1920x1080 exact 16:9 -> w=9.24, h=5.20 centered inside card
    s3.addShape(pptx.ShapeType.roundRect, {
      x: 1.85,
      y: 1.16,
      w: 9.63,
      h: 5.42,
      rectRadius: 0.08,
      fill: { color: WHITE },
      line: { color: BORDER, width: 1 },
    });
    s3.addImage({
      data: base64,
      x: 2.045,
      y: 1.27,
      w: 9.24,
      h: 5.2,
    });
    s3.addText('Gambar: Bukti Lampiran Prompt Awal pada Google AI Studio', {
      x: 1.85,
      y: 6.64,
      w: 9.63,
      h: 0.28,
      align: 'center',
      fontFace: 'Calibri',
      fontSize: 11.5,
      bold: true,
      color: NAVY,
      margin: 0,
    });
  } else {
    addPlaceholder(
      s3,
      1.6,
      1.25,
      10.13,
      5.1,
      '[ Lampiran Screenshot Prompt Awal ]',
      'Bukti Lampiran Prompt Awal'
    );
  }
  addFooter(s3, 3);

  // =========================================================
  // SLIDE 4: 2. HASIL DESAIN PERTAMA (WITH REAL MOCKUP IMAGES)
  // =========================================================
  const s4 = pptx.addSlide();
  addHeader(s4, 'BAGIAN 2', '2. Hasil Desain Pertama');
  addImageComparisonCard(
    s4,
    0.6,
    mockups.design1Dashboard,
    'Gambar 1: Dashboard Utama & Grafik (Desain Pertama)',
    'Menampilkan 4 kartu statistik (saldo, pemasukan, pengeluaran, sisa anggaran), grafik mingguan, diagram lingkaran kategori, pemantauan anggaran, dan transaksi terbaru.'
  );
  addImageComparisonCard(
    s4,
    6.82,
    mockups.design1BudgetsTx,
    'Gambar 2: Riwayat & Filter Transaksi (Desain Pertama)',
    'Menampilkan formulir pencarian, filter jenis transaksi, filter kategori, filter rentang tanggal, serta tabel transaksi dengan aksi ubah dan hapus.'
  );
  addFooter(s4, 4);

  // =========================================================
  // SLIDE 5: 3. EVALUASI HASIL DESAIN PERTAMA
  // =========================================================
  const s5 = pptx.addSlide();
  addHeader(s5, 'BAGIAN 3', '3. Evaluasi Hasil Desain Pertama');

  // Left card
  s5.addShape(pptx.ShapeType.roundRect, {
    x: 0.6,
    y: 1.22,
    w: 5.91,
    h: 5.58,
    rectRadius: 0.08,
    fill: { color: WHITE },
    line: { color: BORDER, width: 1 },
  });
  s5.addText('Hal yang Sudah Baik (Kelebihan)', {
    x: 0.88,
    y: 1.45,
    w: 5.35,
    h: 0.38,
    fontFace: 'Calibri',
    fontSize: 16.5,
    bold: true,
    color: MINT_DARK,
    margin: 0,
  });
  s5.addShape(pptx.ShapeType.line, {
    x: 0.88,
    y: 1.9,
    w: 5.35,
    h: 0,
    line: { color: 'E2E8F0', width: 0.75 },
  });

  const goodPoints = [
    'Seluruh 8 fitur utama sudah berjalan interaktif dengan penyimpanan lokal (localStorage).',
    'Palet warna Navy Blue, Putih, dan Mint Green tampil bersih, modern, dan profesional.',
    'Data simulasi realistis dalam format Rupiah (Rp) langsung terlihat ketika aplikasi dibuka.',
    'Sidebar navigasi di sisi kiri sudah responsif untuk tampilan desktop maupun mobile.',
  ];
  goodPoints.forEach((txt, idx) => {
    const rowY = 2.08 + idx * 1.12;
    s5.addShape(pptx.ShapeType.roundRect, {
      x: 0.88,
      y: rowY + 0.04,
      w: 0.34,
      h: 0.34,
      rectRadius: 0.06,
      fill: { color: 'ECFDF5' },
    });
    s5.addText('✓', {
      x: 0.88,
      y: rowY + 0.04,
      w: 0.34,
      h: 0.34,
      align: 'center',
      valign: 'middle',
      fontFace: 'Calibri',
      fontSize: 13,
      bold: true,
      color: MINT_DARK,
      margin: 0,
    });
    s5.addText(txt, {
      x: 1.36,
      y: rowY,
      w: 4.87,
      h: 0.88,
      fontFace: 'Calibri',
      fontSize: 13,
      color: NAVY,
      margin: 0,
      valign: 'top',
      lineSpacingMultiple: 1.2,
    });
  });

  // Right card
  s5.addShape(pptx.ShapeType.roundRect, {
    x: 6.82,
    y: 1.22,
    w: 5.91,
    h: 5.58,
    rectRadius: 0.08,
    fill: { color: WHITE },
    line: { color: BORDER, width: 1 },
  });
  s5.addText('Aspek yang Perlu Ditingkatkan', {
    x: 7.1,
    y: 1.45,
    w: 5.35,
    h: 0.38,
    fontFace: 'Calibri',
    fontSize: 16.5,
    bold: true,
    color: NAVY,
    margin: 0,
  });
  s5.addShape(pptx.ShapeType.line, {
    x: 7.1,
    y: 1.9,
    w: 5.35,
    h: 0,
    line: { color: 'E2E8F0', width: 0.75 },
  });

  const improvePoints = [
    'Bagian ringkasan, grafik, anggaran bulanan, dan riwayat transaksi di dashboard perlu dipisah secara tegas.',
    'Kartu statistik perlu menampilkan persentase perubahan keuangan terhadap bulan sebelumnya.',
    'Grafik pemasukan dan pengeluaran perlu menonjolkan tren perkembangan tiap bulan.',
    'Formulir tambah transaksi perlu lebih ringkas serta ditambahkan notifikasi transaksi & batas anggaran.',
  ];
  improvePoints.forEach((txt, idx) => {
    const rowY = 2.08 + idx * 1.12;
    s5.addShape(pptx.ShapeType.roundRect, {
      x: 7.1,
      y: rowY + 0.04,
      w: 0.34,
      h: 0.34,
      rectRadius: 0.06,
      fill: { color: 'F1F5F9' },
    });
    s5.addText(`0${idx + 1}`, {
      x: 7.1,
      y: rowY + 0.04,
      w: 0.34,
      h: 0.34,
      align: 'center',
      valign: 'middle',
      fontFace: 'Calibri',
      fontSize: 11,
      bold: true,
      color: NAVY,
      margin: 0,
    });
    s5.addText(txt, {
      x: 7.58,
      y: rowY,
      w: 4.87,
      h: 0.88,
      fontFace: 'Calibri',
      fontSize: 13,
      color: SLATE_TEXT,
      margin: 0,
      valign: 'top',
      lineSpacingMultiple: 1.2,
    });
  });
  addFooter(s5, 5);

  // =========================================================
  // SLIDE 6: 4. PROMPT REVISI (10 POIN + RUANG KOSONG FOTO)
  // =========================================================
  const s6 = pptx.addSlide();
  addHeader(s6, 'BAGIAN 4', '4. Prompt Revisi — Poin Perbaikan & Lampiran');

  s6.addShape(pptx.ShapeType.roundRect, {
    x: 0.6,
    y: 1.18,
    w: 6.45,
    h: 5.64,
    rectRadius: 0.08,
    fill: { color: WHITE },
    line: { color: BORDER, width: 1 },
  });
  s6.addText('10 Poin Perbaikan pada Prompt Revisi', {
    x: 0.86,
    y: 1.36,
    w: 5.93,
    h: 0.34,
    fontFace: 'Calibri',
    fontSize: 15,
    bold: true,
    color: NAVY,
    margin: 0,
  });
  s6.addShape(pptx.ShapeType.line, {
    x: 0.86,
    y: 1.76,
    w: 5.93,
    h: 0,
    line: { color: 'E2E8F0', width: 0.75 },
  });

  const revPoints = [
    'Rapikan tata letak saldo, pemasukan, pengeluaran, & sisa anggaran.',
    'Pisahkan ringkasan, grafik, anggaran bulanan, dan riwayat transaksi.',
    'Tampilkan nominal Rupiah dan persentase perubahan pada kartu statistik.',
    'Perjelas grafik pemasukan & pengeluaran untuk tren setiap bulan.',
    'Tambahkan progress bar anggaran terpakai dan sisa anggaran.',
    'Perbaiki tampilan kategori pengeluaran terbesar agar lebih dominan.',
    'Sederhanakan formulir tambah transaksi agar lebih mudah digunakan.',
    'Tambahkan notifikasi transaksi berhasil & peringatan batas anggaran.',
    'Rapikan riwayat transaksi agar mudah dicari (kategori, tanggal, jenis).',
    'Sajikan kesimpulan & rekomendasi penghematan yang mudah dipahami.',
  ];
  revPoints.forEach((pt, idx) => {
    const rowY = 1.88 + idx * 0.48;
    const numStr = idx + 1 < 10 ? `0${idx + 1}` : `${idx + 1}`;
    s6.addText(numStr, {
      x: 0.86,
      y: rowY,
      w: 0.34,
      h: 0.4,
      fontFace: 'Calibri',
      fontSize: 11.5,
      bold: true,
      color: MINT_DARK,
      margin: 0,
      valign: 'middle',
    });
    s6.addText(pt, {
      x: 1.24,
      y: rowY,
      w: 5.55,
      h: 0.4,
      fontFace: 'Calibri',
      fontSize: 11.5,
      color: SLATE_TEXT,
      margin: 0,
      valign: 'middle',
    });
  });

  // Empty space reserved for user's Prompt Revisi screenshot (per user instruction)
  addPlaceholder(
    s6,
    7.28,
    1.18,
    5.45,
    5.15,
    '[ Ruang Kosong ]\n\nTempelkan Screenshot Prompt Revisi Anda di Sini',
    'Lampiran Screenshot Prompt Revisi'
  );
  addFooter(s6, 6);

  // =========================================================
  // SLIDE 7: 5. HASIL DESAIN AKHIR — RINGKASAN & GRAFIK
  // =========================================================
  const s7 = pptx.addSlide();
  addHeader(s7, 'BAGIAN 5', '5. Hasil Desain Akhir — Ringkasan & Grafik');
  addImageComparisonCard(
    s7,
    0.6,
    mockups.design2Summary,
    'Gambar 1: Bagian 01 Ringkasan Keuangan & Peringatan',
    'Kartu statistik kini menampilkan persentase perubahan dibanding bulan lalu (+6,3% pemasukan, +5,9% pengeluaran), status sisa anggaran, dan banner peringatan batas anggaran.'
  );
  addImageComparisonCard(
    s7,
    6.82,
    mockups.design2Charts,
    'Gambar 2: Bagian 02 Grafik Perkembangan Bulanan',
    'Grafik langsung membandingkan arus kas antarbulan (Sep, Okt, Nov) lengkap dengan label nominal, selisih bersih bulanan, rata-rata periode, dan diagram proporsi kategori.'
  );
  addFooter(s7, 7);

  // =========================================================
  // SLIDE 8: 5. HASIL DESAIN AKHIR — ANGGARAN, TRANSAKSI & ANALISIS
  // =========================================================
  const s8 = pptx.addSlide();
  addHeader(s8, 'BAGIAN 5', '5. Hasil Desain Akhir — Anggaran & Analisis');
  addImageComparisonCard(
    s8,
    0.6,
    mockups.design2BudgetsDominant,
    'Gambar 3: Anggaran Terpakai vs Sisa & Kategori Dominan',
    'Setiap kategori menampilkan progress bar berwarna status, jumlah terpakai vs sisa anggaran, serta panel khusus Kategori Pengeluaran Terbesar dan peringkat 3 teratas.'
  );
  addImageComparisonCard(
    s8,
    6.82,
    mockups.design2HistoryAnalysis,
    'Gambar 4: Analisis Penghematan & Notifikasi Otomatis',
    'Menyajikan kesimpulan kondisi keuangan dalam poin ringkas, rekomendasi penghematan bernomor dengan estimasi hemat per bulan, serta notifikasi toast transaksi & batas anggaran.'
  );
  addFooter(s8, 8);

  // =========================================================
  // SLIDE 9: KESIMPULAN
  // =========================================================
  const s9 = pptx.addSlide();
  s9.background = { color: NAVY };
  s9.addShape(pptx.ShapeType.rect, {
    x: 0,
    y: 0,
    w: 13.333,
    h: 0.1,
    fill: { color: MINT },
  });
  s9.addText('KESIMPULAN', {
    x: 0.6,
    y: 0.85,
    w: 12.133,
    h: 0.3,
    fontFace: 'Calibri',
    fontSize: 12.5,
    bold: true,
    color: MINT,
    charSpacing: 2,
    margin: 0,
  });
  s9.addText('FinTrack – Smart Personal Finance', {
    x: 0.6,
    y: 1.2,
    w: 12.133,
    h: 0.6,
    fontFace: 'Calibri',
    fontSize: 30,
    bold: true,
    color: WHITE,
    margin: 0,
  });
  s9.addText(
    'Aplikasi manajemen keuangan pribadi yang terstruktur, informatif, dan responsif dengan kombinasi warna Navy Blue, Putih, dan Mint Green.',
    {
      x: 0.6,
      y: 1.82,
      w: 12.133,
      h: 0.35,
      fontFace: 'Calibri',
      fontSize: 13.5,
      color: 'CBD5E1',
      margin: 0,
    }
  );

  const takeaways = [
    ['01. Tata Letak Terstruktur', 'Pemisahan 4 bagian utama di dashboard membuat informasi saldo, grafik arus kas, anggaran bulanan, dan riwayat transaksi mudah dipindai tanpa terasa padat.'],
    ['02. Informasi Finansial Lebih Jelas', 'Persentase perubahan antarbulan pada kartu statistik, tren grafik bulanan, dan sorotan kategori pengeluaran terbesar memberi gambaran kondisi keuangan secara instan.'],
    ['03. Kontrol Anggaran & Notifikasi', 'Progress bar anggaran terpakai vs sisa anggaran serta notifikasi otomatis membantu pengguna mencegah pengeluaran melampaui batas bulanan.'],
    ['04. Pengalaman Pengguna Optimal', 'Formulir tambah transaksi satu klik, filter riwayat lengkap, analisis kesimpulan praktis, ekspor CSV/cetak laporan, dan penyimpanan lokal siap digunakan.'],
  ];

  takeaways.forEach((item, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = col === 0 ? 0.6 : 6.82;
    const y = 2.45 + row * 2.05;
    s9.addShape(pptx.ShapeType.roundRect, {
      x,
      y,
      w: 5.91,
      h: 1.8,
      rectRadius: 0.08,
      fill: { color: DARK_NAVY },
      line: { color: '1E3A5F', width: 1 },
    });
    s9.addText(item[0], {
      x: x + 0.3,
      y: y + 0.24,
      w: 5.31,
      h: 0.34,
      fontFace: 'Calibri',
      fontSize: 15.5,
      bold: true,
      color: MINT,
      margin: 0,
    });
    s9.addText(item[1], {
      x: x + 0.3,
      y: y + 0.66,
      w: 5.31,
      h: 0.94,
      fontFace: 'Calibri',
      fontSize: 12.5,
      color: 'E2E8F0',
      margin: 0,
      valign: 'top',
      lineSpacingMultiple: 1.2,
    });
  });

  s9.addText('Terima Kasih', {
    x: 0.6,
    y: 6.8,
    w: 12.133,
    h: 0.35,
    align: 'right',
    fontFace: 'Calibri',
    fontSize: 15,
    bold: true,
    color: MINT,
    margin: 0,
  });

  const out = (await pptx.write({ outputType: 'blob' })) as Blob;
  return new Blob([out], {
    type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  });
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  window.setTimeout(() => {
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, 1500);
}

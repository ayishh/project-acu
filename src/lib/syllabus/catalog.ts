import type { SchoolYear, SyllabusNode, SyllabusUnit } from "@/types";

export const STANDARD_1_UNITS: SyllabusUnit[] = [
  {
    code: "Y1-1.0",
    schoolYear: 1,
    title: {
      en: "1.0 Whole Numbers up to 100",
      bm: "1.0 Nombor Bulat hingga 100",
    },
    limits: {
      en: "Numbers 0–100, words 0–20, ordinals 1st–10th, number bonds up to 18",
      bm: "Nombor 0–100, perkataan 0–20, tertib 1–10, ikatan nombor hingga 18",
    },
    nodes: [
      {
        code: "Y1-1.1",
        unitCode: "Y1-1.0",
        schoolYear: 1,
        title: {
          en: "1.1 Count, Read & Write Numbers (0–100)",
          bm: "1.1 Bilang, Sebut & Tulis Nombor (0–100)",
        },
      },
      {
        code: "Y1-1.2",
        unitCode: "Y1-1.0",
        schoolYear: 1,
        title: {
          en: "1.2 Number Words (0–20) & Ordinals",
          bm: "1.2 Perkataan Nombor (0–20) & Nombor Tertib",
        },
      },
      {
        code: "Y1-1.3",
        unitCode: "Y1-1.0",
        schoolYear: 1,
        title: {
          en: "1.3 Number Bonds up to 18",
          bm: "1.3 Ikatan Nombor hingga 18",
        },
      },
    ],
  },
  {
    code: "Y1-2.0",
    schoolYear: 1,
    title: {
      en: "2.0 Basic Operations",
      bm: "2.0 Operasi Asas",
    },
    limits: {
      en: "Addition & subtraction within 30, mental arithmetic up to 18",
      bm: "Tambah & tolak dalam lingkungan 30, congak hingga 18",
    },
    nodes: [
      {
        code: "Y1-2.1",
        unitCode: "Y1-2.0",
        schoolYear: 1,
        title: {
          en: "2.1 Addition within 30",
          bm: "2.1 Tambah dalam Lingkungan 30",
        },
      },
      {
        code: "Y1-2.2",
        unitCode: "Y1-2.0",
        schoolYear: 1,
        title: {
          en: "2.2 Subtraction within 30",
          bm: "2.2 Tolak dalam Lingkungan 30",
        },
      },
      {
        code: "Y1-2.3",
        unitCode: "Y1-2.0",
        schoolYear: 1,
        title: {
          en: "2.3 Mental Maths (up to 18) & Word Problems",
          bm: "2.3 Congak (hingga 18) & Masalah Harian",
        },
      },
    ],
  },
  {
    code: "Y1-3.0",
    schoolYear: 1,
    title: {
      en: "3.0 Money",
      bm: "3.0 Wang",
    },
    limits: {
      en: "Coins 5–50 sen, notes RM1/RM5/RM10, exchange 100 sen = RM1",
      bm: "Syiling 5–50 sen, wang kertas RM1/RM5/RM10, 100 sen = RM1",
    },
    nodes: [
      {
        code: "Y1-3.1",
        unitCode: "Y1-3.0",
        schoolYear: 1,
        title: {
          en: "3.1 Recognise Coins & Notes up to RM10",
          bm: "3.1 Kenal Syiling & Wang Kertas hingga RM10",
        },
      },
      {
        code: "Y1-3.2",
        unitCode: "Y1-3.0",
        schoolYear: 1,
        title: {
          en: "3.2 Exchange Money & Needs vs. Wants",
          bm: "3.2 Tukar Wang & Keperluan lwn Kehendak",
        },
      },
    ],
  },
  {
    code: "Y1-4.0",
    schoolYear: 1,
    title: {
      en: "4.0 Space",
      bm: "4.0 Ruang",
    },
    limits: {
      en: "2D shapes (square, rectangle, triangle, circle) & simple patterns",
      bm: "Bentuk 2D (segi empat, segi tiga, bulatan) & pola mudah",
    },
    nodes: [
      {
        code: "Y1-4.1",
        unitCode: "Y1-4.0",
        schoolYear: 1,
        title: {
          en: "4.1 Identify 2D Shapes & Features",
          bm: "4.1 Kenal Pasti Bentuk 2D & Ciri-ciri",
        },
      },
      {
        code: "Y1-4.2",
        unitCode: "Y1-4.0",
        schoolYear: 1,
        title: {
          en: "4.2 Simple 2D Shape Patterns",
          bm: "4.2 Pola Bentuk 2D Mudah",
        },
      },
    ],
  },
  {
    code: "Y1-5.0",
    schoolYear: 1,
    title: {
      en: "5.0 Time",
      bm: "5.0 Masa",
    },
    limits: {
      en: "Time of day, days, months, analog clock in hours only",
      bm: "Waktu dalam sehari, hari, bulan, jam analog (jam sahaja)",
    },
    nodes: [
      {
        code: "Y1-5.1",
        unitCode: "Y1-5.0",
        schoolYear: 1,
        title: {
          en: "5.1 Days of Week & Months of Year",
          bm: "5.1 Hari dalam Seminggu & Bulan dalam Setahun",
        },
      },
      {
        code: "Y1-5.2",
        unitCode: "Y1-5.0",
        schoolYear: 1,
        title: {
          en: "5.2 Tell Time in Hours Only",
          bm: "5.2 Baca Waktu (Jam Sahaja)",
        },
      },
    ],
  },
  {
    code: "Y1-6.0",
    schoolYear: 1,
    title: {
      en: "6.0 Length",
      bm: "6.0 Ukuran Panjang",
    },
    limits: {
      en: "Non-standard units & standard centimetres (cm)",
      bm: "Unit bukan piawai & unit piawai sentimeter (cm)",
    },
    nodes: [
      {
        code: "Y1-6.1",
        unitCode: "Y1-6.0",
        schoolYear: 1,
        title: {
          en: "6.1 Compare Length (Non-Standard Units)",
          bm: "6.1 Banding Panjang (Unit Bukan Piawai)",
        },
      },
      {
        code: "Y1-6.2",
        unitCode: "Y1-6.0",
        schoolYear: 1,
        title: {
          en: "6.2 Measure Length in Centimetres (cm)",
          bm: "6.2 Ukur Panjang dalam Sentimeter (cm)",
        },
      },
    ],
  },
  {
    code: "Y1-7.0",
    schoolYear: 1,
    title: {
      en: "7.0 Data Handling",
      bm: "7.0 Pengurusan Data",
    },
    limits: {
      en: "Collect, sort, and read simple pictographs (1 picture = 1 item)",
      bm: "Kumpul, susun dan baca piktograf mudah (1 gambar = 1 item)",
    },
    nodes: [
      {
        code: "Y1-7.1",
        unitCode: "Y1-7.0",
        schoolYear: 1,
        title: {
          en: "7.1 Read Simple Pictographs",
          bm: "7.1 Baca Piktograf Mudah",
        },
      },
    ],
  },
];

export const STANDARD_5_UNITS: SyllabusUnit[] = [
  {
    code: "Y5-1.0",
    schoolYear: 5,
    title: {
      en: "1.0 Whole Numbers & Basic Operations",
      bm: "1.0 Nombor Bulat dan Operasi Asas",
    },
    limits: {
      en: "Numbers up to 1,000,000, primes up to 100, mixed ops, one unknown",
      bm: "Nombor hingga 1,000,000, perdana hingga 100, operasi bergabung, anu",
    },
    nodes: [
      {
        code: "Y5-1.1",
        unitCode: "Y5-1.0",
        schoolYear: 5,
        title: { en: "1.1 Number Value (up to 1,000,000)", bm: "1.1 Nilai Nombor (hingga 1,000,000)" },
      },
      {
        code: "Y5-1.2",
        unitCode: "Y5-1.0",
        schoolYear: 5,
        title: { en: "1.2 Prime Numbers (within 100)", bm: "1.2 Nombor Perdana (dalam 100)" },
      },
      {
        code: "Y5-1.3",
        unitCode: "Y5-1.0",
        schoolYear: 5,
        title: { en: "1.3 Estimation", bm: "1.3 Penganggaran" },
      },
      {
        code: "Y5-1.4",
        unitCode: "Y5-1.0",
        schoolYear: 5,
        title: { en: "1.4 Rounding Off", bm: "1.4 Pembundaran" },
      },
      {
        code: "Y5-1.5",
        unitCode: "Y5-1.0",
        schoolYear: 5,
        title: { en: "1.5 Number Patterns", bm: "1.5 Pola Nombor" },
      },
      {
        code: "Y5-1.6",
        unitCode: "Y5-1.0",
        schoolYear: 5,
        title: { en: "1.6 Basic Operations", bm: "1.6 Operasi Asas" },
      },
      {
        code: "Y5-1.7",
        unitCode: "Y5-1.0",
        schoolYear: 5,
        title: { en: "1.7 Mixed Operations", bm: "1.7 Operasi Bergabung" },
      },
      {
        code: "Y5-1.8",
        unitCode: "Y5-1.0",
        schoolYear: 5,
        title: { en: "1.8 Using Unknowns (Anu)", bm: "1.8 Penggunaan Anu" },
      },
      {
        code: "Y5-1.9",
        unitCode: "Y5-1.0",
        schoolYear: 5,
        title: { en: "1.9 Problem Solving", bm: "1.9 Penyelesaian Masalah" },
      },
    ],
  },
  {
    code: "Y5-2.0",
    schoolYear: 5,
    title: {
      en: "2.0 Fractions, Decimals & Percentages",
      bm: "2.0 Pecahan, Perpuluhan dan Peratus",
    },
    limits: {
      en: "Denominators ≤ 10, decimals ≤ 3 places, percentages over 100%",
      bm: "Penyebut ≤ 10, perpuluhan ≤ 3 tempat, peratus melebihi 100%",
    },
    nodes: [
      {
        code: "Y5-2.1",
        unitCode: "Y5-2.0",
        schoolYear: 5,
        title: { en: "2.1 Multiplying Fractions", bm: "2.1 Darab Pecahan" },
      },
      {
        code: "Y5-2.2",
        unitCode: "Y5-2.0",
        schoolYear: 5,
        title: { en: "2.2 Decimals (Rounding & Operations)", bm: "2.2 Perpuluhan (Bundar & Operasi)" },
      },
      {
        code: "Y5-2.3",
        unitCode: "Y5-2.0",
        schoolYear: 5,
        title: { en: "2.3 Percentages (incl. > 100%)", bm: "2.3 Peratus (termasuk > 100%)" },
      },
      {
        code: "Y5-2.4",
        unitCode: "Y5-2.0",
        schoolYear: 5,
        title: { en: "2.4 Problem Solving", bm: "2.4 Penyelesaian Masalah" },
      },
    ],
  },
  {
    code: "Y5-3.0",
    schoolYear: 5,
    title: {
      en: "3.0 Money",
      bm: "3.0 Wang",
    },
    limits: {
      en: "Up to RM1,000,000, savings, interest, credit vs. cash",
      bm: "Hingga RM1,000,000, simpanan, faedah, kredit lwn tunai",
    },
    nodes: [
      {
        code: "Y5-3.1",
        unitCode: "Y5-3.0",
        schoolYear: 5,
        title: { en: "3.1 Basic Operations with Money", bm: "3.1 Operasi Asas Melibatkan Wang" },
      },
      {
        code: "Y5-3.2",
        unitCode: "Y5-3.0",
        schoolYear: 5,
        title: { en: "3.2 Mixed Operations with Money", bm: "3.2 Operasi Bergabung Melibatkan Wang" },
      },
      {
        code: "Y5-3.3",
        unitCode: "Y5-3.0",
        schoolYear: 5,
        title: { en: "3.3 Savings & Investments", bm: "3.3 Simpanan dan Pelaburan" },
      },
      {
        code: "Y5-3.4",
        unitCode: "Y5-3.0",
        schoolYear: 5,
        title: { en: "3.4 Credit & Debt Management", bm: "3.4 Kredit dan Pengurusan Hutang" },
      },
      {
        code: "Y5-3.5",
        unitCode: "Y5-3.0",
        schoolYear: 5,
        title: { en: "3.5 Problem Solving", bm: "3.5 Penyelesaian Masalah" },
      },
    ],
  },
  {
    code: "Y5-4.0",
    schoolYear: 5,
    title: {
      en: "4.0 Time",
      bm: "4.0 Masa dan Waktu",
    },
    limits: {
      en: "Duration, leap years, unit conversions with fractions & decimals",
      bm: "Tempoh masa, tahun lompat, tukar unit pecahan & perpuluhan",
    },
    nodes: [
      {
        code: "Y5-4.1",
        unitCode: "Y5-4.0",
        schoolYear: 5,
        title: { en: "4.1 Duration (Tempoh Masa)", bm: "4.1 Tempoh Masa" },
      },
      {
        code: "Y5-4.2",
        unitCode: "Y5-4.0",
        schoolYear: 5,
        title: { en: "4.2 Convert Units of Time", bm: "4.2 Tukar Unit Masa" },
      },
      {
        code: "Y5-4.3",
        unitCode: "Y5-4.0",
        schoolYear: 5,
        title: { en: "4.3 Add & Subtract Time", bm: "4.3 Tambah & Tolak Masa" },
      },
      {
        code: "Y5-4.4",
        unitCode: "Y5-4.0",
        schoolYear: 5,
        title: { en: "4.4 Problem Solving", bm: "4.4 Penyelesaian Masalah" },
      },
    ],
  },
  {
    code: "Y5-5.0",
    schoolYear: 5,
    title: {
      en: "5.0 Measurement",
      bm: "5.0 Ukuran dan Sukatan",
    },
    limits: {
      en: "Length (mm–km), Mass (g–kg), Liquid Volume (ml–l) in fractions & decimals",
      bm: "Panjang (mm–km), Jisim (g–kg), Isi Padu Cecair (ml–l)",
    },
    nodes: [
      {
        code: "Y5-5.1",
        unitCode: "Y5-5.0",
        schoolYear: 5,
        title: { en: "5.1 Length (mm, cm, m, km)", bm: "5.1 Panjang (mm, cm, m, km)" },
      },
      {
        code: "Y5-5.2",
        unitCode: "Y5-5.0",
        schoolYear: 5,
        title: { en: "5.2 Mass (g, kg)", bm: "5.2 Jisim (g, kg)" },
      },
      {
        code: "Y5-5.3",
        unitCode: "Y5-5.0",
        schoolYear: 5,
        title: { en: "5.3 Volume of Liquid (ml, l)", bm: "5.3 Isi Padu Cecair (ml, l)" },
      },
      {
        code: "Y5-5.4",
        unitCode: "Y5-5.0",
        schoolYear: 5,
        title: { en: "5.4 Problem Solving", bm: "5.4 Penyelesaian Masalah" },
      },
    ],
  },
  {
    code: "Y5-6.0",
    schoolYear: 5,
    title: {
      en: "6.0 Space",
      bm: "6.0 Ruang",
    },
    limits: {
      en: "Regular polygons ≤ 8 sides, angles, composite area & volume",
      bm: "Poligon sekata ≤ 8 sisi, sudut, luas & isi padu gabungan",
    },
    nodes: [
      {
        code: "Y5-6.1",
        unitCode: "Y5-6.0",
        schoolYear: 5,
        title: { en: "6.1 Regular Polygons", bm: "6.1 Poligon Sekata" },
      },
      {
        code: "Y5-6.2",
        unitCode: "Y5-6.0",
        schoolYear: 5,
        title: { en: "6.2 Interior Angles", bm: "6.2 Sudut Pedalaman" },
      },
      {
        code: "Y5-6.3",
        unitCode: "Y5-6.0",
        schoolYear: 5,
        title: { en: "6.3 Perimeter & Area", bm: "6.3 Perimeter dan Luas" },
      },
      {
        code: "Y5-6.4",
        unitCode: "Y5-6.0",
        schoolYear: 5,
        title: { en: "6.4 Volume of Composite Solids", bm: "6.4 Isi Padu Pepejal Gabungan" },
      },
      {
        code: "Y5-6.5",
        unitCode: "Y5-6.0",
        schoolYear: 5,
        title: { en: "6.5 Problem Solving", bm: "6.5 Penyelesaian Masalah" },
      },
    ],
  },
  {
    code: "Y5-7.0",
    schoolYear: 5,
    title: {
      en: "7.0 Coordinates, Ratio & Proportion",
      bm: "7.0 Koordinat, Nisbah dan Kadaran",
    },
    limits: {
      en: "First-quadrant distance, ratio a : b, unitary method",
      bm: "Jarak sukuan pertama, nisbah a : b, kaedah unitari",
    },
    nodes: [
      {
        code: "Y5-7.1",
        unitCode: "Y5-7.0",
        schoolYear: 5,
        title: { en: "7.1 Coordinates (First Quadrant)", bm: "7.1 Koordinat (Sukuan Pertama)" },
      },
      {
        code: "Y5-7.2",
        unitCode: "Y5-7.0",
        schoolYear: 5,
        title: { en: "7.2 Ratio (a : b)", bm: "7.2 Nisbah (a : b)" },
      },
      {
        code: "Y5-7.3",
        unitCode: "Y5-7.0",
        schoolYear: 5,
        title: { en: "7.3 Proportion (Unitary Method)", bm: "7.3 Kadaran (Kaedah Unitari)" },
      },
      {
        code: "Y5-7.4",
        unitCode: "Y5-7.0",
        schoolYear: 5,
        title: { en: "7.4 Problem Solving", bm: "7.4 Penyelesaian Masalah" },
      },
    ],
  },
  {
    code: "Y5-8.0",
    schoolYear: 5,
    title: {
      en: "8.0 Data Handling",
      bm: "8.0 Pengurusan Data",
    },
    limits: {
      en: "Pie charts, mode, median, mean & range of ungrouped data",
      bm: "Carta pai, mod, median, min & julat data tak terkumpul",
    },
    nodes: [
      {
        code: "Y5-8.1",
        unitCode: "Y5-8.0",
        schoolYear: 5,
        title: { en: "8.1 Pie Charts", bm: "8.1 Carta Pai" },
      },
      {
        code: "Y5-8.2",
        unitCode: "Y5-8.0",
        schoolYear: 5,
        title: { en: "8.2 Mode, Median, Mean & Range", bm: "8.2 Mod, Median, Min & Julat" },
      },
      {
        code: "Y5-8.3",
        unitCode: "Y5-8.0",
        schoolYear: 5,
        title: { en: "8.3 Problem Solving", bm: "8.3 Penyelesaian Masalah" },
      },
    ],
  },
];

export const ALL_UNITS: SyllabusUnit[] = [...STANDARD_1_UNITS, ...STANDARD_5_UNITS];

export function getUnitsForYear(year: SchoolYear): SyllabusUnit[] {
  return year === 1 ? STANDARD_1_UNITS : STANDARD_5_UNITS;
}

export function getAllNodeCodes(year: SchoolYear): string[] {
  return getUnitsForYear(year).flatMap((unit) => unit.nodes.map((n) => n.code));
}

export function findNodeByCode(code: string): SyllabusNode | undefined {
  for (const unit of ALL_UNITS) {
    const found = unit.nodes.find((node) => node.code === code);
    if (found) return found;
  }
  return undefined;
}

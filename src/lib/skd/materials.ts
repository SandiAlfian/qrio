// Ringkasan materi pendalaman per submateri kisi-kisi KepmenPANRB 674/2026.
// Ditulis mandiri untuk latihan - ringkasan umum, bukan kutipan sumber berbayar.
import type { Category } from "@/types/skd";

export type Material = {
  slug: string;
  title: string;
  category: Category;
  summary: string;
  tips: string[];
};

export const materials: Material[] = [
  // --- TWK ---
  {
    slug: "nasionalisme",
    title: "Nasionalisme",
    category: "TWK",
    summary:
      "Nasionalisme adalah rasa cinta tanah air yang mendorong warga negara memprioritaskan kepentingan bangsa tanpa harus merendahkan bangsa lain. Soal TWK biasanya menguji pemahaman tentang simbol negara, sejarah perjuangan, dan sikap nasionalisme yang sehat dalam kehidupan berbangsa.",
    tips: ["Hafal simbol & tanggal nasional sebagai fakta dasar.", "Jawaban eksklusif/merendahkan bangsa lain hampir selalu salah."],
  },
  {
    slug: "integritas",
    title: "Integritas",
    category: "TWK",
    summary:
      "Integritas adalah kesesuaian antara kata dan tindakan, termasuk menolak gratifikasi, menjaga amanah, dan bersikap jujur meski tanpa pengawasan. Kunci soal integritas hampir selalu pada sikap menolak, melaporkan, dan memilih kebenaran meski berbiaya pribadi.",
    tips: ["Cari opsi yang menolak + melaporkan, bukan yang menunda.", "Menerima 'hadiah kecil' tetap pelanggaran - nilai tidak menentukan status."],
  },
  {
    slug: "bela-negara",
    title: "Bela Negara",
    category: "TWK",
    summary:
      "Bela negara adalah hak dan kewajiban setiap warga negara sesuai UUD 1945 Pasal 30. Bentuknya menyesuaikan usia dan kemampuan: pelajar belajar dan menjaga persatuan, ASN dan profesional bekerja sesuai bidangnya, serta warga siap saat negara memanggil.",
    tips: ["Ingat dasar hukumnya: Pasal 30 UUD 1945.", "Pilih bentuk bela negara yang sesuai usia & peran - bukan yang ekstrem."],
  },
  {
    slug: "empat-konsensus-kebangsaan",
    title: "Empat Konsensus Kebangsaan",
    category: "TWK",
    summary:
      "Empat konsensus kebangsaan adalah Pancasila, UUD 1945, NKRI, dan Bhinneka Tunggal Ika - landasan yang disepakati bersama agar keragaman tidak memecah persatuan. Soal sering menguji urutan, makna, dan pembedanya dari istilah lain yang mirip.",
    tips: ["Hafal empatnya berurutan: Pancasila - UUD 1945 - NKRI - Bhinneka Tunggal Ika.", "Waspadai distractor berupa istilah resmi tapi bukan konsensus."],
  },
  {
    slug: "bahasa-indonesia",
    title: "Bahasa Indonesia",
    category: "TWK",
    summary:
      "Materi bahasa Indonesia mencakup ejaan yang disempurnakan, kata baku, imbuhan, dan kalimat efektif. Soal TWK bahasa menguji ketelitian aturan main bahasa baku, bukan gaya penulisan pribadi.",
    tips: ["Kata baku ada di KBBI - hindari bentuk serapan yang tidak disempurnakan.", "Untuk imbuhan, teliti perubahan bunyi awalan kata dasar."],
  },
  // --- TIU ---
  {
    slug: "silogisme",
    title: "Silogisme",
    category: "TIU",
    summary:
      "Silogisme menarik kesimpulan dari dua premis yang sudah diberikan. Kuncinya: kesimpulan hanya boleh mengandung apa yang sudah ada di premis - tanpa menambah asumsi, tanpa membalik hubungan, tanpa memperluas ke semua.",
    tips: ["Tulis premis dalam bentuk himpunan bila bingung.", "Kata 'semua' tidak bisa dibalik; 'sebagian' tidak bisa diperluas."],
  },
  {
    slug: "penalaran-induktif",
    title: "Penalaran Induktif",
    category: "TIU",
    summary:
      "Penalaran induktif menarik kesimpulan umum dari pengamatan yang berulang. Kesimpulannya berupa 'paling mungkin', bukan kepastian - dan arah sebab-akibak tidak boleh dibalik tanpa data.",
    tips: ["Pilih kesimpulan yang paling moderat, bukan yang terlalu kuat.", "Korelasi belum tentu sebab-akibak."],
  },
  {
    slug: "analitis",
    title: "Analitis",
    category: "TIU",
    summary:
      "Analitis menguji kemampuan menilai syarat-syarat secara logis: apa yang pasti benar, apa yang mungkin, dan apa yang mustahil dari kombinasi pernyataan yang diberikan. Biasanya berupa aturan berantai 'jika-maka'.",
    tips: ["Ikuti rantai syarat ke arah yang diminta - jangan membalik.", "Bedakan 'pasti' dengan 'mungkin' saat memilih kesimpulan."],
  },
  {
    slug: "berhitung",
    title: "Berhitung",
    category: "TIU",
    summary:
      "Berhitung mencakup aritmetika dasar, persen, rata-rata, dan operasi cepat tanpa kalkulator. Yang diuji adalah kecepatan dan ketepatan memilih jalan pintas perhitungan.",
    tips: ["Pecah persen menjadi 10% + 5% dst.", "Bulatkan dulu bila opsi jaraknya jauh, lalu presisi."],
  },
  {
    slug: "deret-angka",
    title: "Deret Angka",
    category: "TIU",
    summary:
      "Deret angka disejajarkan dengan mencari pola selisih (aritmetika), rasio (geometri), atau pola majemuk seperti selisih yang sendiri membentuk deret. Kuncinya menguji pola sederhana dulu sebelum pola rumit.",
    tips: ["Cek selisih dulu, lalu rasio, baru pola lain.", "Deret positif naik - pastikan konsistensi tanda."],
  },
  {
    slug: "perbandingan-kuantitatif",
    title: "Perbandingan Kuantitatif",
    category: "TIU",
    summary:
      "Perbandingan kuantitatif menuntut penyamaan satuan dan waktu sebelum membandingkan dua kuantitas. Kesalahan paling sering adalah membandingkan angka dengan satuan yang berbeda.",
    tips: ["Samakan satuan dulu (jam vs menit, kg vs gram).", "Hitung masing-masing dulu, bandingkan di akhir."],
  },
  {
    slug: "soal-cerita",
    title: "Soal Cerita",
    category: "TIU",
    summary:
      "Soal cerita mengubah narasi menjadi matematika: identifikasi data yang diketahui, yang ditanyakan, dan hubungan keduanya. Banyak data biasanya hanya pengalih perhatian.",
    tips: ["Tandai data yang benar-benar dipakai; buang yang tidak perlu.", "Cek kembali apakah jawaban masuk akal secara konteks."],
  },
  {
    slug: "serial",
    title: "Serial (Figural)",
    category: "TIU",
    summary:
      "Serial figural menguji pola perubahan bentuk antar urutan: rotasi, penambahan elemen, perubahan posisi, atau pergantian warna. Yang dicari adalah ciri yang berubah secara teratur.",
    tips: ["Telusuri satu ciri per waktu (bentuk, lalu jumlah, lalu posisi).", "Uji tiap opsi ke gambar terakhir sebelum memilih."],
  },
  {
    slug: "analogi",
    title: "Analogi (Figural)",
    category: "TIU",
    summary:
      "Analogi figural menuntut hubungan A:B diterapkan pada C:D. Yang diuji adalah kemampuan melihat aturan hubungan, bukan kemiripan bentuk semata.",
    tips: ["Temukan aturan dari pasangan pertama, bukan kesamaan visual.", "Hati-hati opsi yang mirip bentuk tapi hubungannya terbalik."],
  },
  {
    slug: "penalaran-matriks",
    title: "Penalaran Matriks",
    category: "TIU",
    summary:
      "Penalaran matriks mengisi kotak kosong dari pola baris dan kolom: aritmetika, kelipatan, rotasi, atau kombinasi ciri. Selalu periksa baris dan kolom sekaligus.",
    tips: ["Cek baris dulu, lalu kolom - pola biasanya konsisten di keduanya.", "Kunci dengan menguji pola ke seluruh opsi, bukan menebak."],
  },
  // --- TKP ---
  {
    slug: "pelayanan-publik",
    title: "Pelayanan Publik",
    category: "TKP",
    summary:
      "Pelayanan publik yang baik bersifat ramah, cekatan, transparan, dan tanpa pamrih. Skor terti diberikan pada sikap yang mendengarkan, menawarkan solusi, dan tetap tenang menghadapi keluhan.",
    tips: ["Dengarkan dulu, baru tawarkan solusi.", "Hindari membalas emosi dan menunda tanpa penjelasan."],
  },
  {
    slug: "jejaring-kerja",
    title: "Jejaring Kerja",
    category: "TKP",
    summary:
      "Jejaring kerja adalah kemampuan membangun koordinasi dengan unit lain dan pihak eksternal secara kolaboratif. Jawaban terbaik biasanya yang mengajak menyusun kesepakatan bersama, bukan menuntut atau menghindari.",
    tips: ["Pilih opsi yang melibatkan semua pihak secara transparan.", "Hindari jalur pintas seperti koneksi pribadi."],
  },
  {
    slug: "sosial-budaya",
    title: "Sosial Budaya",
    category: "TKP",
    summary:
      "Sosial budaya menguji sikap menghargai keragaman suku, agama, dan adat tanpa mengorbankan profesionalisme. Sikap terbaik menghormati sekaligus tetap menjaga tugas.",
    tips: ["Menghormati + tetap profesional = skor tertinggi.", "Hindari menghindar dan mengkritik di depan umum."],
  },
  {
    slug: "adaptasi-tik",
    title: "Adaptasi TIK",
    category: "TKP",
    summary:
      "Adaptasi TIK adalah kemampuan menyesuaikan diri dengan perkembangan teknologi baru: mau mempelajari, mencoba, dan memperbaiki cara kerja. Jawaban terbaik selalu yang proaktif belajar.",
    tips: ["Proaktif mempelajari panduan = skor tertinggi.", "Menolak atau menunggu diajari menurunkan skor."],
  },
  {
    slug: "profesionalisme",
    title: "Profesionalisme",
    category: "TKP",
    summary:
      "Profesionalisme mencakup tanggung jawab, akuntabilitas, dan kompetensi. Mengakui kesalahan sendiri lalu memperbaikinya segera selalu lebih tinggi daripada menutupi atau menunda.",
    tips: ["Akui + perbaiki segera.", "Jangan menyalahkan pihak lain atau menunggu tenggat lewat."],
  },
  {
    slug: "antiradikalisme",
    title: "Antiradikalisme",
    category: "TKP",
    summary:
      "Antiradikalisme adalah sikap menolak paham kekerasan dan ekstremisme dengan cara yang benar: tidak menyebar, tidak terlibat, menyimpan bukti, dan melaporkan ke pihak berwenang.",
    tips: ["Simpan bukti lalu laporkan - jangan terlibat maupun membalas.", "Meneruskan ajakan kekerasan termasuk pelanggaran."],
  },
];

export function getMaterial(slug: string): Material | undefined {
  return materials.find((m) => m.slug === slug);
}

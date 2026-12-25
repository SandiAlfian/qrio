// Soal CONTOH TKP untuk UI dummy. Bukan soal resmi BKN, bukan bocoran ujian.
// Mengikuti kisi-kisi 674/2026: pelayanan publik, jejaring kerja, sosial budaya,
// adaptasi TIK, profesionalisme, antiradikalisme. Tiap opsi bernilai 1-5.
import type { SkdQuestion } from "@/types/skd";

export const contohTkp: SkdQuestion[] = [
  {
    id: "tkp-c01",
    category: "TKP",
    submateri: "Pelayanan Publik",
    text: "Warga datang ke loket dengan marah karena antreannya lama. Sikap petugas yang paling tepat adalah...",
    options: [
      { id: "a", text: "Menjawab dengan nada sama agar dihargai", score: 1 },
      { id: "b", text: "Menjauhi loket sampai warga tenang", score: 2 },
      { id: "c", text: "Mendengarkan dengan tenang lalu menawarkan solusi antrean", score: 5 },
      { id: "d", text: "Menjelaskan aturan berulang tanpa empati", score: 3 },
      { id: "e", text: "Meminta warga menunggu tanpa penjelasan", score: 4 },
    ],
    explanation: {
      concept: "Pelayanan publik yang ramah, cekatan, dan tanpa pamrih.",
      optionNotes: {
        a: "Membalas emosi memperpanjang konflik (skor 1).",
        b: "Menghindari tanggung jawab, bukan solusi (skor 2).",
        c: "Dengarkan dulu, lalu tawarkan solusi - pelayanan empatik dan cekatan (skor 5).",
        d: "Formal tanpa empati; warga merasa tidak didengar (skor 3).",
        e: "Mengabaikan kebutuhan warga akan informasi (skor 4).",
      },
      materialSlug: "pelayanan-publik",
    },
  },
  {
    id: "tkp-c02",
    category: "TKP",
    submateri: "Jejaring Kerja",
    text: "Tim Anda dan tim lain sama-sama menginginkan sumber daya terbatas. Tindakan yang paling tepat adalah...",
    options: [
      { id: "a", text: "Menuntut prioritas untuk tim sendiri", score: 2 },
      { id: "b", text: "Menggunakan koneksi pribadi agar menang", score: 1 },
      { id: "c", text: "Diam-diam mengambil sumber daya lebih dulu", score: 4 },
      { id: "d", text: "Menyusun kesepakatan bersama berdasarkan kebutuhan", score: 5 },
      { id: "e", text: "Menunggu keputusan atasan tanpa usulan", score: 3 },
    ],
    explanation: {
      concept: "Jejaring kerja: membangun kolaborasi internal dan eksternal.",
      optionNotes: {
        a: "Sikap kompetitif merusak kerja sama (skor 2).",
        b: "Memakai koneksi pribadi tidak profesional (skor 1).",
        c: "Tidak transparan; mengambil jalan pintas (skor 4).",
        d: "Kolaboratif dan berbasis kebutuhan - jejaring kerja sehat (skor 5).",
        e: "Pasif; tidak berkontribusi menyelesaikan masalah (skor 3).",
      },
      materialSlug: "jejaring-kerja",
    },
  },
  {
    id: "tkp-c03",
    category: "TKP",
    submateri: "Sosial Budaya",
    text: "Rekan kerja merayakan hari raya kepercayaan yang berbeda dengan Anda. Sikap yang paling sesuai adalah...",
    options: [
      { id: "a", text: "Menganggapnya tidak penting", score: 1 },
      { id: "b", text: "Menghindari interaksi agar tidak salah paham", score: 2 },
      { id: "c", text: "Ikut serta tanpa memahami maknanya", score: 3 },
      { id: "d", text: "Menghormati dengan ucapan selamat dan tetap bekerja profesional", score: 5 },
      { id: "e", text: "Menanyakan makna perayaan kepada rekan yang merayakan", score: 4 },
    ],
    explanation: {
      concept: "Sosial budaya: menghargai keragaman.",
      optionNotes: {
        a: "Tidak menghargai perbedaan (skor 1).",
        b: "Menghindari justru memperuncing perbedaan (skor 2).",
        c: "Terlibat tanpa pengertian; bisa dianggap tidak tulus (skor 3).",
        d: "Menghormati sekaligus menjaga profesionalisme (skor 5).",
        e: "Positif ingin memahami, tetapi belum menunjukkan sikap penghormatan penuh (skor 4).",
      },
      materialSlug: "sosial-budaya",
    },
  },
  {
    id: "tkp-c04",
    category: "TKP",
    submateri: "Adaptasi TIK",
    text: "Sistem baru diluncurkan dan Anda belum bisa menggunakannya. Tindakan pertama yang paling tepat adalah...",
    options: [
      { id: "a", text: "Menolak memakai sistem selama mungkin", score: 1 },
      { id: "b", text: "Meminta sistem lama dipasang kembali", score: 2 },
      { id: "c", text: "Mempelajari panduan dan mencoba langsung", score: 5 },
      { id: "d", text: "Menjalankan sistem tanpa membaca petunjuk", score: 4 },
      { id: "e", text: "Menunggu orang lain yang paham mengajari", score: 3 },
    ],
    explanation: {
      concept: "Adaptasi TIK: menyesuaikan diri dengan perkembangan teknologi.",
      optionNotes: {
        a: "Menolak perkembangan teknologi (skor 1).",
        b: "Mundur dari perkembangan yang sudah berjalan (skor 2).",
        c: "Proaktif mempelajari dan mencoba - adaptasi TIK yang tepat (skor 5).",
        d: "Sudah mencoba sendiri tetapi ceroboh; berisiko salah prosedur (skor 4).",
        e: "Pasif dan bergantung pada orang lain (skor 3).",
      },
      materialSlug: "adaptasi-tik",
    },
  },
  {
    id: "tkp-c05",
    category: "TKP",
    submateri: "Profesionalisme",
    text: "Anda menemukan kesalahan pada pekerjaan Anda sendiri menjelang tenggat. Yang paling tepat adalah...",
    options: [
      { id: "a", text: "Menggeser kesalahan pada pihak lain", score: 1 },
      { id: "b", text: "Membiarkan agar tidak ada yang tahu", score: 2 },
      { id: "c", text: "Melaporkan kesalahan dan memperbaikinya segera", score: 5 },
      { id: "d", text: "Meminta rekan membetulkan diam-diam", score: 3 },
      { id: "e", text: "Menunggu tenggat lewat lalu membetulkan", score: 4 },
    ],
    explanation: {
      concept: "Profesionalisme: akuntabilitas dan integritas.",
      optionNotes: {
        a: "Tidak jujur dan menyalahkan pihak lain (skor 1).",
        b: "Menyembunyikan kesalahan tanpa perbaikan (skor 2).",
        c: "Tanggung jawab dan proaktif memperbaiki (skor 5).",
        d: "Kesalahan diperbaiki, tetapi melibatkan orang lain untuk menutupi (skor 3).",
        e: "Akhirnya diperbaiki, tetapi terlambat dan tenggat terbuang (skor 4).",
      },
      materialSlug: "profesionalisme",
    },
  },
  {
    id: "tkp-c06",
    category: "TKP",
    submateri: "Antiradikalisme",
    text: "Anda menerima pesan berisi ajakan kekerasan dari kelompok tak dikenal. Tindakan yang paling tepat adalah...",
    options: [
      { id: "a", text: "Mengikuti ajakan kelompok untuk mencoba", score: 1 },
      { id: "b", text: "Meneruskan pesan ke banyak kontak", score: 2 },
      { id: "c", text: "Membalas dengan pesan permusuhan", score: 3 },
      { id: "d", text: "Menyimpan bukti dan melaporkan ke pihak berwenang", score: 5 },
      { id: "e", text: "Mengabaikan pesan tanpa menyimpan bukti", score: 4 },
    ],
    explanation: {
      concept: "Antiradikalisme: menolak kekerasan dan melaporkan.",
      optionNotes: {
        a: "Terlibat langsung dengan ajakan radikal (skor 1).",
        b: "Menyebarkan ajakan kekerasan ke orang lain (skor 2).",
        c: "Membalas kekerasan dengan kekerasan (skor 3).",
        d: "Tepat: simpan bukti, laporkan, jangan terlibat (skor 5).",
        e: "Tidak ikut menyebar, tetapi kehilangan bukti untuk pelaporan (skor 4).",
      },
      materialSlug: "antiradikalisme",
    },
  },
];

-- Gap kisi-kisi 674/2026 pada paket-skd-01 (hasil review GATE C1):
--   buang 6 soal topik lama kisi-kisi 2024 (analogi verbal, figural
--   ketidaksamaan) -> ganti 6 soal orisinal Qrio (penalaran induktif x5,
--   penalaran matriks x1; source original-qrio, verified=false).
-- Regenerasi: node --import ./scripts/test-setup.mjs scripts/import-paket01-gap.mjs

delete from public.questions where id in (
  'P1-TIU-01',
  'P1-TIU-02',
  'P1-TIU-03',
  'P1-TIU-04',
  'P1-TIU-05',
  'P1-TIU-34'
);

insert into public.questions
  (id, package_id, category, submateri, material_slug, text, options, correct_option_id, explanation, source, verified, order_index)
values
  ('qrio-tiu-ind-01', 'paket-skd-01', 'TIU', 'Penalaran Induktif', 'penalaran-induktif', 'Sebuah sekolah menguji kebiasaan belajar pada 30 siswa kelas VIII. Hasilnya, 24 di antara mereka mengalami kenaikan nilai matematika setelah belajar pagi selama 30 menit. Kesimpulan yang paling tepat dari data tersebut adalah...', $json$[{"id":"a","text":"Semua siswa yang belajar pagi pasti nilainya naik"},{"id":"b","text":"Belajar pagi berpengaruh terhadap peningkatan nilai matematika pada sebagian besar siswa"},{"id":"c","text":"Siswa yang tidak belajar pagi pasti nilainya turun"},{"id":"d","text":"Nilai matematika hanya bisa naik jika belajar pada pagi hari"},{"id":"e","text":"Kenaikan nilai hanya terjadi pada siswa kelas VIII"}]$json$::jsonb, 'b', $json${"concept":"Kesimpulan induktif harus sesuai cakupan data: 24 dari 30 siswa menunjukkan pengaruh positif belajar pagi pada sebagian besar, bukan pada semuanya. Pernyataan absolut ('semua', 'pasti', 'hanya') melampaui data yang tersedia.","steps":["Cermati cakupan data: 24 dari 30 siswa","Pilih kesimpulan yang mencakup mayoritas tanpa mengklaim kepastian","Abaikan opsi dengan kata mutlak: semua, pasti, hanya"],"materialSlug":"penalaran-induktif"}$json$::jsonb, 'original-qrio', false, 30),
  ('qrio-tiu-ind-02', 'paket-skd-01', 'TIU', 'Penalaran Induktif', 'penalaran-induktif', 'Tiga kali hujan datang bersamaan dengan angin dari timur, dan ketiga kali itu pula air sungai dekat kota naik. Kesimpulan yang paling tepat adalah...', $json$[{"id":"a","text":"Angin timur selalu menyebabkan hujan turun"},{"id":"b","text":"Hujan yang disertai angin timur berpotensi diikuti kenaikan air sungai"},{"id":"c","text":"Air sungai hanya bisa naik saat hujan"},{"id":"d","text":"Angin timur selalu terjadi setelah air sungai naik"},{"id":"e","text":"Hujan tidak pernah turun tanpa angin timur"}]$json$::jsonb, 'b', $json${"concept":"Dari pengamatan berulang yang selalu berpasangan, kesimpulan induktif yang aman memakai bahasa 'berpotensi', bukan sebab-mutlak atau keharusan. Tiga pengamatan belum cukup untuk klaim kepastian.","steps":["Catat pengamatan yang berulang: hujan + angin timur bersamaan dengan air sungai naik","Gunakan bahasa kemungkinan, bukan kepastian","Tolak opsi yang menambah sebab atau urutan waktu yang tidak diamati"],"materialSlug":"penalaran-induktif"}$json$::jsonb, 'original-qrio', false, 31),
  ('qrio-tiu-ind-03', 'paket-skd-01', 'TIU', 'Penalaran Induktif', 'penalaran-induktif', 'Pada 10 transaksi terakhir di sebuah toko, setiap kali promo diberlakukan jumlah pembeli meningkat. Prediksi yang paling beralasan untuk promo berikutnya adalah...', $json$[{"id":"a","text":"Jumlah pembeli pasti meningkat dua kali lipat"},{"id":"b","text":"Jumlah pembeli kemungkinan besar meningkat, meski tidak harus dua kali lipat"},{"id":"c","text":"Promo selalu merugikan penjual"},{"id":"d","text":"Jumlah pembeli tidak akan berubah sama sekali"},{"id":"e","text":"Pembeli hanya datang saat promo berlaku, tanpa kecuali"}]$json$::jsonb, 'b', $json${"concept":"Pola pada 10 transaksi memberi dasar ramalan berkecenderungan naik, tetapi besaran kenaikannya tidak dapat dipastikan. Hindari klaim berlebihan seperti 'pasti dua kali lipat'.","steps":["Lihat pola pada 10 transaksi: promo diikuti kenaikan pembeli","Ramal kecenderungan umum, bukan angka pasti","Singkirkan opsi mutlak dan opsi yang bertentangan dengan pola data"],"materialSlug":"penalaran-induktif"}$json$::jsonb, 'original-qrio', false, 32),
  ('qrio-tiu-ind-04', 'paket-skd-01', 'TIU', 'Penalaran Induktif', 'penalaran-induktif', 'Seorang peneliti mengamati hampir semua partikel yang diuji memuai setelah dipanaskan, tetapi satu partikel justru menyusut. Kesimpulan yang paling tepat adalah...', $json$[{"id":"a","text":"Semua partikel memuai setelah dipanaskan"},{"id":"b","text":"Sebagian besar partikel memuai saat dipanaskan, dan satu pengecualian perlu diteliti lebih lanjut"},{"id":"c","text":"Partikel tertentu selalu menyusut saat dipanaskan"},{"id":"d","text":"Pemanasan tidak memengaruhi volume partikel sama sekali"},{"id":"e","text":"Penelitian harus dihentikan karena hasilnya bertentangan"}]$json$::jsonb, 'b', $json${"concept":"Induksi mengizinkan kesimpulan umum dari banyak kasus selama pengecualian tetap diakui. Satu anomali tidak membatalkan pola, tetapi menuntut penelusuran lebih lanjut - bukan pengabaian atau penghentian.","steps":["Ringkas pola: hampir semua memuai, ada satu anomali","Buat kesimpulan umum yang tetap mengakui pengecualian","Tolak opsi absolut dan opsi yang membuang salah satu data"],"materialSlug":"penalaran-induktif"}$json$::jsonb, 'original-qrio', false, 33),
  ('qrio-tiu-ind-05', 'paket-skd-01', 'TIU', 'Penalaran Induktif', 'penalaran-induktif', 'Sebuah kafe sepi pada pagi hari tetapi ramai pada sore hari. Data menunjukkan kafe itu berada di kawasan perkantoran. Penjelasan yang paling beralasan adalah...', $json$[{"id":"a","text":"Makanan di kafe tersebut kurang enak pada pagi hari"},{"id":"b","text":"Kawasan perkantoran ramai pada jam kerja dan lebih sepi sebelum jam kerja"},{"id":"c","text":"Kafe tersebut hanya buka pada sore hari"},{"id":"d","text":"Orang tidak menyukai kafe yang berada di kawasan perkantoran"},{"id":"e","text":"Pada pagi hari tidak ada orang yang makan atau minum"}]$json$::jsonb, 'b', $json${"concept":"Kesimpulan induktif terbaik menghubungkan pola waktu (sepi pagi, ramai sore) dengan konteks lokasi kawasan perkantoran, tanpa menambah asumsi yang tidak didukung data.","steps":["Gabungkan dua fakta: pola jam dan lokasi kawasan perkantoran","Pilih penjelasan paling sederhana yang didukung data","Tolak opsi yang menambah klaim tanpa bukti"],"materialSlug":"penalaran-induktif"}$json$::jsonb, 'original-qrio', false, 34),
  ('qrio-tiu-mtx-01', 'paket-skd-01', 'TIU', 'Penalaran Matriks', 'penalaran-matriks', 'Perhatikan matriks berikut (dibaca baris per baris):
Bentuk berulang dalam urutan: ◧ → ◨ → ◩ → ◪ → ◫ → ◧ → ...
Baris 1: ◧ ◨ ◩
Baris 2: ◨ ◩ ◪
Baris 3: ◩ ◪ ?
Bentuk yang tepat untuk tanda tanya adalah...', $json$[{"id":"a","text":"◧"},{"id":"b","text":"◨"},{"id":"c","text":"◩"},{"id":"d","text":"◪"},{"id":"e","text":"◫"}]$json$::jsonb, 'e', $json${"concept":"Setiap baris bergeser satu langkah ke kanan dalam siklus bentuk yang sama. Baris 3 berurutan ◩, ◪, lalu ◫ karena ◫ adalah bentuk berikutnya setelah ◪ dalam siklus.","steps":["Kenali siklus bentuk: ◧ → ◨ → ◩ → ◪ → ◫","Perhatikan tiap baris bergeser satu posisi ke kanan","Lengkapi baris 3: ◩, ◪, lalu ◫"],"materialSlug":"penalaran-matriks"}$json$::jsonb, 'original-qrio', false, 63)
on conflict (id) do update set
  package_id = excluded.package_id,
  category = excluded.category,
  submateri = excluded.submateri,
  material_slug = excluded.material_slug,
  text = excluded.text,
  options = excluded.options,
  correct_option_id = excluded.correct_option_id,
  explanation = excluded.explanation,
  source = excluded.source,
  verified = excluded.verified,
  order_index = excluded.order_index;

import { Question } from "@/types/exam";

/**
 * Paket C — 30 soal latihan SKD CPNS terkurasi
 * Komposisi proporsional SKD: 8 TWK, 10 TIU, 12 TKP.
 */
export const PAKET_C_QUESTIONS: Question[] = [
  // =========================================================================
  // TWK (8 Soal: pc-twk-1 .. pc-twk-8)
  // =========================================================================
  {
    id: "pc-twk-1",
    subtest: "TWK",
    topic: "Nasionalisme",
    difficulty: "HOTS",
    prompt:
      "Di tengah maraknya arus informasi lintas batas, sekelompok mahasiswa di daerah perbatasan mengembangkan aplikasi kamus digital bahasa daerah yang terintegrasi dengan bahasa Indonesia sebagai bahasa pengantar utama. Inisiatif tersebut paling tepat dimaknai sebagai wujud nasionalisme kultural karena...",
    options: [
      {
        label: "A",
        text: "Menggantikan peran bahasa Indonesia sebagai bahasa resmi kenegaraan dengan bahasa daerah setempat",
        score: 0,
      },
      {
        label: "B",
        text: "Melestarikan kekayaan budaya lokal sekaligus memperkuat fungsi bahasa Indonesia sebagai pemersatu bangsa di era digital",
        score: 5,
      },
      {
        label: "C",
        text: "Membatasi akses masyarakat perbatasan terhadap kosakata bahasa asing agar tidak terpengaruh budaya luar",
        score: 0,
      },
      {
        label: "D",
        text: "Menjadikan teknologi digital sebagai syarat mutlak bagi pengakuan identitas kebudayaan daerah",
        score: 0,
      },
      {
        label: "E",
        text: "Memfokuskan pembangunan nasional hanya pada wilayah perbatasan yang rawan pergeseran budaya",
        score: 0,
      },
    ],
    explanation:
      "Nasionalisme kultural merawat keberagaman budaya daerah (termasuk bahasa daerah) tanpa menegasikan kedudukan bahasa Indonesia sebagai bahasa persatuan, bahkan memanfaatkannya untuk saling memperkaya di ruang digital.",
  },
  {
    id: "pc-twk-2",
    subtest: "TWK",
    topic: "Integritas",
    difficulty: "HOTS",
    prompt:
      "Seorang panitia pengadaan barang dan jasa pemerintah menemukan bahwa spesifikasi teknis dalam dokumen lelang yang disusun atasannya secara tidak langsung hanya mengarah pada satu merek distributor tertentu yang merupakan kerabat dekat atasan tersebut. Sikap berintegritas yang paling tepat dilakukan panitia tersebut adalah...",
    options: [
      {
        label: "A",
        text: "Melanjutkan proses lelang sesuai dokumen agar tidak menimbulkan konflik internal dengan atasan",
        score: 0,
      },
      {
        label: "B",
        text: "Mengusulkan revisi spesifikasi teknis secara tertulis agar bersifat netral dan kompetitif sesuai prinsip pengadaan yang adil, serta melaporkannya melalui saluran pengawasan jika ditolak",
        score: 5,
      },
      {
        label: "C",
        text: "Mengundurkan diri secara diam-diam dari kepanitiaan tanpa mencatat temuan penyimpangan tersebut",
        score: 0,
      },
      {
        label: "D",
        text: "Meminta distributor lain menyesuaikan produknya secara informal agar tetap bisa mengikuti lelang",
        score: 0,
      },
      {
        label: "E",
        text: "Menunda pengumuman lelang hingga akhir tahun anggaran agar proyek dibatalkan otomatis",
        score: 0,
      },
    ],
    explanation:
      "Integritas ASN menuntut keberanian menjaga objektivitas dan transparansi pengadaan publik. Mengusulkan perbaikan spesifikasi secara resmi dan memanfaatkan mekanisme pengawasan internal/whistleblowing mencegah praktik KKN.",
  },
  {
    id: "pc-twk-3",
    subtest: "TWK",
    topic: "Pilar Negara",
    difficulty: "Sedang",
    prompt:
      "Berdasarkan Pasal 23A UUD NRI Tahun 1945, pajak dan pungutan lain yang bersifat memaksa untuk keperluan negara diatur dengan undang-undang. Makna konstitusional dari ketentuan tersebut adalah...",
    options: [
      {
        label: "A",
        text: "Pemerintah pusat dapat menetapkan tarif pajak baru kapan saja melalui peraturan menteri tanpa persetujuan DPR",
        score: 0,
      },
      {
        label: "B",
        text: "Setiap pungutan wajib oleh negara harus memiliki dasar hukum undang-undang yang dibahas bersama DPR sebagai wujud kedaulatan rakyat",
        score: 5,
      },
      {
        label: "C",
        text: "Warga negara berhak menolak membayar pajak apabila belum merasakan manfaat pembangunan secara langsung",
        score: 0,
      },
      {
        label: "D",
        text: "Pemerintah daerah memiliki kewenangan penuh membuat pajak baru di luar ketentuan undang-undang nasional",
        score: 0,
      },
      {
        label: "E",
        text: "Pajak hanya dipungut dari badan usaha besar untuk menjaga daya beli masyarakat berpenghasilan rendah",
        score: 0,
      },
    ],
    explanation:
      "Prinsip 'no taxation without representation' tercermin dalam Pasal 23A UUD NRI 1945: pungutan yang memaksa harus diatur dengan undang-undang yang melibatkan persetujuan wakil rakyat (DPR).",
  },
  {
    id: "pc-twk-4",
    subtest: "TWK",
    topic: "Bela Negara",
    difficulty: "HOTS",
    prompt:
      "Serangan siber berupa penyebaran disinformasi terstruktur menjelang pemilu bertujuan memecah belah kepercayaan publik terhadap penyelenggara negara. Dalam kerangka bela negara nonmiliter, peran strategis yang dapat dilakukan ASN dan masyarakat sipil adalah...",
    options: [
      {
        label: "A",
        text: "Membagikan ulang setiap informasi viral agar masyarakat segera mengetahui isu yang sedang berkembang",
        score: 0,
      },
      {
        label: "B",
        text: "Memperkuat literasi digital, memverifikasi sumber informasi sebelum menyebarkan, dan aktif mengklarifikasi hoaks berbasis data resmi",
        score: 5,
      },
      {
        label: "C",
        text: "Menutup seluruh akun media sosial pribadi hingga tahapan pemilu selesai dilaksanakan",
        score: 0,
      },
      {
        label: "D",
        text: "Menyerahkan sepenuhnya penanganan disinformasi kepada aparat pertahanan militer tanpa perlu partisipasi warga",
        score: 0,
      },
      {
        label: "E",
        text: "Membuat akun anonim tandingan untuk menyerang balik kelompok yang berbeda pandangan politik",
        score: 0,
      },
    ],
    explanation:
      "Ancaman nirmiliter di era siber menuntut ketahanan informasi masyarakat. Literasi digital, verifikasi fakta, dan komunikasi publik berbasis data merupakan kontribusi nyata bela negara sesuai profesi dan peran warga.",
  },
  {
    id: "pc-twk-5",
    subtest: "TWK",
    topic: "Pilar Negara",
    difficulty: "Sedang",
    prompt:
      "Kebijakan pemerataan akses listrik dan internet hingga wilayah Tertinggal, Terdepan, dan Terluar (3T) merupakan implementasi langsung nilai-nilai Pancasila, khususnya sila ke...",
    options: [
      {
        label: "A",
        text: "Pertama, karena mendorong masyarakat mensyukuri kemajuan teknologi",
        score: 0,
      },
      {
        label: "B",
        text: "Kedua, karena menjamin kebebasan berekspresi setiap individu di ruang publik",
        score: 0,
      },
      {
        label: "C",
        text: "Ketiga, karena menuntut keseragaman gaya hidup masyarakat seluruh Indonesia",
        score: 0,
      },
      {
        label: "D",
        text: "Keempat, karena diputuskan melalui rapat koordinasi kementerian terkait",
        score: 0,
      },
      {
        label: "E",
        text: "Kelima, karena mewujudkan keadilan sosial dan pemerataan hasil pembangunan bagi seluruh rakyat Indonesia",
        score: 5,
      },
    ],
    explanation:
      "Sila ke-5 Pancasila (Keadilan sosial bagi seluruh rakyat Indonesia) menekankan pemerataan kesejahteraan dan akses layanan dasar/infrastruktur secara adil hingga wilayah 3T.",
  },
  {
    id: "pc-twk-6",
    subtest: "TWK",
    topic: "Pilar Negara",
    difficulty: "Mudah",
    prompt:
      "Semboyan Bhinneka Tunggal Ika yang tertulis pada pita lambang negara Garuda Pancasila diambil dari kitab Kakawin Sutasoma karya...",
    options: [
      {
        label: "A",
        text: "Mpu Prapanca",
        score: 0,
      },
      {
        label: "B",
        text: "Mpu Tantular",
        score: 5,
      },
      {
        label: "C",
        text: "Mpu Sedah",
        score: 0,
      },
      {
        label: "D",
        text: "Mpu Panuluh",
        score: 0,
      },
      {
        label: "E",
        text: "Mpu Dharmaja",
        score: 0,
      },
    ],
    explanation:
      "Semboyan Bhinneka Tunggal Ika berasal dari kutipan dalam Kakawin Sutasoma yang ditulis oleh Mpu Tantular pada masa Kerajaan Majapahit.",
  },
  {
    id: "pc-twk-7",
    subtest: "TWK",
    topic: "Bahasa Indonesia",
    difficulty: "Sedang",
    prompt:
      "Manakah kalimat berikut yang penulisannya paling sesuai dengan Ejaan yang Disempurnakan (EYD) V?",
    options: [
      {
        label: "A",
        text: "Para peserta ujian diharap membawa kartu tanda pengenal, alat tulis, dan pas foto terbaru.",
        score: 0,
      },
      {
        label: "B",
        text: "Analisis resiko bencana perlu dilakukan secara berkala di seluruh kabupaten dan kota.",
        score: 0,
      },
      {
        label: "C",
        text: "Setiap calon pegawai wajib mengunggah ijazah yang telah dilegalisasi sebelum tanggal 15 Oktober.",
        score: 5,
      },
      {
        label: "D",
        text: "Pelayanan publik yang efektif dan efisien merupakan tanggungjawab bersama seluruh pegawai.",
        score: 0,
      },
      {
        label: "E",
        text: "Dalam rapat koordinasi tersebut membahas tentang strategi percepatan digitalisasi arsip.",
        score: 0,
      },
    ],
    explanation:
      "Opsi C baku seluruhnya ('ijazah', 'dilegalisasi'). Pada opsi A 'pas foto' seharusnya 'pasfoto'; opsi B 'resiko' seharusnya 'risiko'; opsi D 'tanggungjawab' seharusnya 'tanggung jawab'; opsi E tidak bersubjek karena memakai preposisi 'Dalam' di awal predikat aktif 'membahas'.",
  },
  {
    id: "pc-twk-8",
    subtest: "TWK",
    topic: "Integritas",
    difficulty: "Sedang",
    prompt:
      "Pada masa perjuangan mempertahankan kemerdekaan, Mohammad Hatta dikenal menolak menggunakan fasilitas atau dana negara untuk kepentingan pribadi maupun keluarganya, bahkan saat kesulitan membeli sepatu impiannya. Keteladanan utama yang relevan bagi ASN masa kini dari kisah tersebut adalah...",
    options: [
      {
        label: "A",
        text: "Hidup sederhana dengan menolak seluruh tunjangan resmi yang menjadi hak jabatan",
        score: 0,
      },
      {
        label: "B",
        text: "Memisahkan secara tegas antara aset dan kewenangan jabatan negara dengan kepentingan pribadi serta keluarga",
        score: 5,
      },
      {
        label: "C",
        text: "Menghindari pembelian barang-barang bermerek selama masih berstatus sebagai pegawai negeri",
        score: 0,
      },
      {
        label: "D",
        text: "Menyimpan seluruh gaji di rumah agar tidak terlihat memiliki kekayaan berlebih",
        score: 0,
      },
      {
        label: "E",
        text: "Mengutamakan penghematan anggaran dengan menunda seluruh program kerja instansi",
        score: 0,
      },
    ],
    explanation:
      "Inti keteladanan Bung Hatta adalah integritas dan akuntabilitas: tidak mencampuradukkan fasilitas/keuangan negara dengan urusan pribadi maupun keluarga.",
  },

  // =========================================================================
  // TIU (10 Soal: pc-tiu-1 .. pc-tiu-10)
  // =========================================================================
  {
    id: "pc-tiu-1",
    subtest: "TIU",
    topic: "Verbal Analogi",
    difficulty: "Mudah",
    prompt: "BAROMETER : TEKANAN UDARA = ... : ...",
    options: [
      { label: "A", text: "Termometer : Suhu", score: 5 },
      { label: "B", text: "Kompas : Arah angin", score: 0 },
      { label: "C", text: "Altimeter : Kecepatan", score: 0 },
      { label: "D", text: "Kalender : Jam", score: 0 },
      { label: "E", text: "Mikroskop : Bintang", score: 0 },
    ],
    explanation:
      "Barometer adalah alat ukur untuk tekanan udara, sebagaimana termometer adalah alat ukur untuk suhu.",
  },
  {
    id: "pc-tiu-2",
    subtest: "TIU",
    topic: "Silogisme",
    difficulty: "Sedang",
    prompt:
      "Semua peserta seleksi yang lolos tahap administrasi berhak mengikuti ujian SKD. Sebagian peserta yang mengikuti ujian SKD memperoleh nilai di atas ambang batas. Dina adalah peserta yang tidak berhak mengikuti ujian SKD. Simpulan yang paling tepat adalah...",
    options: [
      {
        label: "A",
        text: "Dina memperoleh nilai di bawah ambang batas SKD",
        score: 0,
      },
      {
        label: "B",
        text: "Dina tidak lolos tahap administrasi",
        score: 5,
      },
      {
        label: "C",
        text: "Sebagian peserta yang tidak lolos tahap administrasi tetap mengikuti ujian SKD",
        score: 0,
      },
      {
        label: "D",
        text: "Dina lolos tahap administrasi tetapi memilih tidak hadir ujian",
        score: 0,
      },
      {
        label: "E",
        text: "Tidak ada peserta yang lolos tahap administrasi gagal di ujian SKD",
        score: 0,
      },
    ],
    explanation:
      "Dari premis 'Jika lolos administrasi (P), maka berhak ikut SKD (Q)' dan fakta 'Dina tidak berhak ikut SKD (~Q)', dengan modus tollens disimpulkan '~P' yaitu Dina tidak lolos tahap administrasi.",
  },
  {
    id: "pc-tiu-3",
    subtest: "TIU",
    topic: "Penalaran Analitis",
    difficulty: "HOTS",
    prompt:
      "Lima pegawai—Alya, Bima, Citra, Dani, dan Eka—dijadwalkan presentasi secara berurutan dari urutan ke-1 hingga ke-5. Diketahui: (1) Bima presentasi tepat sebelum Citra; (2) Dani bukan urutan ke-1 dan bukan urutan ke-5; (3) Alya presentasi setelah Eka, tetapi sebelum Bima; (4) Eka presentasi pada urutan ke-1. Siapakah yang mendapat giliran presentasi pada urutan ke-4?",
    options: [
      { label: "A", text: "Alya", score: 0 },
      { label: "B", text: "Bima", score: 5 },
      { label: "C", text: "Citra", score: 0 },
      { label: "D", text: "Dani", score: 0 },
      { label: "E", text: "Eka", score: 0 },
    ],
    explanation:
      "Eka = 1. Alya setelah Eka dan sebelum Bima, sedangkan Bima tepat sebelum Citra (Bima-Citra bersebelahan). Karena Dani bukan ke-1 dan bukan ke-5, maka urutan ke-5 haruslah Citra sehingga Bima = 4, Citra = 5. Sisa posisi 2 dan 3 diisi Alya dan Dani (Dani di posisi 2 atau 3, Alya sebelum Bima). Dengan demikian, posisi ke-4 pasti Bima.",
  },
  {
    id: "pc-tiu-4",
    subtest: "TIU",
    topic: "Deret Angka",
    difficulty: "Sedang",
    prompt: "Tentukan dua bilangan berikutnya pada deret: 4, 7, 13, 25, 49, ..., ...",
    options: [
      { label: "A", text: "85, 145", score: 0 },
      { label: "B", text: "97, 193", score: 5 },
      { label: "C", text: "96, 192", score: 0 },
      { label: "D", text: "95, 191", score: 0 },
      { label: "E", text: "98, 195", score: 0 },
    ],
    explanation:
      "Selisih antar suku berturut-turut adalah +3, +6, +12, +24 (dikali 2 setiap langkah), atau pola U(n+1) = 2×U(n) - 1. Suku ke-6 = 49 + 48 = 97, dan suku ke-7 = 97 + 96 = 193.",
  },
  {
    id: "pc-tiu-5",
    subtest: "TIU",
    topic: "Deret Angka",
    difficulty: "HOTS",
    prompt: "Tentukan bilangan yang tepat untuk melengkapi deret berikut: 100, 96, 98, 92, 96, 88, 94, ...",
    options: [
      { label: "A", text: "82", score: 0 },
      { label: "B", text: "84", score: 5 },
      { label: "C", text: "86", score: 0 },
      { label: "D", text: "90", score: 0 },
      { label: "E", text: "92", score: 0 },
    ],
    explanation:
      "Deret berselang (2 subderet): posisi ganjil 100, 98, 96, 94 (turun 2); posisi genap 96, 92, 88, ... (turun 4). Maka suku ke-8 (posisi genap) = 88 - 4 = 84.",
  },
  {
    id: "pc-tiu-6",
    subtest: "TIU",
    topic: "Berhitung Cepat",
    difficulty: "Mudah",
    prompt: "Hasil dari 37,5% × 240 + 1/4 × 160 adalah...",
    options: [
      { label: "A", text: "110", score: 0 },
      { label: "B", text: "120", score: 0 },
      { label: "C", text: "130", score: 5 },
      { label: "D", text: "140", score: 0 },
      { label: "E", text: "150", score: 0 },
    ],
    explanation:
      "37,5% = 3/8. Jadi (3/8 × 240) + (1/4 × 160) = 90 + 40 = 130.",
  },
  {
    id: "pc-tiu-7",
    subtest: "TIU",
    topic: "Perbandingan Kuantitatif",
    difficulty: "Sedang",
    prompt:
      "Diketahui x adalah harga barang setelah mendapat diskon 20% dari harga awal Rp250.000, dan y = Rp195.000. Hubungan yang benar antara x dan y adalah...",
    options: [
      { label: "A", text: "x > y", score: 5 },
      { label: "B", text: "x < y", score: 0 },
      { label: "C", text: "x = y", score: 0 },
      { label: "D", text: "x + y = 400.000", score: 0 },
      { label: "E", text: "Hubungan x dan y tidak dapat ditentukan", score: 0 },
    ],
    explanation:
      "x = 80% × Rp250.000 = Rp200.000. Karena y = Rp195.000, maka x > y.",
  },
  {
    id: "pc-tiu-8",
    subtest: "TIU",
    topic: "Soal Cerita Numerik",
    difficulty: "Sedang",
    prompt:
      "Sebuah proyek digitalisasi arsip dapat diselesaikan oleh 12 pegawai dalam waktu 15 hari. Jika setelah bekerja selama 5 hari proyek tersebut dipercepat sehingga harus selesai dalam 6 hari berikutnya, berapa banyak pegawai tambahan yang diperlukan?",
    options: [
      { label: "A", text: "6 orang", score: 0 },
      { label: "B", text: "8 orang", score: 5 },
      { label: "C", text: "10 orang", score: 0 },
      { label: "D", text: "12 orang", score: 0 },
      { label: "E", text: "20 orang", score: 0 },
    ],
    explanation:
      "Total beban kerja = 12 × 15 = 180 hari-orang. Setelah 5 hari dikerjakan 12 orang, tersisa 12 × (15 - 5) = 120 hari-orang. Agar selesai dalam 6 hari, dibutuhkan 120 / 6 = 20 orang. Tambahan pegawai = 20 - 12 = 8 orang.",
  },
  {
    id: "pc-tiu-9",
    subtest: "TIU",
    topic: "Soal Cerita Numerik",
    difficulty: "HOTS",
    prompt:
      "Rata-rata nilai ujian 20 peserta kelas A adalah 78. Jika 5 peserta dengan nilai tertinggi dikeluarkan dari perhitungan, rata-rata nilai 15 peserta yang tersisa menjadi 74. Berapakah rata-rata nilai dari 5 peserta dengan nilai tertinggi tersebut?",
    options: [
      { label: "A", text: "86", score: 0 },
      { label: "B", text: "88", score: 0 },
      { label: "C", text: "90", score: 5 },
      { label: "D", text: "92", score: 0 },
      { label: "E", text: "94", score: 0 },
    ],
    explanation:
      "Jumlah nilai 20 peserta = 20 × 78 = 1.560. Jumlah nilai 15 peserta = 15 × 74 = 1.110. Jumlah nilai 5 peserta tertinggi = 1.560 - 1.110 = 450. Rata-ratanya = 450 / 5 = 90.",
  },
  {
    id: "pc-tiu-10",
    subtest: "TIU",
    topic: "Analisis Data Tabel",
    difficulty: "HOTS",
    prompt:
      "Perhatikan tabel rekapitulasi permohonan layanan publik berikut. Unit layanan manakah yang memiliki persentase penyelesaian permohonan paling tinggi?",
    table: {
      headers: ["Unit Layanan", "Permohonan Masuk", "Permohonan Selesai"],
      rows: [
        ["Perizinan Usaha", "250", "215"],
        ["Kependudukan", "400", "356"],
        ["Pertanahan", "160", "136"],
        ["Perpajakan Daerah", "200", "174"],
      ],
    },
    options: [
      { label: "A", text: "Perizinan Usaha", score: 0 },
      { label: "B", text: "Kependudukan", score: 5 },
      { label: "C", text: "Pertanahan", score: 0 },
      { label: "D", text: "Perpajakan Daerah", score: 0 },
      { label: "E", text: "Perizinan Usaha dan Pertanahan sama tinggi", score: 0 },
    ],
    explanation:
      "Persentase selesai: Perizinan Usaha = 215/250 = 86%; Kependudukan = 356/400 = 89%; Pertanahan = 136/160 = 85%; Perpajakan Daerah = 174/200 = 87%. Tertinggi adalah Kependudukan (89%).",
  },

  // =========================================================================
  // TKP (12 Soal: pc-tkp-1 .. pc-tkp-12)
  // =========================================================================
  {
    id: "pc-tkp-1",
    subtest: "TKP",
    topic: "Pelayanan Publik",
    difficulty: "HOTS",
    prompt:
      "Anda bertugas di loket pelayanan terpadu. Menjelang jam istirahat, antrean masih cukup panjang dan seorang warga lansia tampak kebingungan karena dokumen persyaratannya kurang satu lembar fotokopi KTP, sementara tempat fotokopi berada di seberang jalan yang ramai. Sikap Anda yang paling tepat adalah...",
    options: [
      {
        label: "A",
        text: "Meminta warga tersebut kembali lagi setelah jam istirahat dengan membawa fotokopi KTP yang lengkap",
        score: 2,
      },
      {
        label: "B",
        text: "Membantu memfotokopikan KTP warga tersebut menggunakan mesin kantor jika diizinkan prosedur, atau mengarahkan petugas pendamping untuk membantu sehingga warga tidak perlu menyeberang dan pelayanan tetap berjalan tertib",
        score: 5,
      },
      {
        label: "C",
        text: "Menjelaskan aturan kelengkapan berkas dengan ramah lalu memintanya menyeberang sendiri agar antrean di belakangnya bisa segera dilayani",
        score: 3,
      },
      {
        label: "D",
        text: "Tetap memproses permohonannya tanpa fotokopi KTP agar cepat selesai meskipun melanggar syarat administrasi",
        score: 1,
      },
      {
        label: "E",
        text: "Mengalihkan warga tersebut ke loket lain agar antrean Anda berkurang menjelang jam istirahat",
        score: 4,
      },
    ],
    explanation:
      "Pelayanan publik yang prima mengutamakan empati bagi kelompok rentan (lansia) tanpa melanggar ketentuan administrasi. Memberi solusi pendampingan/bantuan fotokopi sesuai prosedur (skor 5) adalah tindakan paling solutif.",
  },
  {
    id: "pc-tkp-2",
    subtest: "TKP",
    topic: "Pelayanan Publik",
    difficulty: "Sedang",
    prompt:
      "Seorang pemohon layanan menyampaikan keluhan dengan nada tinggi karena pengajuan suratnya terlambat terbit dua hari dari janji waktu layanan akibat gangguan sistem pusat. Bagaimana Anda meresponsnya?",
    options: [
      {
        label: "A",
        text: "Mendengarkan keluhannya dengan tenang, meminta maaf atas ketidaknyamanan, menjelaskan kendala sistem secara transparan, dan memberikan kepastian estimasi waktu penyelesaian beserta kontak pemantauan",
        score: 5,
      },
      {
        label: "B",
        text: "Menjelaskan bahwa keterlambatan berasal dari sistem pusat sehingga unit loket tidak bersalah",
        score: 2,
      },
      {
        label: "C",
        text: "Meminta pemohon merendahkan suaranya terlebih dahulu sebelum dilayani lebih lanjut",
        score: 1,
      },
      {
        label: "D",
        text: "Segera mengecek status berkasnya di sistem dan memberitahukan perkiraan waktu selesai dengan sopan",
        score: 4,
      },
      {
        label: "E",
        text: "Mengarahkan pemohon mengisi kotak saran agar keluhannya tercatat secara resmi",
        score: 3,
      },
    ],
    explanation:
      "Dalam pelayanan publik, sikap empatik, tenang, transparan, dan memberi kepastian tindak lanjut (opsi A = 5) meredakan emosi pengguna layanan sekaligus menjaga kepercayaan publik.",
  },
  {
    id: "pc-tkp-3",
    subtest: "TKP",
    topic: "Jejaring Kerja",
    difficulty: "Sedang",
    prompt:
      "Tim Anda harus menyusun laporan evaluasi lintas divisi dalam waktu tiga hari, namun dua divisi lain belum mengirimkan data dukung yang dibutuhkan padahal tenggat semakin dekat. Tindakan Anda adalah...",
    options: [
      {
        label: "A",
        text: "Menunggu saja hingga mereka mengirimkan datanya sambil mengerjakan bagian lain",
        score: 2,
      },
      {
        label: "B",
        text: "Menghubungi PIC kedua divisi secara proaktif, menanyakan kendala yang mereka hadapi, dan menawarkan format rekap yang lebih ringkas agar data dapat segera dikirimkan",
        score: 5,
      },
      {
        label: "C",
        text: "Langsung melaporkan keterlambatan kedua divisi tersebut kepada pimpinan tanpa berkomunikasi dengan mereka terlebih dahulu",
        score: 1,
      },
      {
        label: "D",
        text: "Mengirimkan email pengingat resmi dengan tenggat waktu baru agar mereka segera merespons",
        score: 4,
      },
      {
        label: "E",
        text: "Menggunakan data periode sebelumnya sebagai pengganti sementara agar laporan tetap selesai",
        score: 3,
      },
    ],
    explanation:
      "Jejaring kerja yang efektif mengedepankan komunikasi proaktif, empati terhadap hambatan rekan kerja, dan solusi kolaboratif (opsi B = 5).",
  },
  {
    id: "pc-tkp-4",
    subtest: "TKP",
    topic: "Jejaring Kerja",
    difficulty: "HOTS",
    prompt:
      "Dalam rapat perencanaan program kerja, usulan Anda dan usulan seorang rekan kerja senior sama-sama memiliki kelebihan, tetapi tim harus memilih satu pendekatan karena keterbatasan anggaran. Rekan senior tersebut tampak bersikeras mempertahankan usulannya. Sikap Anda adalah...",
    options: [
      {
        label: "A",
        text: "Mengalah sepenuhnya demi menjaga keharmonisan meskipun usulan Anda lebih hemat biaya",
        score: 2,
      },
      {
        label: "B",
        text: "Mengajak diskusi terbuka dengan membandingkan kedua usulan secara objektif berdasarkan dampak dan efisiensi anggaran, serta terbuka memadukan poin terbaik dari keduanya",
        score: 5,
      },
      {
        label: "C",
        text: "Tetap mempertahankan usulan Anda dengan argumen kuat hingga rekan senior mau menerimanya",
        score: 3,
      },
      {
        label: "D",
        text: "Menyerahkan keputusan sepenuhnya kepada pimpinan rapat setelah masing-masing memaparkan poin singkat",
        score: 4,
      },
      {
        label: "E",
        text: "Menolak terlibat dalam pelaksanaan program apabila usulan rekan senior yang dipilih",
        score: 1,
      },
    ],
    explanation:
      "Kolaborasi yang dewasa mengutamakan objektivitas, keterbukaan terhadap sintesis ide terbaik, dan tetap menghormati rekan kerja (opsi B = 5).",
  },
  {
    id: "pc-tkp-5",
    subtest: "TKP",
    topic: "Sosial Budaya",
    difficulty: "Sedang",
    prompt:
      "Anda baru saja ditempatkan di kantor cabang di daerah yang memiliki adat istiadat dan bahasa daerah yang sangat berbeda dengan daerah asal Anda. Pada minggu pertama, Anda merasa canggung saat berinteraksi dengan warga sekitar. Langkah terbaik yang Anda lakukan adalah...",
    options: [
      {
        label: "A",
        text: "Hanya berinteraksi seperlunya saat jam kerja dan menghabiskan waktu luang di tempat tinggal",
        score: 1,
      },
      {
        label: "B",
        text: "Mempelajari adat istiadat setempat, menyapa warga dengan ramah, serta berupaya memahami kosakata dasar bahasa daerah sebagai bentuk penghormatan",
        score: 5,
      },
      {
        label: "C",
        text: "Mengajak rekan kerja yang berasal dari daerah sama untuk selalu mendampingi saat bertugas",
        score: 2,
      },
      {
        label: "D",
        text: "Tetap bersikap sopan menggunakan bahasa Indonesia baku kepada semua warga yang ditemui",
        score: 4,
      },
      {
        label: "E",
        text: "Menunggu warga sekitar yang mengajak berkenalan terlebih dahulu agar tidak salah langkah",
        score: 3,
      },
    ],
    explanation:
      "Adaptasi sosial budaya menuntut keaktifan mempelajari nilai dan kebiasaan lokal dengan sikap hormat dan terbuka (opsi B = 5).",
  },
  {
    id: "pc-tkp-6",
    subtest: "TKP",
    topic: "Sosial Budaya",
    difficulty: "HOTS",
    prompt:
      "Di kantor Anda terjadi perdebatan ringan di ruang makan karena seorang pegawai baru membawa makanan khas daerahnya yang beraroma cukup menyengat bagi sebagian rekan lain. Agar suasana kerja tetap harmonis dan inklusif, sikap Anda adalah...",
    options: [
      {
        label: "A",
        text: "Menegur pegawai baru tersebut di depan umum agar tidak membawa makanan beraroma kuat lagi",
        score: 1,
      },
      {
        label: "B",
        text: "Menghargai keberagaman kuliner tersebut sekaligus mengajak tim menyepakati etika bersama penggunaan ruang makan yang nyaman bagi semua tanpa menyinggung latar belakang budaya siapa pun",
        score: 5,
      },
      {
        label: "C",
        text: "Memilih makan di meja kerja pribadi agar tidak ikut terlibat dalam perdebatan",
        score: 2,
      },
      {
        label: "D",
        text: "Menenangkan kedua pihak dengan mengingatkan bahwa selera makanan tiap daerah berbeda",
        score: 4,
      },
      {
        label: "E",
        text: "Meminta bagian umum mengeluarkan larangan tertulis membawa makanan beraroma kuat",
        score: 3,
      },
    ],
    explanation:
      "Menjaga inklusivitas dan toleransi budaya sekaligus membangun kesepakatan bersama secara santun (opsi B = 5) mencerminkan kematangan sosial budaya.",
  },
  {
    id: "pc-tkp-7",
    subtest: "TKP",
    topic: "Teknologi Informasi",
    difficulty: "Sedang",
    prompt:
      "Instansi Anda mulai menerapkan sistem persuratan elektronik baru yang menggantikan disposisi kertas. Sebagian pegawai senior masih kesulitan mengoperasikannya sehingga proses persetujuan surat melambat. Sebagai pegawai yang cepat memahami sistem tersebut, apa yang Anda lakukan?",
    options: [
      {
        label: "A",
        text: "Fokus menyelesaikan pekerjaan sendiri karena sosialisasi sistem merupakan tugas tim IT",
        score: 1,
      },
      {
        label: "B",
        text: "Membuat panduan ringkas langkah demi langkah yang mudah dipahami dan berinisiatif mendampingi rekan senior saat jam luang agar mereka segera mandiri menggunakan sistem",
        score: 5,
      },
      {
        label: "C",
        text: "Membantu menginputkan surat milik rekan senior setiap kali mereka meminta bantuan",
        score: 3,
      },
      {
        label: "D",
        text: "Menyarankan mereka mengikuti pelatihan ulang dari bagian kepegawaian",
        score: 2,
      },
      {
        label: "E",
        text: "Mengajarkan cara penggunaan fitur-fitur dasar secara langsung ketika mereka bertanya",
        score: 4,
      },
    ],
    explanation:
      "Adaptasi TIK di birokrasi akan berhasil jika pegawai yang cakap digital mau berbagi pengetahuan dan memberdayakan rekan kerja agar mandiri (opsi B = 5).",
  },
  {
    id: "pc-tkp-8",
    subtest: "TKP",
    topic: "Teknologi Informasi",
    difficulty: "HOTS",
    prompt:
      "Anda menerima pesan melalui aplikasi percakapan dari nomor tidak dikenal yang mengaku sebagai bagian IT pusat dan meminta Anda mengklik tautan pembaruan kata sandi akun kepegawaian sebelum sore hari. Tindakan Anda yang paling tepat adalah...",
    options: [
      {
        label: "A",
        text: "Segera mengklik tautan tersebut dan mengganti kata sandi agar akun tidak terblokir",
        score: 1,
      },
      {
        label: "B",
        text: "Tidak mengklik tautan, memverifikasi kebenaran informasi melalui saluran resmi tim IT instansi, dan melaporkan indikasi phishing tersebut agar rekan lain waspada",
        score: 5,
      },
      {
        label: "C",
        text: "Mengabaikan pesan tersebut dan langsung menghapusnya dari ponsel",
        score: 3,
      },
      {
        label: "D",
        text: "Bertanya di grup percakapan kantor apakah ada rekan lain yang menerima pesan serupa",
        score: 4,
      },
      {
        label: "E",
        text: "Membalas pesan tersebut untuk meminta surat tugas resmi terlebih dahulu",
        score: 2,
      },
    ],
    explanation:
      "Kesadaran keamanan siber (cybersecurity awareness) menuntut kehati-hatian terhadap phishing, verifikasi lewat kanal resmi, dan pelaporan untuk melindungi keamanan data instansi (opsi B = 5).",
  },
  {
    id: "pc-tkp-9",
    subtest: "TKP",
    topic: "Profesionalisme",
    difficulty: "HOTS",
    prompt:
      "Saat memeriksa ulang laporan keuangan kegiatan yang sudah Anda kirim ke atasan kemarin, Anda menyadari ada kesalahan input pada salah satu pos anggaran yang memengaruhi total realisasi. Atasan Anda belum memberikan tanggapan atas laporan tersebut. Sikap Anda adalah...",
    options: [
      {
        label: "A",
        text: "Menunggu hingga atasan menanyakannya baru kemudian memperbaiki angka tersebut",
        score: 1,
      },
      {
        label: "B",
        text: "Segera menghubungi atasan secara jujur untuk mengakui kekeliruan, menyampaikan revisi laporan yang sudah diperbaiki, serta mengecek ulang seluruh angka agar tidak terulang",
        score: 5,
      },
      {
        label: "C",
        text: "Mengirimkan file baru berjudul 'Revisi Final' tanpa menjelaskan bagian mana yang keliru",
        score: 3,
      },
      {
        label: "D",
        text: "Memperbaiki file di folder bersama secara diam-diam dengan harapan atasan belum membukanya",
        score: 2,
      },
      {
        label: "E",
        text: "Melaporkan kesalahan tersebut kepada rekan satu tim untuk mencari cara menyampaikannya kepada atasan",
        score: 4,
      },
    ],
    explanation:
      "Profesionalisme tercermin dari tanggung jawab, kejujuran mengakui kesalahan, kecepatan melakukan koreksi, dan ketelitian mencegah kesalahan berulang (opsi B = 5).",
  },
  {
    id: "pc-tkp-10",
    subtest: "TKP",
    topic: "Profesionalisme",
    difficulty: "Sedang",
    prompt:
      "Menjelang akhir pekan, Anda mendapat penugasan mendadak untuk menyiapkan bahan paparan pimpinan yang akan dipakai Senin pagi, sementara Anda sudah berencana menghadiri acara keluarga di luar kota. Sikap Anda adalah...",
    options: [
      {
        label: "A",
        text: "Menolak tugas tersebut karena diberikan di luar jam kerja normal",
        score: 1,
      },
      {
        label: "B",
        text: "Mengatur ulang jadwal dengan memprioritaskan penyelesaian bahan paparan secara tuntas dan berkualitas sebelum berangkat, atau berkoordinasi jika ada bagian yang perlu dibagi bersama tim",
        score: 5,
      },
      {
        label: "C",
        text: "Tetap berangkat ke luar kota terlebih dahulu lalu mengerjakan paparan seadanya pada Minggu malam",
        score: 2,
      },
      {
        label: "D",
        text: "Meminta rekan kerja lain mengerjakan seluruhnya dengan janji mengganti pada kesempatan berikutnya",
        score: 3,
      },
      {
        label: "E",
        text: "Menyelesaikan bahan paparan terlebih dahulu sesuai target waktu meski harus membatalkan seluruh rencana keluarga",
        score: 4,
      },
    ],
    explanation:
      "Komitmen profesional adalah menuntaskan amanah pekerjaan tepat waktu dengan manajemen waktu yang matang dan komunikasi yang baik (opsi B = 5).",
  },
  {
    id: "pc-tkp-11",
    subtest: "TKP",
    topic: "Anti-Radikalisme",
    difficulty: "HOTS",
    prompt:
      "Di sebuah grup percakapan alumni, salah satu anggota kerap membagikan artikel yang mempertentangkan dasar negara Pancasila dengan keyakinan agama tertentu serta mengajak anggota lain menolak aturan pemerintah yang dianggap tidak sejalan dengan kelompoknya. Sikap Anda yang paling tepat adalah...",
    options: [
      {
        label: "A",
        text: "Keluar dari grup secara diam-diam tanpa memberikan tanggapan apa pun",
        score: 2,
      },
      {
        label: "B",
        text: "Menyampaikan tanggapan secara santun dan berbasis fakta bahwa Pancasila justru melindungi kebebasan beragama dalam bingkai NKRI, serta mengingatkan pentingnya verifikasi konten agar tidak memicu perpecahan",
        score: 5,
      },
      {
        label: "C",
        text: "Membalas dengan komentar keras dan menuduh anggota tersebut sebagai pelaku makar",
        score: 1,
      },
      {
        label: "D",
        text: "Meminta admin grup menghapus unggahan tersebut tanpa perlu berdiskusi",
        score: 4,
      },
      {
        label: "E",
        text: "Membiarkan saja karena setiap orang memiliki kebebasan berpendapat di media sosial",
        score: 3,
      },
    ],
    explanation:
      "Sikap anti-radikalisme yang konstruktif adalah meluruskan narasi intoleran secara santun, edukatif, dan konstitusional tanpa memicu konflik destruktif (opsi B = 5).",
  },
  {
    id: "pc-tkp-12",
    subtest: "TKP",
    topic: "Anti-Radikalisme",
    difficulty: "Sedang",
    prompt:
      "Anda mengetahui bahwa salah satu rekan kerja di unit Anda mulai menarik diri dari kegiatan bersama kantor dan menolak hormat pada bendera saat upacara bendera dengan alasan pemahaman kelompok barunya. Sebagai sesama ASN, langkah awal yang paling bijak adalah...",
    options: [
      {
        label: "A",
        text: "Mengucilkan rekan tersebut dari pergaulan kantor agar pemahamannya tidak menyebar",
        score: 1,
      },
      {
        label: "B",
        text: "Mengajak berdialog secara personal dan empatik untuk memahami alasannya, mengingatkan komitmen wawasan kebangsaan ASN, serta berkoordinasi dengan atasan/pembina kepegawaian jika diperlukan pendampingan",
        score: 5,
      },
      {
        label: "C",
        text: "Langsung menyebarkan kabar tentang perilaku rekan tersebut ke seluruh divisi sebagai peringatan",
        score: 2,
      },
      {
        label: "D",
        text: "Melaporkan perilaku tersebut secara resmi kepada atasan langsung agar ditindaklanjuti sesuai aturan disiplin ASN",
        score: 4,
      },
      {
        label: "E",
        text: "Menganggap hal tersebut sebagai urusan pribadi selama pekerjaannya masih selesai",
        score: 3,
      },
    ],
    explanation:
      "Pendekatan dialog persuasif yang disertai penguatan wawasan kebangsaan dan pelibatan jalur pembinaan resmi (opsi B = 5) merupakan langkah pencegahan radikalisme yang tepat di lingkungan ASN.",
  },
];

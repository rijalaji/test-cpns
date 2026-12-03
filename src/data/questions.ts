import { Question, QuestionPackage } from "@/types/exam";
import { PAKET_28 } from "@/data/paket-28";
import { PAKET_B_TAMBAHAN } from "@/data/paket-b-tambahan";
import { PAKET_C_QUESTIONS } from "@/data/paket-c";
import { buildQuestionPackages } from "@/lib/packages";
import {
  analogyOptionSvg,
  analogyPromptSvg,
  pdf60OptionSvg,
  pdf61OptionSvg,
  pdf62OptionSvg,
  pdf62PromptSvg,
  pdf63OptionSvg,
  pdf63PromptSvg,
  pdf64OptionSvg,
  pdf64PromptSvg,
  tiu7OptionSvg,
  tiu8OptionSvg,
} from "@/data/figural-svgs";

const PAKET_B_QUESTIONS: Question[] = [
  // ==================== TWK (8 Soal) ====================
  {
    id: "twk-1",
    subtest: "TWK",
    topic: "Nasionalisme",
    difficulty: "Sedang",
    prompt:
      "Berdirinya organisasi Budi Utomo pada 20 Mei 1908 menandai babak baru pergerakan nasional Indonesia. Mengapa peristiwa ini dianggap sebagai tonggak Kebangkitan Nasional?",
    options: [
      {
        label: "A",
        text: "Perjuangan mulai bersifat kedaerahan dan mengandalkan kekuatan senjata tradisional",
        score: 0,
      },
      {
        label: "B",
        text: "Perjuangan mulai terorganisir secara modern melalui pendidikan, organisasi, dan kesadaran berbangsa",
        score: 5,
      },
      {
        label: "C",
        text: "Budi Utomo langsung memproklamasikan kemerdekaan Indonesia secara politik",
        score: 0,
      },
      {
        label: "D",
        text: "Seluruh kerajaan di Nusantara bersatu membentuk angkatan bersenjata bersama",
        score: 0,
      },
      {
        label: "E",
        text: "Pemerintah kolonial Belanda menyerahkan kekuasaan administratif kepada kaum terpelajar",
        score: 0,
      },
    ],
    explanation:
      "Budi Utomo menjadi pelopor organisasi modern pertama di Indonesia yang menggeser pola perjuangan dari perlawanan fisik kedaerahan menuju perjuangan terorganisir berbasis pendidikan, persatuan, dan kesadaran nasional.",
  },
  {
    id: "twk-2",
    subtest: "TWK",
    topic: "Integritas",
    difficulty: "HOTS",
    prompt:
      "Seorang pejabat pengadaan barang menerima parsel lebaran bernilai Rp2.500.000 dari salah satu vendor yang pernah memenangkan tender di instansinya tahun lalu. Vendor tersebut mengatakan bahwa pemberian itu murni sebagai ucapan silaturahmi tanpa ada proyek yang sedang berjalan. Sikap yang paling mencerminkan integritas ASN adalah...",
    options: [
      {
        label: "A",
        text: "Menerimanya karena tidak ada proyek yang sedang berlangsung sehingga bukan suap",
        score: 0,
      },
      {
        label: "B",
        text: "Membagikan parsel tersebut kepada staf kantor agar tidak dinikmati sendiri",
        score: 0,
      },
      {
        label: "C",
        text: "Menolak secara halus, atau jika terlanjur diterima segera melaporkannya ke KPK/UPG sesuai ketentuan gratifikasi",
        score: 5,
      },
      {
        label: "D",
        text: "Menerima lalu mengganti nilainya dengan uang pribadi yang disumbangkan ke panti asuhan",
        score: 0,
      },
      {
        label: "E",
        text: "Menyimpannya di kantor sebagai inventaris ruangan tanpa perlu melapor",
        score: 0,
      },
    ],
    explanation:
      "Berdasarkan UU No. 20 Tahun 2001 tentang Tipikor dan aturan gratifikasi KPK, pemberian yang berhubungan dengan jabatan dan berlawanan dengan kewajiban/tugas ASN wajib ditolak atau dilaporkan kepada KPK/Unit Pengendalian Gratifikasi (UPG) maksimal 30 hari kerja sejak diterima, meskipun tidak ada proyek aktif saat itu.",
  },
  {
    id: "twk-3",
    subtest: "TWK",
    topic: "Bela Negara",
    difficulty: "Sedang",
    prompt:
      "Pasal 27 ayat (3) UUD 1945 menyatakan bahwa setiap warga negara berhak dan wajib ikut serta dalam upaya pembelaan negara. Dalam konteks era digital saat ini, wujud nyata bela negara yang paling relevan bagi seorang ASN muda adalah...",
    options: [
      {
        label: "A",
        text: "Mengikuti wajib militer penuh waktu dan meninggalkan tugas pelayanan publik",
        score: 0,
      },
      {
        label: "B",
        text: "Menyaring informasi hoaks, menjaga keamanan data instansi, serta melawan disinformasi yang memecah belah persatuan",
        score: 5,
      },
      {
        label: "C",
        text: "Membagikan seluruh dokumen internal kantor di media sosial sebagai bentuk transparansi",
        score: 0,
      },
      {
        label: "D",
        text: "Membatasi penggunaan teknologi asing di seluruh aktivitas pribadi",
        score: 0,
      },
      {
        label: "E",
        text: "Menyerahkan urusan pertahanan siber sepenuhnya kepada aparat kepolisian",
        score: 0,
      },
    ],
    explanation:
      "Ancaman terhadap kedaulatan bangsa di era modern mencakup ancaman non-militer seperti perang informasi, hoaks, dan kebocoran data. ASN berperan aktif dalam bela negara melalui literasi digital, menjaga kerahasiaan data negara, dan menangkal narasi pemecah belah bangsa.",
  },
  {
    id: "twk-4",
    subtest: "TWK",
    topic: "Pilar Negara",
    difficulty: "HOTS",
    prompt:
      "Pemerintah daerah memberikan bantuan subsidi pendidikan khusus bagi keluarga kurang mampu di wilayah 3T (Terdepan, Terluar, Tertinggal) agar akses pendidikan merata dengan daerah perkotaan. Kebijakan ini merupakan implementasi utama dari Pancasila sila ke-...",
    options: [
      {
        label: "A",
        text: "Sila ke-1: Ketuhanan Yang Maha Esa",
        score: 0,
      },
      {
        label: "B",
        text: "Sila ke-2: Kemanusiaan yang Adil dan Beradab",
        score: 0,
      },
      {
        label: "C",
        text: "Sila ke-3: Persatuan Indonesia",
        score: 0,
      },
      {
        label: "D",
        text: "Sila ke-4: Kerakyatan yang Dipimpin oleh Hikmat Kebijaksanaan dalam Permusyawaratan/Perwakilan",
        score: 0,
      },
      {
        label: "E",
        text: "Sila ke-5: Keadilan Sosial bagi Seluruh Rakyat Indonesia",
        score: 5,
      },
    ],
    explanation:
      "Pemerataan akses kesejahteraan, pendidikan, dan keadilan distributif untuk mengurangi kesenjangan sosial antarwilayah adalah inti dari Sila ke-5 Pancasila (Keadilan Sosial bagi Seluruh Rakyat Indonesia).",
  },
  {
    id: "twk-5",
    subtest: "TWK",
    topic: "Pilar Negara",
    difficulty: "Mudah",
    prompt:
      "Menurut UUD Negara Republik Indonesia Tahun 1945 hasil amandemen, lembaga negara yang berwenang menguji undang-undang terhadap Undang-Undang Dasar serta memutus sengketa kewenangan lembaga negara adalah...",
    options: [
      {
        label: "A",
        text: "Mahkamah Agung (MA)",
        score: 0,
      },
      {
        label: "B",
        text: "Mahkamah Konstitusi (MK)",
        score: 5,
      },
      {
        label: "C",
        text: "Komisi Yudisial (KY)",
        score: 0,
      },
      {
        label: "D",
        text: "Majelis Permusyawaratan Rakyat (MPR)",
        score: 0,
      },
      {
        label: "E",
        text: "Dewan Perwakilan Daerah (DPD)",
        score: 0,
      },
    ],
    explanation:
      "Sesuai Pasal 24C ayat (1) UUD 1945, Mahkamah Konstitusi (MK) berwenang mengadili pada tingkat pertama dan terakhir yang putusannya bersifat final untuk menguji undang-undang terhadap UUD, memutus sengketa kewenangan lembaga negara, pembubaran parpol, dan perselisihan hasil pemilu.",
  },
  {
    id: "twk-6",
    subtest: "TWK",
    topic: "Pilar Negara",
    difficulty: "Sedang",
    prompt:
      "Dalam sistem ketatanegaraan Indonesia yang menganut otonomi daerah, urusan pemerintahan absolut yang tetap menjadi kewenangan penuh Pemerintah Pusat dan tidak diserahkan kepada daerah meliputi...",
    options: [
      {
        label: "A",
        text: "Pendidikan, kesehatan, dan pekerjaan umum",
        score: 0,
      },
      {
        label: "B",
        text: "Politik luar negeri, pertahanan, keamanan, yustisi, moneter/fiskal nasional, dan agama",
        score: 5,
      },
      {
        label: "C",
        text: "Pariwisata, pertanian, dan perizinan usaha mikro",
        score: 0,
      },
      {
        label: "D",
        text: "Ketenagakerjaan, lingkungan hidup, dan transportasi lokal",
        score: 0,
      },
      {
        label: "E",
        text: "Perumahan rakyat, sosial, dan kebudayaan daerah",
        score: 0,
      },
    ],
    explanation:
      "Berdasarkan UU No. 23 Tahun 2014 tentang Pemerintahan Daerah, terdapat 6 urusan pemerintahan absolut yang sepenuhnya menjadi kewenangan Pemerintah Pusat: Politik luar negeri, Pertahanan, Keamanan, Yustisi, Moneter & fiskal nasional, serta Agama.",
  },
  {
    id: "twk-7",
    subtest: "TWK",
    topic: "Bhinneka Tunggal Ika",
    difficulty: "HOTS",
    prompt:
      "Di sebuah kecamatan yang majemuk, muncul ketegangan antarwarga akibat perbedaan jadwal penggunaan lapangan umum untuk kegiatan budaya dan kegiatan keagamaan yang bertepatan waktunya. Pendekatan yang paling sesuai dengan prinsip Bhinneka Tunggal Ika adalah...",
    options: [
      {
        label: "A",
        text: "Melarang kedua kegiatan tersebut untuk sementara waktu sampai batas yang tidak ditentukan",
        score: 0,
      },
      {
        label: "B",
        text: "Memenangkan kelompok mayoritas karena jumlah pesertanya lebih banyak",
        score: 0,
      },
      {
        label: "C",
        text: "Memfasilitasi dialog musyawarah antarperwakilan kelompok untuk mengatur pembagian waktu atau lokasi alternatif yang saling menghormati",
        score: 5,
      },
      {
        label: "D",
        text: "Menyerahkan keputusan melalui pemungutan suara terbuka di media sosial",
        score: 0,
      },
      {
        label: "E",
        text: "Meminta kelompok minoritas mengalah demi menjaga ketertiban umum",
        score: 0,
      },
    ],
    explanation:
      "Prinsip Bhinneka Tunggal Ika mengedepankan kesetaraan, toleransi, dan musyawarah mufakat tanpa diskriminasi antara mayoritas dan minoritas agar seluruh kelompok tetap merasa dihargai dalam bingkai persatuan.",
  },
  {
    id: "twk-8",
    subtest: "TWK",
    topic: "Bahasa Indonesia",
    difficulty: "Sedang",
    prompt: "Manakah di antara kalimat berikut yang menggunakan ejaan kata baku dan kalimat efektif secara tepat?",
    options: [
      {
        label: "A",
        text: "Para hadirin sekalian dimohon berdiri sejenak untuk menyanyikan lagu Indonesia Raya.",
        score: 0,
      },
      {
        label: "B",
        text: "Sistem antrian pelayanan publik telah diperbaharui agar lebih efesien.",
        score: 0,
      },
      {
        label: "C",
        text: "Meskipun jadwal rapat dimajukan, seluruh peserta tetap hadir tepat waktu.",
        score: 5,
      },
      {
        label: "D",
        text: "Analisa mendalam sangat diperlukan sebelum merubah kebijakan anggaran tersebut.",
        score: 0,
      },
      {
        label: "E",
        text: "Bagi pegawai yang terlambat harap segera melapor ke bagian kepegawaian.",
        score: 0,
      },
    ],
    explanation:
      "Opsi C efektif dan baku. Kesalahan opsi lain: (A) 'Para hadirin sekalian' pleonasme/boros; (B) 'antrian' -> 'antrean', 'diperbaharui' -> 'diperbarui', 'efesien' -> 'efisien'; (D) 'analisa' -> 'analisis', 'merubah' -> 'mengubah'; (E) penggunaan kata depan 'Bagi' di awal membuat kalimat kehilangan subjek.",
  },
  {
    id: "twk-9",
    subtest: "TWK",
    topic: "Bahasa Indonesia",
    difficulty: "Sedang",
    prompt:
      'Perhatikan kalimat berikut: "Panitia menyiapkan sistem antrian daring dan menyediakan ruang khusus bagi pemohon yang membawa balita, sesuai standard pelayanan yang berlaku." Kelompok kata yang seluruhnya baku sebagai penggantinya adalah...',
    options: [
      { label: "A", text: "antrian, standard", score: 0 },
      { label: "B", text: "antre, standar", score: 0 },
      { label: "C", text: "antrean, standar", score: 5 },
      { label: "D", text: "antrean, standart", score: 0 },
      { label: "E", text: "antrian, standar", score: 0 },
    ],
    explanation:
      "Bentuk bakunya adalah 'antrean' (kata benda dari kata dasar 'antre' + akhiran '-an') dan 'standar' (tanpa huruf 'd' di akhir). Opsi B memakai 'antre' yang merupakan kata kerja, bukan kata benda.",
  },
  {
    id: "twk-10",
    subtest: "TWK",
    topic: "Nasionalisme",
    difficulty: "Sedang",
    prompt:
      "Pada 1920-an berdiri organisasi pemuda berdasar kedaerahan seperti Jong Java, Jong Sumatranen Bond, dan Jong Celebes, yang kemudian melebur menjadi Indonesia Muda. Makna peleburan tersebut adalah...",
    options: [
      {
        label: "A",
        text: "Organisasi kedaerahan dibubarkan pemerintah kolonial karena dianggap membahayakan.",
        score: 0,
      },
      {
        label: "B",
        text: "Kesadaran kedaerahan tumbuh menjadi kesadaran kebangsaan yang melintasi asal daerah.",
        score: 5,
      },
      {
        label: "C",
        text: "Para pemuda meninggalkan identitas daerahnya dan melarang penggunaan bahasa daerah.",
        score: 0,
      },
      {
        label: "D",
        text: "Peleburan itu bertujuan menyatukan kekuatan bersenjata pemuda di seluruh Nusantara.",
        score: 0,
      },
      {
        label: "E",
        text: "Organisasi baru itu dibentuk atas prakarsa pemerintah kolonial untuk meredam pergerakan.",
        score: 0,
      },
    ],
    explanation:
      "Peleburan organisasi pemuda kedaerahan ke dalam Indonesia Muda menandai bergesernya kesadaran kedaerahan menuju kesadaran kebangsaan sebagaimana diikrarkan dalam Sumpah Pemuda 1928, tanpa menghilangkan identitas daerah.",
  },
  {
    id: "twk-11",
    subtest: "TWK",
    topic: "Pilar Negara",
    difficulty: "HOTS",
    prompt:
      "Dalam sebuah diskusi, Pancasila dibandingkan dengan ideologi lain. Pernyataan yang tepat mengenai kedudukan Pancasila adalah...",
    options: [
      {
        label: "A",
        text: "Pancasila menolak kepemilikan pribadi dan menyerahkan seluruh alat produksi kepada negara.",
        score: 0,
      },
      {
        label: "B",
        text: "Pancasila menempatkan kebebasan individu di atas kepentingan bersama tanpa pembatasan.",
        score: 0,
      },
      {
        label: "C",
        text: "Pancasila sama dengan ideologi liberal karena sama-sama menjamin hak asasi manusia.",
        score: 0,
      },
      {
        label: "D",
        text: "Pancasila menyeimbangkan kepentingan pribadi dan bersama serta menolak pemaksaan ideologi.",
        score: 5,
      },
      {
        label: "E",
        text: "Pancasila bersifat tertutup sehingga tidak dapat menerima pemikiran apa pun dari luar.",
        score: 0,
      },
    ],
    explanation:
      "Pancasila mengakui hak milik pribadi sekaligus menegaskan fungsi sosialnya, menyeimbangkan hak asasi dengan kewajiban terhadap sesama, serta bersifat ideologi terbuka yang tidak memaksakan kehendak.",
  },
  {
    id: "twk-12",
    subtest: "TWK",
    topic: "Bela Negara",
    difficulty: "Sedang",
    prompt:
      "Di sebuah kawasan industri, pengamanan sehari-hari dilakukan satuan pengamanan perusahaan, sementara penyidikan pelanggaran peraturan daerah dilakukan penyidik pegawai negeri sipil. Pernyataan yang tepat adalah...",
    options: [
      {
        label: "A",
        text: "Keduanya menjalankan fungsi kepolisian terbatas di bawah pembinaan dan pengawasan Polri.",
        score: 5,
      },
      {
        label: "B",
        text: "Keduanya berwenang melakukan penyidikan seluruh tindak pidana yang terjadi di wilayahnya.",
        score: 0,
      },
      {
        label: "C",
        text: "Satuan pengamanan berkedudukan sebagai bagian dari struktur organisasi kepolisian negara.",
        score: 0,
      },
      {
        label: "D",
        text: "Penyidik pegawai negeri sipil menggantikan kedudukan kepolisian dalam perkara pidana umum.",
        score: 0,
      },
      {
        label: "E",
        text: "Keduanya bekerja sepenuhnya mandiri tanpa keterkaitan dengan kepolisian negara.",
        score: 0,
      },
    ],
    explanation:
      "Berdasarkan UU Polri, fungsi kepolisian dibantu oleh penyidik pegawai negeri sipil (PPNS), kepolisian khusus, dan bentuk pengamanan swakarsa seperti satuan pengamanan yang berada di bawah koordinasi dan pembinaan Polri.",
  },
  {
    id: "twk-13",
    subtest: "TWK",
    topic: "Integritas",
    difficulty: "Sedang",
    prompt:
      "Seorang warga menyampaikan pengaduan pelayanan melalui kanal pengaduan nasional. Pengaduan itu diteruskan kepada instansi terkait, tetapi tidak ditindaklanjuti selama berbulan-bulan. Pernyataan yang tepat adalah...",
    options: [
      {
        label: "A",
        text: "Pengaduan lewat kanal daring bersifat masukan sehingga tidak wajib ditindaklanjuti instansi.",
        score: 0,
      },
      {
        label: "B",
        text: "Instansi cukup menutup pengaduan itu apabila pengadu tidak menanyakannya kembali.",
        score: 0,
      },
      {
        label: "C",
        text: "Pengaduan baru wajib ditindaklanjuti apabila disampaikan langsung ke kantor instansi.",
        score: 0,
      },
      {
        label: "D",
        text: "Penyelenggara wajib menindaklanjuti pengaduan dan memberitahukan hasilnya kepada pengadu.",
        score: 5,
      },
      {
        label: "E",
        text: "Pengaduan yang menyangkut pejabat cukup diselesaikan secara lisan di lingkungan internal.",
        score: 0,
      },
    ],
    explanation:
      "Sesuai prinsip pelayanan publik yang berintegritas, penyelenggara wajib mengelola setiap pengaduan resmi (termasuk kanal daring nasional), menindaklanjutinya sesuai jangka waktu, dan menyampaikan hasilnya kepada pengadu.",
  },
  {
    id: "twk-14",
    subtest: "TWK",
    topic: "Pilar Negara",
    difficulty: "Sedang",
    prompt:
      "Perhatikan perkara berikut: (1) Pengujian undang-undang terhadap UUD; (2) Sengketa kewenangan lembaga negara yang kewenangannya diberikan UUD; (3) Perselisihan tentang hasil pemilihan umum; (4) Kasasi atas putusan pengadilan tinggi dalam perkara pidana; (5) Pengujian peraturan daerah terhadap undang-undang; (6) Pengawasan perilaku hakim di seluruh lingkungan peradilan. Kewenangan Mahkamah Konstitusi ditunjukkan oleh nomor...",
    options: [
      { label: "A", text: "1, 4, dan 5", score: 0 },
      { label: "B", text: "1, 2, dan 3", score: 5 },
      { label: "C", text: "2, 4, dan 6", score: 0 },
      { label: "D", text: "3, 5, dan 6", score: 0 },
      { label: "E", text: "1, 3, dan 5", score: 0 },
    ],
    explanation:
      "Berdasarkan Pasal 24C UUD NRI Tahun 1945, kewenangan MK meliputi nomor 1, 2, dan 3 (serta pembubaran partai politik dan memutus pendapat DPR terkait pelanggaran Presiden/Wapres). Nomor 4 dan 5 merupakan kewenangan Mahkamah Agung, sedangkan nomor 6 wewenang Komisi Yudisial.",
  },
  {
    id: "twk-15",
    subtest: "TWK",
    topic: "Bahasa Indonesia",
    difficulty: "HOTS",
    prompt:
      "Bacalah paragraf berikut: (1) Sekolah vokasi didorong menyusun kurikulumnya bersama industri di sekitarnya. (2) Lulusan yang kurikulumnya disusun bersama memang lebih cepat memperoleh pekerjaan. (3) Namun industri di banyak daerah berganti kebutuhan lebih cepat daripada kurikulum dapat diperbarui. (4) Keterampilan yang diajarkan tahun ini kadang sudah tidak terpakai ketika siswanya lulus. (5) Penyusunan bersama karena itu perlu disertai kemampuan sekolah memperbarui materinya sendiri. Gagasan utama paragraf tersebut adalah...",
    options: [
      {
        label: "A",
        text: "Lulusan sekolah vokasi lebih cepat memperoleh pekerjaan daripada lulusan sekolah lain.",
        score: 0,
      },
      {
        label: "B",
        text: "Kebutuhan industri di banyak daerah berganti lebih cepat daripada pembaruan kurikulum.",
        score: 0,
      },
      {
        label: "C",
        text: "Sekolah vokasi sebaiknya menyusun kurikulumnya sendiri tanpa melibatkan pihak industri.",
        score: 0,
      },
      {
        label: "D",
        text: "Keterampilan yang diajarkan sekolah vokasi sering tidak terpakai saat siswanya lulus.",
        score: 0,
      },
      {
        label: "E",
        text: "Penyusunan kurikulum bersama industri perlu disertai kemampuan sekolah memperbaruinya.",
        score: 5,
      },
    ],
    explanation:
      "Kalimat (5) merupakan simpulan/gagasan utama induktif paragraf ('karena itu...') yang merangkum persoalan pada kalimat (1)-(4), yakni pentingnya kemampuan sekolah memperbarui materi secara mandiri saat menyusun kurikulum bersama industri.",
  },

  // ==================== TIU (8 Soal) ====================
  {
    id: "tiu-1",
    subtest: "TIU",
    topic: "Verbal - Analogi",
    difficulty: "Mudah",
    prompt: "KOMPAS : ARAH = TERMOMETER : ...",
    options: [
      { label: "A", text: "Cuaca", score: 0 },
      { label: "B", text: "Suhu", score: 5 },
      { label: "C", text: "Demam", score: 0 },
      { label: "D", text: "Tekanan", score: 0 },
      { label: "E", text: "Angin", score: 0 },
    ],
    explanation:
      "Kompas adalah alat untuk menunjukkan/mengukur arah. Hubungan yang sama: Termometer adalah alat untuk mengukur suhu.",
  },
  {
    id: "tiu-2",
    subtest: "TIU",
    topic: "Verbal - Silogisme",
    difficulty: "Sedang",
    prompt:
      "Semua peserta seleksi CPNS wajib membawa kartu ujian. Sebagian peserta seleksi CPNS berasal dari luar kota. Simpulan yang paling tepat adalah...",
    options: [
      {
        label: "A",
        text: "Semua peserta yang berasal dari luar kota tidak wajib membawa kartu ujian",
        score: 0,
      },
      {
        label: "B",
        text: "Sebagian peserta yang membawa kartu ujian berasal dari luar kota",
        score: 5,
      },
      {
        label: "C",
        text: "Semua peserta yang membawa kartu ujian berasal dari luar kota",
        score: 0,
      },
      {
        label: "D",
        text: "Sebagian peserta dari luar kota tidak membawa kartu ujian",
        score: 0,
      },
      {
        label: "E",
        text: "Tidak ada peserta dari dalam kota yang membawa kartu ujian",
        score: 0,
      },
    ],
    explanation:
      "Karena 'Semua CPNS wajib membawa kartu ujian' dan 'Sebagian CPNS berasal dari luar kota', maka irisan peserta luar kota tersebut pasti juga membawa kartu ujian. Jadi, sebagian peserta yang membawa kartu ujian berasal dari luar kota.",
  },
  {
    id: "tiu-3",
    subtest: "TIU",
    topic: "Verbal - Analitis",
    difficulty: "HOTS",
    prompt:
      "Lima pelamar (Andi, Budi, Citra, Dina, Eko) dijadwalkan wawancara secara berurutan dari urutan 1 sampai 5. Diketahui: (1) Andi diwawancarai sebelum Citra. (2) Dina berada pada urutan ke-4. (3) Budi tidak berada di urutan pertama dan tidak bersebelahan dengan Dina. Jika Eko berada di urutan terakhir (ke-5), siapakah yang berada di urutan pertama?",
    options: [
      { label: "A", text: "Andi", score: 5 },
      { label: "B", text: "Budi", score: 0 },
      { label: "C", text: "Citra", score: 0 },
      { label: "D", text: "Dina", score: 0 },
      { label: "E", text: "Eko", score: 0 },
    ],
    explanation:
      "Urutan tetap: _ , _ , _ , Dina (4) , Eko (5). Budi tidak boleh di urutan 1 dan tidak boleh bersebelahan dengan Dina (bukan 3 dan bukan 5), sehingga Budi pasti di urutan ke-2. Tersisa urutan 1 dan 3 untuk Andi dan Citra. Karena Andi diwawancarai sebelum Citra, maka Andi berada di urutan ke-1 dan Citra di urutan ke-3.",
  },
  {
    id: "tiu-4",
    subtest: "TIU",
    topic: "Numerik - Deret Angka",
    difficulty: "Sedang",
    prompt: "Tentukan angka berikutnya pada deret berikut: 3, 6, 11, 18, 27, 38, ...",
    options: [
      { label: "A", text: "49", score: 0 },
      { label: "B", text: "50", score: 0 },
      { label: "C", text: "51", score: 5 },
      { label: "D", text: "52", score: 0 },
      { label: "E", text: "53", score: 0 },
    ],
    explanation:
      "Selisih antar suku membentuk pola bilangan ganjil berurutan: 3 (+3) = 6, 6 (+5) = 11, 11 (+7) = 18, 18 (+9) = 27, 27 (+11) = 38. Maka suku berikutnya adalah 38 + 13 = 51.",
  },
  {
    id: "tiu-5",
    subtest: "TIU",
    topic: "Numerik - Perbandingan Kuantitatif",
    difficulty: "Sedang",
    prompt:
      "Diketahui x = 15% dari 240 dan y = 24% dari 150. Manakah pernyataan yang benar mengenai hubungan antara P = x + 4 dan Q = y + 2?",
    options: [
      { label: "A", text: "P > Q", score: 5 },
      { label: "B", text: "P < Q", score: 0 },
      { label: "C", text: "P = Q", score: 0 },
      { label: "D", text: "P = 2Q", score: 0 },
      { label: "E", text: "Hubungan P dan Q tidak dapat ditentukan", score: 0 },
    ],
    explanation:
      "Ingat sifat persentase: A% dari B = B% dari A. Jadi x = 15% × 240 = 36, dan y = 24% × 150 = 36. Karena x = y = 36, maka P = 36 + 4 = 40 dan Q = 36 + 2 = 38. Sehingga P > Q.",
  },
  {
    id: "tiu-6",
    subtest: "TIU",
    topic: "Numerik - Soal Cerita",
    difficulty: "HOTS",
    prompt:
      "Sebuah pekerjaan pengarsipan dokumen dapat diselesaikan oleh 6 orang staf dalam waktu 12 hari. Jika pimpinan ingin pekerjaan tersebut selesai dalam waktu 8 hari, berapa orang staf tambahan yang dibutuhkan?",
    options: [
      { label: "A", text: "2 orang", score: 0 },
      { label: "B", text: "3 orang", score: 5 },
      { label: "C", text: "4 orang", score: 0 },
      { label: "D", text: "6 orang", score: 0 },
      { label: "E", text: "9 orang", score: 0 },
    ],
    explanation:
      "Ini adalah perbandingan berbalik nilai: Total beban kerja = 6 orang × 12 hari = 72 orang-hari. Untuk selesai dalam 8 hari dibutuhkan 72 / 8 = 9 orang. Karena sudah ada 6 orang, tambahan staf yang diperlukan = 9 - 6 = 3 orang.",
  },
  {
    id: "tiu-7",
    subtest: "TIU",
    topic: "Figural - Serial Gambar",
    difficulty: "Sedang",
    prompt:
      "Perhatikan pola rotasi jarum dan jumlah titik pada tiga gambar pertama di bawah ini. Gambar manakah yang tepat untuk mengisi kotak keempat?",
    svg: `<svg viewBox="0 0 360 90" width="100%" height="90" xmlns="http://www.w3.org/2000/svg">
      <rect x="5" y="5" width="75" height="75" rx="6" fill="#fff" stroke="#1677ff" stroke-width="2"/>
      <circle cx="42.5" cy="42.5" r="22" fill="none" stroke="#333" stroke-width="2"/>
      <line x1="42.5" y1="42.5" x2="42.5" y2="20.5" stroke="#1677ff" stroke-width="3" stroke-linecap="round"/>
      <circle cx="20" cy="20" r="3.5" fill="#1677ff"/>

      <rect x="95" y="5" width="75" height="75" rx="6" fill="#fff" stroke="#1677ff" stroke-width="2"/>
      <circle cx="132.5" cy="42.5" r="22" fill="none" stroke="#333" stroke-width="2"/>
      <line x1="132.5" y1="42.5" x2="154.5" y2="42.5" stroke="#1677ff" stroke-width="3" stroke-linecap="round"/>
      <circle cx="110" cy="20" r="3.5" fill="#1677ff"/>
      <circle cx="155" cy="20" r="3.5" fill="#1677ff"/>

      <rect x="185" y="5" width="75" height="75" rx="6" fill="#fff" stroke="#1677ff" stroke-width="2"/>
      <circle cx="222.5" cy="42.5" r="22" fill="none" stroke="#333" stroke-width="2"/>
      <line x1="222.5" y1="42.5" x2="222.5" y2="64.5" stroke="#1677ff" stroke-width="3" stroke-linecap="round"/>
      <circle cx="200" cy="20" r="3.5" fill="#1677ff"/>
      <circle cx="245" cy="20" r="3.5" fill="#1677ff"/>
      <circle cx="245" cy="65" r="3.5" fill="#1677ff"/>

      <rect x="275" y="5" width="75" height="75" rx="6" fill="#f5f5f5" stroke="#999" stroke-width="2" stroke-dasharray="4 3"/>
      <text x="312.5" y="50" text-anchor="middle" font-size="24" font-weight="bold" fill="#666">?</text>
    </svg>`,
    options: [
      {
        label: "A",
        text: "Jarum menunjuk ke kiri (arah jam 9) dengan 4 titik di semua sudut",
        svg: tiu7OptionSvg("left", ["tl", "tr", "br", "bl"]),
        score: 5,
      },
      {
        label: "B",
        text: "Jarum menunjuk ke atas (arah jam 12) dengan 4 titik di semua sudut",
        svg: tiu7OptionSvg("up", ["tl", "tr", "br", "bl"]),
        score: 0,
      },
      {
        label: "C",
        text: "Jarum menunjuk ke kiri (arah jam 9) dengan 3 titik di sudut",
        svg: tiu7OptionSvg("left", ["tl", "tr", "br"]),
        score: 0,
      },
      {
        label: "D",
        text: "Jarum menunjuk ke kanan (arah jam 3) dengan 4 titik di semua sudut",
        svg: tiu7OptionSvg("right", ["tl", "tr", "br", "bl"]),
        score: 0,
      },
      {
        label: "E",
        text: "Jarum menunjuk ke bawah (arah jam 6) dengan 2 titik di sudut",
        svg: tiu7OptionSvg("down", ["tl", "tr"]),
        score: 0,
      },
    ],
    explanation:
      "Pola 1: Jarum berputar 90 derajat searah jarum jam setiap langkah (atas -> kanan -> bawah -> kiri). Pola 2: Jumlah titik biru di sudut bertambah 1 setiap langkah (1 -> 2 -> 3 -> 4 titik di semua sudut). Jadi gambar keempat memiliki jarum ke kiri dan 4 titik.",
  },
  {
    id: "tiu-8",
    subtest: "TIU",
    topic: "Figural - Ketidaksamaan",
    difficulty: "Mudah",
    prompt:
      "Manakah bangun datar di bawah ini yang berbeda sifat simetri dan jumlah sisinya dibandingkan empat gambar lainnya?",
    options: [
      { label: "A", text: "Persegi", svg: tiu8OptionSvg("square"), score: 0 },
      { label: "B", text: "Persegi Panjang", svg: tiu8OptionSvg("rect"), score: 0 },
      { label: "C", text: "Segitiga", svg: tiu8OptionSvg("triangle"), score: 5 },
      { label: "D", text: "Belah Ketupat", svg: tiu8OptionSvg("rhombus"), score: 0 },
      { label: "E", text: "Jajar Genjang", svg: tiu8OptionSvg("parallelogram"), score: 0 },
    ],
    explanation:
      "Gambar A, B, D, dan E semuanya merupakan bangun segi empat (memiliki 4 sisi). Hanya Gambar C yang merupakan segitiga (memiliki 3 sisi).",
  },
  {
    id: "tiu-9",
    subtest: "TIU",
    topic: "Verbal - Analogi",
    difficulty: "Sedang",
    prompt: "SENSUS : PENDUDUK = ... : ...",
    options: [
      { label: "A", text: "Inventarisasi : Barang", score: 5 },
      { label: "B", text: "Survei : Penduduk", score: 0 },
      { label: "C", text: "Wawancara : Pelamar", score: 0 },
      { label: "D", text: "Pemantauan : Kegiatan", score: 0 },
      { label: "E", text: "Pengawasan : Anggaran", score: 0 },
    ],
    explanation:
      "Relasi utamanya adalah pencacahan yang mendata SELURUH objeknya satu per satu pada suatu waktu tertentu. Inventarisasi mencatat seluruh barang milik suatu kantor satu per satu, persis seperti sensus terhadap seluruh penduduk (berbeda dengan survei yang hanya mengambil sampel).",
  },
  {
    id: "tiu-10",
    subtest: "TIU",
    topic: "Verbal - Silogisme",
    difficulty: "Sedang",
    prompt:
      "Semua paket pengadaan yang bernilai lebih dari dua ratus juta rupiah diumumkan pada laman resmi. Sebagian paket pengadaan bulan ini tidak diumumkan pada laman resmi. Simpulan yang paling tepat adalah...",
    options: [
      {
        label: "A",
        text: "Semua paket pengadaan bulan ini bernilai tidak lebih dari dua ratus juta rupiah.",
        score: 0,
      },
      {
        label: "B",
        text: "Semua paket pengadaan bulan ini bernilai lebih dari dua ratus juta rupiah.",
        score: 0,
      },
      {
        label: "C",
        text: "Sebagian paket pengadaan bulan ini bernilai lebih dari dua ratus juta rupiah.",
        score: 0,
      },
      {
        label: "D",
        text: "Sebagian paket pengadaan bulan ini bernilai tidak lebih dari dua ratus juta rupiah.",
        score: 5,
      },
      {
        label: "E",
        text: "Semua paket yang bernilai tidak lebih dari dua ratus juta rupiah tidak diumumkan.",
        score: 0,
      },
    ],
    explanation:
      "Kontraposisi premis pertama: jika tidak diumumkan pada laman resmi, maka nilainya tidak lebih dari dua ratus juta rupiah. Karena sebagian paket pengadaan bulan ini tidak diumumkan, maka sebagian paket pengadaan bulan ini pasti bernilai tidak lebih dari dua ratus juta rupiah (Opsi D).",
  },
  {
    id: "tiu-11",
    subtest: "TIU",
    topic: "Verbal - Analitis",
    difficulty: "HOTS",
    prompt:
      "Lima pemohon — Ade, Bima, Cici, Dedi, dan Eka — dilayani berurutan pada satu loket. (1) Bima dilayani sesudah Ade, tetapi sebelum Cici. (2) Dedi dilayani pada urutan pertama atau urutan terakhir. (3) Eka dilayani tepat sesudah Cici. Pernyataan yang PASTI benar adalah...",
    options: [
      { label: "A", text: "Ade dilayani pada urutan pertama.", score: 0 },
      { label: "B", text: "Cici dilayani pada urutan ketiga.", score: 0 },
      { label: "C", text: "Dedi dilayani pada urutan terakhir.", score: 0 },
      { label: "D", text: "Bima dilayani sebelum Eka.", score: 5 },
      { label: "E", text: "Eka dilayani pada urutan terakhir.", score: 0 },
    ],
    explanation:
      "Ketiga syarat menyisakan dua susunan yang sah: (1) Ade-Bima-Cici-Eka-Dedi dan (2) Dedi-Ade-Bima-Cici-Eka. Opsi A, B, C, E hanya benar di salah satu susunan. Hanya opsi D ('Bima dilayani sebelum Eka') yang selalu benar pada kedua susunan karena Bima sebelum Cici dan Eka tepat sesudah Cici.",
  },
  {
    id: "tiu-12",
    subtest: "TIU",
    topic: "Numerik - Deret Bertabel",
    difficulty: "HOTS",
    prompt: "Perhatikan tabel berikut. Jumlah nilai suku ke-4 dan suku ke-6 adalah...",
    table: {
      headers: ["Suku ke-", "Nilai"],
      rows: [
        ["1", "4"],
        ["2", "6"],
        ["3", "9"],
        ["4", "?"],
        ["5", "21"],
        ["6", "?"],
        ["7", "45"],
      ],
    },
    options: [
      { label: "A", text: "38", score: 0 },
      { label: "B", text: "40", score: 0 },
      { label: "C", text: "42", score: 0 },
      { label: "D", text: "44", score: 0 },
      { label: "E", text: "46", score: 5 },
    ],
    explanation:
      "Selisih antarsuku membentuk deret bilangan prima berurutan (+2, +3, +5, +7, +11, +13): 4 (+2) = 6, 6 (+3) = 9, 9 (+5) = 14 (suku ke-4), 14 (+7) = 21, 21 (+11) = 32 (suku ke-6), 32 (+13) = 45. Jadi jumlah suku ke-4 dan ke-6 = 14 + 32 = 46.",
  },
  {
    id: "tiu-13",
    subtest: "TIU",
    topic: "Numerik - Tabel Data",
    difficulty: "Mudah",
    prompt:
      "Tabel berikut memuat persediaan beras pada tiga gudang. Jumlah seluruh persediaan pada ketiga gudang tersebut adalah...",
    table: {
      headers: ["Gudang", "Persediaan"],
      rows: [
        ["Gudang A", "2,4 ton"],
        ["Gudang B", "1.850 kg"],
        ["Gudang C", "0,75 ton"],
      ],
    },
    options: [
      { label: "A", text: "4,6 ton", score: 0 },
      { label: "B", text: "4,8 ton", score: 0 },
      { label: "C", text: "5 ton", score: 5 },
      { label: "D", text: "5,2 ton", score: 0 },
      { label: "E", text: "5,5 ton", score: 0 },
    ],
    explanation:
      "Samakan seluruh satuan ke ton (1 ton = 1.000 kg): Gudang A = 2,4 ton, Gudang B = 1.850 kg = 1,85 ton, Gudang C = 0,75 ton. Total = 2,4 + 1,85 + 0,75 = 5 ton.",
  },
  {
    id: "tiu-14",
    subtest: "TIU",
    topic: "Numerik - Soal Cerita",
    difficulty: "Sedang",
    prompt:
      "Tabel berikut memuat daya dan lama pemakaian dua alat listrik di sebuah rumah. Jika tarif listrik Rp1.500,00 per kilowatt-jam (kWh), biaya pemakaian kedua alat tersebut selama 30 hari adalah...",
    table: {
      headers: ["Alat", "Daya", "Lama pemakaian per hari"],
      rows: [
        ["Setrika", "300 watt", "2 jam"],
        ["Kipas angin", "50 watt", "10 jam"],
      ],
    },
    options: [
      { label: "A", text: "Rp49.500,00", score: 5 },
      { label: "B", text: "Rp52.500,00", score: 0 },
      { label: "C", text: "Rp55.000,00", score: 0 },
      { label: "D", text: "Rp58.500,00", score: 0 },
      { label: "E", text: "Rp60.000,00", score: 0 },
    ],
    explanation:
      "Energi harian: Setrika = 300 W × 2 jam = 600 Wh = 0,6 kWh; Kipas angin = 50 W × 10 jam = 500 Wh = 0,5 kWh. Total harian = 1,1 kWh. Selama 30 hari = 33 kWh × Rp1.500,00 = Rp49.500,00.",
  },
  {
    id: "tiu-15",
    subtest: "TIU",
    topic: "Numerik - Kecukupan Data",
    difficulty: "HOTS",
    prompt:
      "Soal berikut meminta Anda menilai kecukupan informasi. PERTANYAAN UTAMA: Berapakah jumlah seluruh pegawai di sebuah unit? Pernyataan (1): Pegawai perempuan berjumlah 24 orang, yaitu 40% dari seluruh pegawai. Pernyataan (2): Pegawai laki-laki berjumlah 36 orang, yaitu 60% dari seluruh pegawai.",
    options: [
      {
        label: "A",
        text: "Pernyataan (1) SAJA cukup, tetapi pernyataan (2) SAJA tidak cukup.",
        score: 0,
      },
      {
        label: "B",
        text: "Pernyataan (2) SAJA cukup, tetapi pernyataan (1) SAJA tidak cukup.",
        score: 0,
      },
      {
        label: "C",
        text: "DUA pernyataan BERSAMA-SAMA cukup, tetapi SATU pernyataan SAJA tidak cukup.",
        score: 0,
      },
      {
        label: "D",
        text: "Pernyataan (1) SAJA cukup DAN pernyataan (2) SAJA cukup.",
        score: 5,
      },
      {
        label: "E",
        text: "Pernyataan (1) dan (2) BERSAMA-SAMA TIDAK cukup.",
        score: 0,
      },
    ],
    explanation:
      "Dari pernyataan (1) saja: 40% × Total = 24 → Total = 60 pegawai (cukup). Dari pernyataan (2) saja: 60% × Total = 36 → Total = 60 pegawai (cukup). Jadi masing-masing pernyataan saja sudah cukup untuk menjawab pertanyaan utama.",
  },
  {
    id: "tiu-16",
    subtest: "TIU",
    topic: "Figural - Ketidaksamaan",
    difficulty: "Sedang",
    prompt:
      "Empat gambar berikut dibentuk menurut satu aturan yang sama. Tentukan gambar yang TIDAK mengikuti aturan tersebut.",
    options: [
      { label: "A", text: "Gambar A", svg: pdf60OptionSvg("A"), score: 0 },
      { label: "B", text: "Gambar B", svg: pdf60OptionSvg("B"), score: 0 },
      { label: "C", text: "Gambar C", svg: pdf60OptionSvg("C"), score: 0 },
      { label: "D", text: "Gambar D", svg: pdf60OptionSvg("D"), score: 0 },
      { label: "E", text: "Gambar E", svg: pdf60OptionSvg("E"), score: 5 },
    ],
    explanation:
      "Pada gambar A, B, C, dan D, bentuk hitam di depan selalu jauh lebih kecil daripada bentuk bergaris luar di belakangnya. Pada gambar E perbandingannya terbalik: segi enam hitam justru lebih besar dan menutupi sebagian besar segitiga bergaris luar.",
  },
  {
    id: "tiu-17",
    subtest: "TIU",
    topic: "Figural - Ketidaksamaan",
    difficulty: "HOTS",
    prompt:
      "Empat gambar berikut dibentuk menurut satu aturan yang sama. Tentukan gambar yang TIDAK mengikuti aturan tersebut.",
    options: [
      { label: "A", text: "Gambar A", svg: pdf61OptionSvg("tr", "tl", "bl"), score: 0 },
      { label: "B", text: "Gambar B", svg: pdf61OptionSvg("tr", "br", "tl"), score: 5 },
      { label: "C", text: "Gambar C", svg: pdf61OptionSvg("bl", "br", "tr"), score: 0 },
      { label: "D", text: "Gambar D", svg: pdf61OptionSvg("tl", "bl", "tr"), score: 0 },
      { label: "E", text: "Gambar E", svg: pdf61OptionSvg("br", "tr", "tl"), score: 0 },
    ],
    explanation:
      "Pada gambar A, C, D, dan E, lingkaran hitam selalu berada tepat bersebelahan berlawanan arah jarum jam dari sudut yang memiliki garis diagonal. Hanya pada gambar B lingkaran hitam berada searah jarum jam dari garis sudut (posisinya tertukar dengan persegi hitam).",
  },
  {
    id: "tiu-18",
    subtest: "TIU",
    topic: "Figural - Serial Gambar",
    difficulty: "Sedang",
    prompt:
      "Perhatikan deret gambar berikut. Tentukan gambar yang tepat untuk menggantikan tanda tanya.",
    svg: pdf62PromptSvg(),
    options: [
      { label: "A", text: "Pilihan A", svg: pdf62OptionSvg("T", 0, 15, false), score: 0 },
      { label: "B", text: "Pilihan B", svg: pdf62OptionSvg("T", -270, 16, false), score: 0 },
      { label: "C", text: "Pilihan C", svg: pdf62OptionSvg("T", 0, 16, true), score: 0 },
      { label: "D", text: "Pilihan D", svg: pdf62OptionSvg("T", 0, 16, false), score: 5 },
      { label: "E", text: "Pilihan E", svg: pdf62OptionSvg("L", 0, 16, false), score: 0 },
    ],
    explanation:
      "Terdapat tiga pola sekaligus: (1) Huruf T berputar 90° berlawanan arah jarum jam setiap langkah, sehingga pada langkah ke-5 kembali tegak seperti awal; (2) Angka bertambah +2, +3, +4, lalu +5 (11 + 5 = 16); (3) Bintang bergantian putih dan hitam (putih -> hitam -> putih -> hitam -> putih). Jadi jawabannya D.",
  },
  {
    id: "tiu-19",
    subtest: "TIU",
    topic: "Figural - Serial Gambar",
    difficulty: "Mudah",
    prompt:
      "Perhatikan deret gambar berikut. Tentukan gambar yang tepat untuk menggantikan tanda tanya.",
    svg: pdf63PromptSvg(),
    options: [
      { label: "A", text: "Pilihan A", svg: pdf63OptionSvg(68, 69), score: 5 },
      { label: "B", text: "Pilihan B", svg: pdf63OptionSvg(45, 47), score: 0 },
      { label: "C", text: "Pilihan C", svg: pdf63OptionSvg(68, 69, 1, 7), score: 0 },
      { label: "D", text: "Pilihan D", svg: pdf63OptionSvg(68, 69, 0.7), score: 0 },
      { label: "E", text: "Pilihan E", svg: pdf63OptionSvg(68, 69, 1, 0, "triangle"), score: 0 },
    ],
    explanation:
      "Segi enam tetap diam di tengah dengan ukuran tetap, sedangkan belah ketupat hitam bergerak secara diagonal dari sudut kiri atas, tepi kiri, pusat, tepi kanan, hingga sudut kanan bawah pada langkah kelima (Opsi A).",
  },
  {
    id: "tiu-20",
    subtest: "TIU",
    topic: "Figural - Serial Matriks",
    difficulty: "HOTS",
    prompt:
      "Perhatikan matriks 3×3 berikut. Tentukan gambar yang tepat untuk mengisi kotak bertanda tanya.",
    svg: pdf64PromptSvg(),
    options: [
      {
        label: "A",
        text: "Pilihan A",
        svg: pdf64OptionSvg({
          tl: ["diamond", true],
          tr: ["star", false],
          bl: ["hex", true],
          br: ["tri", false],
        }),
        score: 0,
      },
      {
        label: "B",
        text: "Pilihan B",
        svg: pdf64OptionSvg({
          tl: ["diamond", false],
          tr: ["star", false],
          bl: ["hex", true],
          br: ["tri", false],
        }),
        score: 5,
      },
      {
        label: "C",
        text: "Pilihan C",
        svg: pdf64OptionSvg({
          tl: ["star", false],
          tr: ["cross", false],
          bl: ["bean", true],
          br: ["trefoil", false],
        }),
        score: 0,
      },
      {
        label: "D",
        text: "Pilihan D",
        svg: pdf64OptionSvg({
          tl: ["diamond", true],
          tr: ["star", false],
          bl: ["hex", false],
          br: ["tri", false],
        }),
        score: 0,
      },
      {
        label: "E",
        text: "Pilihan E",
        svg: pdf64OptionSvg({
          tl: ["diamond", false],
          tr: ["star", false],
          bl: ["hex", true],
        }),
        score: 0,
      },
    ],
    explanation:
      "Aturan dibaca menurun per kolom: sel baris ketiga mengambil JENIS BENTUK dari baris pertama dan POLA ARSIRAN HITAM dari baris kedua. Pada kolom ketiga, bentuk baris pertama adalah belah ketupat (kiri atas), bintang (kanan atas), segi enam (kiri bawah), segitiga (kanan bawah), sedangkan pola arsiran baris kedua hanya menghitamkan kuadran kiri bawah (segi enam). Jadi jawabannya B.",
  },
  {
    id: "tiu-21",
    subtest: "TIU",
    topic: "Figural - Analogi",
    difficulty: "Sedang",
    prompt:
      "Perhatikan hubungan gambar (1) terhadap (2). Tentukan gambar yang tepat untuk menggantikan tanda tanya pada (4).",
    svg: analogyPromptSvg(),
    options: [
      { label: "A", text: "Pilihan A", svg: analogyOptionSvg("diamond", true, "square", false, "br"), score: 5 },
      { label: "B", text: "Pilihan B", svg: analogyOptionSvg("diamond", false, "square", true, "br"), score: 0 },
      { label: "C", text: "Pilihan C", svg: analogyOptionSvg("diamond", true, "square", true, "br"), score: 0 },
      { label: "D", text: "Pilihan D", svg: analogyOptionSvg("diamond", true, "square", false, "tl"), score: 0 },
      { label: "E", text: "Pilihan E", svg: analogyOptionSvg("hex", true, "square", false, "br"), score: 0 },
    ],
    explanation:
      "Dari (1) ke (2), terjadi dua perubahan sekaligus: (a) isi/arsiran bangun besar dan bangun kecil saling bertukar (besar kosong→terisi, kecil hitam→putih); (b) posisi bangun kecil berpindah horizontal ke sisi seberangnya (kiri atas→kanan atas). Menerapkan pola yang sama pada (3) menghasilkan belah ketupat besar terisi dengan persegi kecil putih di sudut kanan bawah (Opsi A).",
  },

  // ==================== TKP (8 Soal) ====================
  {
    id: "tkp-1",
    subtest: "TKP",
    topic: "Pelayanan Publik",
    difficulty: "Sedang",
    prompt:
      "Anda bertugas di loket pelayanan terpadu. Seorang warga lanjut usia datang dengan bingung karena belum memahami sistem pendaftaran online yang baru diberlakukan, sementara antrean di belakangnya mulai panjang. Tindakan yang paling tepat adalah...",
    options: [
      {
        label: "A",
        text: "Meminta warga tersebut mundur dan membaca papan petunjuk terlebih dahulu agar tidak menghambat antrean",
        score: 2,
      },
      {
        label: "B",
        text: "Menyuruhnya pulang dan meminta bantuan cucu atau keluarganya mendaftar dari rumah",
        score: 1,
      },
      {
        label: "C",
        text: "Membantunya mengisi pendaftaran dengan ramah dan cepat, serta mengarahkannya ke petugas pendamping/meja informasi jika ada kendala lanjutan",
        score: 5,
      },
      {
        label: "D",
        text: "Menerima berkasnya secara manual saja tanpa menjelaskan prosedur online agar cepat selesai",
        score: 3,
      },
      {
        label: "E",
        text: "Meminta petugas keamanan untuk membantu warga tersebut di luar antrean",
        score: 4,
      },
    ],
    explanation:
      "Pelayanan publik yang prima menuntut empati, inklusivitas (ramah lansia), tetap menjaga efisiensi antrean, serta mengedukasi/mengarahkan sesuai alur resmi. Opsi C mendapat poin 5 karena menggabungkan bantuan langsung yang ramah dengan koordinasi meja pendamping.",
  },
  {
    id: "tkp-2",
    subtest: "TKP",
    topic: "Jejaring Kerja",
    difficulty: "HOTS",
    prompt:
      "Dalam sebuah proyek lintas bidang, tim Anda membutuhkan data valid dari bagian keuangan agar laporan dapat diselesaikan tepat waktu. Namun, bagian keuangan merasa pekerjaan tersebut bukan prioritas mereka dan menunda pengiriman data. Sikap Anda adalah...",
    options: [
      {
        label: "A",
        text: "Melaporkan keterlambatan bagian keuangan langsung kepada kepala dinas agar mereka ditegur",
        score: 2,
      },
      {
        label: "B",
        text: "Menunggu saja sampai bagian keuangan mengirimkan data sambil mengerjakan hal lain",
        score: 1,
      },
      {
        label: "C",
        text: "Mendatangi bagian keuangan secara proaktif, menjelaskan urgensi dan tenggat waktu proyek bersama, serta menawarkan bantuan format data agar prosesnya lebih mudah",
        score: 5,
      },
      {
        label: "D",
        text: "Menggunakan data perkiraan tahun lalu agar laporan tim Anda tetap selesai tepat waktu",
        score: 3,
      },
      {
        label: "E",
        text: "Mengirimkan email pengingat resmi setiap hari kepada bagian keuangan",
        score: 4,
      },
    ],
    explanation:
      "Aspek Jejaring Kerja menilai kemampuan membangun kolaborasi dan komunikasi persuasif lintas unit. Mendatangi secara baik-baik, menyamakan visi urgensi, dan mempermudah proses (Opsi C) adalah solusi kolaboratif terbaik (poin 5).",
  },
  {
    id: "tkp-3",
    subtest: "TKP",
    topic: "Sosial Budaya",
    difficulty: "Sedang",
    prompt:
      "Anda baru saja ditempatkan di daerah dengan bahasa daerah dan adat istiadat yang sangat berbeda dari daerah asal Anda. Beberapa rekan kerja sering berkomunikasi menggunakan bahasa daerah saat istirahat sehingga Anda kesulitan memahami pembicaraan. Sikap Anda...",
    options: [
      {
        label: "A",
        text: "Menghindar saat istirahat dan lebih sering makan siang sendirian di meja kerja",
        score: 1,
      },
      {
        label: "B",
        text: "Meminta dengan tegas agar seluruh rekan kerja wajib menggunakan bahasa Indonesia setiap saat di kantor",
        score: 2,
      },
      {
        label: "C",
        text: "Bersikap terbuka, mulai belajar kosakata dasar bahasa daerah setempat, dan sesekali ikut berbaur dengan ramah sambil tetap menjaga profesionalitas",
        score: 5,
      },
      {
        label: "D",
        text: "Tetap diam dan tersenyum saja tanpa berusaha memahami topik pembicaraan mereka",
        score: 3,
      },
      {
        label: "E",
        text: "Mengajak rekan yang berasal dari daerah sama untuk mengobrol di grup terpisah",
        score: 4,
      },
    ],
    explanation:
      "Kemampuan beradaptasi dengan keberagaman budaya (Sosial Budaya) ditunjukkan dengan kemauan belajar budaya setempat dan membangun hubungan sosial yang inklusif (Opsi C = 5).",
  },
  {
    id: "tkp-4",
    subtest: "TKP",
    topic: "TIK",
    difficulty: "Sedang",
    prompt:
      "Instansi Anda meluncurkan aplikasi arsip digital baru untuk menggantikan pencatatan manual. Beberapa pegawai senior merasa kesulitan dan enggan menggunakan aplikasi tersebut karena takut melakukan kesalahan input. Sebagai rekan kerja yang lebih paham teknologi, apa yang Anda lakukan?",
    options: [
      {
        label: "A",
        text: "Mengerjakan semua tugas input milik pegawai senior tersebut agar pekerjaan kantor cepat beres",
        score: 3,
      },
      {
        label: "B",
        text: "Membiarkan mereka belajar sendiri karena itu sudah menjadi tanggung jawab masing-masing pegawai",
        score: 1,
      },
      {
        label: "C",
        text: "Menginisiasi pendampingan singkat yang sabar serta membuat panduan langkah demi langkah sederhana agar mereka percaya diri menggunakannya",
        score: 5,
      },
      {
        label: "D",
        text: "Melaporkan ke bagian kepegawaian bahwa pegawai senior menghambat digitalisasi kantor",
        score: 2,
      },
      {
        label: "E",
        text: "Menyarankan mereka mengikuti pelatihan resmi jika nanti diadakan oleh pusat",
        score: 4,
      },
    ],
    explanation:
      "Aspek TIK bukan hanya soal mampu memakai teknologi sendiri, tetapi juga mendorong pemanfaatan teknologi secara efektif di lingkungan kerja melalui berbagi pengetahuan dan pendampingan (Opsi C = 5).",
  },
  {
    id: "tkp-5",
    subtest: "TKP",
    topic: "Profesionalisme",
    difficulty: "HOTS",
    prompt:
      "Pada hari Jumat sore menjelang libur akhir pekan, atasan meminta Anda merevisi laporan strategis yang harus dipresentasikan pada Senin pagi. Di sisi lain, Anda sudah berjanji menghadiri acara keluarga penting di luar kota pada Sabtu pagi. Langkah terbaik Anda adalah...",
    options: [
      {
        label: "A",
        text: "Menolak permintaan atasan secara langsung karena tugas diberikan di luar jam kerja normal",
        score: 1,
      },
      {
        label: "B",
        text: "Menerima tugas dengan kesal dan mengerjakannya seadanya sebelum berangkat",
        score: 2,
      },
      {
        label: "C",
        text: "Menyelesaikan bagian revisi yang paling krusial pada Jumat malam dengan fokus penuh, berkomunikasi dengan keluarga terkait jadwal, dan memastikan laporan tuntas sebelum Senin pagi",
        score: 5,
      },
      {
        label: "D",
        text: "Meminta rekan kerja lain menggantikan seluruh tugas Anda dengan imbalan tertentu",
        score: 3,
      },
      {
        label: "E",
        text: "Meminta izin atasan untuk menunda presentasi menjadi hari Selasa",
        score: 4,
      },
    ],
    explanation:
      "Profesionalisme menuntut tanggung jawab penuh terhadap amanah pekerjaan tanpa mengabaikan komunikasi yang baik. Menyusun prioritas dan menuntaskan revisi lebih awal (Opsi C = 5) menjaga kualitas kerja sekaligus komitmen keluarga.",
  },
  {
    id: "tkp-6",
    subtest: "TKP",
    topic: "Anti-Radikalisme",
    difficulty: "HOTS",
    prompt:
      "Di grup percakapan non-formal pegawai kantor, salah satu rekan membagikan artikel provokatif yang menyudutkan kelompok agama tertentu dan mengajak anggota grup memboikot kegiatan lintas iman di lingkungan kantor. Reaksi Anda adalah...",
    options: [
      {
        label: "A",
        text: "Keluar dari grup secara diam-diam agar tidak terlibat masalah",
        score: 2,
      },
      {
        label: "B",
        text: "Ikut menyebarkan artikel tersebut karena merasa itu kebebasan berpendapat",
        score: 1,
      },
      {
        label: "C",
        text: "Menanggapi dengan tenang dan bijak bahwa sebagai ASN kita wajib menjaga netralitas, toleransi, dan persatuan, serta mengingatkan agar grup tetap kondusif",
        score: 5,
      },
      {
        label: "D",
        text: "Menegur rekan tersebut dengan kata-kata keras di grup agar merasa malu",
        score: 3,
      },
      {
        label: "E",
        text: "Menghubungi admin grup secara pribadi agar menghapus pesan tersebut tanpa memberi penjelasan",
        score: 4,
      },
    ],
    explanation:
      "Aspek Anti-Radikalisme menilai ketegasan menolak intoleransi dan ujaran kebencian secara elegan, konstruktif, dan berlandaskan nilai ASN sebagai perekat dan pemersatu bangsa (Opsi C = 5).",
  },
  {
    id: "tkp-7",
    subtest: "TKP",
    topic: "Pelayanan Publik",
    difficulty: "Sedang",
    prompt:
      "Server sistem antrean pelayanan di kantor Anda tiba-tiba mengalami gangguan teknis selama 20 menit sehingga beberapa pemohon mulai mengeluh dengan nada tinggi. Sikap Anda sebagai petugas pelayanan adalah...",
    options: [
      {
        label: "A",
        text: "Ikut terpancing emosi karena gangguan server bukan kesalahan Anda pribadi",
        score: 1,
      },
      {
        label: "B",
        text: "Menutup loket sementara tanpa memberikan keterangan sampai server pulih",
        score: 2,
      },
      {
        label: "C",
        text: "Meminta maaf dengan tenang, menjelaskan kendala teknis yang sedang ditangani tim IT, serta mencatat data pemohon secara manual sementara agar tidak menunggu sia-sia",
        score: 5,
      },
      {
        label: "D",
        text: "Meminta pemohon menunggu dengan sabar tanpa melakukan tindakan alternatif",
        score: 3,
      },
      {
        label: "E",
        text: "Menyarankan pemohon datang kembali keesokan harinya",
        score: 4,
      },
    ],
    explanation:
      "Dalam kondisi krisis layanan, petugas harus tetap tenang, komunikatif, transparan, dan menghadirkan solusi darurat (pencatatan manual sementara) agar kepuasan masyarakat tetap terjaga (Opsi C = 5).",
  },
  {
    id: "tkp-8",
    subtest: "TKP",
    topic: "Profesionalisme",
    difficulty: "Sedang",
    prompt:
      "Saat memeriksa ulang dokumen laporan yang sudah ditandatangani atasan kemarin, Anda menemukan adanya kekeliruan angka statistik yang cukup signifikan. Dokumen tersebut belum dikirim ke instansi pusat. Yang Anda lakukan adalah...",
    options: [
      {
        label: "A",
        text: "Membiarkannya saja karena sudah ditandatangani atasan sehingga bukan lagi tanggung jawab Anda",
        score: 1,
      },
      {
        label: "B",
        text: "Mengubah angkanya diam-diam tanpa memberi tahu atasan",
        score: 2,
      },
      {
        label: "C",
        text: "Segera melaporkan temuan kekeliruan tersebut kepada atasan dengan membawa data pembanding yang benar untuk dilakukan revisi sebelum dikirim",
        score: 5,
      },
      {
        label: "D",
        text: "Menunggu apakah pihak pusat menyadarinya baru kemudian diperbaiki",
        score: 3,
      },
      {
        label: "E",
        text: "Menyalahkan tim pengolah data yang sebelumnya menyusun angka tersebut",
        score: 4,
      },
    ],
    explanation:
      "Ketelitian, kejujuran, dan tanggung jawab terhadap kualitas output organisasi adalah inti profesionalisme. Melaporkan segera sebelum dokumen dikirim ke pusat beserta solusi data yang benar mendapat poin 5.",
  },
  {
    id: "tkp-9",
    subtest: "TKP",
    topic: "Profesionalisme",
    difficulty: "Sedang",
    prompt:
      "Seorang rekan sekantor sedang menempuh kuliah dan meminta Anda mengerjakan sebagian tugas kuliahnya pada jam kerja karena ia sedang sibuk. Sikap Anda...",
    options: [
      {
        label: "A",
        text: "Mengerjakannya pada jam istirahat saja agar pekerjaan kantor Anda tidak terganggu.",
        score: 2,
      },
      {
        label: "B",
        text: "Mengerjakannya sekalian karena menolak permintaan rekan sendiri terasa tidak enak.",
        score: 1,
      },
      {
        label: "C",
        text: "Menolak dengan baik, dan menawarkan membantunya belajar di luar jam kerja bila sempat.",
        score: 5,
      },
      {
        label: "D",
        text: "Menolak sambil mengingatkan bahwa jam kerja bukan untuk urusan pribadi siapa pun.",
        score: 3,
      },
      {
        label: "E",
        text: "Menolak dengan alasan pekerjaan Anda masih banyak, tanpa menyinggung kuliahnya.",
        score: 4,
      },
    ],
    explanation:
      "Yang dijaga ada dua: integritas waktu kerja yang dibayar negara, serta hubungan baik dengan rekan. Opsi C (bobot 5) menolak dengan santun sekaligus tetap menawarkan dukungan belajar di luar jam kerja.",
  },
  {
    id: "tkp-10",
    subtest: "TKP",
    topic: "Pelayanan Publik",
    difficulty: "HOTS",
    prompt:
      "Jam layanan di kantor Anda dipangkas dua jam karena efisiensi anggaran. Akibatnya antrean menumpuk sejak pagi dan sebagian pemohon terpaksa pulang tanpa dilayani. Sikap Anda...",
    options: [
      {
        label: "A",
        text: "Menjelaskan kepada pemohon bahwa pemangkasan itu keputusan pimpinan, bukan petugas.",
        score: 2,
      },
      {
        label: "B",
        text: "Melayani semampunya dan menerima keadaan itu karena anggarannya memang berkurang.",
        score: 1,
      },
      {
        label: "C",
        text: "Menyarankan pemohon datang lebih pagi lagi agar memperoleh nomor antrean lebih awal.",
        score: 3,
      },
      {
        label: "D",
        text: "Meminta pimpinan mengembalikan jam layanan seperti semula tanpa usulan lain apa pun.",
        score: 4,
      },
      {
        label: "E",
        text: "Mendata pemohon yang tidak terlayani dan mengusulkan pengaturan antrean yang baru.",
        score: 5,
      },
    ],
    explanation:
      "Anggaran boleh berkurang, tetapi hak warga atas pelayanan tetap harus diperjuangkan. Opsi E (bobot 5) membawa solusi berbasis data nyata (mendata pemohon yang tidak terlayani) dan mengusulkan perbaikan tata kelola antrean.",
  },
  {
    id: "tkp-11",
    subtest: "TKP",
    topic: "TIK",
    difficulty: "Sedang",
    prompt:
      "Pengelola kanal media sosial kantor mengunggah foto-foto pegawai yang sedang bekerja, termasuk foto Anda dan beberapa rekan, tanpa meminta izin lebih dahulu. Sikap Anda...",
    options: [
      {
        label: "A",
        text: "Membiarkannya karena foto itu diambil di lingkungan kantor pada saat jam kerja.",
        score: 2,
      },
      {
        label: "B",
        text: "Meminta pengelola menghapus foto Anda saja dan tidak menyinggung foto rekan lain.",
        score: 3,
      },
      {
        label: "C",
        text: "Menyampaikan keberatan di kolom komentar unggahan tersebut agar terbaca umum.",
        score: 1,
      },
      {
        label: "D",
        text: "Meminta seluruh unggahan berfoto pegawai dihentikan sama sekali mulai saat itu.",
        score: 4,
      },
      {
        label: "E",
        text: "Mengusulkan pengelola meminta persetujuan pegawai sebelum fotonya diunggah.",
        score: 5,
      },
    ],
    explanation:
      "Publikasi digital kantor perlu memperhatikan etika privasi dan persetujuan individu. Opsi E (bobot 5) menyeimbangkan kebutuhan publikasi instansi dan perlindungan privasi bagi seluruh pegawai secara konstruktif.",
  },
  {
    id: "tkp-12",
    subtest: "TKP",
    topic: "Sosial Budaya",
    difficulty: "HOTS",
    prompt:
      "Logat seorang rekan yang berasal dari daerah lain kerap ditirukan dan menjadi bahan tertawaan di ruangan. Rekan itu ikut tertawa, tetapi Anda melihat ia menjadi semakin pendiam. Sikap Anda...",
    options: [
      {
        label: "A",
        text: "Mengalihkan pembicaraan saat lelucon itu muncul, dan menyampaikannya kepada rekan lain.",
        score: 5,
      },
      {
        label: "B",
        text: "Menegur rekan-rekan itu di depan umum agar mereka merasakan hal yang sama sekali.",
        score: 2,
      },
      {
        label: "C",
        text: "Membiarkannya karena rekan yang ditirukan pun ikut tertawa dan tidak berkeberatan.",
        score: 1,
      },
      {
        label: "D",
        text: "Menanyakan langsung kepada rekan itu di depan ruangan apakah ia merasa keberatan.",
        score: 3,
      },
      {
        label: "E",
        text: "Menirukan logat daerah Anda sendiri agar ia merasa tidak sendirian ditertawakan.",
        score: 4,
      },
    ],
    explanation:
      "Kepekaan sosial budaya menuntut kita melindungi martabat rekan kerja tanpa mempermalukannya di depan umum. Opsi A (bobot 5) menghentikan candaan yang menyinggung secara halus sekaligus memberi pemahaman kepada rekan lain.",
  },
  {
    id: "tkp-13",
    subtest: "TKP",
    topic: "Anti-Radikalisme",
    difficulty: "HOTS",
    prompt:
      "Kegiatan kepemudaan di desa Anda kedatangan seorang penceramah undangan yang menyampaikan bahwa dasar negara perlu diganti dan hukum negara tidak wajib ditaati. Sikap Anda...",
    options: [
      {
        label: "A",
        text: "Meninggalkan ruangan itu diam-diam agar tidak terlibat dalam perdebatan apa pun.",
        score: 2,
      },
      {
        label: "B",
        text: "Menghentikan acaranya saat itu juga dan meminta peserta segera membubarkan diri.",
        score: 3,
      },
      {
        label: "C",
        text: "Membiarkannya karena ceramah itu hanya pendapat seseorang di forum yang tidak resmi.",
        score: 1,
      },
      {
        label: "D",
        text: "Menyampaikannya kepada panitia dan aparat desa, lalu mengusulkan forum penjelasnya.",
        score: 5,
      },
      {
        label: "E",
        text: "Membantah penceramah itu di hadapan peserta dengan pendapat Anda sendiri saat itu.",
        score: 4,
      },
    ],
    explanation:
      "Ajakan mengganti dasar negara tidak boleh dibiarkan, tetapi penanganannya perlu tepat sasaran melalui pihak berwenang. Opsi D (bobot 5) berkoordinasi dengan panitia serta aparat desa sekaligus menyiapkan forum klarifikasi edukatif bagi peserta.",
  },
  {
    id: "tkp-14",
    subtest: "TKP",
    topic: "Jejaring Kerja",
    difficulty: "Sedang",
    prompt:
      "Pekerjaan Anda pada pekan ini selesai lebih cepat daripada jadwal, sementara beberapa rekan seruangan masih kewalahan menyelesaikan bagiannya masing-masing. Sikap Anda...",
    options: [
      {
        label: "A",
        text: "Memakai sisa waktu itu untuk beristirahat karena bagian Anda sendiri sudah selesai.",
        score: 1,
      },
      {
        label: "B",
        text: "Mengerjakan bagian rekan yang paling tertinggal tanpa memberi tahu yang bersangkutan.",
        score: 2,
      },
      {
        label: "C",
        text: "Menawarkan bantuan kepada rekan, dan menyepakati bagian mana yang Anda kerjakan.",
        score: 5,
      },
      {
        label: "D",
        text: "Menunggu sampai ada rekan yang meminta bantuan Anda secara langsung lebih dahulu.",
        score: 3,
      },
      {
        label: "E",
        text: "Melaporkan kepada atasan bahwa bagian Anda selesai dan meminta tambahan pekerjaan.",
        score: 4,
      },
    ],
    explanation:
      "Dalam jejaring kerja dan kolaborasi tim, inisiatif menawarkan bantuan secara terbuka disertai koordinasi pembagian tugas yang jelas (Opsi C = 5) membantu capaian tim secara efektif tanpa tumpang tindih.",
  },
  ...PAKET_B_TAMBAHAN,
];

export const QUESTION_PACKAGES: QuestionPackage[] = buildQuestionPackages([
  {
    id: "paket-a",
    name: "Paket A",
    description:
      "Simulasi Tryout SKD lengkap standar CAT BKN (30 TWK, 35 TIU, 45 TKP • 110 soal).",
    questions: PAKET_28,
  },
  {
    id: "paket-b",
    name: "Paket B",
    description:
      "Simulasi Tryout SKD lengkap dengan kombinasi Figural SVG & soal terkurasi arsip PDF (30 TWK, 35 TIU, 45 TKP • 110 soal).",
    questions: PAKET_B_QUESTIONS,
  },
  {
    id: "paket-c",
    name: "Paket C",
    description:
      "Latihan soal SKD terkurasi dengan komposisi proporsional (8 TWK, 10 TIU, 12 TKP • 30 soal).",
    questions: PAKET_C_QUESTIONS,
  },
]);

export const DEFAULT_PACKAGE_ID = QUESTION_PACKAGES[0].id;

export function getPackageById(id?: string): QuestionPackage {
  return (
    QUESTION_PACKAGES.find((pkg) => pkg.id === id) ?? QUESTION_PACKAGES[0]
  );
}

/** Combined pool across all packages so existing sessions and evaluations resolve every ID. */
export const QUESTIONS: Question[] = QUESTION_PACKAGES.flatMap(
  (pkg) => pkg.questions
);

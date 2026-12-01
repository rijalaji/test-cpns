# SiapCPNS — Aplikasi Latihan & Simulasi CAT SKD CPNS

Aplikasi web untuk latihan soal dan simulasi **Seleksi Kompetensi Dasar (SKD) CPNS** berbasis **CAT (Computer Assisted Test)** yang mengacu pada format dan ambang batas (*passing grade*) BKN.

## Fitur Utama

- **Multi-Paket Soal SKD Lengkap (110 Soal/Paket)**
  - Tersedia **Paket A** dan **Paket B** (masing-masing 30 TWK, 35 TIU, dan 45 TKP).
  - Mendukung soal **TWK** (Nasionalisme, Integritas, Bela Negara, Pilar Negara, Bhinneka Tunggal Ika, Bahasa Indonesia), **TIU** (Verbal, Numerik termasuk Tabel Data, serta Figural berbasis SVG), dan **TKP** (Pelayanan Publik, Jejaring Kerja, Sosial Budaya, TIK, Profesionalisme, Anti-Radikalisme).
- **3 Mode Belajar & Ujian**
  - **Simulasi Tryout CAT:** 1 soal per layar, navigasi nomor soal interaktif, penanda ragu-ragu (*flag*), dan *countdown timer* otomatis.
  - **Latihan per Subtes:** Fokus berlatih TWK, TIU, atau TKP (dengan pilihan mode *timer* atau santai tanpa waktu).
  - **Latihan per Topik:** Mengasah topik spesifik yang masih lemah.
- **Evaluasi Passing Grade & Pembahasan Lengkap**
  - Penilaian otomatis sesuai standar SKD:
    - **TWK:** 30 soal · maks 150 · *passing grade* **65** (Benar +5, Salah 0)
    - **TIU:** 35 soal · maks 175 · *passing grade* **80** (Benar +5, Salah 0)
    - **TKP:** 45 soal · maks 225 · *passing grade* **166** (Skor berjenjang 1–5)
  - Ringkasan skor per subtes, analisis akurasi per topik, filter review soal (*semua*, *belum optimal*, *ragu-ragu*), serta pembahasan lengkap di setiap nomor.
- **Penyimpanan Lokal di Browser**
  - Progres sesi ujian yang sedang berjalan dan riwayat hasil tryout tersimpan otomatis di `localStorage` tanpa memerlukan instalasi database tambahan.

## Teknologi yang Digunakan

- [Next.js](https://nextjs.org) 16 (App Router)
- [React](https://react.dev) 19
- [Ant Design](https://ant.design) 6
- [TypeScript](https://www.typescriptlang.org) 5

## Menjalankan Proyek Secara Lokal

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Jalankan server development:**
   ```bash
   npm run dev
   ```

3. Buka **http://localhost:3000** di browser.

## Perintah Lainnya

```bash
npm run lint    # Menjalankan pemeriksaan ESLint
npm run build   # Build aplikasi untuk produksi
npm run start   # Menjalankan hasil build produksi
```

## Struktur Direktori Utama

```text
src/
├── app/
│   ├── page.tsx                  # Dashboard pilih paket, mode latihan, & riwayat
│   ├── exam/[sessionId]/         # Halaman simulasi CAT & pengerjaan soal
│   └── result/[sessionId]/       # Halaman skor, passing grade, & pembahasan
├── components/
│   └── QuestionPromptMedia.tsx   # Renderer tabel Numerik & SVG Figural
├── data/
│   ├── questions.ts              # Kumpulan paket soal SKD (Paket A, Paket B)
│   ├── paket-28.ts               # Bank soal Paket A
│   ├── paket-b-tambahan.ts       # Tambahan bank soal Paket B
│   └── figural-svgs.ts           # Generator SVG untuk soal Figural TIU
├── lib/
│   ├── packages.ts               # Pembagian paket & kuota soal SKD
│   ├── scoring.ts                # Kalkulasi skor, passing grade, & statistik topik
│   ├── storage.ts                # Manajemen sesi ujian di localStorage
│   └── use-sessions.ts           # React hook untuk membaca sesi & riwayat
└── types/
    └── exam.ts                   # Definisi tipe data Question, ExamSession, & evaluasi
```

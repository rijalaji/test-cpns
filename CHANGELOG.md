# Changelog

Semua perubahan utama pada project **SiapCPNS** tercatat di bawah ini.

## [Unreleased] - 2026-12-03

### Added
- **Paket C (30 Soal SKD Terkurasi)** (`src/data/paket-c.ts`, `src/data/questions.ts`):
  - Menambahkan 30 soal dengan komposisi proporsional SKD: 8 TWK, 10 TIU (termasuk Analisis Data Tabel), dan 12 TKP dengan bobot skor 1–5.
- **Lengkapi Paket Parsial ke 110 Soal** (`src/lib/storage.ts`):
  - Menambahkan opsi `completeToSkd` pada `createNewSession` untuk melengkapi paket parsial (seperti Paket C) dari bank soal menjadi simulasi SKD penuh 110 soal berdurasi 100 menit.
- **Admin Panel Paket & Soal** (`src/app/admin/page.tsx`, `src/lib/package-store.ts`):
  - Membuat halaman `/admin` untuk menambah paket baru, mengedit nama/deskripsi, mengaktifkan/menonaktifkan paket, menambah soal baru (TWK/TIU/TKP), menyalin soal dari bank, dan menghapus soal.
- **Grafik Progres & Analitik Kelemahan** (`src/components/ProgressAnalytics.tsx`):
  - Menambahkan grafik tren skor Tryout SKD (SVG) dengan garis ambang batas Passing Grade total (311).
  - Menambahkan rata-rata skor per subtes (TWK, TIU, TKP) terhadap Passing Grade dan daftar analitik kelemahan per topik dengan tombol latihan langsung.
- **Halaman Profil Peserta** (`src/app/profile/page.tsx`, `src/lib/profile-store.ts`):
  - Membuat halaman `/profile` untuk mengatur nama peserta, target formasi/instansi, target skor SKD, melihat ringkasan pencapaian, serta reset riwayat ujian.

### Changed
- **Desain Ulang Halaman Beranda** (`src/app/page.tsx`, `src/app/layout.tsx`, `src/app/globals.css`):
  - Menggunakan font *Plus Jakarta Sans*, palet slate-navy (`#28527a`), dan struktur sidebar navigasi kiri (`Tryout SKD`, `Latihan Subtes`, `Drilling Topik`, `Progres & Analitik`, `Riwayat & Evaluasi`).
  - Menghilangkan elemen duplikat/redundant (nested card statistik, daftar topik ganda, filter urut, dan navbar atas ganda).
  - Menampilkan banner *Sesi Belum Selesai* hanya ketika sesi sudah memiliki minimal 1 soal terjawab.
  - Mengganti badge `Lulus PG` dengan pill hijau emerald yang lebih kontras (`src/app/page.tsx`, `src/app/result/[sessionId]/page.tsx`).
- **Peningkatan UX Halaman Ujian CAT** (`src/app/exam/[sessionId]/page.tsx`):
  - Menambahkan filter cepat palet nomor (`Semua`, `Belum`, `Ragu`), sidebar navigasi *sticky*, tombol *Fullscreen*, toggle sembunyikan/tampilkan timer, serta pintasan keyboard (`A–E` / `1–5`, `←`/`→`, `R`).

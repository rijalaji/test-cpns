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
- **Sistem Kode Akses & Voucher Paket Berbayar** (`src/lib/access-store.ts`, `src/app/admin/page.tsx`, `src/app/page.tsx`):
  - Admin dapat mengatur paket menjadi *Gratis* atau *Berbayar (Terkunci)* serta membuat kode voucher akses.
  - Peserta dapat menukar kode akses melalui modal **Buka Akses / Tukar Kode Akses** di halaman Tryout.
- **Mode Latih Soal Salah & Cetak Rapor PDF** (`src/lib/storage.ts`, `src/app/result/[sessionId]/page.tsx`, `src/app/globals.css`):
  - Menambahkan tombol **`Latih Soal Salah`** di halaman hasil untuk mengulang soal-soal yang belum optimal.
  - Menambahkan tombol **`Cetak / PDF`** lengkap dengan aturan `@media print`.
- **Bookmark Soal Tersimpan & Simulasi Peringkat Nasional** (`src/lib/bookmark-store.ts`, `src/lib/ranking.ts`, `src/app/exam/[sessionId]/page.tsx`, `src/app/result/[sessionId]/page.tsx`, `src/app/page.tsx`):
  - Menambahkan tombol **`Simpan / Bookmark`** pada halaman ujian dan pembahasan hasil, serta menu **`Soal Tersimpan`** di sidebar untuk melatih ulang soal yang disimpan.
  - Menambahkan kartu **Simulasi Peringkat Nasional (Estimasi)** pada hasil Tryout SKD 110 soal (estimasi peringkat, persentil, dan selisih dari rata-rata).

### Changed
- **Desain Ulang Halaman Beranda** (`src/app/page.tsx`, `src/app/layout.tsx`, `src/app/globals.css`):
  - Menggunakan font *Plus Jakarta Sans*, palet slate-navy (`#28527a`), dan struktur sidebar navigasi kiri (`Tryout SKD`, `Latihan Subtes`, `Drilling Topik`, `Progres & Analitik`, `Riwayat & Evaluasi`).
  - Menghilangkan elemen duplikat/redundant (nested card statistik, daftar topik ganda, filter urut, dan navbar atas ganda).
  - Menampilkan banner *Sesi Belum Selesai* hanya ketika sesi sudah memiliki minimal 1 soal terjawab.
  - Mengganti badge `Lulus PG` dengan pill hijau emerald yang lebih kontras (`src/app/page.tsx`, `src/app/result/[sessionId]/page.tsx`).
- **Peningkatan UX Halaman Ujian CAT** (`src/app/exam/[sessionId]/page.tsx`):
  - Menambahkan filter cepat palet nomor (`Semua`, `Belum`, `Ragu`), sidebar navigasi *sticky*, tombol *Fullscreen*, toggle sembunyikan/tampilkan timer, serta pintasan keyboard (`A–E` / `1–5`, `←`/`→`, `R`).

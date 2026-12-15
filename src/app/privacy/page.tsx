import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Kebijakan Privasi",
  description: "Kebijakan privasi dan pengelolaan data pengguna di aplikasi UjianASN.",
};

export default function PrivacyPage() {
  return (
    <main
      style={{
        minHeight: "100dvh",
        background: "var(--app-bg)",
        color: "var(--app-text)",
        padding: "40px 20px 64px",
      }}
    >
      <div
        style={{
          maxWidth: 720,
          marginInline: "auto",
          background: "var(--app-surface)",
          border: "1px solid var(--app-border)",
          borderRadius: 16,
          padding: "32px 28px",
        }}
      >
        <div style={{ marginBottom: 24 }}>
          <Link
            href="/"
            style={{
              fontSize: 13,
              color: "var(--app-accent)",
              textDecoration: "none",
              fontWeight: 500,
            }}
          >
            ← Kembali ke Beranda
          </Link>
          <h1 className="app-serif-heading" style={{ fontSize: 28, margin: "12px 0 4px", letterSpacing: "-0.025em" }}>
            Kebijakan Privasi
          </h1>
          <p style={{ margin: 0, fontSize: 13, color: "var(--app-text-secondary)" }}>
            Terakhir diperbarui: Desember 2026
          </p>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 18,
            fontSize: 14.5,
            lineHeight: 1.7,
            color: "var(--app-text-secondary)",
          }}
        >
          <section>
            <h2 style={{ fontSize: 16, color: "var(--app-text)", marginBottom: 6 }}>
              1. Data yang Kami Kumpulkan
            </h2>
            <p style={{ margin: 0 }}>
              Saat Anda membuat akun atau masuk menggunakan email maupun Google OAuth, kami
              menyimpan informasi dasar akun (nama tampilan, alamat email, dan ID pengguna)
              serta data aktivitas belajar Anda seperti riwayat skor tryout, target skor,
              dan soal tersimpan.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: 16, color: "var(--app-text)", marginBottom: 6 }}>
              2. Penggunaan Data
            </h2>
            <p style={{ margin: 0 }}>
              Data digunakan semata-mata untuk menyinkronkan progres latihan SKD CPNS antar
              perangkat, menampilkan analitik kelemahan subtes (TWK, TIU, TKP), dan menjaga
              keamanan akses akun Anda. Kami tidak menjual atau membagikan data pribadi Anda
              kepada pihak ketiga untuk tujuan iklan.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: 16, color: "var(--app-text)", marginBottom: 6 }}>
              3. Penyimpanan Lokal &amp; Keamanan
            </h2>
            <p style={{ margin: 0 }}>
              Sebagian preferensi tampilan (seperti mode terang/gelap) dan progres sesi
              disimpan di penyimpanan lokal browser agar aplikasi tetap responsif, serta
              disinkronkan secara aman menggunakan autentikasi Supabase.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: 16, color: "var(--app-text)", marginBottom: 6 }}>
              4. Hak Pengguna
            </h2>
            <p style={{ margin: 0 }}>
              Anda dapat menghapus riwayat latihan langsung melalui halaman Profil atau
              menghubungi pengelola aplikasi untuk permintaan penghapusan akun secara
              permanen.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}

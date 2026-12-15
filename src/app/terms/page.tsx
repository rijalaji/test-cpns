import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Syarat & Ketentuan",
  description: "Syarat dan ketentuan penggunaan platform simulasi CAT SKD UjianASN.",
};

export default function TermsPage() {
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
            Syarat &amp; Ketentuan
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
              1. Ruang Lingkup Layanan
            </h2>
            <p style={{ margin: 0 }}>
              UjianASN adalah platform latihan dan simulasi Computer Assisted Test (CAT)
              untuk persiapan Seleksi Kompetensi Dasar (SKD) CPNS. Aplikasi ini bersifat
              edukatif dan tidak berafiliasi secara resmi dengan Badan Kepegawaian Negara
              (BKN).
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: 16, color: "var(--app-text)", marginBottom: 6 }}>
              2. Akun Pengguna
            </h2>
            <p style={{ margin: 0 }}>
              Anda bertanggung jawab menjaga kerahasiaan kredensial akun Anda serta tidak
              menyalahgunakan fitur ujian, kode akses/voucher, maupun endpoint sistem untuk
              tujuan di luar pembelajaran pribadi.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: 16, color: "var(--app-text)", marginBottom: 6 }}>
              3. Materi &amp; Konten Soal
            </h2>
            <p style={{ margin: 0 }}>
              Seluruh bank soal, pembahasan, dan materi pendukung disediakan untuk keperluan
              latihan peserta. Dilarang memperbanyak atau mendistribusikan ulang konten
              secara komersial tanpa izin pengelola.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}

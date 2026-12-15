import Link from "next/link";

export default function NotFound() {
  return (
    <main
      style={{
        minHeight: "100dvh",
        background: "var(--app-bg)",
        color: "var(--app-text)",
        display: "grid",
        placeItems: "center",
        padding: 24,
      }}
    >
      <div
        style={{
          maxWidth: 420,
          width: "100%",
          background: "var(--app-surface)",
          border: "1px solid var(--app-border)",
          borderRadius: 16,
          padding: "32px 24px",
          textAlign: "center",
        }}
      >
        <p
          style={{
            margin: "0 0 8px",
            fontSize: 13,
            fontWeight: 600,
            color: "var(--app-accent)",
          }}
        >
          404
        </p>
        <h1 className="app-serif-heading" style={{ margin: "0 0 8px", fontSize: 26, letterSpacing: "-0.025em" }}>
          Halaman Tidak Ditemukan
        </h1>
        <p
          style={{
            margin: "0 0 22px",
            fontSize: 14,
            lineHeight: 1.6,
            color: "var(--app-text-secondary)",
          }}
        >
          Tautan yang Anda buka tidak tersedia atau sudah dipindahkan.
        </p>
        <Link
          href="/"
          className="btn-primary-gradient"
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            height: 40,
            paddingInline: 22,
            borderRadius: 999,
            fontSize: 14,
            fontWeight: 600,
            textDecoration: "none",
          }}
        >
          Kembali ke Beranda
        </Link>
      </div>
    </main>
  );
}

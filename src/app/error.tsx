"use client";

import React from "react";
import Link from "next/link";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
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
        <h1 className="app-serif-heading" style={{ margin: "0 0 8px", fontSize: 24, letterSpacing: "-0.025em" }}>
          Terjadi Kendala
        </h1>
        <p
          style={{
            margin: "0 0 22px",
            fontSize: 14,
            lineHeight: 1.6,
            color: "var(--app-text-secondary)",
          }}
        >
          Halaman mengalami gangguan sementara. Silakan muat ulang atau kembali ke beranda.
        </p>
        <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
          <button
            type="button"
            onClick={reset}
            className="btn-primary-gradient"
            style={{
              height: 40,
              paddingInline: 20,
              borderRadius: 999,
              border: "none",
              fontSize: 14,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Coba Lagi
          </button>
          <Link
            href="/"
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              height: 40,
              paddingInline: 20,
              borderRadius: 999,
              border: "1px solid var(--app-border)",
              background: "var(--app-subtle)",
              color: "var(--app-text)",
              fontSize: 14,
              fontWeight: 500,
              textDecoration: "none",
            }}
          >
            Beranda
          </Link>
        </div>
      </div>
    </main>
  );
}

"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRightOutlined,
  CheckCircleOutlined,
  MinusOutlined,
  PlayCircleOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import { ThemeToggleButton } from "@/components/ThemeProviderShell";

interface PillarItem {
  tag: string;
  title: string;
  desc: string;
  meta: string;
}

const PILLARS: PillarItem[] = [
  {
    tag: "TRYOUT CAT PENUH",
    title: "Simulasi 110 Soal Berwaktu",
    desc: "Kerjakan paket TWK, TIU, dan TKP berdurasi 100 menit dengan navigasi nomor cepat, penanda ragu-ragu, serta penyimpanan otomatis di setiap klik.",
    meta: "Mode Fokus & shortcut keyboard A–E",
  },
  {
    tag: "DRILLING & SOAL SALAH",
    title: "Perbaiki Topik yang Masih Lemah",
    desc: "Latih ulang hanya butir soal yang keliru, termasuk soal Figural dan TKP, dilengkapi pembahasan tertulis serta rekomendasi video materi.",
    meta: "Bookmark soal sulit & latihan per subtes",
  },
  {
    tag: "ANALITIK & EVALUASI",
    title: "Pemetaan Passing Grade Instan",
    desc: "Lihat skor akhir per subtes beserta selisih poin terhadap ambang batas BKN, grafik tren perkembangan, dan cetak rapor evaluasi ke PDF.",
    meta: "TWK 65 · TIU 80 · TKP 166",
  },
];

interface WalkthroughTab {
  id: string;
  title: string;
  desc: string;
  eyebrow: string;
  headline: string;
  rows: { label: string; detail: string; status: string; tone: "pass" | "warn" }[];
  footnote: string;
}

const WALKTHROUGH_TABS: WalkthroughTab[] = [
  {
    id: "cat",
    title: "Pengalaman ujian CAT yang tenang & fokus",
    desc: "Mode Fokus menyembunyikan sidebar nomor agar Anda bisa berkonsentrasi penuh, sementara sisa waktu dan jawaban tetap tersimpan otomatis.",
    eyebrow: "SIMULASI CAT BERSTANDAR BKN",
    headline: "Sesi Tryout SKD · Paket Utama",
    rows: [
      { label: "TWK · Nasionalisme & Pilar Negara", detail: "30 soal · Terjawab 30", status: "Selesai", tone: "pass" },
      { label: "TIU · Analogi, Silogisme & Figural", detail: "35 soal · Terjawab 32", status: "3 Ragu", tone: "warn" },
      { label: "TKP · Pelayanan Publik & Jejaring Kerja", detail: "45 soal · Terjawab 45", status: "Selesai", tone: "pass" },
    ],
    footnote: "Auto-save aktif setiap perubahan jawaban · Shortcut: A–E, ←/→, R",
  },
  {
    id: "pg",
    title: "Evaluasi selisih passing grade per subtes",
    desc: "Langsung ketahui subtes mana yang sudah aman dan bagian mana yang masih kurang poin dari ambang batas resmi.",
    eyebrow: "HASIL & AMBANG BATAS SKD",
    headline: "Ringkasan Skor Simulasi",
    rows: [
      { label: "TWK (Ambang Batas 65)", detail: "Skor 95 / 150", status: "+30 PG", tone: "pass" },
      { label: "TIU (Ambang Batas 80)", detail: "Skor 115 / 175", status: "+35 PG", tone: "pass" },
      { label: "TKP (Ambang Batas 166)", detail: "Skor 158 / 225", status: "-8 PG", tone: "warn" },
    ],
    footnote: "Total 368 / 550 · Rekomendasi: Latih ulang TKP Jejaring Kerja",
  },
  {
    id: "drill",
    title: "Ulangi soal salah & simpan butir sulit",
    desc: "Tidak perlu mengulang 110 soal dari awal. Fokuskan waktu belajar hanya pada topik atau soal yang sebelumnya belum optimal.",
    eyebrow: "DRILLING TERARAH",
    headline: "Daftar Latihan Prioritas",
    rows: [
      { label: "Latih Soal Salah (Sesi Terakhir)", detail: "14 soal belum optimal", status: "Siap Latih", tone: "warn" },
      { label: "Soal Tersimpan / Bookmark", detail: "Figural & Deret Angka", status: "Tersimpan", tone: "pass" },
      { label: "Pembahasan & Video Topik", detail: "Materi terhubung per topik", status: "Tersedia", tone: "pass" },
    ],
    footnote: "Tersedia untuk Mode Santai tanpa timer maupun simulasi berwaktu",
  },
];

const FAQ_ITEMS = [
  {
    q: "Apakah format soal dan passing grade di UjianASN sesuai ketentuan BKN?",
    a: "Ya. Simulasi penuh terdiri dari 110 soal (30 TWK, 35 TIU, 45 TKP) dengan durasi 100 menit dan ambang batas dasar TWK 65, TIU 80, serta TKP 166 (total 311).",
  },
  {
    q: "Apakah saya bisa langsung mencoba sebelum membuat akun?",
    a: "Bisa. Klik tombol Coba Simulasi untuk membuka workspace latihan secara langsung. Jika ingin menyimpan riwayat lintas perangkat, Anda dapat mendaftar gratis kapan saja.",
  },
  {
    q: "Apa bedanya Tryout SKD, Latihan Subtes, dan Drilling Topik?",
    a: "Tryout SKD mensimulasikan 110 soal penuh berdurasi 100 menit. Latihan Subtes fokus pada satu bidang (TWK, TIU, atau TKP), sedangkan Drilling Topik memfokuskan latihan pada materi spesifik seperti Figural, Silogisme, atau Pilar Negara.",
  },
  {
    q: "Bagaimana cara kerja fitur Latih Soal Salah dan Soal Tersimpan?",
    a: "Setelah menyelesaikan sesi, Anda bisa langsung menekan tombol Latih Soal Salah untuk mengerjakan ulang butir yang keliru saja, atau menandai soal penting dengan Bookmark untuk dipelajari lagi dari menu Soal Tersimpan.",
  },
  {
    q: "Apakah progres ujian tetap aman jika saya keluar di tengah pengerjaan?",
    a: "Setiap jawaban dan sisa waktu tersimpan otomatis. Selama sesi belum diselesaikan, Anda bisa melanjutkannya kapan saja dari halaman utama.",
  },
];

export function LandingView({ onTryDemo }: { onTryDemo: () => void }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<string>(WALKTHROUGH_TABS[0].id);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const selectedTab =
    WALKTHROUGH_TABS.find((t) => t.id === activeTab) ?? WALKTHROUGH_TABS[0];

  const handleRegister = () => router.push("/profile?mode=register");
  const handleLogin = () => router.push("/profile");

  return (
    <div className="guild-landing">
      <header className="guild-header">
        <div className="guild-container guild-header-inner">
          <Link href="/" className="guild-brand">
            <span className="guild-brand-mark" aria-hidden="true">
              <img src="/ujianasn-icon.svg" alt="" width={30} height={30} />
            </span>
            <span>UjianASN</span>
          </Link>

          <nav className="guild-nav" aria-label="Navigasi Utama">
            <a href="#format-skd" className="guild-nav-link">
              Format SKD
            </a>
            <a href="#fitur" className="guild-nav-link">
              Fitur
            </a>
            <a href="#faq" className="guild-nav-link">
              FAQ
            </a>
          </nav>

          <div className="guild-header-actions">
            <ThemeToggleButton size="small" />
            <button
              type="button"
              className="guild-btn-ghost guild-btn-sm"
              onClick={handleLogin}
            >
              Masuk
            </button>
            <button
              type="button"
              className="guild-btn-primary guild-btn-sm"
              onClick={handleRegister}
            >
              Daftar Gratis
            </button>
          </div>
        </div>
      </header>

      <main>
        <section className="guild-hero">
          <div className="guild-container guild-hero-grid">
            <div>
              <h1 className="guild-display guild-h1">
                Persiapan SKD yang <em>terukur</em> untuk tembus passing grade.
              </h1>
              <p className="guild-hero-lead">
                Latihan 110 soal TWK, TIU, dan TKP dalam simulasi CAT berdurasi 100
                menit lengkap dengan pemetaan ambang batas, pembahasan soal, dan
                drilling topik lemah.
              </p>

              <div className="guild-cta-row">
                <button
                  type="button"
                  className="guild-btn-primary"
                  onClick={handleRegister}
                >
                  <span>Daftar Gratis</span>
                  <ArrowRightOutlined style={{ fontSize: 12 }} />
                </button>
                <button
                  type="button"
                  className="guild-btn-secondary"
                  onClick={onTryDemo}
                >
                  <PlayCircleOutlined />
                  <span>Coba Simulasi</span>
                </button>
              </div>

              <p className="guild-hero-note">
                Langsung bisa dicoba tanpa kartu kredit · Progres tersimpan otomatis
              </p>
            </div>

            <div className="guild-showcase-stage">
              <div className="guild-showcase-frame">
                <div className="guild-showcase-bar">
                  <div className="guild-showcase-dots" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                  </div>
                  <span className="guild-showcase-url">ujianasn.web.id</span>
                  <span style={{ width: 28 }} aria-hidden="true" />
                </div>
                <Image
                  src="/images/dashboard-light.png"
                  alt="Pratinjau Dashboard Persiapan CPNS UjianASN Mode Terang"
                  width={1280}
                  height={800}
                  priority
                  className="guild-showcase-img guild-img-light"
                />
                <Image
                  src="/images/dashboard-dark.png"
                  alt="Pratinjau Dashboard Persiapan CPNS UjianASN Mode Malam"
                  width={1280}
                  height={800}
                  className="guild-showcase-img guild-img-dark"
                />
              </div>
            </div>
          </div>
        </section>

        <section id="format-skd" className="guild-spec-band" aria-label="Format Resmi SKD BKN">
          <div className="guild-container guild-spec-grid">
            {[
              {
                label: "TWK",
                value: "30 Soal · PG 65",
                desc: "Tes Wawasan Kebangsaan",
              },
              {
                label: "TIU",
                value: "35 Soal · PG 80",
                desc: "Verbal, Numerik & Figural",
              },
              {
                label: "TKP",
                value: "45 Soal · PG 166",
                desc: "Skala bobot jawaban 1–5",
              },
              {
                label: "CAT BKN",
                value: "110 Soal · 100 Menit",
                desc: "Total passing grade dasar 311",
              },
            ].map((item) => (
              <div key={item.label} className="guild-spec-item">
                <span className="guild-spec-label">{item.label}</span>
                <span className="guild-spec-value tabular-nums">{item.value}</span>
                <span className="guild-spec-desc">{item.desc}</span>
              </div>
            ))}
          </div>
        </section>

        <section id="fitur" className="guild-section">
          <div className="guild-container">
            <div className="guild-section-head">
              <h2 className="guild-display guild-h2">
                Satu alur latihan dari simulasi hingga perbaikan skor.
              </h2>
              <p className="guild-section-lead">
                Dirancang agar calon peserta CPNS tidak hanya mengulang tryout secara
                acak, tetapi tahu persis bagian mana yang perlu dinaikkan poinnya.
              </p>
            </div>

            <div className="guild-pillars-grid">
              {PILLARS.map((pillar) => (
                <article key={pillar.tag} className="guild-pillar-card">
                  <div>
                    <span className="guild-pillar-num">{pillar.tag}</span>
                    <h3 className="guild-display guild-pillar-title">{pillar.title}</h3>
                    <p className="guild-pillar-desc">{pillar.desc}</p>
                  </div>
                  <div className="guild-pillar-meta">
                    <CheckCircleOutlined style={{ color: "var(--g-accent)" }} />
                    <span>{pillar.meta}</span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="guild-section guild-section-alt">
          <div className="guild-container">
            <div className="guild-section-head">
              <h2 className="guild-display guild-h2">
                Angka nyata yang menjadi acuan di hari ujian.
              </h2>
            </div>

            <div className="guild-stats-grid">
              {[
                {
                  num: "110",
                  label: "Butir soal per paket simulasi penuh sesuai komposisi TWK, TIU, dan TKP.",
                },
                {
                  num: "100",
                  label: "Menit waktu pengerjaan aktif dengan indikator peringatan saat waktu menipis.",
                },
                {
                  num: "311",
                  label: "Total passing grade dasar gabungan (65 TWK, 80 TIU, dan 166 TKP).",
                },
                {
                  num: "3 Mode",
                  label: "Tryout CAT Penuh, Latihan Subtes, dan Drilling Topik dengan pembahasan lengkap.",
                },
              ].map((stat) => (
                <div key={stat.num} className="guild-stat-card">
                  <div className="guild-stat-num tabular-nums">{stat.num}</div>
                  <p className="guild-stat-label">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="guild-section">
          <div className="guild-container">
            <div className="guild-section-head">
              <h2 className="guild-display guild-h2">
                Dibuat untuk ritme latihan calon ASN yang serius.
              </h2>
            </div>

            <div className="guild-walkthrough-grid">
              <div className="guild-tab-list" role="tablist" aria-label="Keunggulan UjianASN">
                {WALKTHROUGH_TABS.map((tab) => {
                  const active = tab.id === selectedTab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      className={`guild-tab-btn${active ? " is-active" : ""}`}
                      onClick={() => setActiveTab(tab.id)}
                    >
                      <span className="guild-tab-title">{tab.title}</span>
                      <span className="guild-tab-desc">{tab.desc}</span>
                    </button>
                  );
                })}
              </div>

              <div className="guild-preview-panel" role="tabpanel">
                <div className="guild-preview-inner">
                  <span className="guild-kicker" style={{ marginBottom: 6 }}>
                    {selectedTab.eyebrow}
                  </span>
                  <div
                    style={{
                      fontSize: 18,
                      fontWeight: 700,
                      color: "var(--g-ink)",
                      marginBottom: 14,
                    }}
                  >
                    {selectedTab.headline}
                  </div>

                  <div>
                    {selectedTab.rows.map((row) => (
                      <div key={row.label} className="guild-preview-row">
                        <div>
                          <div
                            style={{
                              fontSize: 14,
                              fontWeight: 600,
                              color: "var(--g-ink)",
                            }}
                          >
                            {row.label}
                          </div>
                          <div
                            className="tabular-nums"
                            style={{ fontSize: 12.5, color: "var(--g-ink-soft)" }}
                          >
                            {row.detail}
                          </div>
                        </div>
                        <span
                          className={
                            row.tone === "pass" ? "guild-badge-pass" : "guild-badge-warn"
                          }
                        >
                          {row.status}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div
                    style={{
                      marginTop: 16,
                      paddingTop: 12,
                      borderTop: "1px dashed var(--g-line)",
                      fontSize: 12.5,
                      color: "var(--g-ink-muted)",
                    }}
                  >
                    {selectedTab.footnote}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6. FAQ Accordion */}
        <section id="faq" className="guild-section guild-section-alt">
          <div className="guild-container guild-faq-grid">
            <div>
              <h2 className="guild-display guild-h2">
                Pertanyaan yang sering diajukan.
              </h2>
              <p className="guild-section-lead">
                Semua informasi dasar mengenai format simulasi, penyimpanan progres,
                dan cara latihan di UjianASN.
              </p>
            </div>

            <div className="guild-faq-list">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div key={item.q} className="guild-faq-item">
                    <button
                      type="button"
                      className="guild-faq-trigger"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    >
                      <span>{item.q}</span>
                      <span
                        aria-hidden="true"
                        style={{
                          fontSize: 13,
                          color: "var(--g-ink-muted)",
                          flexShrink: 0,
                        }}
                      >
                        {isOpen ? <MinusOutlined /> : <PlusOutlined />}
                      </span>
                    </button>
                    {isOpen && <p className="guild-faq-answer">{item.a}</p>}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="guild-section">
          <div className="guild-container">
            <div className="guild-closing-card">
              <div>
                <h2 className="guild-display guild-h2" style={{ marginBottom: 4 }}>
                  Siap mengukur kesiapan SKD Anda hari ini?
                </h2>
                <p className="guild-closing-sub">
                  Buat akun gratis untuk menyimpan riwayat lintas perangkat, atau coba
                  simulasi CAT secara langsung sekarang.
                </p>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                <button
                  type="button"
                  className="guild-btn-inverse"
                  onClick={handleRegister}
                >
                  <span>Daftar Gratis</span>
                  <ArrowRightOutlined style={{ fontSize: 12 }} />
                </button>
                <button
                  type="button"
                  className="guild-btn-closing-secondary"
                  onClick={onTryDemo}
                >
                  Coba Simulasi
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="guild-footer">
        <div className="guild-container guild-footer-inner">
          <span>© {new Date().getFullYear()} UjianASN · Simulasi CAT SKD CPNS</span>
          <div className="guild-footer-links">
            <Link href="/privacy">Kebijakan Privasi</Link>
            <Link href="/terms">Syarat &amp; Ketentuan</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  IconArrowRight,
  IconCircleCheck,
  IconCircleCheckFilled,
  IconCircleXFilled,
  IconMenu2,
  IconMoon,
  IconPlayerPlay,
  IconPlus,
  IconRefresh,
  IconSun,
  IconX,
} from "@tabler/icons-react";
import { toggleThemeMode, useThemeMode } from "@/lib/theme-store";

interface SubtestCurriculum {
  id: "TWK" | "TIU" | "TKP";
  code: "TWK" | "TIU" | "TKP";
  name: string;
  count: string;
  pg: number;
  maxScore: number;
  scoring: string;
  summary: string;
  topics: string[];
}

const CURRICULUM: SubtestCurriculum[] = [
  {
    id: "TWK",
    code: "TWK",
    name: "Tes Wawasan Kebangsaan",
    count: "30 Soal",
    pg: 65,
    maxScore: 150,
    scoring: "Benar +5 · Salah 0",
    summary:
      "Mengukur penguasaan pengetahuan dan implementasi nilai kebangsaan, konstitusi, dan integritas ASN dalam konteks nyata.",
    topics: [
      "Nasionalisme",
      "Integritas",
      "Bela Negara",
      "Pilar Negara (Pancasila, UUD 1945, NKRI)",
      "Bahasa Negara",
    ],
  },
  {
    id: "TIU",
    code: "TIU",
    name: "Tes Intelegensia Umum",
    count: "35 Soal",
    pg: 80,
    maxScore: 175,
    scoring: "Benar +5 · Salah 0",
    summary:
      "Menguji kemampuan penalaran verbal, berhitung cepat, deret angka, soal cerita, hingga pola gambar figural secara terukur.",
    topics: [
      "Analogi & Silogisme",
      "Penalaran Analitis",
      "Deret & Berhitung Cepat",
      "Perbandingan Kuantitatif",
      "Figural (Analogi, Ketidaksamaan, Serial)",
    ],
  },
  {
    id: "TKP",
    code: "TKP",
    name: "Tes Karakteristik Pribadi",
    count: "45 Soal",
    pg: 166,
    maxScore: 225,
    scoring: "Skala Bobot 1–5 (Tanpa Nilai 0)",
    summary:
      "Menilai sikap kerja, orientasi pelayanan publik, kolaborasi tim, literasi TIK, dan sikap anti radikalisme pada studi kasus ASN.",
    topics: [
      "Pelayanan Publik",
      "Jejaring Kerja",
      "Sosial Budaya",
      "Teknologi Informasi & Komunikasi",
      "Profesionalisme & Anti Radikalisme",
    ],
  },
];

interface JourneyStep {
  num: string;
  title: string;
  desc: string;
  metric: string;
}

const JOURNEY_STEPS: JourneyStep[] = [
  {
    num: "01",
    title: "Ukur posisi awal lewat simulasi CAT penuh",
    desc: "Kerjakan 110 soal dalam 100 menit seperti ujian BKN asli. Mode Fokus menyembunyikan distraksi, lengkap dengan shortcut keyboard A–E dan auto-save.",
    metric: "110 soal · 100 menit · Auto-save",
  },
  {
    num: "02",
    title: "Petakan selisih skor terhadap passing grade",
    desc: "Selesai ujian, langsung terlihat subtes mana yang sudah aman dan topik mana yang masih menahan skor di bawah ambang batas 65 / 80 / 166.",
    metric: "Rapor per subtes · Grafik tren · Ekspor PDF",
  },
  {
    num: "03",
    title: "Drilling khusus soal salah sampai tuntas",
    desc: "Tidak perlu mengulang semua soal dari awal. Fokuskan waktu belajar hanya pada butir yang keliru atau di-bookmark, lengkap dengan pembahasan dan video topik.",
    metric: "Latih soal salah · Bookmark · Video materi",
  },
];

interface MiniQuestion {
  id: string;
  subtest: "TWK" | "TIU" | "TKP";
  topic: string;
  prompt: string;
  options: { key: "A" | "B" | "C" | "D" | "E"; text: string; score: number }[];
  explanation: string;
}

const MINI_QUESTIONS: MiniQuestion[] = [
  {
    id: "twk-sample",
    subtest: "TWK",
    topic: "Integritas & Pilar Negara",
    prompt:
      "Seorang ASN menemukan rekan satu timnya menerima bingkisan bernilai besar dari vendor pengadaan agar proses evaluasi dipercepat. Sikap yang paling mencerminkan nilai integritas ASN adalah...",
    options: [
      { key: "A", text: "Membiarkannya karena bukan tanggung jawab langsung bidang Anda.", score: 0 },
      { key: "B", text: "Mengingatkan rekan secara baik dan melaporkan potensi gratifikasi melalui kanal resmi instansi.", score: 5 },
      { key: "C", text: "Meminta sebagian bingkisan agar masalah tidak perlu diperpanjang.", score: 0 },
      { key: "D", text: "Membicarakannya di grup tidak resmi agar rekan lain ikut mengetahui.", score: 0 },
    ],
    explanation:
      "Integritas ASN menuntut penolakan terhadap gratifikasi serta keberanian melapor melalui mekanisme resmi (UPG/whistleblowing) secara profesional.",
  },
  {
    id: "tiu-sample",
    subtest: "TIU",
    topic: "Deret Angka",
    prompt: "Tentukan angka berikutnya pada pola deret berikut: 4, 7, 13, 22, 34, ...",
    options: [
      { key: "A", text: "46", score: 0 },
      { key: "B", text: "49", score: 5 },
      { key: "C", text: "51", score: 0 },
      { key: "D", text: "54", score: 0 },
    ],
    explanation:
      "Selisih antar suku membentuk pola +3, +6, +9, +12, sehingga selisih berikutnya adalah +15. Maka 34 + 15 = 49.",
  },
  {
    id: "tkp-sample",
    subtest: "TKP",
    topic: "Pelayanan Publik (Bobot 1–5)",
    prompt:
      "Saat jam layanan loket hampir tutup, seorang warga lansia datang dari luar kota dengan berkas yang kurang satu lembar fotokopi. Tindakan Anda adalah...",
    options: [
      { key: "A", text: "Memintanya kembali besok pagi karena jam layanan sudah hampir selesai.", score: 2 },
      { key: "B", text: "Menjelaskan kekurangan berkas dengan ramah, membantu mengarahkan tempat fotokopi terdekat, dan tetap memproses berkasnya hari itu.", score: 5 },
      { key: "C", text: "Menerima berkas seadanya lalu menundanya ke minggu depan.", score: 1 },
      { key: "D", text: "Menjelaskan prosedur kelengkapan berkas dengan sopan agar ia bisa melengkapinya di kunjungan berikutnya.", score: 4 },
    ],
    explanation:
      "Pada TKP Pelayanan Publik, poin maksimal (+5) diberikan pada respons yang empatik, solutif, ramah, dan tetap mematuhi prosedur resmi.",
  },
];

const WORKSPACE_HIGHLIGHTS = [
  {
    title: "Mode Fokus & Navigasi Cepat",
    desc: "Sembunyikan sidebar nomor saat butuh konsentrasi penuh, tandai soal ragu-ragu, dan pindah nomor seketika.",
  },
  {
    title: "Rapor Passing Grade & Cetak PDF",
    desc: "Pantau tren kenaikan skor antar sesi dan simpan rapor evaluasi lengkap untuk bahan belajar mandiri.",
  },
  {
    title: "Sinkron Lintas Perangkat",
    desc: "Mulai latihan dari laptop, lanjutkan review soal tersimpan atau drilling topik dari ponsel kapan saja.",
  },
];

const FAQ_ITEMS = [
  {
    q: "Apakah format soal dan passing grade di UjianASN sesuai ketentuan BKN?",
    a: "Ya. Simulasi penuh terdiri dari 110 soal (30 TWK, 35 TIU, 45 TKP) dengan durasi 100 menit dan ambang batas dasar TWK 65, TIU 80, serta TKP 166 (total 311).",
  },
  {
    q: "Apakah saya bisa langsung mencoba sebelum membuat akun?",
    a: "Bisa. Anda dapat langsung menekan Coba Tanpa Daftar untuk membuka workspace latihan, atau mencoba 3 contoh soal interaktif langsung di halaman ini. Daftar gratis kapan saja untuk menyimpan riwayat lintas perangkat.",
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
    q: "Apakah progres ujian tetap aman jika koneksi terputus atau halaman ditutup?",
    a: "Setiap jawaban dan sisa waktu tersimpan otomatis setiap kali Anda memilih opsi. Selama sesi belum diselesaikan, Anda bisa melanjutkannya kembali dari halaman utama.",
  },
  {
    q: "Apakah UjianASN nyaman digunakan di HP maupun laptop?",
    a: "Ya. Tampilan ujian, navigasi nomor soal, serta papan skor dirancang responsif untuk layar ponsel maupun desktop, lengkap dengan dukungan Mode Malam untuk belajar larut malam.",
  },
];

export function LandingView({ onTryDemo }: { onTryDemo: () => void }) {
  const router = useRouter();
  const mode = useThemeMode();
  const isDark = mode === "dark";

  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSubtest, setActiveSubtest] = useState<"TWK" | "TIU" | "TKP">("TWK");
  const [activeMiniIndex, setActiveMiniIndex] = useState<number>(0);
  const [miniAnswers, setMiniAnswers] = useState<Record<string, "A" | "B" | "C" | "D" | "E">>({});
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const pageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const root = pageRef.current;
    if (!root || typeof IntersectionObserver === "undefined") return;
    const targets = Array.from(root.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (targets.length === 0) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      targets.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -32px 0px" }
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const selectedCurriculum =
    CURRICULUM.find((item) => item.id === activeSubtest) ?? CURRICULUM[0];
  const currentMini = MINI_QUESTIONS[activeMiniIndex] ?? MINI_QUESTIONS[0];
  const selectedMiniKey = miniAnswers[currentMini.id];
  const selectedMiniOption = currentMini.options.find((o) => o.key === selectedMiniKey);
  const answeredCount = Object.keys(miniAnswers).length;

  const handleRegister = () => router.push("/profile?mode=register");
  const handleLogin = () => router.push("/profile");

  const handleSelectMiniOption = (key: "A" | "B" | "C" | "D" | "E") => {
    setMiniAnswers((prev) => ({ ...prev, [currentMini.id]: key }));
  };

  const handleResetMini = () => {
    setMiniAnswers({});
    setActiveMiniIndex(0);
  };

  return (
    <div ref={pageRef} className="guild-landing">
      <a href="#main-content" className="lp-skip-link">
        Langsung ke konten utama
      </a>

      <header className={`lp-header${isScrolled ? " is-scrolled" : ""}`}>
        <div className="guild-container lp-header-inner">
          <Link href="/" className="guild-brand">
            <span className="guild-brand-mark" aria-hidden="true">
              <img src="/ujianasn-icon.svg" alt="" width={30} height={30} />
            </span>
            <span>UjianASN</span>
          </Link>

          <nav className="lp-nav" aria-label="Navigasi Utama">
            <a href="#kurikulum" className="lp-nav-link">
              Kurikulum SKD
            </a>
            <a href="#cara-belajar" className="lp-nav-link">
              Cara Belajar
            </a>
            <a href="#coba-soal" className="lp-nav-link">
              Coba Soal
            </a>
            <a href="#faq" className="lp-nav-link">
              FAQ
            </a>
          </nav>

          <div className="lp-header-actions">
            <button
              type="button"
              className="lp-icon-btn"
              onClick={toggleThemeMode}
              aria-label={isDark ? "Aktifkan mode terang" : "Aktifkan mode malam"}
              title={isDark ? "Ganti ke Mode Terang" : "Ganti ke Mode Malam"}
            >
              {isDark ? <IconSun size={18} stroke={1.85} /> : <IconMoon size={18} stroke={1.85} />}
            </button>

            <button
              type="button"
              className="lp-text-action lp-desktop-only"
              onClick={handleLogin}
            >
              Masuk
            </button>

            <button
              type="button"
              className="guild-btn-primary guild-btn-sm lp-desktop-only"
              onClick={handleRegister}
            >
              Mulai Gratis
            </button>

            <button
              type="button"
              className="lp-icon-btn lp-mobile-menu-btn"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="lp-mobile-drawer"
              aria-label={mobileMenuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
            >
              {mobileMenuOpen ? <IconX size={20} stroke={1.85} /> : <IconMenu2 size={20} stroke={1.85} />}
            </button>
          </div>
        </div>

        <div
          id="lp-mobile-drawer"
          className={`lp-mobile-drawer${mobileMenuOpen ? " is-open" : ""}`}
        >
          <div className="lp-mobile-drawer-inner guild-container">
            <nav className="lp-mobile-nav" aria-label="Navigasi Mobile">
              <a
                href="#kurikulum"
                className="lp-mobile-link"
                onClick={() => setMobileMenuOpen(false)}
              >
                Kurikulum SKD
              </a>
              <a
                href="#cara-belajar"
                className="lp-mobile-link"
                onClick={() => setMobileMenuOpen(false)}
              >
                Cara Belajar
              </a>
              <a
                href="#coba-soal"
                className="lp-mobile-link"
                onClick={() => setMobileMenuOpen(false)}
              >
                Coba Soal
              </a>
              <a
                href="#faq"
                className="lp-mobile-link"
                onClick={() => setMobileMenuOpen(false)}
              >
                FAQ
              </a>
            </nav>
            <div className="lp-mobile-cta">
              <button
                type="button"
                className="guild-btn-secondary"
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleLogin();
                }}
              >
                Masuk
              </button>
              <button
                type="button"
                className="guild-btn-primary"
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleRegister();
                }}
              >
                Mulai Gratis
              </button>
            </div>
          </div>
        </div>
      </header>

      <main id="main-content">
        {/* 1. Above-the-fold Hero */}
        <section className="lp-hero">
          <div className="guild-container lp-hero-grid">
            <div className="lp-hero-copy">
              <h1 className="guild-display lp-h1">
                Tembus passing grade SKD dengan latihan yang <em>terarah</em>.
              </h1>
              <p className="lp-hero-lead">
                Platform simulasi CAT BKN 110 soal TWK, TIU, dan TKP berdurasi 100
                menit. Pahami posisi skor Anda sejak hari pertama, lalu perbaiki
                topik yang lemah secara sistematis.
              </p>

              <div className="lp-cta-row">
                <button
                  type="button"
                  className="guild-btn-primary lp-cta-primary"
                  onClick={handleRegister}
                >
                  <span>Mulai Tryout Gratis</span>
                  <IconArrowRight size={15} stroke={2} className="lp-cta-arrow" />
                </button>
                <button
                  type="button"
                  className="lp-cta-secondary"
                  onClick={onTryDemo}
                >
                  <IconPlayerPlay size={16} stroke={1.9} />
                  <span>Coba Tanpa Daftar</span>
                </button>
              </div>

              <div className="lp-proof-row" aria-label="Ringkasan jaminan">
                <span>
                  <IconCircleCheck size={15} stroke={2} style={{ color: "var(--g-forest)" }} />
                  Standar BKN 110 Soal
                </span>
                <span>
                  <IconCircleCheck size={15} stroke={2} style={{ color: "var(--g-forest)" }} />
                  Gratis tanpa kartu kredit
                </span>
                <span>
                  <IconCircleCheck size={15} stroke={2} style={{ color: "var(--g-forest)" }} />
                  Progres auto-save
                </span>
              </div>
            </div>

            <div className="lp-hero-visual">
              <div className="lp-illustration-wrap">
                <Image
                  src="/images/hero-lms-study.jpg"
                  alt="Ilustrasi calon ASN berlatih simulasi CAT SKD CPNS di laptop dengan grafik progres dan tanda centang kelulusan"
                  width={1200}
                  height={900}
                  priority
                  className="lp-illustration-img"
                />
              </div>

              <div className="lp-score-pill" aria-label="Contoh ringkasan skor lulus passing grade">
                <div className="lp-score-pill-head">
                  <span className="lp-score-dot" aria-hidden="true" />
                  <span>Simulasi CAT · Lulus Passing Grade</span>
                </div>
                <div className="lp-score-metrics tabular-nums">
                  <div>
                    <span className="lp-metric-label">TWK</span>
                    <strong>95</strong>
                    <span className="lp-metric-pg">/65</span>
                  </div>
                  <div>
                    <span className="lp-metric-label">TIU</span>
                    <strong>115</strong>
                    <span className="lp-metric-pg">/80</span>
                  </div>
                  <div>
                    <span className="lp-metric-label">TKP</span>
                    <strong>178</strong>
                    <span className="lp-metric-pg">/166</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Interactive SKD Curriculum Explorer */}
        <section id="kurikulum" className="guild-section guild-section-alt">
          <div className="guild-container" data-reveal="">
            <div className="lp-curriculum-head">
              <div>
                <span className="guild-kicker">Kurikulum Resmi SKD CPNS</span>
                <h2 className="guild-display guild-h2">
                  Semua subtes dan ambang batas BKN dalam satu alur belajar.
                </h2>
              </div>
              <p className="guild-section-lead">
                Pilih subtes di bawah untuk melihat rincian jumlah soal, aturan
                bobot nilai, serta cakupan topik yang tersedia di bank soal.
              </p>
            </div>

            <div className="lp-subtest-tabs" role="tablist" aria-label="Pilih subtes SKD">
              {CURRICULUM.map((item) => {
                const isActive = item.id === activeSubtest;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`lp-subtest-tab${isActive ? " is-active" : ""}`}
                    onClick={() => setActiveSubtest(item.id)}
                  >
                    <div className="lp-subtest-tab-top">
                      <span className="lp-subtest-code">{item.code}</span>
                      <span className="lp-subtest-pg tabular-nums">PG {item.pg}</span>
                    </div>
                    <span className="lp-subtest-name">{item.name}</span>
                    <span className="lp-subtest-count tabular-nums">{item.count}</span>
                  </button>
                );
              })}
            </div>

            <div
              key={selectedCurriculum.id}
              className="lp-curriculum-panel lp-panel-enter"
              role="tabpanel"
            >
              <div className="lp-curriculum-detail">
                <div className="lp-curriculum-meta-row">
                  <span className="lp-pill-badge">{selectedCurriculum.count}</span>
                  <span className="lp-pill-badge">{selectedCurriculum.scoring}</span>
                  <span className="lp-pill-badge lp-pill-pass tabular-nums">
                    Ambang Batas {selectedCurriculum.pg} / {selectedCurriculum.maxScore}
                  </span>
                </div>
                <h3 className="guild-display lp-curriculum-title">
                  {selectedCurriculum.name}
                </h3>
                <p className="lp-curriculum-summary">{selectedCurriculum.summary}</p>

                <div className="lp-pg-meter" aria-label={`Ambang batas ${selectedCurriculum.pg} dari ${selectedCurriculum.maxScore}`}>
                  <div className="lp-pg-meter-labels tabular-nums">
                    <span>Target Minimum Lulus</span>
                    <strong>
                      {selectedCurriculum.pg} poin ({Math.round((selectedCurriculum.pg / selectedCurriculum.maxScore) * 100)}%)
                    </strong>
                  </div>
                  <div className="lp-pg-track">
                    <div
                      className="lp-pg-fill"
                      style={{
                        width: `${Math.round((selectedCurriculum.pg / selectedCurriculum.maxScore) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              </div>

              <div className="lp-curriculum-topics">
                <span className="lp-topics-heading">Cakupan Materi & Drilling Topik</span>
                <ul className="lp-topic-list">
                  {selectedCurriculum.topics.map((topic) => (
                    <li key={topic} className="lp-topic-chip">
                      <IconCircleCheck size={16} stroke={2} style={{ color: "var(--g-accent)", flexShrink: 0 }} />
                      <span>{topic}</span>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  className="lp-inline-link"
                  onClick={onTryDemo}
                >
                  <span>Buka latihan {selectedCurriculum.code} sekarang</span>
                  <IconArrowRight size={14} stroke={2} />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Problem -> Solution & 3-Step LMS Learning Journey */}
        <section id="cara-belajar" className="guild-section">
          <div className="guild-container" data-reveal="">
            <div className="guild-section-head">
              <span className="guild-kicker">Cara Belajar yang Terukur</span>
              <h2 className="guild-display guild-h2">
                Berhenti mengulang tryout secara acak. Fokus ke titik lemah Anda.
              </h2>
              <p className="guild-section-lead">
                Banyak peserta gagal bukan karena kurang berlatih, tetapi karena
                tidak memetakan topik mana yang terus menggerus poin. Di UjianASN,
                setiap sesi berlanjut menjadi rencana perbaikan yang jelas.
              </p>
            </div>

            <div className="lp-journey-grid">
              <div className="lp-journey-visual">
                <div className="lp-illustration-wrap lp-illustration-ivory">
                  <Image
                    src="/images/lms-journey.jpg"
                    alt="Ilustrasi alur belajar 3 langkah: simulasi berwaktu, evaluasi grafik skor, dan pencapaian passing grade"
                    width={1200}
                    height={900}
                    className="lp-illustration-img"
                  />
                </div>
              </div>

              <ol className="lp-steps-list">
                {JOURNEY_STEPS.map((step) => (
                  <li key={step.num} className="lp-step-item">
                    <span className="lp-step-num tabular-nums">{step.num}</span>
                    <div className="lp-step-body">
                      <h3 className="guild-display lp-step-title">{step.title}</h3>
                      <p className="lp-step-desc">{step.desc}</p>
                      <span className="lp-step-metric">{step.metric}</span>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* 4. Interactive Mini-CAT Teaser */}
        <section id="coba-soal" className="guild-section guild-section-alt">
          <div className="guild-container" data-reveal="">
            <div className="lp-mini-grid">
              <div className="lp-mini-intro">
                <span className="guild-kicker">Coba Langsung · Interaktif</span>
                <h2 className="guild-display guild-h2">
                  Rasakan pengalaman soal & pembahasan CAT sekarang.
                </h2>
                <p className="guild-section-lead">
                  Uji 3 contoh soal singkat (TWK, TIU, dan TKP) langsung di sini.
                  Klik salah satu opsi untuk melihat penilaian bobot BKN serta
                  pembahasan instannya.
                </p>

                <div className="lp-mini-progress-box">
                  <div className="lp-mini-progress-meta tabular-nums">
                    <span>Progres Mini-Tryout</span>
                    <strong>{answeredCount} / {MINI_QUESTIONS.length} terjawab</strong>
                  </div>
                  <div className="lp-pg-track">
                    <div
                      className="lp-pg-fill lp-pg-fill-forest"
                      style={{
                        width: `${Math.round((answeredCount / MINI_QUESTIONS.length) * 100)}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="lp-mini-actions">
                  <button
                    type="button"
                    className="guild-btn-primary"
                    onClick={onTryDemo}
                  >
                    <span>Lanjut ke 110 Soal Penuh</span>
                    <IconArrowRight size={14} stroke={2} />
                  </button>
                  {answeredCount > 0 && (
                    <button
                      type="button"
                      className="lp-text-action"
                      onClick={handleResetMini}
                    >
                      <IconRefresh size={14} stroke={2} style={{ marginRight: 6 }} />
                      Ulangi contoh
                    </button>
                  )}
                </div>
              </div>

              <div className="lp-mini-card">
                <div className="lp-mini-tabs" role="tablist" aria-label="Pilih contoh soal">
                  {MINI_QUESTIONS.map((q, idx) => {
                    const isCurrent = idx === activeMiniIndex;
                    const isDone = Boolean(miniAnswers[q.id]);
                    return (
                      <button
                        key={q.id}
                        type="button"
                        role="tab"
                        aria-selected={isCurrent}
                        className={`lp-mini-tab${isCurrent ? " is-active" : ""}${isDone ? " is-done" : ""}`}
                        onClick={() => setActiveMiniIndex(idx)}
                      >
                        <span>
                          {idx + 1}. {q.subtest}
                        </span>
                        {isDone && (
                          <IconCircleCheckFilled
                            aria-hidden="true"
                            size={15}
                            style={{ color: "var(--g-forest)" }}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div key={currentMini.id} className="lp-mini-body lp-panel-enter">
                  <div className="lp-mini-topic">{currentMini.topic}</div>
                  <p className="lp-mini-prompt">{currentMini.prompt}</p>

                  <div className="lp-mini-options" role="radiogroup" aria-label="Pilihan jawaban">
                    {currentMini.options.map((opt) => {
                      const isChosen = selectedMiniKey === opt.key;
                      const isAnswered = Boolean(selectedMiniKey);
                      const isOptimal = opt.score === 5;
                      let stateClass = "";
                      if (isAnswered) {
                        if (isOptimal) stateClass = " is-correct";
                        else if (isChosen) stateClass = " is-wrong";
                      }
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          role="radio"
                          aria-checked={isChosen}
                          className={`lp-mini-option${isChosen ? " is-chosen" : ""}${stateClass}`}
                          onClick={() => handleSelectMiniOption(opt.key)}
                        >
                          <span className="lp-option-key">{opt.key}</span>
                          <span className="lp-option-text">{opt.text}</span>
                          {isAnswered && (isOptimal || isChosen) && (
                            <span className="lp-option-score tabular-nums">
                              +{opt.score}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {selectedMiniOption && (
                    <div className="lp-mini-feedback lp-panel-enter" role="status">
                      <div className="lp-mini-feedback-head">
                        {selectedMiniOption.score === 5 ? (
                          <>
                            <IconCircleCheckFilled size={16} style={{ color: "var(--g-forest)", flexShrink: 0 }} />
                            <span>
                              Tepat! Poin maksimal (+5) untuk soal {currentMini.subtest}.
                            </span>
                          </>
                        ) : currentMini.subtest === "TKP" ? (
                          <>
                            <IconCircleCheckFilled size={16} style={{ color: "var(--g-accent)", flexShrink: 0 }} />
                            <span>
                              Opsi {selectedMiniOption.key} bernilai +{selectedMiniOption.score}. Pilihan optimal bernilai +5.
                            </span>
                          </>
                        ) : (
                          <>
                            <IconCircleXFilled size={16} style={{ color: "var(--g-accent)", flexShrink: 0 }} />
                            <span>
                              Belum tepat (+0). Jawaban benar ditandai hijau (+5).
                            </span>
                          </>
                        )}
                      </div>
                      <p className="lp-mini-explanation">{currentMini.explanation}</p>
                      {activeMiniIndex < MINI_QUESTIONS.length - 1 && (
                        <button
                          type="button"
                          className="lp-inline-link"
                          onClick={() => setActiveMiniIndex((i) => i + 1)}
                        >
                          <span>Lanjut ke contoh {MINI_QUESTIONS[activeMiniIndex + 1].subtest}</span>
                          <IconArrowRight size={14} stroke={2} />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Real Workspace Preview (Clean single surface, no double chrome wrapper) */}
        <section className="guild-section">
          <div className="guild-container" data-reveal="">
            <div className="guild-section-head">
              <span className="guild-kicker">Ruang Belajar UjianASN</span>
              <h2 className="guild-display guild-h2">
                Antarmuka tenang yang dirancang untuk fokus mengerjakan 110 soal.
              </h2>
            </div>

            <div className="lp-workspace-showcase">
              <div className="lp-workspace-media">
                <Image
                  src="/images/dashboard-light.png"
                  alt="Tampilan workspace dashboard persiapan CPNS UjianASN mode terang"
                  width={1280}
                  height={800}
                  className="guild-showcase-img guild-img-light"
                />
                <Image
                  src="/images/dashboard-dark.png"
                  alt="Tampilan workspace dashboard persiapan CPNS UjianASN mode malam"
                  width={1280}
                  height={800}
                  className="guild-showcase-img guild-img-dark"
                />
              </div>

              <div className="lp-workspace-highlights">
                {WORKSPACE_HIGHLIGHTS.map((item) => (
                  <div key={item.title} className="lp-highlight-item">
                    <h3 className="lp-highlight-title">{item.title}</h3>
                    <p className="lp-highlight-desc">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 6. FAQ Accordion */}
        <section id="faq" className="guild-section guild-section-alt">
          <div className="guild-container guild-faq-grid" data-reveal="">
            <div>
              <span className="guild-kicker">Tanya Jawab</span>
              <h2 className="guild-display guild-h2">
                Pertanyaan yang sering diajukan.
              </h2>
              <p className="guild-section-lead">
                Semua hal penting tentang format simulasi, penyimpanan progres,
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
                      aria-controls={`faq-panel-${idx}`}
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    >
                      <span>{item.q}</span>
                      <span
                        aria-hidden="true"
                        className={`lp-faq-icon${isOpen ? " is-open" : ""}`}
                      >
                        <IconPlus size={16} stroke={2} />
                      </span>
                    </button>
                    <div
                      id={`faq-panel-${idx}`}
                      className={`lp-faq-collapse${isOpen ? " is-open" : ""}`}
                    >
                      <div className="lp-faq-collapse-inner">
                        <p className="guild-faq-answer">{item.a}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 7. Final Risk-Reversal CTA */}
        <section className="guild-section">
          <div className="guild-container" data-reveal="">
            <div className="guild-closing-card">
              <div>
                <h2 className="guild-display guild-h2" style={{ marginBottom: 4 }}>
                  Siap mengukur kesiapan SKD Anda hari ini?
                </h2>
                <p className="guild-closing-sub">
                  Daftar gratis untuk menyimpan riwayat lintas perangkat, atau
                  langsung mulai simulasi CAT tanpa perlu membuat akun terlebih dahulu.
                </p>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                <button
                  type="button"
                  className="guild-btn-inverse"
                  onClick={handleRegister}
                >
                  <span>Mulai Tryout Gratis</span>
                  <IconArrowRight size={14} stroke={2} />
                </button>
                <button
                  type="button"
                  className="guild-btn-closing-secondary"
                  onClick={onTryDemo}
                >
                  Coba Tanpa Daftar
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="guild-footer">
        <div className="guild-container guild-footer-inner">
          <div className="lp-footer-brand">
            <img src="/ujianasn-icon.svg" alt="" width={22} height={22} />
            <span>© {new Date().getFullYear()} UjianASN · Simulasi CAT SKD CPNS</span>
          </div>
          <div className="guild-footer-links">
            <a href="#kurikulum">Kurikulum</a>
            <a href="#coba-soal">Coba Soal</a>
            <Link href="/privacy">Kebijakan Privasi</Link>
            <Link href="/terms">Syarat &amp; Ketentuan</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

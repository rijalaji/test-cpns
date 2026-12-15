"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  App as AntdApp,
  Layout,
  Typography,
  Button,
  Tag,
  Space,
  Table,
  Switch,
  Modal,
  Form,
  Input,
  Select,
  Radio,
  Tabs,
  Popconfirm,
  InputNumber,
  Empty,
  Spin,
  Card,
  Result,
} from "antd";
import {
  ArrowLeftOutlined,
  PlusOutlined,
  DeleteOutlined,
  EditOutlined,
  CopyOutlined,
  ReloadOutlined,
  SettingOutlined,
  SearchOutlined,
  KeyOutlined,
  LockOutlined,
  FilePdfOutlined,
  ThunderboltOutlined,
  UploadOutlined,
  FileTextOutlined,
  CheckCircleOutlined,
  SafetyCertificateOutlined,
  YoutubeOutlined,
} from "@ant-design/icons";
import {
  addVoucherCode,
  deleteVoucherCode,
  setPackagePaidStatus,
  useAccessState,
} from "@/lib/access-store";
import { getAuthAccessToken, useAuthState } from "@/lib/auth-store";
import { countPackageSubtests } from "@/lib/packages";
import {
  MAX_QUESTIONS_PER_PACKAGE,
  addQuestionToPackage,
  addQuestionsToPackage,
  copyQuestionsToPackage,
  createCustomPackage,
  deleteCustomPackage,
  getAllManagedQuestions,
  removeQuestionFromPackage,
  resetPackageOverrides,
  updatePackageMeta,
  useManagedPackages,
} from "@/lib/package-store";
import {
  AI_PDF_FORMAT_PROMPT,
  generateStandardQuestions,
  parseQuestionsFromText,
} from "@/lib/question-importer";
import { SUBTEST_COLORS } from "@/lib/scoring";
import {
  addTopicVideo,
  deleteTopicVideo,
  extractYoutubeId,
  useTopicVideos,
} from "@/lib/topic-video-store";
import { OptionLabel, Question, QuestionOption, Subtest } from "@/types/exam";

const { Header, Content } = Layout;
const { Title, Text } = Typography;
const { TextArea } = Input;

const OPTION_LABELS: OptionLabel[] = ["A", "B", "C", "D", "E"];

const PACKAGE_DESCRIPTION_TEMPLATES = {
  skdFull:
    "Simulasi Tryout SKD lengkap standar CAT BKN (30 TWK, 35 TIU, 45 TKP • 110 soal).",
  skdArchive:
    "Simulasi Tryout SKD lengkap dengan kombinasi soal terkurasi arsip PDF (30 TWK, 35 TIU, 45 TKP • 110 soal).",
  skdCompact:
    "Latihan soal SKD terkurasi dengan komposisi proporsional (8 TWK, 10 TIU, 12 TKP • 30 soal).",
} as const;

function getNextPackageTemplateName(existingNames: string[]): string {
  const normalized = new Set(existingNames.map((n) => n.trim().toLowerCase()));
  for (let i = 0; i < 26; i++) {
    const candidate = `Paket ${String.fromCharCode(65 + i)}`;
    if (!normalized.has(candidate.toLowerCase())) {
      return candidate;
    }
  }
  return `Paket ${existingNames.length + 1}`;
}

export default function AdminPage() {
  const router = useRouter();
  const { message } = AntdApp.useApp();
  const auth = useAuthState();
  const packages = useManagedPackages();
  const accessState = useAccessState();
  const topicVideos = useTopicVideos();

  const [videoSubtest, setVideoSubtest] = useState<Subtest>("TIU");
  const [videoTopic, setVideoTopic] = useState("");
  const [videoChannel, setVideoChannel] = useState("Privat Al Faiz");
  const [videoTitle, setVideoTitle] = useState("");
  const [videoUrl, setVideoUrl] = useState("");

  const [voucherCodeInput, setVoucherCodeInput] = useState("");
  const [voucherLabelInput, setVoucherLabelInput] = useState("");
  const [voucherTargetPkgs, setVoucherTargetPkgs] = useState<string[]>([]);

  const [activeTab, setActiveTab] = useState<string>("packages");
  const [selectedPkgId, setSelectedPkgId] = useState<string>(
    packages[0]?.id ?? "paket-a"
  );
  const [subtestFilter, setSubtestFilter] = useState<"ALL" | Subtest>("ALL");
  const [questionSearch, setQuestionSearch] = useState("");

  // Modals
  const [pkgModalOpen, setPkgModalOpen] = useState(false);
  const [editingPkgId, setEditingPkgId] = useState<string | null>(null);
  const [pkgForm] = Form.useForm<{ name: string; description: string }>();

  const [questionModalOpen, setQuestionModalOpen] = useState(false);
  const [questionForm] = Form.useForm();
  const [questionSubtest, setQuestionSubtest] = useState<Subtest>("TWK");

  const [copyModalOpen, setCopyModalOpen] = useState(false);
  const [copySelectedIds, setCopySelectedIds] = useState<string[]>([]);
  const [copySearch, setCopySearch] = useState("");

  // Import PDF / Teks modal state
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [archivePdfs, setArchivePdfs] = useState<string[]>([]);
  const [selectedArchivePdf, setSelectedArchivePdf] = useState<string | undefined>(
    undefined
  );
  const [pdfLoading, setPdfLoading] = useState(false);
  const [rawImportText, setRawImportText] = useState("");
  const [importSourceLabel, setImportSourceLabel] = useState("");
  const [importDefaultSubtest, setImportDefaultSubtest] = useState<Subtest>("TWK");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto-Generate modal state
  const [generateModalOpen, setGenerateModalOpen] = useState(false);
  const [genTwkCount, setGenTwkCount] = useState(30);
  const [genTiuCount, setGenTiuCount] = useState(35);
  const [genTkpCount, setGenTkpCount] = useState(45);
  const [generatedPreview, setGeneratedPreview] = useState<Question[]>([]);

  const activePackage = useMemo(
    () => packages.find((p) => p.id === selectedPkgId) ?? packages[0],
    [packages, selectedPkgId]
  );

  const filteredQuestions = useMemo(() => {
    if (!activePackage) return [];
    const q = questionSearch.trim().toLowerCase();
    return activePackage.questions.filter((item) => {
      if (subtestFilter !== "ALL" && item.subtest !== subtestFilter) return false;
      if (
        q &&
        !item.prompt.toLowerCase().includes(q) &&
        !item.topic.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [activePackage, subtestFilter, questionSearch]);

  const bankQuestions = useMemo(() => {
    const all = getAllManagedQuestions();
    const q = copySearch.trim().toLowerCase();
    if (!q) return all.slice(0, 60);
    return all
      .filter(
        (item) =>
          item.prompt.toLowerCase().includes(q) ||
          item.topic.toLowerCase().includes(q) ||
          item.subtest.toLowerCase().includes(q)
      )
      .slice(0, 60);
  }, [copySearch]);

  const openCreatePkgModal = () => {
    setEditingPkgId(null);
    pkgForm.setFieldsValue({
      name: getNextPackageTemplateName(packages.map((p) => p.name)),
      description: PACKAGE_DESCRIPTION_TEMPLATES.skdFull,
    });
    setPkgModalOpen(true);
  };

  const openEditPkgModal = (pkgId: string, name: string, description: string) => {
    setEditingPkgId(pkgId);
    pkgForm.setFieldsValue({ name, description });
    setPkgModalOpen(true);
  };

  const handleSavePackage = async () => {
    const values = await pkgForm.validateFields();
    if (editingPkgId) {
      updatePackageMeta(editingPkgId, values);
      message.success("Informasi paket berhasil diperbarui");
    } else {
      const newId = createCustomPackage(values);
      setSelectedPkgId(newId);
      message.success("Paket baru berhasil dibuat");
    }
    setPkgModalOpen(false);
  };

  const handleAddQuestion = async () => {
    const values = await questionForm.validateFields();
    const subtest = values.subtest as Subtest;

    const options: QuestionOption[] = OPTION_LABELS.map((lbl, idx) => {
      const text = String(values[`opt_${lbl}`] ?? "").trim();
      const score =
        subtest === "TKP"
          ? Number(values[`score_${lbl}`] ?? 5 - idx)
          : values.correctOption === lbl
          ? 5
          : 0;
      return { label: lbl, text, score };
    });

    const newQuestion: Question = {
      id: `custom-${subtest.toLowerCase()}-${Date.now().toString(36)}`,
      subtest,
      topic: String(values.topic).trim(),
      difficulty: values.difficulty,
      prompt: String(values.prompt).trim(),
      options,
      explanation: String(values.explanation).trim(),
    };

    const added = addQuestionToPackage(activePackage.id, newQuestion);
    if (!added) {
      message.warning(
        `${activePackage.name} sudah mencapai batas maksimal ${MAX_QUESTIONS_PER_PACKAGE} soal.`
      );
      return;
    }
    message.success(`Soal baru ditambahkan ke ${activePackage.name}`);
    questionForm.resetFields();
    setQuestionModalOpen(false);
  };

  const handleCopyFromBank = () => {
    const allMap = new Map(getAllManagedQuestions().map((q) => [q.id, q]));
    const picked = copySelectedIds
      .map((id) => allMap.get(id))
      .filter((q): q is Question => Boolean(q));
    if (picked.length === 0) {
      message.warning("Pilih minimal 1 soal terlebih dahulu");
      return;
    }
    const { added, skipped } = copyQuestionsToPackage(activePackage.id, picked);
    if (added === 0) {
      message.warning(
        `Tidak ada soal ditambahkan (sudah ada atau mencapai batas ${MAX_QUESTIONS_PER_PACKAGE} soal).`
      );
      return;
    }
    message.success(
      skipped > 0
        ? `${added} soal disalin ke ${activePackage.name} (${skipped} dilewati karena duplikat / batas ${MAX_QUESTIONS_PER_PACKAGE} soal)`
        : `${added} soal disalin ke ${activePackage.name}`
    );
    setCopySelectedIds([]);
    setCopyModalOpen(false);
  };

  useEffect(() => {
    if (!importModalOpen || archivePdfs.length > 0) return;
    let active = true;
    void (async () => {
      try {
        const token = await getAuthAccessToken();
        const res = await fetch("/api/archive-pdfs", {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        });
        if (!res.ok) return;
        const data = (await res.json()) as { files?: string[] };
        if (active && Array.isArray(data.files)) {
          setArchivePdfs(data.files);
        }
      } catch {
        // Silent fallback if archive folder is unavailable
      }
    })();
    return () => {
      active = false;
    };
  }, [importModalOpen, archivePdfs.length]);

  const parsedImport = useMemo(() => {
    if (!rawImportText.trim()) return null;
    return parseQuestionsFromText(rawImportText, importDefaultSubtest);
  }, [rawImportText, importDefaultSubtest]);

  const parsedCounts = useMemo(() => {
    const counts: Record<Subtest, number> = { TWK: 0, TIU: 0, TKP: 0 };
    if (!parsedImport) return counts;
    for (const q of parsedImport.questions) {
      counts[q.subtest] += 1;
    }
    return counts;
  }, [parsedImport]);

  const generatedCounts = useMemo(() => {
    const counts: Record<Subtest, number> = { TWK: 0, TIU: 0, TKP: 0 };
    for (const q of generatedPreview) {
      counts[q.subtest] += 1;
    }
    return counts;
  }, [generatedPreview]);

  const handleUploadPdf = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPdfLoading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const token = await getAuthAccessToken();
      const res = await fetch("/api/parse-pdf", {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        body: formData,
      });
      const data = (await res.json()) as {
        sourceName?: string;
        totalPages?: number;
        text?: string;
        error?: string;
      };
      if (!res.ok || !data.text) {
        throw new Error(data.error || "Gagal membaca file PDF");
      }
      setSelectedArchivePdf(undefined);
      setRawImportText(data.text);
      setImportSourceLabel(`${data.sourceName} (${data.totalPages} halaman)`);
      message.success(`PDF berhasil diekstrak (${data.totalPages} halaman)`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Gagal membaca file PDF";
      message.error(msg);
    } finally {
      setPdfLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleLoadArchivePdf = async (filename: string) => {
    setSelectedArchivePdf(filename);
    setPdfLoading(true);
    try {
      const token = await getAuthAccessToken();
      const res = await fetch("/api/parse-pdf", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ archiveFilename: filename }),
      });
      const data = (await res.json()) as {
        sourceName?: string;
        totalPages?: number;
        text?: string;
        error?: string;
      };
      if (!res.ok || !data.text) {
        throw new Error(data.error || "Gagal membaca arsip PDF");
      }
      setRawImportText(data.text);
      setImportSourceLabel(`${data.sourceName} (${data.totalPages} halaman)`);
      message.success(`Arsip ${filename} diekstrak (${data.totalPages} halaman)`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Gagal membaca arsip PDF";
      message.error(msg);
    } finally {
      setPdfLoading(false);
    }
  };

  const handleConfirmImport = () => {
    if (!activePackage || !parsedImport || parsedImport.questions.length === 0) {
      message.warning("Belum ada soal valid yang siap diimpor");
      return;
    }
    const { added, skipped } = addQuestionsToPackage(
      activePackage.id,
      parsedImport.questions
    );
    if (added === 0) {
      message.warning(
        `${activePackage.name} sudah mencapai batas maksimal ${MAX_QUESTIONS_PER_PACKAGE} soal.`
      );
      return;
    }
    message.success(
      skipped > 0
        ? `${added} soal diimpor ke ${activePackage.name} (${skipped} dilewati karena batas maksimal ${MAX_QUESTIONS_PER_PACKAGE} soal)`
        : `${added} soal berhasil ditambahkan ke ${activePackage.name}`
    );
    setRawImportText("");
    setImportSourceLabel("");
    setSelectedArchivePdf(undefined);
    setImportModalOpen(false);
  };

  const buildGeneratedPreview = (twk: number, tiu: number, tkp: number) => {
    const items = generateStandardQuestions({
      twkCount: twk,
      tiuCount: tiu,
      tkpCount: tkp,
      bankPool: getAllManagedQuestions(),
    });
    setGeneratedPreview(items);
  };

  const openGenerateModal = () => {
    buildGeneratedPreview(genTwkCount, genTiuCount, genTkpCount);
    setGenerateModalOpen(true);
  };

  const handleConfirmGenerate = () => {
    if (!activePackage || generatedPreview.length === 0) {
      message.warning("Tentukan minimal 1 jumlah soal untuk di-generate");
      return;
    }
    const { added, skipped } = addQuestionsToPackage(
      activePackage.id,
      generatedPreview
    );
    if (added === 0) {
      message.warning(
        `${activePackage.name} sudah mencapai batas maksimal ${MAX_QUESTIONS_PER_PACKAGE} soal.`
      );
      return;
    }
    message.success(
      skipped > 0
        ? `${added} soal otomatis ditambahkan ke ${activePackage.name} (${skipped} dilewati karena batas ${MAX_QUESTIONS_PER_PACKAGE} soal)`
        : `${added} soal otomatis ditambahkan ke ${activePackage.name}`
    );
    setGenerateModalOpen(false);
  };

  const handleCopyAiPrompt = async () => {
    try {
      await navigator.clipboard.writeText(AI_PDF_FORMAT_PROMPT);
      message.success(
        "Prompt format PDF disalin! Paste ke ChatGPT/Gemini lalu masukkan hasilnya via Import PDF/Teks."
      );
    } catch {
      message.warning("Clipboard tidak tersedia di browser ini");
    }
  };

  if (auth.loading) {
    return (
      <Layout style={{ minHeight: "100dvh", background: "var(--app-bg)", display: "grid", placeItems: "center" }}>
        <Space orientation="vertical" align="center" size={12}>
          <Spin size="large" />
          <Text type="secondary">Memverifikasi hak akses administrator...</Text>
        </Space>
      </Layout>
    );
  }

  if (!auth.isAuthenticated || !auth.isAdmin) {
    return (
      <Layout style={{ minHeight: "100dvh", background: "var(--app-bg)" }}>
        <Header
          style={{
            background: "var(--app-surface)",
            borderBottom: "1px solid var(--app-border)",
            paddingInline: 20,
            height: 60,
            display: "flex",
            alignItems: "center",
          }}
        >
          <div style={{ width: "100%", maxWidth: 960, marginInline: "auto" }}>
            <Button icon={<ArrowLeftOutlined />} onClick={() => router.push("/")}>
              Beranda
            </Button>
          </div>
        </Header>
        <Content
          style={{
            width: "100%",
            maxWidth: 640,
            marginInline: "auto",
            paddingBlock: 48,
            paddingInline: 20,
          }}
        >
          <Card style={{ borderRadius: 16, borderColor: "var(--app-border)" }}>
            <Result
              icon={<SafetyCertificateOutlined style={{ color: "var(--app-accent)" }} />}
              title="Akses Terbatas: Khusus Administrator"
              subTitle={
                auth.isAuthenticated
                  ? `Akun ${auth.email} terdaftar sebagai Peserta (End User) dan tidak memiliki hak akses Admin Panel.`
                  : "Silakan masuk menggunakan akun Administrator untuk mengelola paket soal, bank soal, dan voucher."
              }
              extra={
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    justifyContent: "center",
                    gap: 10,
                  }}
                >
                  <Button
                    type="primary"
                    className="btn-primary-gradient"
                    onClick={() => router.push("/profile")}
                  >
                    {auth.isAuthenticated ? "Lihat Profil Akun" : "Masuk sebagai Admin"}
                  </Button>
                  <Button onClick={() => router.push("/")}>
                    Kembali ke Beranda
                  </Button>
                </div>
              }
            />
          </Card>
        </Content>
      </Layout>
    );
  }

  return (
    <Layout style={{ minHeight: "100dvh", background: "var(--app-bg)" }}>
      <Header
        style={{
          background: "var(--app-surface)",
          borderBottom: "1px solid var(--app-border)",
          paddingInline: 20,
          height: 60,
          display: "flex",
          alignItems: "center",
          position: "sticky",
          top: 0,
          zIndex: 20,
          lineHeight: "normal",
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: 1120,
            marginInline: "auto",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <Space size={12}>
            <Button
              icon={<ArrowLeftOutlined />}
              onClick={() => router.push("/")}
            >
              Beranda
            </Button>
            <Space size={8}>
              <SettingOutlined style={{ color: "var(--app-accent)", fontSize: 18 }} />
              <Title level={5} style={{ margin: 0 }}>
                Admin Panel: Kelola Paket & Soal
              </Title>
            </Space>
          </Space>

          <Popconfirm
            title="Reset semua perubahan admin?"
            description="Paket custom dan editan soal akan dihapus, kembali ke bawaan."
            onConfirm={() => {
              resetPackageOverrides();
              setSelectedPkgId("paket-a");
              message.success("Pengaturan paket dikembalikan ke default");
            }}
          >
            <Button icon={<ReloadOutlined />} danger>
              Reset Default
            </Button>
          </Popconfirm>
        </div>
      </Header>

      <Content
        style={{
          width: "100%",
          maxWidth: 1120,
          marginInline: "auto",
          paddingBlock: 24,
          paddingInline: 20,
        }}
      >
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={[
            {
              key: "packages",
              label: `Daftar Paket Soal (${packages.length})`,
              children: (
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: 12,
                    }}
                  >
                    <Text type="secondary">
                      Atur status aktif/nonaktif, ubah nama, atau buat paket tryout baru.
                    </Text>
                    <Button
                      type="primary"
                      className="btn-primary-gradient"
                      icon={<PlusOutlined />}
                      onClick={openCreatePkgModal}
                    >
                      Tambah Paket Baru
                    </Button>
                  </div>

                  <div
                    style={{
                      background: "var(--app-surface)",
                      border: "1px solid var(--app-border)",
                      borderRadius: 16,
                      overflow: "hidden",
                    }}
                  >
                    <Table
                      dataSource={packages}
                      rowKey="id"
                      pagination={false}
                      scroll={{ x: 640 }}
                      columns={[
                        {
                          title: "Nama Paket",
                          key: "name",
                          render: (_, pkg) => (
                            <Space orientation="vertical" size={2}>
                              <Space size={8}>
                                <Text strong>{pkg.name}</Text>
                                <Tag color={pkg.isCustom ? "purple" : "default"}>
                                  {pkg.isCustom ? "Custom" : "Bawaan"}
                                </Tag>
                              </Space>
                              <Text type="secondary" style={{ fontSize: 12 }}>
                                {pkg.description}
                              </Text>
                            </Space>
                          ),
                        },
                        {
                          title: "Komposisi Soal",
                          key: "counts",
                          render: (_, pkg) => {
                            const c = countPackageSubtests(pkg.questions);
                            return (
                              <Space size={6} wrap className="tabular-nums">
                                <Tag color="blue">TWK {c.TWK}</Tag>
                                <Tag color="purple">TIU {c.TIU}</Tag>
                                <Tag color="cyan">TKP {c.TKP}</Tag>
                                <Text strong style={{ fontSize: 12 }}>
                                  ({pkg.questions.length}/{MAX_QUESTIONS_PER_PACKAGE} soal)
                                </Text>
                                {pkg.questions.length >= MAX_QUESTIONS_PER_PACKAGE && (
                                  <Tag color="green">Penuh</Tag>
                                )}
                              </Space>
                            );
                          },
                        },
                        {
                          title: "Akses",
                          key: "paid",
                          width: 145,
                          render: (_, pkg) => {
                            const isPaid = accessState.lockedPackageIds.includes(pkg.id);
                            return (
                              <Switch
                                checked={isPaid}
                                checkedChildren={<><LockOutlined /> Berbayar</>}
                                unCheckedChildren="Gratis"
                                onChange={(checked) =>
                                  setPackagePaidStatus(pkg.id, checked)
                                }
                              />
                            );
                          },
                        },
                        {
                          title: "Status",
                          key: "enabled",
                          width: 130,
                          render: (_, pkg) => (
                            <Switch
                              checked={pkg.enabled}
                              checkedChildren="Aktif"
                              unCheckedChildren="Nonaktif"
                              onChange={(checked) =>
                                updatePackageMeta(pkg.id, { enabled: checked })
                              }
                            />
                          ),
                        },
                        {
                          title: "Aksi",
                          key: "actions",
                          align: "end" as const,
                          render: (_, pkg) => (
                            <Space size={4}>
                              <Button
                                size="small"
                                icon={<EditOutlined />}
                                onClick={() =>
                                  openEditPkgModal(pkg.id, pkg.name, pkg.description)
                                }
                              >
                                Edit
                              </Button>
                              <Button
                                size="small"
                                type="primary"
                                ghost
                                onClick={() => {
                                  setSelectedPkgId(pkg.id);
                                  setActiveTab("questions");
                                }}
                              >
                                Kelola Soal
                              </Button>
                              {pkg.isCustom && (
                                <Popconfirm
                                  title="Hapus paket custom ini?"
                                  onConfirm={() => {
                                    deleteCustomPackage(pkg.id);
                                    message.success("Paket dihapus");
                                  }}
                                >
                                  <Button
                                    size="small"
                                    danger
                                    type="text"
                                    icon={<DeleteOutlined />}
                                  />
                                </Popconfirm>
                              )}
                            </Space>
                          ),
                        },
                      ]}
                    />
                  </div>
                </div>
              ),
            },
            {
              key: "questions",
              label: `Kelola Soal (${activePackage?.questions.length ?? 0})`,
              children: (
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  {/* 3-Path Effective Question Creation Flow */}
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                      gap: 12,
                    }}
                  >
                    <div
                      style={{
                        background: "var(--app-info-bg)",
                        border: "1px solid var(--app-info-border)",
                        borderRadius: 14,
                        padding: 16,
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        gap: 12,
                      }}
                    >
                      <div>
                        <Space size={8} style={{ marginBottom: 6 }}>
                          <FilePdfOutlined style={{ color: "var(--app-accent)", fontSize: 16 }} />
                          <Text strong style={{ color: "var(--app-text)" }}>
                            1. Import dari PDF / Teks
                          </Text>
                          <Tag color="orange" style={{ marginInlineEnd: 0 }}>
                            100+ Soal
                          </Tag>
                        </Space>
                        <Text
                          type="secondary"
                          style={{ fontSize: 13, display: "block", lineHeight: 1.5 }}
                        >
                          Upload file PDF latihan CPNS, pilih langsung dari folder arsip{" "}
                          <Text code>soal/</Text>, atau tempel teks soal + kunci jawaban.
                        </Text>
                      </div>
                      <Button
                        type="primary"
                        className="btn-primary-gradient"
                        icon={<FilePdfOutlined />}
                        onClick={() => setImportModalOpen(true)}
                      >
                        Import dari PDF / Teks
                      </Button>
                    </div>

                    <div
                      style={{
                        background: "var(--app-surface)",
                        border: "1px solid var(--app-border)",
                        borderRadius: 14,
                        padding: 16,
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        gap: 12,
                      }}
                    >
                      <div>
                        <Space size={8} style={{ marginBottom: 6 }}>
                          <ThunderboltOutlined style={{ color: "#2f5e41", fontSize: 16 }} />
                          <Text strong style={{ color: "var(--app-text)" }}>
                            2. Generate Otomatis
                          </Text>
                          <Tag color="green" style={{ marginInlineEnd: 0 }}>
                            Format PDF
                          </Tag>
                        </Space>
                        <Text
                          type="secondary"
                          style={{ fontSize: 13, display: "block", lineHeight: 1.5 }}
                        >
                          Buat batch 110 soal SKD (30 TWK, 35 TIU, 45 TKP) seketika atau
                          salin Prompt AI berformat PDF.
                        </Text>
                      </div>
                      <Space wrap size={8}>
                        <Button
                          icon={<ThunderboltOutlined />}
                          onClick={openGenerateModal}
                        >
                          Generate Batch Soal
                        </Button>
                        <Button
                          icon={<CopyOutlined />}
                          onClick={handleCopyAiPrompt}
                        >
                          Salin Prompt AI
                        </Button>
                      </Space>
                    </div>

                    <div
                      style={{
                        background: "var(--app-surface)",
                        border: "1px solid var(--app-border)",
                        borderRadius: 14,
                        padding: 16,
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        gap: 12,
                      }}
                    >
                      <div>
                        <Space size={8} style={{ marginBottom: 6 }}>
                          <PlusOutlined style={{ color: "var(--app-text-secondary)", fontSize: 16 }} />
                          <Text strong style={{ color: "var(--app-text)" }}>
                            3. Salin Bank / Input Manual
                          </Text>
                        </Space>
                        <Text
                          type="secondary"
                          style={{ fontSize: 13, display: "block", lineHeight: 1.5 }}
                        >
                          Ambil soal terpilih dari bank atau tambahkan 1 butir soal baru
                          secara satuan.
                        </Text>
                      </div>
                      <Space wrap size={8}>
                        <Button
                          icon={<CopyOutlined />}
                          onClick={() => setCopyModalOpen(true)}
                        >
                          Salin Bank
                        </Button>
                        <Button
                          icon={<PlusOutlined />}
                          onClick={() => {
                            questionForm.setFieldsValue({
                              subtest: "TWK",
                              difficulty: "Sedang",
                              correctOption: "A",
                              score_A: 5,
                              score_B: 4,
                              score_C: 3,
                              score_D: 2,
                              score_E: 1,
                            });
                            setQuestionSubtest("TWK");
                            setQuestionModalOpen(true);
                          }}
                        >
                          Tambah 1 Soal
                        </Button>
                      </Space>
                    </div>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: 12,
                    }}
                  >
                    <Space wrap size={10}>
                      <Select
                        value={activePackage?.id}
                        onChange={setSelectedPkgId}
                        style={{ width: 250 }}
                        options={packages.map((p) => ({
                          label: `${p.name} (${p.questions.length}/${MAX_QUESTIONS_PER_PACKAGE} soal)`,
                          value: p.id,
                        }))}
                      />
                      <Select
                        value={subtestFilter}
                        onChange={setSubtestFilter}
                        style={{ width: 140 }}
                        options={[
                          { label: "Semua Subtes", value: "ALL" },
                          { label: "TWK", value: "TWK" },
                          { label: "TIU", value: "TIU" },
                          { label: "TKP", value: "TKP" },
                        ]}
                      />
                      <Input
                        allowClear
                        prefix={<SearchOutlined style={{ color: "#94a3b8" }} />}
                        placeholder="Cari soal / topik..."
                        value={questionSearch}
                        onChange={(e) => setQuestionSearch(e.target.value)}
                        style={{ width: 220 }}
                      />
                    </Space>

                    <Text type="secondary" style={{ fontSize: 13 }}>
                      Menampilkan {filteredQuestions.length} dari{" "}
                      {activePackage?.questions.length ?? 0} soal di{" "}
                      <Text strong>{activePackage?.name}</Text>
                    </Text>
                  </div>

                  <div
                    style={{
                      background: "var(--app-surface)",
                      border: "1px solid var(--app-border)",
                      borderRadius: 16,
                      overflow: "hidden",
                    }}
                  >
                    {filteredQuestions.length === 0 ? (
                      <div style={{ paddingBlock: 40 }}>
                        <Empty description="Belum ada soal pada filter ini" />
                      </div>
                    ) : (
                      <Table
                        dataSource={filteredQuestions}
                        rowKey="id"
                        size="small"
                        pagination={{ pageSize: 10 }}
                        scroll={{ x: 640 }}
                        columns={[
                          {
                            title: "Subtes",
                            dataIndex: "subtest",
                            key: "subtest",
                            width: 90,
                            render: (s: Subtest) => (
                              <Tag color={SUBTEST_COLORS[s]}>{s}</Tag>
                            ),
                          },
                          {
                            title: "Topik",
                            dataIndex: "topic",
                            key: "topic",
                            width: 170,
                            render: (t: string) => <Text strong>{t}</Text>,
                          },
                          {
                            title: "Pertanyaan",
                            dataIndex: "prompt",
                            key: "prompt",
                            render: (text: string) => (
                              <Text ellipsis={{ tooltip: text }} style={{ maxWidth: 460 }}>
                                {text}
                              </Text>
                            ),
                          },
                          {
                            title: "Level",
                            dataIndex: "difficulty",
                            key: "difficulty",
                            width: 90,
                            render: (d: string) => (
                              <Tag color={d === "HOTS" ? "volcano" : "default"}>{d}</Tag>
                            ),
                          },
                          {
                            title: "Aksi",
                            key: "action",
                            width: 80,
                            align: "end" as const,
                            render: (_, q) => (
                              <Popconfirm
                                title="Hapus soal ini dari paket?"
                                onConfirm={() => {
                                  removeQuestionFromPackage(activePackage.id, q.id);
                                  message.success("Soal dihapus dari paket");
                                }}
                              >
                                <Button
                                  size="small"
                                  type="text"
                                  danger
                                  icon={<DeleteOutlined />}
                                />
                              </Popconfirm>
                            ),
                          },
                        ]}
                      />
                    )}
                  </div>
                </div>
              ),
            },
            {
              key: "vouchers",
              label: `Kode Akses & Voucher (${accessState.vouchers.length})`,
              children: (
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  <div
                    style={{
                      background: "var(--app-surface)",
                      border: "1px solid var(--app-border)",
                      borderRadius: 16,
                      padding: 16,
                      display: "flex",
                      flexWrap: "wrap",
                      gap: 10,
                      alignItems: "center",
                    }}
                  >
                    <Input
                      prefix={<KeyOutlined style={{ color: "#94a3b8" }} />}
                      placeholder="Kode (mis. VIP2026)"
                      value={voucherCodeInput}
                      onChange={(e) => setVoucherCodeInput(e.target.value.toUpperCase())}
                      style={{ width: 180 }}
                    />
                    <Input
                      placeholder="Label (mis. Akses Batch 1)"
                      value={voucherLabelInput}
                      onChange={(e) => setVoucherLabelInput(e.target.value)}
                      style={{ width: 220 }}
                    />
                    <Select
                      mode="multiple"
                      allowClear
                      placeholder="Semua paket berbayar"
                      value={voucherTargetPkgs}
                      onChange={setVoucherTargetPkgs}
                      style={{ minWidth: 220, flex: 1 }}
                      options={packages.map((p) => ({
                        label: p.name,
                        value: p.id,
                      }))}
                    />
                    <Button
                      type="primary"
                      className="btn-primary-gradient"
                      icon={<PlusOutlined />}
                      onClick={() => {
                        if (!voucherCodeInput.trim()) {
                          message.warning("Kode voucher wajib diisi");
                          return;
                        }
                        addVoucherCode({
                          code: voucherCodeInput,
                          label: voucherLabelInput,
                          packageIds: voucherTargetPkgs,
                        });
                        setVoucherCodeInput("");
                        setVoucherLabelInput("");
                        setVoucherTargetPkgs([]);
                        message.success("Kode voucher ditambahkan");
                      }}
                    >
                      Buat Kode
                    </Button>
                  </div>

                  <div
                    style={{
                      background: "var(--app-surface)",
                      border: "1px solid var(--app-border)",
                      borderRadius: 16,
                      overflow: "hidden",
                    }}
                  >
                    <Table
                      dataSource={accessState.vouchers}
                      rowKey="code"
                      size="small"
                      pagination={false}
                      columns={[
                        {
                          title: "Kode Akses",
                          dataIndex: "code",
                          render: (code: string) => (
                            <Text code strong copyable>
                              {code}
                            </Text>
                          ),
                        },
                        {
                          title: "Keterangan",
                          dataIndex: "label",
                        },
                        {
                          title: "Cakupan Paket",
                          dataIndex: "packageIds",
                          render: (ids: string[]) =>
                            ids.length === 0 ? (
                              <Tag color="blue">Semua Paket Berbayar</Tag>
                            ) : (
                              <Space size={4} wrap>
                                {ids.map((id) => (
                                  <Tag key={id}>{id}</Tag>
                                ))}
                              </Space>
                            ),
                        },
                        {
                          title: "Aksi",
                          align: "end" as const,
                          render: (_, v) => (
                            <Popconfirm
                              title={`Hapus kode ${v.code}?`}
                              onConfirm={() => deleteVoucherCode(v.code)}
                            >
                              <Button
                                size="small"
                                type="text"
                                danger
                                icon={<DeleteOutlined />}
                              />
                            </Popconfirm>
                          ),
                        },
                      ]}
                    />
                  </div>
                </div>
              ),
            },
            {
              key: "videos",
              label: (
                <span>
                  <YoutubeOutlined style={{ color: "#dc2626", marginRight: 6 }} />
                  Video Pembahasan ({topicVideos.length})
                </span>
              ),
              children: (
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  <div
                    style={{
                      background: "var(--app-surface)",
                      border: "1px solid var(--app-border)",
                      borderRadius: 16,
                      padding: 20,
                    }}
                  >
                    <Title level={5} style={{ margin: "0 0 12px" }}>
                      Tambah Video Pembahasan YouTube per Topik
                    </Title>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                        gap: 10,
                        alignItems: "center",
                      }}
                    >
                      <Select
                        value={videoSubtest}
                        onChange={(v) => setVideoSubtest(v)}
                        options={[
                          { label: "TWK", value: "TWK" },
                          { label: "TIU", value: "TIU" },
                          { label: "TKP", value: "TKP" },
                        ]}
                      />
                      <Input
                        placeholder="Topik (mis. Silogisme)"
                        value={videoTopic}
                        onChange={(e) => setVideoTopic(e.target.value)}
                      />
                      <Input
                        placeholder="Channel (mis. Privat Al Faiz)"
                        value={videoChannel}
                        onChange={(e) => setVideoChannel(e.target.value)}
                      />
                      <Input
                        placeholder="Judul Video"
                        value={videoTitle}
                        onChange={(e) => setVideoTitle(e.target.value)}
                      />
                      <Input
                        placeholder="Link YouTube (https://youtube.com/...)"
                        value={videoUrl}
                        onChange={(e) => setVideoUrl(e.target.value)}
                      />
                      <Button
                        type="primary"
                        className="btn-primary-gradient"
                        icon={<PlusOutlined />}
                        onClick={async () => {
                          const ytId = extractYoutubeId(videoUrl);
                          if (!videoTopic.trim() || !videoTitle.trim() || !ytId) {
                            message.warning(
                              "Lengkapi topik, judul video, dan tautan/ID YouTube yang valid."
                            );
                            return;
                          }
                          await addTopicVideo({
                            subtest: videoSubtest,
                            topic: videoTopic.trim(),
                            channelName: videoChannel.trim() || "YouTube",
                            videoTitle: videoTitle.trim(),
                            youtubeId: ytId,
                            startSeconds: 0,
                          });
                          setVideoTopic("");
                          setVideoTitle("");
                          setVideoUrl("");
                          message.success("Video pembahasan berhasil ditambahkan");
                        }}
                      >
                        Simpan Video
                      </Button>
                    </div>
                  </div>

                  <div
                    style={{
                      background: "var(--app-surface)",
                      border: "1px solid var(--app-border)",
                      borderRadius: 16,
                      overflow: "hidden",
                    }}
                  >
                    <Table
                      dataSource={topicVideos}
                      rowKey="id"
                      size="small"
                      pagination={{ pageSize: 10 }}
                      columns={[
                        {
                          title: "Subtes",
                          dataIndex: "subtest",
                          width: 90,
                          render: (s: Subtest) => (
                            <Tag color={SUBTEST_COLORS[s]} style={{ margin: 0, fontWeight: 600 }}>
                              {s}
                            </Tag>
                          ),
                        },
                        {
                          title: "Topik",
                          dataIndex: "topic",
                          render: (t: string) => <Text strong>{t}</Text>,
                        },
                        {
                          title: "Channel",
                          dataIndex: "channelName",
                          render: (c: string) => <Tag color="red">{c}</Tag>,
                        },
                        {
                          title: "Judul Video",
                          dataIndex: "videoTitle",
                        },
                        {
                          title: "YouTube",
                          dataIndex: "youtubeId",
                          width: 110,
                          render: (id: string) => (
                            <a
                              href={`https://www.youtube.com/watch?v=${id}`}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              {id}
                            </a>
                          ),
                        },
                        {
                          title: "Aksi",
                          align: "end" as const,
                          width: 80,
                          render: (_, v) => (
                            <Popconfirm
                              title="Hapus video ini?"
                              onConfirm={() => deleteTopicVideo(v.id)}
                            >
                              <Button
                                size="small"
                                type="text"
                                danger
                                icon={<DeleteOutlined />}
                              />
                            </Popconfirm>
                          ),
                        },
                      ]}
                    />
                  </div>
                </div>
              ),
            },
          ]}
        />
      </Content>

      {/* Modal Create / Edit Package */}
      <Modal
        title={editingPkgId ? "Edit Paket Soal" : "Tambah Paket Soal Baru"}
        open={pkgModalOpen}
        onCancel={() => setPkgModalOpen(false)}
        onOk={handleSavePackage}
        okText="Simpan"
        cancelText="Batal"
      >
        <Form form={pkgForm} layout="vertical">
          <Form.Item
            name="name"
            label="Nama Paket"
            rules={[{ required: true, message: "Nama paket wajib diisi" }]}
          >
            <Input placeholder="Contoh: Paket D" />
          </Form.Item>
          <Form.Item
            name="description"
            label="Deskripsi"
            rules={[{ required: true, message: "Deskripsi wajib diisi" }]}
          >
            <TextArea
              rows={3}
              placeholder={PACKAGE_DESCRIPTION_TEMPLATES.skdFull}
            />
          </Form.Item>
          <div style={{ marginTop: -8 }}>
            <Text type="secondary" style={{ fontSize: 12, display: "block", marginBottom: 6 }}>
              Template deskripsi sesuai komposisi soal:
            </Text>
            <Space size={6} wrap>
              <Button
                size="small"
                onClick={() =>
                  pkgForm.setFieldValue("description", PACKAGE_DESCRIPTION_TEMPLATES.skdFull)
                }
              >
                SKD Penuh (110 Soal)
              </Button>
              <Button
                size="small"
                onClick={() =>
                  pkgForm.setFieldValue("description", PACKAGE_DESCRIPTION_TEMPLATES.skdArchive)
                }
              >
                Arsip PDF (110 Soal)
              </Button>
              <Button
                size="small"
                onClick={() =>
                  pkgForm.setFieldValue("description", PACKAGE_DESCRIPTION_TEMPLATES.skdCompact)
                }
              >
                Ringkas (30 Soal)
              </Button>
            </Space>
          </div>
        </Form>
      </Modal>

      {/* Modal Add New Question */}
      <Modal
        title={`Tambah Soal Baru ke ${activePackage?.name ?? ""}`}
        open={questionModalOpen}
        onCancel={() => setQuestionModalOpen(false)}
        onOk={handleAddQuestion}
        okText="Simpan Soal"
        cancelText="Batal"
        width={680}
      >
        <div
          style={{
            background: "#eff6ff",
            border: "1px solid #bfdbfe",
            borderRadius: 10,
            padding: "10px 14px",
            marginBottom: 14,
            fontSize: 12.5,
            color: "#1e3a8a",
          }}
        >
          {questionSubtest === "TKP"
            ? "Mode TKP: Setiap opsi A–E bernilai poin bertingkat 1 sampai 5 (tidak ada nilai 0)."
            : "Mode TWK/TIU: Pilih 1 kunci jawaban benar (+5 poin). Opsi lainnya otomatis bernilai 0."}
        </div>
        <Form form={questionForm} layout="vertical">
          <Space size={12} wrap style={{ width: "100%" }}>
            <Form.Item
              name="subtest"
              label="Subtes"
              rules={[{ required: true }]}
              style={{ width: 130 }}
            >
              <Select
                onChange={(v) => setQuestionSubtest(v as Subtest)}
                options={[
                  { label: "TWK", value: "TWK" },
                  { label: "TIU", value: "TIU" },
                  { label: "TKP", value: "TKP" },
                ]}
              />
            </Form.Item>
            <Form.Item
              name="topic"
              label="Topik"
              rules={[{ required: true, message: "Topik wajib diisi" }]}
              style={{ width: 260 }}
            >
              <Input placeholder="Contoh: Nasionalisme / Deret Angka" />
            </Form.Item>
            <Form.Item
              name="difficulty"
              label="Tingkat Kesulitan"
              rules={[{ required: true }]}
              style={{ width: 150 }}
            >
              <Select
                options={[
                  { label: "Mudah", value: "Mudah" },
                  { label: "Sedang", value: "Sedang" },
                  { label: "HOTS", value: "HOTS" },
                ]}
              />
            </Form.Item>
          </Space>

          <Form.Item
            name="prompt"
            label="Teks Soal"
            rules={[{ required: true, message: "Teks soal wajib diisi" }]}
          >
            <TextArea rows={3} placeholder="Tulis pertanyaan..." />
          </Form.Item>

          {questionSubtest !== "TKP" && (
            <Form.Item name="correctOption" label="Kunci Jawaban (+5)">
              <Radio.Group options={OPTION_LABELS} />
            </Form.Item>
          )}

          {OPTION_LABELS.map((lbl) => (
            <div key={lbl} style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
              <Form.Item
                name={`opt_${lbl}`}
                label={`Opsi ${lbl}`}
                rules={[{ required: true, message: `Opsi ${lbl} wajib diisi` }]}
                style={{ flex: 1 }}
              >
                <Input placeholder={`Isi pilihan ${lbl}...`} />
              </Form.Item>
              {questionSubtest === "TKP" && (
                <Form.Item
                  name={`score_${lbl}`}
                  label="Skor"
                  rules={[{ required: true }]}
                  style={{ width: 80 }}
                >
                  <InputNumber min={1} max={5} style={{ width: "100%" }} />
                </Form.Item>
              )}
            </div>
          ))}

          <Form.Item
            name="explanation"
            label="Pembahasan"
            rules={[{ required: true, message: "Pembahasan wajib diisi" }]}
          >
            <TextArea rows={2} placeholder="Penjelasan singkat jawaban benar..." />
          </Form.Item>
        </Form>
      </Modal>

      {/* Modal Copy Questions from Bank */}
      <Modal
        title={`Salin Soal ke ${activePackage?.name ?? ""}`}
        open={copyModalOpen}
        onCancel={() => setCopyModalOpen(false)}
        onOk={handleCopyFromBank}
        okText={`Salin (${copySelectedIds.length})`}
        cancelText="Batal"
        width={720}
      >
        <Input
          allowClear
          prefix={<SearchOutlined style={{ color: "#94a3b8" }} />}
          placeholder="Cari topik atau teks soal di bank..."
          value={copySearch}
          onChange={(e) => setCopySearch(e.target.value)}
          style={{ marginBottom: 12 }}
        />
        <Table
          dataSource={bankQuestions}
          rowKey="id"
          size="small"
          pagination={{ pageSize: 6 }}
          rowSelection={{
            selectedRowKeys: copySelectedIds,
            onChange: (keys) => setCopySelectedIds(keys.map(String)),
          }}
          columns={[
            {
              title: "Subtes",
              dataIndex: "subtest",
              width: 75,
              render: (s: Subtest) => <Tag color={SUBTEST_COLORS[s]}>{s}</Tag>,
            },
            {
              title: "Topik",
              dataIndex: "topic",
              width: 150,
            },
            {
              title: "Pertanyaan",
              dataIndex: "prompt",
              render: (t: string) => (
                <Text ellipsis style={{ maxWidth: 380 }}>
                  {t}
                </Text>
              ),
            },
          ]}
        />
      </Modal>

      {/* Modal Import PDF / Teks */}
      <Modal
        title={
          <Space size={8}>
            <FilePdfOutlined style={{ color: "var(--app-accent)" }} />
            <span>Import Banyak Soal dari PDF / Teks ke {activePackage?.name ?? ""}</span>
          </Space>
        }
        open={importModalOpen}
        onCancel={() => setImportModalOpen(false)}
        onOk={handleConfirmImport}
        okText={`Tambahkan ${parsedImport?.questions.length ?? 0} Soal`}
        okButtonProps={{
          disabled: !parsedImport || parsedImport.questions.length === 0 || pdfLoading,
        }}
        cancelText="Batal"
        width={880}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div
            style={{
              background: "var(--app-info-bg)",
              border: "1px solid var(--app-info-border)",
              borderRadius: 10,
              padding: "10px 14px",
              fontSize: 13,
              color: "var(--app-text)",
            }}
          >
            Mendukung format PDF latihan CPNS (nomor <Text code>1.</Text> /{" "}
            <Text code>Soal 1</Text>, opsi <Text code>A.–E.</Text>, serta bagian{" "}
            <Text code>Kunci Jawaban</Text> di akhir halaman). Bisa ekstrak 100–110 soal
            sekaligus.
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 10,
              alignItems: "end",
              background: "var(--app-subtle)",
              border: "1px solid var(--app-border)",
              borderRadius: 10,
              padding: 12,
            }}
          >
            <div>
              <Text strong style={{ fontSize: 12, display: "block", marginBottom: 6 }}>
                Upload File PDF Sendiri
              </Text>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,application/pdf"
                onChange={handleUploadPdf}
                style={{ display: "none" }}
              />
              <Button
                block
                icon={<UploadOutlined />}
                loading={pdfLoading}
                onClick={() => fileInputRef.current?.click()}
              >
                Pilih File .PDF
              </Button>
            </div>

            <div>
              <Text strong style={{ fontSize: 12, display: "block", marginBottom: 6 }}>
                Atau Pilih Arsip PDF Bawaan (soal/)
              </Text>
              <Select
                style={{ width: "100%" }}
                placeholder="Pilih arsip PDF..."
                value={selectedArchivePdf}
                onChange={handleLoadArchivePdf}
                loading={pdfLoading}
                options={archivePdfs.map((name) => ({
                  label: name,
                  value: name,
                }))}
              />
            </div>

            <div>
              <Text strong style={{ fontSize: 12, display: "block", marginBottom: 6 }}>
                Subtes Default (jika PDF tanpa header)
              </Text>
              <Select
                style={{ width: "100%" }}
                value={importDefaultSubtest}
                onChange={setImportDefaultSubtest}
                options={[
                  { label: "TWK (Wawasan Kebangsaan)", value: "TWK" },
                  { label: "TIU (Intelegensia Umum)", value: "TIU" },
                  { label: "TKP (Karakteristik Pribadi)", value: "TKP" },
                ]}
              />
            </div>
          </div>

          <Spin spinning={pdfLoading} description="Mengekstrak teks PDF...">
            <div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 6,
                }}
              >
                <Space size={6}>
                  <FileTextOutlined style={{ color: "#64748b" }} />
                  <Text strong style={{ fontSize: 13 }}>
                    Teks Sumber {importSourceLabel ? `· ${importSourceLabel}` : ""}
                  </Text>
                </Space>
                {rawImportText && (
                  <Button
                    size="small"
                    type="link"
                    onClick={() => {
                      setRawImportText("");
                      setImportSourceLabel("");
                      setSelectedArchivePdf(undefined);
                    }}
                  >
                    Bersihkan Teks
                  </Button>
                )}
              </div>
              <TextArea
                rows={5}
                value={rawImportText}
                onChange={(e) => setRawImportText(e.target.value)}
                placeholder={
                  "Upload/pilih PDF di atas, atau tempel langsung teks soal berformat PDF:\n1. Pertanyaan soal...\nA. Pilihan A\nB. Pilihan B\n..."
                }
              />
            </div>
          </Spin>

          {parsedImport && (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 8,
                  background: "var(--app-subtle)",
                  border: "1px solid var(--app-border)",
                  borderRadius: 10,
                  padding: "10px 14px",
                }}
              >
                <Space wrap size={8}>
                  <CheckCircleOutlined style={{ color: "#15803d" }} />
                  <Text strong>
                    Terdeteksi {parsedImport.questions.length} soal siap impor:
                  </Text>
                  <Tag color={SUBTEST_COLORS.TWK}>TWK: {parsedCounts.TWK}</Tag>
                  <Tag color={SUBTEST_COLORS.TIU}>TIU: {parsedCounts.TIU}</Tag>
                  <Tag color={SUBTEST_COLORS.TKP}>TKP: {parsedCounts.TKP}</Tag>
                  <Tag color="green">
                    Kunci cocok: {parsedImport.matchedAnswerKeys}
                  </Tag>
                </Space>
                {parsedImport.warnings.length > 0 && (
                  <Text type="warning" style={{ fontSize: 12 }}>
                    {parsedImport.warnings[0]}
                  </Text>
                )}
              </div>

              <Table
                dataSource={parsedImport.questions}
                rowKey="id"
                size="small"
                pagination={{ pageSize: 5 }}
                columns={[
                  {
                    title: "#",
                    width: 48,
                    render: (_, __, i) => i + 1,
                  },
                  {
                    title: "Subtes",
                    dataIndex: "subtest",
                    width: 72,
                    render: (s: Subtest) => <Tag color={SUBTEST_COLORS[s]}>{s}</Tag>,
                  },
                  {
                    title: "Topik",
                    dataIndex: "topic",
                    width: 150,
                    render: (t: string) => (
                      <Text ellipsis style={{ maxWidth: 135 }}>
                        {t}
                      </Text>
                    ),
                  },
                  {
                    title: "Pertanyaan",
                    dataIndex: "prompt",
                    render: (t: string) => (
                      <Text ellipsis style={{ maxWidth: 370 }}>
                        {t}
                      </Text>
                    ),
                  },
                  {
                    title: "Kunci",
                    width: 85,
                    render: (_, q: Question) => {
                      const best = [...q.options].sort((a, b) => b.score - a.score)[0];
                      return (
                        <Tag color="blue">
                          {best?.label} (+{best?.score})
                        </Tag>
                      );
                    },
                  },
                ]}
              />
            </div>
          )}
        </div>
      </Modal>

      {/* Modal Auto Generate Batch Soal */}
      <Modal
        title={
          <Space size={8}>
            <ThunderboltOutlined style={{ color: "var(--app-accent)" }} />
            <span>Generate Batch Soal Format PDF ke {activePackage?.name ?? ""}</span>
          </Space>
        }
        open={generateModalOpen}
        onCancel={() => setGenerateModalOpen(false)}
        onOk={handleConfirmGenerate}
        okText={`Tambahkan ${generatedPreview.length} Soal ke Paket`}
        okButtonProps={{
          disabled: generatedPreview.length === 0,
        }}
        cancelText="Batal"
        width="min(1260px, 96vw)"
        style={{ top: 16 }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 20,
            alignItems: "flex-start",
          }}
        >
          {/* Left Panel: Presets & Custom Configuration */}
          <div
            style={{
              flex: "0 0 320px",
              maxWidth: "100%",
              display: "flex",
              flexDirection: "column",
              gap: 14,
            }}
          >
            {/* 1. Main Presets */}
            <div
              style={{
                background: "var(--app-subtle)",
                border: "1px solid var(--app-border)",
                borderRadius: 12,
                padding: 14,
                display: "flex",
                flexDirection: "column",
                gap: 8,
              }}
            >
              <Text strong style={{ fontSize: 13, color: "var(--app-text)" }}>
                1. Pilih Preset Komposisi
              </Text>

              {(
                [
                  {
                    title: "Paket SKD Penuh (110 Soal)",
                    desc: "30 TWK · 35 TIU · 45 TKP · Standar CAT BKN",
                    twk: 30,
                    tiu: 35,
                    tkp: 45,
                  },
                  {
                    title: "Latihan Cepat (30 Soal)",
                    desc: "8 TWK · 10 TIU · 12 TKP · Proporsional",
                    twk: 8,
                    tiu: 10,
                    tkp: 12,
                  },
                ] as const
              ).map((preset) => {
                const active =
                  genTwkCount === preset.twk &&
                  genTiuCount === preset.tiu &&
                  genTkpCount === preset.tkp;
                return (
                  <button
                    key={preset.title}
                    type="button"
                    onClick={() => {
                      setGenTwkCount(preset.twk);
                      setGenTiuCount(preset.tiu);
                      setGenTkpCount(preset.tkp);
                      buildGeneratedPreview(preset.twk, preset.tiu, preset.tkp);
                    }}
                    style={{
                      width: "100%",
                      textAlign: "left",
                      padding: "10px 12px",
                      borderRadius: 10,
                      border: active ? "1px solid var(--app-accent)" : "1px solid var(--app-border)",
                      boxShadow: active ? "inset 0 0 0 1px var(--app-accent)" : "none",
                      background: active ? "var(--app-info-bg)" : "var(--app-surface)",
                      cursor: "pointer",
                      transition: "all 0.15s ease",
                    }}
                  >
                    <Text
                      strong
                      style={{
                        display: "block",
                        fontSize: 13.5,
                        color: active ? "var(--app-accent)" : "var(--app-text)",
                      }}
                    >
                      {preset.title}
                    </Text>
                    <Text style={{ fontSize: 12, color: "var(--app-text-secondary)" }}>{preset.desc}</Text>
                  </button>
                );
              })}

              <div style={{ marginTop: 4 }}>
                <Text
                  style={{
                    fontSize: 12,
                    color: "var(--app-text-secondary)",
                    display: "block",
                    marginBottom: 6,
                  }}
                >
                  Fokus Subtes Tunggal:
                </Text>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6 }}>
                  {(
                    [
                      { label: "TWK (30)", twk: 30, tiu: 0, tkp: 0 },
                      { label: "TIU (35)", twk: 0, tiu: 35, tkp: 0 },
                      { label: "TKP (45)", twk: 0, tiu: 0, tkp: 45 },
                    ] as const
                  ).map((sub) => {
                    const active =
                      genTwkCount === sub.twk &&
                      genTiuCount === sub.tiu &&
                      genTkpCount === sub.tkp;
                    return (
                      <Button
                        key={sub.label}
                        size="small"
                        type={active ? "primary" : "default"}
                        style={active ? { fontWeight: 600 } : undefined}
                        onClick={() => {
                          setGenTwkCount(sub.twk);
                          setGenTiuCount(sub.tiu);
                          setGenTkpCount(sub.tkp);
                          buildGeneratedPreview(sub.twk, sub.tiu, sub.tkp);
                        }}
                      >
                        {sub.label}
                      </Button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 2. Custom Counts */}
            <div
              style={{
                background: "var(--app-surface)",
                border: "1px solid var(--app-border)",
                borderRadius: 12,
                padding: 14,
                display: "flex",
                flexDirection: "column",
                gap: 10,
              }}
            >
              <Text strong style={{ fontSize: 13, color: "var(--app-text)" }}>
                2. Atur Jumlah Kustom
              </Text>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
                <div>
                  <Text style={{ fontSize: 12, color: "var(--app-text-secondary)", display: "block", marginBottom: 4 }}>
                    TWK
                  </Text>
                  <InputNumber
                    min={0}
                    max={100}
                    value={genTwkCount}
                    onChange={(v) => setGenTwkCount(Number(v ?? 0))}
                    style={{ width: "100%" }}
                  />
                </div>
                <div>
                  <Text style={{ fontSize: 12, color: "var(--app-text-secondary)", display: "block", marginBottom: 4 }}>
                    TIU
                  </Text>
                  <InputNumber
                    min={0}
                    max={100}
                    value={genTiuCount}
                    onChange={(v) => setGenTiuCount(Number(v ?? 0))}
                    style={{ width: "100%" }}
                  />
                </div>
                <div>
                  <Text style={{ fontSize: 12, color: "var(--app-text-secondary)", display: "block", marginBottom: 4 }}>
                    TKP
                  </Text>
                  <InputNumber
                    min={0}
                    max={100}
                    value={genTkpCount}
                    onChange={(v) => setGenTkpCount(Number(v ?? 0))}
                    style={{ width: "100%" }}
                  />
                </div>
              </div>
              <Button
                block
                onClick={() => buildGeneratedPreview(genTwkCount, genTiuCount, genTkpCount)}
                style={{ fontWeight: 600 }}
              >
                Perbarui Preview ({genTwkCount + genTiuCount + genTkpCount} Soal)
              </Button>
            </div>

            {/* 3. AI Prompt Helper */}
            <div
              style={{
                background: "var(--app-subtle)",
                border: "1px solid var(--app-border)",
                borderRadius: 12,
                padding: 12,
                display: "flex",
                flexDirection: "column",
                gap: 8,
              }}
            >
              <Text style={{ fontSize: 12, color: "var(--app-text-secondary)", lineHeight: 1.45 }}>
                Ingin buat soal baru dengan ChatGPT/Gemini lalu di-import? Salin prompt standar PDF:
              </Text>
              <Button block icon={<CopyOutlined />} onClick={handleCopyAiPrompt}>
                Salin Prompt Format PDF
              </Button>
            </div>
          </div>

          {/* Right Panel: Wide Scrollable Preview Table */}
          <div
            style={{
              flex: "1 1 580px",
              minWidth: 0,
              display: "flex",
              flexDirection: "column",
              gap: 10,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 8,
                background: "var(--app-subtle)",
                border: "1px solid var(--app-border)",
                borderRadius: 10,
                padding: "10px 14px",
              }}
            >
              <Space wrap size={8}>
                <Text strong style={{ color: "var(--app-text)" }}>
                  Preview Daftar Soal ({generatedPreview.length})
                </Text>
                <Tag color={SUBTEST_COLORS.TWK} style={{ margin: 0 }}>
                  TWK: {generatedCounts.TWK}
                </Tag>
                <Tag color={SUBTEST_COLORS.TIU} style={{ margin: 0 }}>
                  TIU: {generatedCounts.TIU}
                </Tag>
                <Tag color={SUBTEST_COLORS.TKP} style={{ margin: 0 }}>
                  TKP: {generatedCounts.TKP}
                </Tag>
              </Space>
              <Text style={{ fontSize: 12, color: "var(--app-text-secondary)" }}>
                Kunci jawaban &amp; pembahasan otomatis disertakan
              </Text>
            </div>

            <div
              style={{
                border: "1px solid var(--app-border)",
                borderRadius: 12,
                overflow: "hidden",
                background: "var(--app-surface)",
              }}
            >
              <Table
                dataSource={generatedPreview}
                rowKey="id"
                size="small"
                scroll={{ y: "calc(100vh - 340px)" }}
                pagination={{
                  defaultPageSize: 20,
                  pageSizeOptions: ["15", "20", "50", "110"],
                  showSizeChanger: true,
                  showTotal: (total, range) => `${range[0]}–${range[1]} dari ${total} soal`,
                }}
                columns={[
                  {
                    title: "#",
                    width: 52,
                    render: (_, __, i) => (
                      <Text className="tabular-nums" style={{ color: "var(--app-text-secondary)", fontSize: 12 }}>
                        {i + 1}
                      </Text>
                    ),
                  },
                  {
                    title: "Subtes",
                    dataIndex: "subtest",
                    width: 76,
                    render: (s: Subtest) => (
                      <Tag color={SUBTEST_COLORS[s]} style={{ margin: 0, fontWeight: 600 }}>
                        {s}
                      </Tag>
                    ),
                  },
                  {
                    title: "Topik",
                    dataIndex: "topic",
                    width: 170,
                    render: (topic: string) => (
                      <Text style={{ fontSize: 12.5, color: "var(--app-text-secondary)" }}>{topic}</Text>
                    ),
                  },
                  {
                    title: "Pertanyaan",
                    dataIndex: "prompt",
                    render: (t: string) => (
                      <Text ellipsis={{ tooltip: t }} style={{ fontSize: 13, color: "var(--app-text)" }}>
                        {t}
                      </Text>
                    ),
                  },
                  {
                    title: "Kunci",
                    width: 92,
                    align: "right" as const,
                    render: (_, q: Question) => {
                      const best = [...q.options].sort((a, b) => b.score - a.score)[0];
                      return (
                        <Tag color="blue" style={{ margin: 0, fontWeight: 600 }}>
                          {best?.label} (+{best?.score})
                        </Tag>
                      );
                    },
                  },
                ]}
              />
            </div>
          </div>
        </div>
      </Modal>
    </Layout>
  );
}

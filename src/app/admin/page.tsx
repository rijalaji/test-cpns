"use client";

import React, { useMemo, useState } from "react";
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
} from "@ant-design/icons";
import {
  addVoucherCode,
  deleteVoucherCode,
  setPackagePaidStatus,
  useAccessState,
} from "@/lib/access-store";
import { countPackageSubtests } from "@/lib/packages";
import {
  addQuestionToPackage,
  copyQuestionsToPackage,
  createCustomPackage,
  deleteCustomPackage,
  getAllManagedQuestions,
  removeQuestionFromPackage,
  resetPackageOverrides,
  updatePackageMeta,
  useManagedPackages,
} from "@/lib/package-store";
import { SUBTEST_COLORS } from "@/lib/scoring";
import { OptionLabel, Question, QuestionOption, Subtest } from "@/types/exam";

const { Header, Content } = Layout;
const { Title, Text } = Typography;
const { TextArea } = Input;

const OPTION_LABELS: OptionLabel[] = ["A", "B", "C", "D", "E"];

export default function AdminPage() {
  const router = useRouter();
  const { message } = AntdApp.useApp();
  const packages = useManagedPackages();
  const accessState = useAccessState();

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
    pkgForm.resetFields();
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

    addQuestionToPackage(activePackage.id, newQuestion);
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
    copyQuestionsToPackage(activePackage.id, picked);
    message.success(`${picked.length} soal disalin ke ${activePackage.name}`);
    setCopySelectedIds([]);
    setCopyModalOpen(false);
  };

  return (
    <Layout style={{ minHeight: "100dvh", background: "#f8fafc" }}>
      <Header
        style={{
          background: "#ffffff",
          borderBottom: "1px solid #e2e8f0",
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
              <SettingOutlined style={{ color: "#28527a", fontSize: 18 }} />
              <Title level={5} style={{ margin: 0 }}>
                Admin Panel — Kelola Paket & Soal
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
            <Button icon={<ReloadOutlined />} danger size="small">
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
                      icon={<PlusOutlined />}
                      onClick={openCreatePkgModal}
                      style={{ background: "#28527a", borderColor: "#28527a" }}
                    >
                      Tambah Paket Baru
                    </Button>
                  </div>

                  <div
                    style={{
                      background: "#ffffff",
                      border: "1px solid #e2e8f0",
                      borderRadius: 14,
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
                                  ({pkg.questions.length} total)
                                </Text>
                              </Space>
                            );
                          },
                        },
                        {
                          title: "Akses",
                          key: "paid",
                          width: 120,
                          render: (_, pkg) => {
                            const isPaid = accessState.lockedPackageIds.includes(pkg.id);
                            return (
                              <Switch
                                size="small"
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
                          width: 110,
                          render: (_, pkg) => (
                            <Switch
                              size="small"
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
                        style={{ width: 210 }}
                        options={packages.map((p) => ({
                          label: `${p.name} (${p.questions.length} soal)`,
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

                    <Space wrap size={8}>
                      <Button
                        icon={<CopyOutlined />}
                        onClick={() => setCopyModalOpen(true)}
                      >
                        Salin dari Bank
                      </Button>
                      <Button
                        type="primary"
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
                        style={{ background: "#28527a", borderColor: "#28527a" }}
                      >
                        Tambah Soal Baru
                      </Button>
                    </Space>
                  </div>

                  <div
                    style={{
                      background: "#ffffff",
                      border: "1px solid #e2e8f0",
                      borderRadius: 14,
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
                      background: "#ffffff",
                      border: "1px solid #e2e8f0",
                      borderRadius: 14,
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
                      icon={<PlusOutlined />}
                      style={{ background: "#28527a", borderColor: "#28527a" }}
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
                      background: "#ffffff",
                      border: "1px solid #e2e8f0",
                      borderRadius: 14,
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
            <Input placeholder="Contoh: Paket D — Tryout Akbar" />
          </Form.Item>
          <Form.Item
            name="description"
            label="Deskripsi"
            rules={[{ required: true, message: "Deskripsi wajib diisi" }]}
          >
            <TextArea rows={3} placeholder="Deskripsi singkat paket soal..." />
          </Form.Item>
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
    </Layout>
  );
}

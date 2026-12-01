"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Layout,
  Typography,
  Card,
  Row,
  Col,
  Button,
  Tag,
  Space,
  Statistic,
  Table,
  Switch,
  Empty,
  Popconfirm,
  Alert,
  Divider,
} from "antd";
import {
  PlayCircleOutlined,
  BookOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  DeleteOutlined,
  TrophyOutlined,
  SafetyCertificateOutlined,
  BulbOutlined,
  TeamOutlined,
  HistoryOutlined,
  FolderOpenOutlined,
} from "@ant-design/icons";
import {
  DEFAULT_PACKAGE_ID,
  QUESTIONS,
  QUESTION_PACKAGES,
  getPackageById,
} from "@/data/questions";
import { countPackageSubtests } from "@/lib/packages";
import {
  OFFICIAL_SKD_CONFIG,
  evaluateSession,
  formatTime,
} from "@/lib/scoring";
import {
  createNewSession,
  deleteSession,
} from "@/lib/storage";
import { useSessions } from "@/lib/use-sessions";
import { Subtest } from "@/types/exam";

const { Header, Content, Footer } = Layout;
const { Title, Text, Paragraph } = Typography;

export default function DashboardPage() {
  const router = useRouter();
  const sessions = useSessions();
  const [selectedPackageId, setSelectedPackageId] = useState(DEFAULT_PACKAGE_ID);
  const [practiceTimed, setPracticeTimed] = useState(false);

  const selectedPackage = useMemo(
    () => getPackageById(selectedPackageId),
    [selectedPackageId]
  );

  const subtestCounts = useMemo(() => {
    const counts = countPackageSubtests(selectedPackage.questions);
    return {
      ...counts,
      total: selectedPackage.questions.length,
    };
  }, [selectedPackage]);

  const topicsBySubtest = useMemo(() => {
    const map: Record<Subtest, string[]> = { TWK: [], TIU: [], TKP: [] };
    for (const q of selectedPackage.questions) {
      if (!map[q.subtest].includes(q.topic)) {
        map[q.subtest].push(q.topic);
      }
    }
    return map;
  }, [selectedPackage]);

  const activeSession = useMemo(
    () => sessions.find((s) => s.status === "in_progress"),
    [sessions]
  );

  const completedEvaluations = useMemo(() => {
    return sessions
      .filter((s) => s.status === "completed")
      .map((s) => evaluateSession(s, QUESTIONS));
  }, [sessions]);

  const handleStartTryout = () => {
    const session = createNewSession({
      mode: "tryout_cat",
      packageId: selectedPackage.id,
      timed: true,
    });
    router.push(`/exam/${session.id}`);
  };

  const handleStartSubtest = (subtest: Subtest) => {
    const session = createNewSession({
      mode: "practice_subtest",
      packageId: selectedPackage.id,
      subtestFilter: subtest,
      timed: practiceTimed,
    });
    router.push(`/exam/${session.id}`);
  };

  const handleStartTopic = (topic: string) => {
    const session = createNewSession({
      mode: "practice_topic",
      packageId: selectedPackage.id,
      topicFilter: topic,
      timed: practiceTimed,
    });
    router.push(`/exam/${session.id}`);
  };

  const handleDeleteHistory = (id: string) => {
    deleteSession(id);
  };

  const subtestMeta: Array<{
    key: Subtest;
    title: string;
    icon: React.ReactNode;
    color: string;
    desc: string;
  }> = [
    {
      key: "TWK",
      title: "Tes Wawasan Kebangsaan",
      icon: <SafetyCertificateOutlined style={{ color: "#1677ff" }} />,
      color: "blue",
      desc: "Nasionalisme, Integritas, Bela Negara, Pilar Negara, Bahasa Indonesia",
    },
    {
      key: "TIU",
      title: "Tes Intelegensia Umum",
      icon: <BulbOutlined style={{ color: "#722ed1" }} />,
      color: "purple",
      desc: "Verbal (Analogi, Silogisme, Analitis), Numerik, & Figural SVG",
    },
    {
      key: "TKP",
      title: "Tes Karakteristik Pribadi",
      icon: <TeamOutlined style={{ color: "#13c2c2" }} />,
      color: "cyan",
      desc: "Pelayanan Publik, Jejaring Kerja, Sosial Budaya, TIK, Profesionalisme, Anti-Radikalisme",
    },
  ];

  return (
    <Layout style={{ minHeight: "100vh", background: "#f5f7fa" }}>
      <Header
        style={{
          background: "#fff",
          borderBottom: "1px solid #e5e7eb",
          padding: "0 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          position: "sticky",
          top: 0,
          zIndex: 10,
        }}
      >
        <Space size="small">
          <TrophyOutlined style={{ fontSize: 22, color: "#1677ff" }} />
          <Title level={4} style={{ margin: 0 }}>
            SiapCPNS <Text type="secondary" style={{ fontSize: 13, fontWeight: 400 }}>CAT Simulator</Text>
          </Title>
        </Space>
        <Tag color="green">Web Zero-Install</Tag>
      </Header>

      <Content style={{ padding: "24px 16px", maxWidth: 1120, width: "100%", margin: "0 auto" }}>
        {activeSession && (
          <Alert
            type="info"
            showIcon
            style={{ marginBottom: 20 }}
            title={`Sesi ujian belum selesai: ${activeSession.title}`}
            description={`Terjawab ${Object.keys(activeSession.answers).length} dari ${activeSession.questionIds.length} soal.`}
            action={
              <Button
                type="primary"
                size="small"
                onClick={() => router.push(`/exam/${activeSession.id}`)}
              >
                Lanjutkan
              </Button>
            }
          />
        )}

        {/* Pilihan Paket Soal */}
        <div style={{ marginBottom: 20 }}>
          <Space style={{ marginBottom: 12 }}>
            <FolderOpenOutlined style={{ fontSize: 18, color: "#1677ff" }} />
            <Title level={4} style={{ margin: 0 }}>
              Pilih Paket Soal
            </Title>
            <Text type="secondary" style={{ fontSize: 13 }}>
              (Standar SKD: 30 TWK + 35 TIU + 45 TKP = 110 soal/paket)
            </Text>
          </Space>
          <Row gutter={[16, 16]}>
            {QUESTION_PACKAGES.map((pkg) => {
              const isSelected = pkg.id === selectedPackage.id;
              const counts = countPackageSubtests(pkg.questions);
              return (
                <Col xs={24} md={12} key={pkg.id}>
                  <Card
                    hoverable
                    size="small"
                    onClick={() => setSelectedPackageId(pkg.id)}
                    style={{
                      height: "100%",
                      borderColor: isSelected ? "#1677ff" : "#e5e7eb",
                      borderWidth: isSelected ? 2 : 1,
                      background: isSelected ? "#f0f7ff" : "#ffffff",
                    }}
                  >
                    <Space
                      style={{
                        width: "100%",
                        justifyContent: "space-between",
                        marginBottom: 6,
                      }}
                    >
                      <Space>
                        <Text strong style={{ fontSize: 16 }}>
                          {pkg.name}
                        </Text>
                        <Tag color={pkg.isCompleteSkd ? "success" : "processing"}>
                          {pkg.isCompleteSkd
                            ? "Lengkap 110 Soal"
                            : `${pkg.questions.length} Soal`}
                        </Tag>
                      </Space>
                      {isSelected && (
                        <Tag icon={<CheckCircleOutlined />} color="blue">
                          Dipilih
                        </Tag>
                      )}
                    </Space>
                    <Paragraph
                      type="secondary"
                      style={{ fontSize: 13, marginBottom: 10 }}
                    >
                      {pkg.description}
                    </Paragraph>
                    <Space size={6} wrap>
                      <Tag color="blue">
                        TWK: {counts.TWK}/{OFFICIAL_SKD_CONFIG.TWK.count}
                      </Tag>
                      <Tag color="purple">
                        TIU: {counts.TIU}/{OFFICIAL_SKD_CONFIG.TIU.count}
                      </Tag>
                      <Tag color="cyan">
                        TKP: {counts.TKP}/{OFFICIAL_SKD_CONFIG.TKP.count}
                      </Tag>
                    </Space>
                  </Card>
                </Col>
              );
            })}
          </Row>
        </div>

        {/* Hero / Simulasi CAT Utama */}
        <Card
          style={{
            marginBottom: 24,
            background: "linear-gradient(135deg, #1677ff 0%, #0958d9 100%)",
            border: "none",
            color: "#fff",
          }}
        >
          <Row gutter={[24, 24]} align="middle">
            <Col xs={24} md={16}>
              <Space wrap style={{ marginBottom: 12 }}>
                <Tag color="gold" style={{ margin: 0 }}>
                  {selectedPackage.name} • Kisi-Kisi SKD CAT BKN
                </Tag>
              </Space>
              <Title level={2} style={{ color: "#fff", marginTop: 0, marginBottom: 8 }}>
                Simulasi Tryout SKD CPNS — {selectedPackage.name}
              </Title>
              <Paragraph style={{ color: "rgba(255,255,255,0.9)", marginBottom: 16 }}>
                Latihan dengan antarmuka mirip CAT BKN: 1 soal per layar, navigasi nomor interaktif,
                tanda ragu-ragu, countdown timer otomatis, serta evaluasi passing grade (TWK 65, TIU 80, TKP 166).
              </Paragraph>
              <Space wrap size="middle">
                <Button
                  type="default"
                  size="large"
                  icon={<PlayCircleOutlined />}
                  onClick={handleStartTryout}
                  style={{ fontWeight: 600, color: "#0958d9" }}
                >
                  Mulai Simulasi CAT ({subtestCounts.total} Soal)
                </Button>
                <Text style={{ color: "rgba(255,255,255,0.85)" }}>
                  <ClockCircleOutlined />{" "}
                  {selectedPackage.isCompleteSkd
                    ? `Durasi resmi BKN: ${OFFICIAL_SKD_CONFIG.DURATION_MINUTES} menit`
                    : `Durasi proporsional: ${Math.ceil((subtestCounts.total * 55) / 60)} menit`}
                </Text>
              </Space>
            </Col>
            <Col xs={24} md={8}>
              <Card
                size="small"
                style={{
                  background: "rgba(255,255,255,0.14)",
                  border: "1px solid rgba(255,255,255,0.25)",
                }}
              >
                <Row gutter={[12, 12]}>
                  <Col span={8}>
                    <Statistic
                      title={<span style={{ color: "#dbeafe" }}>TWK</span>}
                      value={subtestCounts.TWK}
                      suffix={<span style={{ fontSize: 12 }}>/{OFFICIAL_SKD_CONFIG.TWK.count}</span>}
                      styles={{ content: { color: "#fff", fontSize: 20 } }}
                    />
                  </Col>
                  <Col span={8}>
                    <Statistic
                      title={<span style={{ color: "#dbeafe" }}>TIU</span>}
                      value={subtestCounts.TIU}
                      suffix={<span style={{ fontSize: 12 }}>/{OFFICIAL_SKD_CONFIG.TIU.count}</span>}
                      styles={{ content: { color: "#fff", fontSize: 20 } }}
                    />
                  </Col>
                  <Col span={8}>
                    <Statistic
                      title={<span style={{ color: "#dbeafe" }}>TKP</span>}
                      value={subtestCounts.TKP}
                      suffix={<span style={{ fontSize: 12 }}>/{OFFICIAL_SKD_CONFIG.TKP.count}</span>}
                      styles={{ content: { color: "#fff", fontSize: 20 } }}
                    />
                  </Col>
                </Row>
                <Text style={{ color: "#e0f2fe", fontSize: 12, display: "block", marginTop: 8 }}>
                  {selectedPackage.name} berisi {subtestCounts.total} soal dengan pembahasan lengkap.
                </Text>
              </Card>
            </Col>
          </Row>
        </Card>

        {/* Mode Latihan Per Subtes & Topik */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 12,
            marginBottom: 16,
          }}
        >
          <Space>
            <BookOutlined style={{ fontSize: 18, color: "#1677ff" }} />
            <Title level={4} style={{ margin: 0 }}>
              Mode Latihan Per Subtes & Topik
            </Title>
          </Space>
          <Space>
            <Text type="secondary">Gunakan Timer:</Text>
            <Switch
              checked={practiceTimed}
              onChange={setPracticeTimed}
              checkedChildren="Aktif"
              unCheckedChildren="Santai"
            />
          </Space>
        </div>

        <Row gutter={[16, 16]} style={{ marginBottom: 32 }}>
          {subtestMeta.map((item) => (
            <Col xs={24} md={8} key={item.key}>
              <Card
                hoverable
                style={{ height: "100%", display: "flex", flexDirection: "column" }}
                styles={{ body: { flex: 1, display: "flex", flexDirection: "column" } }}
              >
                <Space style={{ marginBottom: 8 }}>
                  {item.icon}
                  <Tag color={item.color}>{item.key}</Tag>
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    {subtestCounts[item.key]} Soal
                  </Text>
                </Space>
                <Title level={5} style={{ marginTop: 0 }}>
                  {item.title}
                </Title>
                <Paragraph type="secondary" style={{ fontSize: 13, marginBottom: 12 }}>
                  {item.desc}
                </Paragraph>

                <div style={{ marginBottom: 16, flex: 1 }}>
                  <Text strong style={{ fontSize: 12, display: "block", marginBottom: 6 }}>
                    Latihan per Topik:
                  </Text>
                  <Space size={[6, 6]} wrap>
                    {topicsBySubtest[item.key].map((topic) => (
                      <Tag
                        key={topic}
                        style={{ cursor: "pointer" }}
                        onClick={() => handleStartTopic(topic)}
                      >
                        {topic}
                      </Tag>
                    ))}
                  </Space>
                </div>

                <Button
                  type="primary"
                  ghost
                  block
                  icon={<PlayCircleOutlined />}
                  onClick={() => handleStartSubtest(item.key)}
                >
                  Latihan Semua {item.key}
                </Button>
              </Card>
            </Col>
          ))}
        </Row>

        <Divider />

        {/* Riwayat Hasil Latihan */}
        <Space style={{ marginBottom: 16 }}>
          <HistoryOutlined style={{ fontSize: 18, color: "#1677ff" }} />
          <Title level={4} style={{ margin: 0 }}>
            Riwayat Tryout & Latihan
          </Title>
        </Space>

        <Card>
          {completedEvaluations.length === 0 ? (
            <Empty description="Belum ada riwayat ujian selesai. Mulai simulasi atau latihan di atas!" />
          ) : (
            <Table
              dataSource={completedEvaluations}
              rowKey="sessionId"
              pagination={{ pageSize: 5 }}
              scroll={{ x: 650 }}
              columns={[
                {
                  title: "Sesi",
                  dataIndex: "title",
                  key: "title",
                  render: (val: string, record) => (
                    <Space orientation="vertical" size={0}>
                      <Text strong>{val}</Text>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        {new Date(record.completedAt).toLocaleString("id-ID")} • Durasi{" "}
                        {formatTime(record.durationUsedSeconds)}
                      </Text>
                    </Space>
                  ),
                },
                {
                  title: "Skor Total",
                  key: "totalScore",
                  render: (_, record) => (
                    <Text strong style={{ fontSize: 16 }}>
                      {record.totalScore} / {record.maxTotalScore}
                    </Text>
                  ),
                },
                {
                  title: "Status PG",
                  key: "status",
                  render: (_, record) =>
                    record.passedAllPassingGrades ? (
                      <Tag icon={<CheckCircleOutlined />} color="success">
                        Lulus PG
                      </Tag>
                    ) : (
                      <Tag color="warning">Belum Lulus PG</Tag>
                    ),
                },
                {
                  title: "Aksi",
                  key: "action",
                  render: (_, record) => (
                    <Space>
                      <Button
                        type="link"
                        size="small"
                        onClick={() => router.push(`/result/${record.sessionId}`)}
                      >
                        Lihat Pembahasan
                      </Button>
                      <Popconfirm
                        title="Hapus riwayat ini?"
                        onConfirm={() => handleDeleteHistory(record.sessionId)}
                      >
                        <Button type="text" danger size="small" icon={<DeleteOutlined />} />
                      </Popconfirm>
                    </Space>
                  ),
                },
              ]}
            />
          )}
        </Card>
      </Content>

      <Footer style={{ textAlign: "center", color: "#6b7280", background: "transparent" }}>
        SiapCPNS CAT Simulator • Dibangun dengan Next.js & Ant Design
      </Footer>
    </Layout>
  );
}

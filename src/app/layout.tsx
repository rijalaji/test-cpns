import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { AntdRegistry } from "@ant-design/nextjs-registry";
import { App, ConfigProvider } from "antd";
import idID from "antd/locale/id_ID";
import { SupabaseSyncBootstrap } from "@/components/SupabaseSyncBootstrap";
import "./globals.css";

const jakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "SiapCPNS — Simulasi CAT SKD (TWK, TIU, TKP)",
  description:
    "Aplikasi web simulasi CAT BKN & latihan soal SKD CPNS: TWK, TIU (termasuk Figural), dan TKP dengan pembahasan lengkap.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={jakartaSans.className}>
      <body>
        <AntdRegistry>
          <ConfigProvider
            locale={idID}
            theme={{
              token: {
                colorPrimary: "#1b3f68",
                colorInfo: "#2563eb",
                colorSuccess: "#16a34a",
                colorWarning: "#d97706",
                colorError: "#dc2626",
                colorTextBase: "#0f172a",
                colorTextSecondary: "#475569",
                colorBgLayout: "#f1f5f9",
                colorBgContainer: "#ffffff",
                colorBorderSecondary: "#dbe2ea",
                borderRadius: 10,
                controlHeight: 38,
                controlHeightSM: 32,
                controlHeightLG: 44,
                fontFamily: `${jakartaSans.style.fontFamily}, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`,
              },
              components: {
                Card: {
                  borderRadiusLG: 14,
                },
                Button: {
                  borderRadius: 10,
                  controlHeight: 38,
                  controlHeightSM: 32,
                  controlHeightLG: 44,
                },
                Input: {
                  borderRadius: 10,
                  controlHeight: 38,
                  controlHeightSM: 32,
                },
                InputNumber: {
                  borderRadius: 10,
                  controlHeight: 38,
                  controlHeightSM: 32,
                },
                Select: {
                  borderRadius: 10,
                  controlHeight: 38,
                  controlHeightSM: 32,
                },
                Segmented: {
                  trackBg: "#f1f5f9",
                  itemSelectedBg: "#ffffff",
                },
              },
            }}
          >
            <App>
              <SupabaseSyncBootstrap />
              {children}
            </App>
          </ConfigProvider>
        </AntdRegistry>
      </body>
    </html>
  );
}

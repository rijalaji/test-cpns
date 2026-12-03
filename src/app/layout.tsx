import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { AntdRegistry } from "@ant-design/nextjs-registry";
import { App, ConfigProvider } from "antd";
import idID from "antd/locale/id_ID";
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
                colorPrimary: "#1d4ed8",
                colorInfo: "#1d4ed8",
                colorSuccess: "#16a34a",
                colorWarning: "#b45309",
                colorError: "#b91c1c",
                colorTextBase: "#0f172a",
                colorBgLayout: "#f8fafc",
                colorBgContainer: "#ffffff",
                colorBorderSecondary: "#e2e8f0",
                borderRadius: 10,
                fontFamily: `${jakartaSans.style.fontFamily}, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`,
              },
              components: {
                Card: {
                  borderRadiusLG: 14,
                },
                Button: {
                  borderRadius: 10,
                  controlHeight: 38,
                  controlHeightLG: 44,
                },
                Segmented: {
                  trackBg: "#f1f5f9",
                  itemSelectedBg: "#ffffff",
                },
              },
            }}
          >
            <App>{children}</App>
          </ConfigProvider>
        </AntdRegistry>
      </body>
    </html>
  );
}

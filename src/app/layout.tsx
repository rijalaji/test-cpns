import type { Metadata } from "next";
import { AntdRegistry } from "@ant-design/nextjs-registry";
import { App, ConfigProvider } from "antd";
import idID from "antd/locale/id_ID";
import "./globals.css";

export const metadata: Metadata = {
  title: "CAT CPNS Latihan — Simulasi SKD (TWK, TIU, TKP)",
  description:
    "Aplikasi web simulasi CAT BKN & latihan soal SKD CPNS tanpa install: TWK, TIU (termasuk Figural), dan TKP dengan pembahasan lengkap.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body>
        <AntdRegistry>
          <ConfigProvider
            locale={idID}
            theme={{
              token: {
                colorPrimary: "#1677ff",
                borderRadius: 8,
                fontFamily:
                  "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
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

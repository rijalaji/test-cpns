"use client";

import React from "react";
import { App, Button, ConfigProvider, Tooltip, theme } from "antd";
import { MoonOutlined, SunOutlined } from "@ant-design/icons";
import idID from "antd/locale/id_ID";
import { SupabaseSyncBootstrap } from "@/components/SupabaseSyncBootstrap";
import { toggleThemeMode, useThemeMode } from "@/lib/theme-store";

export function ThemeToggleButton({ size = "middle" }: { size?: "small" | "middle" }) {
  const mode = useThemeMode();
  const isDark = mode === "dark";

  return (
    <Tooltip title={isDark ? "Ganti ke Mode Terang" : "Ganti ke Mode Malam"}>
      <Button
        size={size}
        icon={isDark ? <SunOutlined /> : <MoonOutlined />}
        onClick={toggleThemeMode}
        aria-label={isDark ? "Aktifkan mode terang" : "Aktifkan mode malam"}
      />
    </Tooltip>
  );
}

export function ThemeProviderShell({
  fontFamily,
  children,
}: {
  fontFamily: string;
  children: React.ReactNode;
}) {
  const mode = useThemeMode();
  const isDark = mode === "dark";

  return (
    <ConfigProvider
      locale={idID}
      theme={{
        algorithm: isDark ? theme.darkAlgorithm : theme.defaultAlgorithm,
        token: isDark
          ? {
              colorPrimary: "#1668dc",
              colorBgLayout: "#141414",
              colorBgContainer: "#1d1d1d",
              colorBgElevated: "#262626",
              colorBorderSecondary: "#303030",
              borderRadius: 10,
              controlHeight: 38,
              controlHeightSM: 32,
              controlHeightLG: 44,
              fontFamily,
            }
          : {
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
              fontFamily,
            },
        components: {
          Layout: isDark
            ? {
                headerBg: "#1d1d1d",
                bodyBg: "#141414",
              }
            : {
                headerBg: "#ffffff",
                bodyBg: "#f1f5f9",
              },
          Card: { borderRadiusLG: 14 },
          Button: {
            borderRadius: 10,
            controlHeight: 38,
            controlHeightSM: 32,
            controlHeightLG: 44,
          },
          Input: { borderRadius: 10, controlHeight: 38, controlHeightSM: 32 },
          InputNumber: { borderRadius: 10, controlHeight: 38, controlHeightSM: 32 },
          Select: { borderRadius: 10, controlHeight: 38, controlHeightSM: 32 },
          Segmented: { borderRadius: 10, controlHeight: 38 },
        },
      }}
    >
      <App>
        <SupabaseSyncBootstrap />
        {children}
      </App>
    </ConfigProvider>
  );
}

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
              colorPrimary: "#c65205",
              colorInfo: "#ed732e",
              colorSuccess: "#4ade80",
              colorSuccessBg: "rgba(47, 94, 65, 0.28)",
              colorSuccessBorder: "rgba(74, 222, 128, 0.38)",
              colorSuccessText: "#86efac",
              colorWarning: "#f59e0b",
              colorWarningBg: "rgba(180, 83, 9, 0.24)",
              colorWarningBorder: "rgba(245, 158, 11, 0.38)",
              colorWarningText: "#fcd34d",
              colorError: "#f87171",
              colorErrorBg: "rgba(185, 28, 28, 0.24)",
              colorErrorBorder: "rgba(248, 113, 113, 0.38)",
              colorErrorText: "#fca5a5",
              colorBgLayout: "#141210",
              colorBgContainer: "#1b1815",
              colorBgElevated: "#24201c",
              colorBorderSecondary: "#332d27",
              borderRadius: 10,
              controlHeight: 38,
              controlHeightSM: 32,
              controlHeightLG: 44,
              fontFamily,
            }
          : {
              colorPrimary: "#1c1917",
              colorInfo: "#c65205",
              colorSuccess: "#236b3e",
              colorSuccessBg: "#eef5f0",
              colorSuccessBorder: "#b7d9c2",
              colorSuccessText: "#234a32",
              colorWarning: "#b45309",
              colorWarningBg: "#fffbeb",
              colorWarningBorder: "#fde68a",
              colorWarningText: "#92400e",
              colorError: "#b91c1c",
              colorErrorBg: "#fef2f2",
              colorErrorBorder: "#fecaca",
              colorErrorText: "#991b1b",
              colorTextBase: "#1c1917",
              colorTextSecondary: "#57534e",
              colorBgLayout: "#f8f4ed",
              colorBgContainer: "#ffffff",
              colorBgElevated: "#fcfbf7",
              colorBorderSecondary: "#dbd8cd",
              borderRadius: 10,
              controlHeight: 38,
              controlHeightSM: 32,
              controlHeightLG: 44,
              fontFamily,
            },
        components: {
          Layout: isDark
            ? {
                headerBg: "#1b1815",
                bodyBg: "#141210",
              }
            : {
                headerBg: "#fcfbf7",
                bodyBg: "#f8f4ed",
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

"use client";

import React from "react";
import { App, Button, ConfigProvider, Tooltip, theme } from "antd";
import { IconMoon, IconSun } from "@tabler/icons-react";
import idID from "antd/locale/id_ID";
import { SupabaseSyncBootstrap } from "@/components/SupabaseSyncBootstrap";
import { toggleThemeMode, useThemeMode } from "@/lib/theme-store";

export function ThemeToggleButton({ size = "middle" }: { size?: "small" | "middle" }) {
  const mode = useThemeMode();
  const isDark = mode === "dark";

  return (
    <Tooltip title={isDark ? "Ganti ke Mode Terang" : "Ganti ke Mode Malam"}>
      <Button
        type="text"
        size={size}
        icon={isDark ? <IconSun size={18} stroke={1.85} /> : <IconMoon size={18} stroke={1.85} />}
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
              colorPrimary: "#ed732e",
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
              colorBgLayout: "#111113",
              colorBgContainer: "#18181b",
              colorBgElevated: "#202024",
              colorBorderSecondary: "#2c2c32",
              borderRadius: 10,
              controlHeight: 38,
              controlHeightSM: 32,
              controlHeightLG: 44,
              fontFamily,
            }
          : {
              colorPrimary: "#c65205",
              colorInfo: "#c65205",
              colorSuccess: "#236b3e",
              colorSuccessBg: "#f0fdf4",
              colorSuccessBorder: "#bbf7d0",
              colorSuccessText: "#166534",
              colorWarning: "#b45309",
              colorWarningBg: "#fffbeb",
              colorWarningBorder: "#fde68a",
              colorWarningText: "#92400e",
              colorError: "#b91c1c",
              colorErrorBg: "#fef2f2",
              colorErrorBorder: "#fecaca",
              colorErrorText: "#991b1b",
              colorTextBase: "#18181b",
              colorTextSecondary: "#52525b",
              colorBgLayout: "#f6f7f9",
              colorBgContainer: "#ffffff",
              colorBgElevated: "#ffffff",
              colorBorderSecondary: "#e3e6ec",
              borderRadius: 10,
              controlHeight: 38,
              controlHeightSM: 32,
              controlHeightLG: 44,
              fontFamily,
            },
        components: {
          Layout: isDark
            ? {
                headerBg: "#111113",
                bodyBg: "#111113",
              }
            : {
                headerBg: "#ffffff",
                bodyBg: "#f6f7f9",
              },
          Card: { borderRadiusLG: 14 },
          Button: {
            borderRadius: 12,
            borderRadiusSM: 12,
            borderRadiusLG: 12,
            fontWeight: 600,
            contentFontSize: 14,
            contentFontSizeSM: 13,
            contentFontSizeLG: 14.5,
            controlHeight: 40,
            controlHeightSM: 34,
            controlHeightLG: 46,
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

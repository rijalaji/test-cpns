import type { Metadata } from "next";
import { Newsreader, Wix_Madefor_Text } from "next/font/google";
import { AntdRegistry } from "@ant-design/nextjs-registry";
import { ThemeProviderShell } from "@/components/ThemeProviderShell";
import "./globals.css";

const wixMadeforText = Wix_Madefor_Text({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.ujianasn.web.id"),
  title: {
    default: "UjianASN · Simulasi CAT SKD (TWK, TIU, TKP)",
    template: "%s | UjianASN",
  },
  description:
    "Aplikasi web simulasi CAT BKN & latihan soal SKD CPNS: TWK, TIU (termasuk Figural), dan TKP dengan pembahasan lengkap.",
  keywords: ["CPNS", "SKD", "CAT BKN", "Tryout CPNS", "TWK", "TIU", "TKP"],
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  manifest: "/site.webmanifest",
  openGraph: {
    title: "UjianASN · Simulasi CAT SKD (TWK, TIU, TKP)",
    description:
      "Simulasi CAT BKN 110 soal, latihan subtes, drilling topik, dan analitik passing grade SKD CPNS.",
    type: "website",
    locale: "id_ID",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${wixMadeforText.className} ${wixMadeforText.variable} ${newsreader.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('cpns_theme_mode_v1');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme:dark)').matches)){document.documentElement.dataset.theme='dark';document.documentElement.style.colorScheme='dark';}}catch(e){}})();`,
          }}
        />
      </head>
      <body>
        <AntdRegistry>
          <ThemeProviderShell
            fontFamily={`${wixMadeforText.style.fontFamily}, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`}
          >
            {children}
          </ThemeProviderShell>
        </AntdRegistry>
      </body>
    </html>
  );
}

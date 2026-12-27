import type { Metadata, Viewport } from "next";
import "./globals.css";
import { LanguageProvider } from "@/lib/i18n/LanguageProvider";
import { DemoStoreProvider } from "@/lib/demo/store";
import { PwaRegistrar } from "@/components/ui/PwaRegistrar";
import { AppHeader } from "@/components/ui/AppHeader";
import { AppMain } from "@/components/ui/AppMain";
import { MobileBottomNav } from "@/components/ui/MobileBottomNav";

export const metadata: Metadata = {
  title: "ACU — Advance Calculation and Understanding",
  description:
    "Bilingual Malaysian Standard 1 (KP2027) and Standard 5 (KSSR Semakan 2017) daily math practice with parent controls and real-world rewards.",
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/icons/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
    shortcut: ["/icons/icon-192.png"],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "ACU Math",
  },
};

export const viewport: Viewport = {
  themeColor: "#E0E5EC",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap"
        />
      </head>
      <body
        className="bg-[#E0E5EC] text-[#3D4852] antialiased"
        suppressHydrationWarning
      >
        <LanguageProvider>
          <DemoStoreProvider>
            <PwaRegistrar />
            <AppHeader />
            <AppMain>{children}</AppMain>
            <MobileBottomNav />
          </DemoStoreProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}

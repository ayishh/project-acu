import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, DM_Sans } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/lib/i18n/LanguageProvider";
import { DemoStoreProvider } from "@/lib/demo/store";
import { PwaRegistrar } from "@/components/ui/PwaRegistrar";
import { AppHeader } from "@/components/ui/AppHeader";
import { MobileBottomNav } from "@/components/ui/MobileBottomNav";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-plus-jakarta-sans",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ACU — Advance Calculation and Understanding",
  description:
    "Bilingual Malaysian Standard 1 (KP2027) and Standard 5 (KSSR Semakan 2017) daily math practice with parent controls and real-world rewards.",
  manifest: "/manifest.json",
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
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${dmSans.variable}`}
      suppressHydrationWarning
    >
      <body
        className="bg-[#E0E5EC] text-[#3D4852] antialiased"
        suppressHydrationWarning
      >
        <LanguageProvider>
          <DemoStoreProvider>
            <PwaRegistrar />
            <AppHeader />
            <main className="mx-auto max-w-5xl px-4 pb-28 pt-4 md:px-6 md:pb-16 md:pt-8">
              {children}
            </main>
            <MobileBottomNav />
          </DemoStoreProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}

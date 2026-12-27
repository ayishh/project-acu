"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, Plus, X, Sparkles, Database, LogOut } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { useDemoStore } from "@/lib/demo/store";
import { LangToggle } from "./LangToggle";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export function AppHeader() {
  const { t } = useLanguage();
  const { cloudUser, cloudLoading, signOutCloud } = useDemoStore();
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const supabaseReady = isSupabaseConfigured();

  if (pathname.startsWith("/child/drill")) return null;

  const isChild = cloudUser?.role === "child";
  const isParent = cloudUser?.role === "parent";
  const brandHref = isChild ? "/child" : isParent ? "/parent" : "/";

  const navItems = isChild
    ? [
        { href: "/child", label: t.nav.child },
        { href: "/child/drill", label: t.child.drillShort },
        { href: "/child/link", label: t.nav.linkParent },
      ]
    : isParent
    ? [
        { href: "/parent", label: t.nav.parent },
        { href: "/parent/link", label: t.nav.linkChild },
      ]
    : cloudLoading && supabaseReady
    ? []
    : supabaseReady
    ? [
        { href: "/", label: t.nav.home },
        { href: "/login", label: t.auth.signIn },
      ]
    : [
        { href: "/", label: t.nav.home },
        { href: "/child", label: t.nav.child },
        { href: "/parent", label: t.nav.parent },
        { href: "/parent/link", label: t.nav.linkChild },
      ];

  const isActive = (href: string) => {
    if (href === "/" || href === "/child" || href === "/parent") {
      return pathname === href;
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleSignOut = async () => {
    await signOutCloud();
    setMenuOpen(false);
    router.push("/");
  };

  return (
    <header className="sticky top-0 z-40 bg-[#E0E5EC]/90 backdrop-blur-md pt-safe">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 md:px-6 md:py-4">
        <Link
          href={brandHref}
          className="group flex items-center gap-3 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C63FF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#E0E5EC]"
        >
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#6C63FF] text-white shadow-[5px_5px_10px_rgb(163_177_198_/_0.6),-4px_-4px_9px_rgb(255_255_255_/_0.5)] transition-transform duration-300 group-hover:scale-105">
            <Plus className="h-6 w-6 stroke-[3]" />
          </span>
          <span className="flex flex-col">
            <span className="font-display text-base font-extrabold leading-tight tracking-tight text-[#3D4852] sm:text-lg">
              {t.appName}
            </span>
            <span className="hidden text-xs font-medium text-[#6B7280] md:inline">
              {t.appSubtitle}
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-2 md:flex" aria-label="Main navigation">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`min-h-11 inline-flex items-center rounded-2xl px-4 text-sm font-semibold transition-all duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C63FF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#E0E5EC] ${
                isActive(item.href)
                  ? "neu-inset-sm text-[#6C63FF]"
                  : "text-[#3D4852] hover:neu-extruded-sm hover:-translate-y-0.5"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          {cloudUser ? (
            <button
              type="button"
              onClick={handleSignOut}
              className="hidden min-h-10 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold text-[#3D4852] neu-btn-secondary cursor-pointer lg:inline-flex"
              title={t.auth.signOut}
            >
              <Database className="h-3.5 w-3.5 text-[#38B2AC]" />
              <span>{cloudUser.displayName}</span>
              <LogOut className="h-3.5 w-3.5 text-[#6B7280]" />
            </button>
          ) : supabaseReady ? (
            !cloudLoading && (
              <Link
                href="/login?mode=signup"
                className="hidden min-h-10 items-center rounded-2xl px-4 text-xs font-bold neu-btn-primary md:inline-flex"
              >
                {t.landing.ctaStart}
              </Link>
            )
          ) : (
            <span
              className="hidden items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold neu-inset-sm lg:inline-flex"
              title={t.demoMode}
            >
              <Sparkles className="h-3.5 w-3.5 text-[#6C63FF]" />
              <span className="text-[#3D4852]">{t.demoMode}</span>
            </span>
          )}

          <LangToggle />

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex h-12 w-12 items-center justify-center rounded-2xl text-[#3D4852] neu-btn-secondary md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C63FF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#E0E5EC]"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="mx-4 mb-4 rounded-[24px] p-4 neu-extruded md:hidden">
          <nav className="flex flex-col gap-2" aria-label="Mobile navigation">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className={`min-h-12 flex items-center rounded-2xl px-4 text-sm font-semibold transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C63FF] ${
                  isActive(item.href)
                    ? "neu-inset-sm text-[#6C63FF]"
                    : "text-[#3D4852] neu-btn-secondary"
                }`}
              >
                {item.label}
              </Link>
            ))}
            {cloudUser ? (
              <button
                type="button"
                onClick={handleSignOut}
                className="mt-2 min-h-12 flex items-center justify-center gap-2 rounded-2xl px-3 py-2 text-xs font-bold text-[#3D4852] neu-btn-secondary cursor-pointer"
              >
                <LogOut className="h-4 w-4 text-[#6B7280]" />
                <span>
                  {t.auth.signOut} ({cloudUser.displayName})
                </span>
              </button>
            ) : supabaseReady ? (
              <Link
                href="/login?mode=signup"
                onClick={() => setMenuOpen(false)}
                className="mt-2 min-h-12 flex items-center justify-center rounded-2xl px-4 text-sm font-bold neu-btn-primary"
              >
                {t.auth.createAccount}
              </Link>
            ) : (
              <div className="mt-2 flex items-center justify-center gap-1.5 rounded-2xl px-3 py-2 text-xs font-semibold neu-inset-sm text-[#6B7280]">
                <Sparkles className="h-3.5 w-3.5 text-[#6C63FF]" />
                <span>{t.demoMode}</span>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Home, QrCode, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageProvider";

export function MobileBottomNav() {
  const pathname = usePathname();
  const { t } = useLanguage();

  // Hide during active drill so children don't exit accidentally by thumb tap.
  if (pathname.startsWith("/child/drill")) {
    return null;
  }

  const items = [
    { href: "/", label: t.nav.home, icon: Home },
    { href: "/child", label: t.nav.child, icon: BookOpen },
    { href: "/parent", label: t.nav.parent, icon: ShieldCheck },
    { href: "/parent/link", label: t.nav.linkChild, icon: QrCode },
  ];

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href === "/parent") return pathname === "/parent";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed inset-x-0 bottom-0 z-40 px-3 pt-2 pb-[max(0.6rem,env(safe-area-inset-bottom))] md:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-4 gap-1.5 rounded-[26px] p-2 neu-extruded bg-[#E0E5EC]/95 backdrop-blur-md">
        {items.map((item) => {
          const active = isActive(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`min-h-12 flex flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-1.5 text-[11px] font-bold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C63FF] ${
                active
                  ? "neu-inset-sm text-[#6C63FF]"
                  : "text-[#6B7280] active:neu-inset-sm"
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="truncate max-w-full">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

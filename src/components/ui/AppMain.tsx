"use client";

import { usePathname } from "next/navigation";

export function AppMain({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isDrillFocus = pathname.startsWith("/child/drill");

  if (isDrillFocus) {
    return <main className="h-[100dvh] w-full overflow-hidden">{children}</main>;
  }

  return (
    <main className="mx-auto max-w-5xl px-4 pb-28 pt-4 md:px-6 md:pb-16 md:pt-8">
      {children}
    </main>
  );
}

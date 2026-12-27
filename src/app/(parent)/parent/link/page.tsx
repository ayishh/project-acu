"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, Info, UserPlus } from "lucide-react";
import { NeuCard } from "@/components/ui/NeuCard";
import { NeuButton } from "@/components/ui/NeuButton";
import { NeuInput } from "@/components/ui/NeuInput";
import { NeuIconWell } from "@/components/ui/NeuIconWell";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { useDemoStore } from "@/lib/demo/store";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { ChildProfile } from "@/types";

export default function ParentLinkPage() {
  const { t } = useLanguage();
  const router = useRouter();
  const { cloudUser, cloudLoading, redeemLinkCodeAsync } = useDemoStore();
  const supabaseReady = isSupabaseConfigured();

  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [linkedChild, setLinkedChild] = useState<ChildProfile | null>(null);

  useEffect(() => {
    if (cloudUser?.role === "child") {
      router.replace("/child");
    } else if (supabaseReady && !cloudLoading && !cloudUser) {
      router.replace("/login");
    }
  }, [cloudUser, cloudLoading, supabaseReady, router]);

  if (cloudUser?.role === "child" || (supabaseReady && !cloudUser)) {
    return null;
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setBusy(true);

    try {
      const result = await redeemLinkCodeAsync(pin);
      if (!result.ok) {
        if (result.reason === "expired") setError(t.link.errorExpired);
        else if (result.reason === "used") setError(t.link.errorUsed);
        else setError(t.link.errorInvalid);
        return;
      }

      setLinkedChild(result.child);
      setPin("");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <Link
        href="/parent"
        className="inline-flex min-h-11 items-center gap-2 rounded-2xl px-4 text-sm font-semibold text-[#3D4852] neu-btn-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C63FF]"
      >
        <ArrowLeft className="h-4 w-4" />
        {t.link.backToParent}
      </Link>

      <NeuCard padding="lg" className="space-y-6">
        <div className="flex items-start gap-4">
          <NeuIconWell>
            <UserPlus className="h-7 w-7 text-[#6C63FF]" />
          </NeuIconWell>
          <div className="space-y-1.5">
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#3D4852]">
              {t.link.parentTitle}
            </h1>
            <p className="text-sm text-[#6B7280] md:text-base">
              {t.link.parentSubtitle}
            </p>
          </div>
        </div>

        {linkedChild ? (
          <div className="rounded-[24px] p-6 neu-inset space-y-4 text-center">
            <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#38B2AC] text-white shadow-[5px_5px_10px_rgb(163_177_198_/_0.6),-4px_-4px_8px_rgb(255_255_255_/_0.5)]">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h2 className="font-display text-2xl font-bold text-[#3D4852]">
              {t.link.successTitle}
            </h2>
            <p className="text-sm text-[#6B7280]">
              {t.link.successBody}{" "}
              <strong className="text-[#3D4852]">
                {linkedChild.displayName} (Y{linkedChild.schoolYear})
              </strong>
              .
            </p>
            <Link href="/parent">
              <NeuButton variant="teal" className="mt-2">
                {t.link.backToParent}
              </NeuButton>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label
                htmlFor="pairing-pin"
                className="block text-sm font-bold text-[#3D4852]"
              >
                {t.link.pinLabel}
              </label>
              <NeuInput
                id="pairing-pin"
                type="text"
                inputMode="numeric"
                maxLength={6}
                pattern="\d{6}"
                placeholder={t.link.pinPlaceholder}
                value={pin}
                onChange={(e) =>
                  setPin(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                className="text-center font-display text-2xl font-extrabold tracking-[0.3em]"
                required
              />
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-2xl px-4 py-3 text-sm font-semibold text-[#6C63FF] neu-inset-sm"
              >
                {error}
              </p>
            )}

            <NeuButton
              type="submit"
              variant="primary"
              size="lg"
              className="w-full"
              disabled={busy || pin.length !== 6}
            >
              {busy ? "Linking..." : t.link.submitLink}
            </NeuButton>
          </form>
        )}

        <div className="flex items-start gap-3 rounded-[20px] p-4 neu-inset-sm text-xs leading-relaxed text-[#6B7280]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#6C63FF]" />
          <span>{t.link.demoTip}</span>
        </div>
      </NeuCard>
    </div>
  );
}

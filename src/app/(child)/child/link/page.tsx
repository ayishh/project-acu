"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import { ArrowLeft, Check, Copy, RefreshCw, Timer } from "lucide-react";
import { NeuCard } from "@/components/ui/NeuCard";
import { NeuButton } from "@/components/ui/NeuButton";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { useDemoStore } from "@/lib/demo/store";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { LinkCodeRecord } from "@/types";

function formatRemaining(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
}

export default function ChildLinkPage() {
  const { t } = useLanguage();
  const router = useRouter();
  const { state, cloudUser, cloudLoading, createLinkCodeAsync } = useDemoStore();
  const supabaseReady = isSupabaseConfigured();

  const child =
    state.children.find((c) => c.id === state.activeChildId) ??
    state.children[0];

  const [record, setRecord] = useState<LinkCodeRecord | null>(null);
  const [remainingMs, setRemainingMs] = useState<number>(15 * 60 * 1000);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (supabaseReady && !cloudLoading && !cloudUser) {
      router.replace("/login");
    }
  }, [supabaseReady, cloudLoading, cloudUser, router]);

  const generateCode = useCallback(async () => {
    if (!child) return;
    const next = await createLinkCodeAsync(child.id);
    if (!next) return;
    setRecord(next);
    setRemainingMs(Date.parse(next.expiresAt) - Date.now());
    setCopied(false);
  }, [child, createLinkCodeAsync]);

  useEffect(() => {
    if (!child || record || (supabaseReady && !cloudUser)) return;
    const existing = state.linkCodes.find(
      (c) =>
        c.childId === child.id &&
        c.usedAt === null &&
        Date.parse(c.expiresAt) > Date.now()
    );
    if (existing) {
      setRecord(existing);
      setRemainingMs(Date.parse(existing.expiresAt) - Date.now());
    } else {
      void generateCode();
    }
  }, [child, generateCode, record, state.linkCodes, supabaseReady, cloudUser]);

  useEffect(() => {
    if (!record) return;
    const interval = window.setInterval(() => {
      setRemainingMs(Date.parse(record.expiresAt) - Date.now());
    }, 1000);
    return () => window.clearInterval(interval);
  }, [record]);

  const handleCopy = async () => {
    if (!record) return;
    try {
      await navigator.clipboard.writeText(record.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked.
    }
  };

  if (supabaseReady && !cloudUser) {
    return null;
  }

  const isExpired = remainingMs <= 0;

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <Link
        href="/child"
        className="inline-flex min-h-11 items-center gap-2 rounded-2xl px-4 text-sm font-semibold text-[#3D4852] neu-btn-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C63FF]"
      >
        <ArrowLeft className="h-4 w-4" />
        {t.link.backToChild}
      </Link>

      <NeuCard padding="lg" className="space-y-8 text-center">
        <div className="space-y-2">
          {child && (
            <span className="inline-flex items-center rounded-full px-3.5 py-1.5 text-xs font-bold text-[#6C63FF] neu-inset-sm">
              {child.displayName} ·{" "}
              {child.schoolYear === 1 ? t.landing.std1Label : t.landing.std5Label}
            </span>
          )}
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#3D4852]">
            {t.link.childTitle}
          </h1>
          <p className="mx-auto max-w-md text-sm text-[#6B7280] md:text-base">
            {t.link.childSubtitle}
          </p>
        </div>

        {/* QR Code inside extruded frame */}
        <div className="flex justify-center">
          <div className="rounded-[28px] p-6 neu-inset-deep">
            <div className="rounded-2xl p-4 neu-extruded-sm">
              {record ? (
                <QRCodeSVG
                  value={`acu-link:${record.code}`}
                  size={168}
                  bgColor="#E0E5EC"
                  fgColor="#3D4852"
                  level="M"
                />
              ) : (
                <div className="h-[168px] w-[168px]" />
              )}
            </div>
          </div>
        </div>

        {/* 6-digit PIN */}
        <div className="mx-auto max-w-sm rounded-[24px] px-4 py-4 neu-inset-deep sm:px-6 sm:py-5">
          <p className="font-display text-3xl font-extrabold tracking-[0.22em] text-[#6C63FF] sm:text-5xl sm:tracking-[0.35em]">
            {record?.code ?? "------"}
          </p>
        </div>

        {/* Expiry Countdown */}
        <div className="flex items-center justify-center gap-2 text-sm font-semibold">
          <Timer
            className={`h-4 w-4 ${isExpired ? "text-[#6B7280]" : "text-[#38B2AC]"}`}
          />
          <span className={isExpired ? "text-[#6B7280]" : "text-[#3D4852]"}>
            {isExpired
              ? t.link.expired
              : `${t.link.expiresIn} ${formatRemaining(remainingMs)}`}
          </span>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap justify-center gap-4">
          <NeuButton variant="primary" onClick={handleCopy} disabled={!record}>
            {copied ? (
              <>
                <Check className="h-4 w-4" />
                {t.link.copied}
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                {t.link.copyCode}
              </>
            )}
          </NeuButton>
          <NeuButton variant="secondary" onClick={() => void generateCode()}>
            <RefreshCw className="h-4 w-4" />
            {t.link.generateNew}
          </NeuButton>
        </div>

        {/* 3-step instructions */}
        <div className="rounded-[24px] p-5 text-left neu-inset space-y-2.5 text-sm text-[#3D4852]">
          <p>
            <strong className="text-[#6C63FF]">1.</strong> {t.link.step1}
          </p>
          <p>
            <strong className="text-[#6C63FF]">2.</strong> {t.link.step2}
          </p>
          <p>
            <strong className="text-[#6C63FF]">3.</strong> {t.link.step3}
          </p>
        </div>
      </NeuCard>
    </div>
  );
}

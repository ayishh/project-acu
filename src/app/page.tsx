"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  Gift,
  Languages,
  QrCode,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { NeuCard } from "@/components/ui/NeuCard";
import { NeuButton } from "@/components/ui/NeuButton";
import { NeuIconWell } from "@/components/ui/NeuIconWell";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { useDemoStore } from "@/lib/demo/store";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export default function HomePage() {
  const { t } = useLanguage();
  const router = useRouter();
  const { state, cloudUser, cloudLoading, setActiveChild } = useDemoStore();
  const supabaseReady = isSupabaseConfigured();

  useEffect(() => {
    if (cloudUser?.role === "child") {
      router.replace("/child");
    } else if (cloudUser?.role === "parent") {
      router.replace("/parent");
    }
  }, [cloudUser, router]);

  if (cloudUser || (supabaseReady && cloudLoading)) {
    return null;
  }

  // Promotional Landing Page when Supabase Auth is configured (no live demo access while signed out)
  if (supabaseReady) {
    return (
      <div className="space-y-14 md:space-y-20">
        {/* Hero Section */}
        <section className="relative overflow-hidden py-2 md:py-10">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold tracking-wide text-[#6C63FF] neu-inset-sm">
                <Sparkles className="h-4 w-4" />
                {t.landing.badge}
              </span>

              <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight text-[#3D4852] sm:text-5xl">
                {t.landing.title}
              </h1>

              <p className="max-w-xl text-sm leading-relaxed text-[#6B7280] sm:text-base md:text-lg">
                {t.landing.subtitle}
              </p>

              <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap sm:gap-4">
                <Link href="/login?mode=signup" className="w-full sm:w-auto">
                  <NeuButton variant="primary" size="lg" className="w-full sm:w-auto">
                    {t.landing.ctaStart}
                    <ArrowRight className="h-5 w-5" />
                  </NeuButton>
                </Link>
                <Link href="/login" className="w-full sm:w-auto">
                  <NeuButton variant="secondary" size="lg" className="w-full sm:w-auto">
                    {t.auth.signIn}
                  </NeuButton>
                </Link>
              </div>
            </div>

            {/* Concentric tactile circles (Extruded -> Inset -> Extruded) */}
            <div className="flex items-center justify-center lg:col-span-5">
              <div className="relative flex h-52 w-52 max-w-md items-center justify-center rounded-full neu-extruded sm:h-64 sm:w-64 animate-float-slow">
                <div className="flex h-36 w-36 items-center justify-center rounded-full neu-inset-deep sm:h-48 sm:w-48">
                  <div className="flex h-24 w-24 flex-col items-center justify-center rounded-full neu-extruded transition-transform duration-500 hover:scale-105 hover:rotate-3 sm:h-28 sm:w-28">
                    <span className="font-display text-2xl font-extrabold text-[#6C63FF] sm:text-3xl">
                      10
                    </span>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                      {t.landing.qPerDay}
                    </span>
                  </div>
                </div>
                <span className="absolute -top-2 right-5 inline-flex h-10 w-10 items-center justify-center rounded-2xl neu-extruded-sm text-[#38B2AC] animate-float sm:h-12 sm:w-12">
                  <Gift className="h-5 w-5 sm:h-6 sm:w-6" />
                </span>
                <span className="absolute bottom-1 left-3 inline-flex h-10 w-10 items-center justify-center rounded-2xl neu-extruded-sm text-[#6C63FF] sm:h-12 sm:w-12">
                  <QrCode className="h-5 w-5 sm:h-6 sm:w-6" />
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Feature Highlights (Promotional Showcase Only) */}
        <section className="space-y-6">
          <h2 className="font-display text-2xl font-bold tracking-tight text-[#3D4852] md:text-3xl">
            {t.landing.featuresHeading}
          </h2>

          <div className="grid gap-6 md:grid-cols-3 md:gap-8">
            <NeuCard className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <NeuIconWell>
                  <BookOpen className="h-7 w-7 text-[#6C63FF]" />
                </NeuIconWell>
                <span className="rounded-full px-3 py-1 text-xs font-bold text-[#6C63FF] neu-inset-sm">
                  {t.landing.feat1Tag}
                </span>
              </div>
              <div className="space-y-2">
                <h3 className="font-display text-xl font-bold text-[#3D4852]">
                  {t.landing.feat1Title}
                </h3>
                <p className="text-sm leading-relaxed text-[#6B7280]">
                  {t.landing.feat1Desc}
                </p>
              </div>
            </NeuCard>

            <NeuCard className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <NeuIconWell>
                  <Languages className="h-7 w-7 text-[#38B2AC]" />
                </NeuIconWell>
                <span className="rounded-full px-3 py-1 text-xs font-bold text-[#38B2AC] neu-inset-sm">
                  {t.landing.feat2Tag}
                </span>
              </div>
              <div className="space-y-2">
                <h3 className="font-display text-xl font-bold text-[#3D4852]">
                  {t.landing.feat2Title}
                </h3>
                <p className="text-sm leading-relaxed text-[#6B7280]">
                  {t.landing.feat2Desc}
                </p>
              </div>
            </NeuCard>

            <NeuCard className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <NeuIconWell>
                  <ShieldCheck className="h-7 w-7 text-[#6C63FF]" />
                </NeuIconWell>
                <span className="rounded-full px-3 py-1 text-xs font-bold text-[#6B7280] neu-inset-sm">
                  {t.landing.feat3Tag}
                </span>
              </div>
              <div className="space-y-2">
                <h3 className="font-display text-xl font-bold text-[#3D4852]">
                  {t.landing.feat3Title}
                </h3>
                <p className="text-sm leading-relaxed text-[#6B7280]">
                  {t.landing.feat3Desc}
                </p>
              </div>
            </NeuCard>
          </div>
        </section>

        {/* How It Works (3-Step Strip) */}
        <section className="space-y-6">
          <h2 className="font-display text-2xl font-bold tracking-tight text-[#3D4852] md:text-3xl">
            {t.landing.howItWorksTitle}
          </h2>

          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                num: "1",
                title: t.landing.howStep1Title,
                desc: t.landing.howStep1Desc,
                color: "bg-[#6C63FF]",
              },
              {
                num: "2",
                title: t.landing.howStep2Title,
                desc: t.landing.howStep2Desc,
                color: "bg-[#38B2AC]",
              },
              {
                num: "3",
                title: t.landing.howStep3Title,
                desc: t.landing.howStep3Desc,
                color: "bg-[#6C63FF]",
              },
            ].map((step) => (
              <NeuCard key={step.num} variant="inset" className="flex items-start gap-4">
                <span
                  className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${step.color} font-display text-base font-extrabold text-white shadow-[4px_4px_8px_rgb(163_177_198_/_0.5),-3px_-3px_7px_rgb(255_255_255_/_0.45)]`}
                >
                  {step.num}
                </span>
                <div className="space-y-1">
                  <h3 className="font-display text-base font-bold text-[#3D4852]">
                    {step.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#6B7280]">
                    {step.desc}
                  </p>
                </div>
              </NeuCard>
            ))}
          </div>
        </section>

        {/* Final Sign-Up CTA */}
        <section>
          <NeuCard padding="lg" className="text-center space-y-5">
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#3D4852] md:text-3xl">
              {t.landing.bottomCtaTitle}
            </h2>
            <p className="mx-auto max-w-xl text-sm leading-relaxed text-[#6B7280] md:text-base">
              {t.landing.bottomCtaBody}
            </p>
            <div className="flex flex-col items-center justify-center gap-3 pt-1 sm:flex-row">
              <Link href="/login?mode=signup" className="w-full sm:w-auto">
                <NeuButton variant="primary" size="lg" className="w-full sm:w-auto">
                  {t.landing.bottomCtaBtn}
                  <ArrowRight className="h-5 w-5" />
                </NeuButton>
              </Link>
              <Link href="/login" className="w-full sm:w-auto">
                <NeuButton variant="secondary" size="lg" className="w-full sm:w-auto">
                  {t.auth.signIn}
                </NeuButton>
              </Link>
            </div>
          </NeuCard>
        </section>
      </div>
    );
  }

  // Local Demo Mode (only when Supabase env vars are NOT configured)
  const naddine = state.children.find((c) => c.id === "child-naddine");
  const adam = state.children.find((c) => c.id === "child-adam");
  const hana = state.children.find((c) => c.id === "child-hana");

  return (
    <div className="space-y-12 md:space-y-16">
      {/* Hero Section with concentric neumorphic art */}
      <section className="relative overflow-hidden py-2 md:py-8">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold tracking-wide text-[#6C63FF] neu-inset-sm">
              <Sparkles className="h-4 w-4" />
              {t.landing.badge}
            </span>

            <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight text-[#3D4852] sm:text-5xl">
              {t.landing.title}
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-[#6B7280] sm:text-base md:text-lg">
              {t.landing.subtitle}
            </p>

            <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap sm:gap-4">
              <Link href="/child?child=child-naddine" className="w-full sm:w-auto">
                <NeuButton
                  variant="primary"
                  size="lg"
                  className="w-full sm:w-auto"
                  onClick={() => setActiveChild("child-naddine")}
                >
                  {t.landing.openChild}
                  <ArrowRight className="h-5 w-5" />
                </NeuButton>
              </Link>
              <Link href="/parent" className="w-full sm:w-auto">
                <NeuButton
                  variant="secondary"
                  size="lg"
                  className="w-full sm:w-auto"
                >
                  {t.landing.openParent}
                </NeuButton>
              </Link>
            </div>
          </div>

          <div className="flex items-center justify-center lg:col-span-5">
            <div className="relative flex h-48 w-48 max-w-md items-center justify-center rounded-full neu-extruded sm:h-60 sm:w-60 animate-float-slow">
              <div className="flex h-36 w-36 items-center justify-center rounded-full neu-inset-deep sm:h-44 sm:w-44">
                <div className="flex h-24 w-24 flex-col items-center justify-center rounded-full neu-extruded transition-transform duration-500 hover:scale-105 hover:rotate-3 sm:h-28 sm:w-28">
                  <span className="font-display text-2xl font-extrabold text-[#6C63FF] sm:text-3xl">
                    10
                  </span>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                    {t.landing.qPerDay}
                  </span>
                </div>
              </div>
              <span className="absolute -top-2 right-5 inline-flex h-10 w-10 items-center justify-center rounded-2xl neu-extruded-sm text-[#38B2AC] animate-float sm:h-12 sm:w-12">
                <Gift className="h-5 w-5 sm:h-6 sm:w-6" />
              </span>
              <span className="absolute bottom-1 left-3 inline-flex h-10 w-10 items-center justify-center rounded-2xl neu-extruded-sm text-[#6C63FF] sm:h-12 sm:w-12">
                <QrCode className="h-5 w-5 sm:h-6 sm:w-6" />
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Role Cards */}
      <section className="space-y-6">
        <h2 className="font-display text-2xl font-bold tracking-tight text-[#3D4852] md:text-3xl">
          {t.landing.chooseRole}
        </h2>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {naddine && (
            <NeuCard hoverLift className="flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <NeuIconWell>
                    <BookOpen className="h-7 w-7 text-[#6C63FF]" />
                  </NeuIconWell>
                  <span className="rounded-full px-3 py-1 text-xs font-bold text-[#6C63FF] neu-inset-sm">
                    {t.landing.std5Label}
                  </span>
                </div>
                <div>
                  <h3 className="font-display text-2xl font-bold text-[#3D4852]">
                    {naddine.displayName}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#6B7280]">
                    {t.landing.childCardDesc}
                  </p>
                </div>
              </div>
              <Link href="/child?child=child-naddine" className="w-full">
                <NeuButton
                  variant="primary"
                  className="w-full"
                  onClick={() => setActiveChild("child-naddine")}
                >
                  {t.landing.openChild}
                  <ArrowRight className="h-4 w-4" />
                </NeuButton>
              </Link>
            </NeuCard>
          )}

          {adam && (
            <NeuCard hoverLift className="flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <NeuIconWell>
                    <Sparkles className="h-7 w-7 text-[#38B2AC]" />
                  </NeuIconWell>
                  <span className="rounded-full px-3 py-1 text-xs font-bold text-[#38B2AC] neu-inset-sm">
                    {t.landing.std1Label}
                  </span>
                </div>
                <div>
                  <h3 className="font-display text-2xl font-bold text-[#3D4852]">
                    {adam.displayName}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#6B7280]">
                    {t.landing.childCardDesc}
                  </p>
                </div>
              </div>
              <Link href="/child?child=child-adam" className="w-full">
                <NeuButton
                  variant="teal"
                  className="w-full"
                  onClick={() => setActiveChild("child-adam")}
                >
                  {t.landing.openChild}
                  <ArrowRight className="h-4 w-4" />
                </NeuButton>
              </Link>
            </NeuCard>
          )}

          <NeuCard hoverLift className="flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <NeuIconWell>
                  <ShieldCheck className="h-7 w-7 text-[#6C63FF]" />
                </NeuIconWell>
                <span className="rounded-full px-3 py-1 text-xs font-bold text-[#6B7280] neu-inset-sm">
                  {state.children.filter((c) => c.linkedToParent).length} {t.landing.linkedCount}
                </span>
              </div>
              <div>
                <h3 className="font-display text-2xl font-bold text-[#3D4852]">
                  {t.landing.parentCardTitle}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#6B7280]">
                  {t.landing.parentCardDesc}
                </p>
              </div>
            </div>
            <Link href="/parent" className="w-full">
              <NeuButton variant="secondary" className="w-full">
                {t.landing.openParent}
                <ArrowRight className="h-4 w-4" />
              </NeuButton>
            </Link>
          </NeuCard>
        </div>
      </section>

      {/* Pairing Flow Info + Test with Hana */}
      <section className="grid gap-8 lg:grid-cols-12">
        <NeuCard variant="inset" className="lg:col-span-7 flex items-start gap-5">
          <NeuIconWell size="md">
            <Users className="h-6 w-6 text-[#6C63FF]" />
          </NeuIconWell>
          <div className="space-y-2">
            <h3 className="font-display text-xl font-bold text-[#3D4852]">
              {t.landing.pairingNoteTitle}
            </h3>
            <p className="text-sm leading-relaxed text-[#6B7280]">
              {t.landing.pairingNoteBody}
            </p>
          </div>
        </NeuCard>

        {hana && (
          <NeuCard className="lg:col-span-5 flex flex-col justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-lg font-bold text-[#3D4852]">
                  {t.landing.unlinkedTitle}
                </h3>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold neu-inset-sm ${
                    hana.linkedToParent ? "text-[#38B2AC]" : "text-[#6C63FF]"
                  }`}
                >
                  {hana.linkedToParent
                    ? t.child.linkedBadge
                    : t.child.notLinkedBadge}
                </span>
              </div>
              <p className="text-sm text-[#6B7280]">{t.landing.unlinkedDesc}</p>
            </div>
            <Link href="/child?child=child-hana">
              <NeuButton
                variant="secondary"
                size="sm"
                onClick={() => setActiveChild("child-hana")}
              >
                <QrCode className="h-4 w-4 text-[#6C63FF]" />
                {t.landing.openHana}
              </NeuButton>
            </Link>
          </NeuCard>
        )}
      </section>
    </div>
  );
}

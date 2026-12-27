"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Database, LogIn, ShieldCheck, Sparkles, UserPlus } from "lucide-react";
import { NeuCard } from "@/components/ui/NeuCard";
import { NeuButton } from "@/components/ui/NeuButton";
import { NeuInput } from "@/components/ui/NeuInput";
import { NeuIconWell } from "@/components/ui/NeuIconWell";
import { useDemoStore } from "@/lib/demo/store";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/client";
import type { SchoolYear, UserRole } from "@/types";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useLanguage();
  const { cloudUser, refreshCloudState } = useDemoStore();
  const configured = isSupabaseConfigured();

  const initialMode = searchParams.get("mode") === "signup" ? "signup" : "signin";
  const [mode, setMode] = useState<"signin" | "signup">(initialMode);
  const [role, setRole] = useState<UserRole>("parent");
  const [schoolYear, setSchoolYear] = useState<SchoolYear>(5);
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const requested = searchParams.get("mode");
    if (requested === "signup") setMode("signup");
    else if (requested === "signin") setMode("signin");
  }, [searchParams]);

  useEffect(() => {
    if (cloudUser) {
      router.replace(cloudUser.role === "child" ? "/child" : "/parent");
    }
  }, [cloudUser, router]);

  if (cloudUser) {
    return null;
  }

  if (!configured) {
    return (
      <div className="mx-auto max-w-2xl py-6">
        <NeuCard padding="lg" className="space-y-6 text-center">
          <NeuIconWell size="lg" className="mx-auto">
            <Sparkles className="h-8 w-8 text-[#6C63FF]" />
          </NeuIconWell>
          <div className="space-y-2">
            <h1 className="font-display text-3xl font-extrabold text-[#3D4852]">
              {t.auth.demoTitle}
            </h1>
            <p className="mx-auto max-w-lg text-sm leading-relaxed text-[#6B7280]">
              Supabase cloud keys are not set yet. Copy{" "}
              <code className="rounded-lg px-2 py-0.5 font-mono text-xs text-[#3D4852] neu-inset-sm">
                .env.example
              </code>{" "}
              to{" "}
              <code className="rounded-lg px-2 py-0.5 font-mono text-xs text-[#3D4852] neu-inset-sm">
                .env.local
              </code>
              , add your Supabase URL and publishable key, and run the SQL
              migrations in{" "}
              <code className="rounded-lg px-2 py-0.5 font-mono text-xs text-[#3D4852] neu-inset-sm">
                supabase/migrations/
              </code>{" "}
              to enable multi-device sign-in.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-4 pt-2">
            <Link href="/child">
              <NeuButton variant="primary">
                {t.auth.demoOpenChild}
                <ArrowRight className="h-4 w-4" />
              </NeuButton>
            </Link>
            <Link href="/parent">
              <NeuButton variant="secondary">{t.auth.demoOpenParent}</NeuButton>
            </Link>
          </div>
        </NeuCard>
      </div>
    );
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setBusy(true);

    try {
      const supabase = createClient();
      if (!supabase) {
        setError(t.auth.supabaseUnavailable);
        return;
      }

      if (mode === "signin") {
        const { data, error: signInErr } =
          await supabase.auth.signInWithPassword({ email, password });
        if (signInErr) {
          setError(signInErr.message);
          return;
        }
        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", data.user.id)
          .maybeSingle();

        await refreshCloudState();
        router.push(profile?.role === "child" ? "/child" : "/parent");
        return;
      }

      const { data, error: signUpErr } = await supabase.auth.signUp({
        email,
        password,
      });
      if (signUpErr) {
        setError(signUpErr.message);
        return;
      }

      if (data.user) {
        await supabase.from("profiles").insert({
          id: data.user.id,
          role,
          display_name: displayName.trim() || (role === "parent" ? "Parent" : "Student"),
          preferred_lang: "en",
        });

        if (role === "child") {
          await supabase.from("child_settings").insert({
            child_id: data.user.id,
            school_year: schoolYear,
            active_nodes: schoolYear === 1 ? ["Y1-1.1", "Y1-2.1"] : ["Y5-1.1", "Y5-2.1"],
          });
        }
      }

      if (data.session) {
        await refreshCloudState();
        router.push(role === "child" ? "/child" : "/parent");
        return;
      }

      setMessage(t.auth.accountCreatedNotice);
      setMode("signin");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg py-6">
      <NeuCard padding="lg" className="space-y-6">
        <div className="flex items-center gap-4">
          <NeuIconWell>
            <Database className="h-6 w-6 text-[#38B2AC]" />
          </NeuIconWell>
          <div>
            <h1 className="font-display text-2xl font-extrabold text-[#3D4852]">
              {mode === "signin" ? t.auth.signIn : t.auth.createAccount}
            </h1>
            <p className="text-xs text-[#6B7280]">{t.auth.subtitle}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 rounded-2xl p-1.5 neu-inset-sm">
          <button
            type="button"
            onClick={() => setMode("signin")}
            className={`min-h-11 rounded-xl text-sm font-bold transition-all cursor-pointer ${
              mode === "signin"
                ? "bg-[#6C63FF] text-white"
                : "text-[#6B7280] hover:text-[#3D4852]"
            }`}
          >
            {t.auth.signIn}
          </button>
          <button
            type="button"
            onClick={() => setMode("signup")}
            className={`min-h-11 rounded-xl text-sm font-bold transition-all cursor-pointer ${
              mode === "signup"
                ? "bg-[#6C63FF] text-white"
                : "text-[#6B7280] hover:text-[#3D4852]"
            }`}
          >
            {t.auth.signUp}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "signup" && (
            <>
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-[#6B7280]">
                  {t.auth.displayName}
                </label>
                <NeuInput
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder={t.auth.displayNamePlaceholder}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole("parent")}
                  className={`min-h-12 flex items-center justify-center gap-2 rounded-2xl text-sm font-bold cursor-pointer ${
                    role === "parent"
                      ? "neu-inset-sm text-[#6C63FF]"
                      : "neu-btn-secondary text-[#3D4852]"
                  }`}
                >
                  <ShieldCheck className="h-4 w-4" />
                  {t.auth.roleParent}
                </button>
                <button
                  type="button"
                  onClick={() => setRole("child")}
                  className={`min-h-12 flex items-center justify-center gap-2 rounded-2xl text-sm font-bold cursor-pointer ${
                    role === "child"
                      ? "neu-inset-sm text-[#38B2AC]"
                      : "neu-btn-secondary text-[#3D4852]"
                  }`}
                >
                  <UserPlus className="h-4 w-4" />
                  {t.auth.roleChild}
                </button>
              </div>

              {role === "child" && (
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setSchoolYear(1)}
                    className={`min-h-11 rounded-2xl text-xs font-bold cursor-pointer ${
                      schoolYear === 1
                        ? "neu-inset-sm text-[#38B2AC]"
                        : "neu-btn-secondary text-[#3D4852]"
                    }`}
                  >
                    {t.auth.std1Option}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSchoolYear(5)}
                    className={`min-h-11 rounded-2xl text-xs font-bold cursor-pointer ${
                      schoolYear === 5
                        ? "neu-inset-sm text-[#6C63FF]"
                        : "neu-btn-secondary text-[#3D4852]"
                    }`}
                  >
                    {t.auth.std5Option}
                  </button>
                </div>
              )}
            </>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-[#6B7280]">
              {t.auth.email}
            </label>
            <NeuInput
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t.auth.emailPlaceholder}
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-[#6B7280]">
              {t.auth.password}
            </label>
            <NeuInput
              type="password"
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t.auth.passwordPlaceholder}
              required
            />
          </div>

          {error && (
            <p className="rounded-2xl px-4 py-3 text-xs font-semibold text-[#6C63FF] neu-inset-sm">
              {error}
            </p>
          )}
          {message && (
            <p className="rounded-2xl px-4 py-3 text-xs font-semibold text-[#38B2AC] neu-inset-sm">
              {message}
            </p>
          )}

          <NeuButton
            type="submit"
            variant="primary"
            size="lg"
            className="w-full"
            disabled={busy}
          >
            <LogIn className="h-5 w-5" />
            {busy
              ? t.auth.pleaseWait
              : mode === "signin"
              ? t.auth.signIn
              : t.auth.createAccount}
          </NeuButton>
        </form>
      </NeuCard>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="py-16 text-center text-sm font-semibold text-[#6B7280]">
          ...
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}

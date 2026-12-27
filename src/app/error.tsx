"use client";

import Link from "next/link";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";
import { NeuCard } from "@/components/ui/NeuCard";
import { NeuButton } from "@/components/ui/NeuButton";
import { NeuIconWell } from "@/components/ui/NeuIconWell";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-xl py-12">
      <NeuCard padding="lg" className="space-y-6 text-center">
        <NeuIconWell size="lg" className="mx-auto">
          <AlertTriangle className="h-8 w-8 text-[#6C63FF]" />
        </NeuIconWell>
        <div className="space-y-2">
          <h1 className="font-display text-2xl font-extrabold text-[#3D4852]">
            Something went wrong
          </h1>
          <p className="text-sm text-[#6B7280]">
            Berlaku ralat sementara. Please try again.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <NeuButton variant="primary" onClick={reset}>
            <RotateCcw className="h-4 w-4" />
            Try Again
          </NeuButton>
          <Link href="/">
            <NeuButton variant="secondary">
              <Home className="h-4 w-4" />
              Back to Home
            </NeuButton>
          </Link>
        </div>
      </NeuCard>
    </div>
  );
}

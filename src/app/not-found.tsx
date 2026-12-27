import Link from "next/link";
import { Compass, Home } from "lucide-react";
import { NeuCard } from "@/components/ui/NeuCard";
import { NeuButton } from "@/components/ui/NeuButton";
import { NeuIconWell } from "@/components/ui/NeuIconWell";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl py-12">
      <NeuCard padding="lg" className="space-y-6 text-center">
        <NeuIconWell size="lg" className="mx-auto">
          <Compass className="h-8 w-8 text-[#6C63FF]" />
        </NeuIconWell>
        <div className="space-y-2">
          <h1 className="font-display text-4xl font-extrabold text-[#3D4852]">
            404
          </h1>
          <p className="text-sm text-[#6B7280]">
            Page not found / Halaman tidak dijumpai.
          </p>
        </div>
        <Link href="/">
          <NeuButton variant="primary">
            <Home className="h-4 w-4" />
            Back to Home / Utama
          </NeuButton>
        </Link>
      </NeuCard>
    </div>
  );
}

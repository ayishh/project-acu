import type { LinkCodeRecord } from "@/types";

export const LINK_CODE_TTL_MS = 15 * 60 * 1000;

export function generateSixDigitCode(): string {
  const num = Math.floor(Math.random() * 1_000_000);
  return num.toString().padStart(6, "0");
}

export function createLinkCodeRecord(
  childId: string,
  now: Date = new Date()
): LinkCodeRecord {
  return {
    code: generateSixDigitCode(),
    childId,
    expiresAt: new Date(now.getTime() + LINK_CODE_TTL_MS).toISOString(),
    usedAt: null,
  };
}

export type LinkValidationResult =
  | { ok: true }
  | { ok: false; reason: "invalid" | "expired" | "used" };

export function validateLinkCode(
  record: LinkCodeRecord | null | undefined,
  inputCode: string,
  now: Date = new Date()
): LinkValidationResult {
  const normalized = inputCode.trim();
  if (!record || !/^\d{6}$/.test(normalized) || record.code !== normalized) {
    return { ok: false, reason: "invalid" };
  }

  if (record.usedAt !== null) {
    return { ok: false, reason: "used" };
  }

  const expiresMs = Date.parse(record.expiresAt);
  if (Number.isNaN(expiresMs) || now.getTime() > expiresMs) {
    return { ok: false, reason: "expired" };
  }

  return { ok: true };
}

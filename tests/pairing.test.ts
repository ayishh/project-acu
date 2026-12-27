import { describe, expect, it } from "vitest";
import {
  LINK_CODE_TTL_MS,
  createLinkCodeRecord,
  generateSixDigitCode,
  validateLinkCode,
} from "@/lib/pairing/codes";

describe("Pairing Codes", () => {
  it("always generates 6 numeric digits", () => {
    for (let i = 0; i < 200; i += 1) {
      const code = generateSixDigitCode();
      expect(code).toMatch(/^\d{6}$/);
    }
  });

  it("accepts a matching unused code within 15 minutes", () => {
    const now = new Date("2026-12-26T10:00:00.000Z");
    const record = createLinkCodeRecord("child-1", now);

    const checkTime = new Date(now.getTime() + LINK_CODE_TTL_MS - 1000);
    expect(validateLinkCode(record, record.code, checkTime)).toEqual({ ok: true });
  });

  it("rejects wrong or malformed codes", () => {
    const now = new Date("2026-12-26T10:00:00.000Z");
    const record = createLinkCodeRecord("child-1", now);

    expect(validateLinkCode(record, "000000" === record.code ? "111111" : "000000", now)).toEqual({
      ok: false,
      reason: "invalid",
    });
    expect(validateLinkCode(record, "12ab56", now)).toEqual({
      ok: false,
      reason: "invalid",
    });
    expect(validateLinkCode(null, record.code, now)).toEqual({
      ok: false,
      reason: "invalid",
    });
  });

  it("rejects expired codes after 15 minutes", () => {
    const now = new Date("2026-12-26T10:00:00.000Z");
    const record = createLinkCodeRecord("child-1", now);

    const afterExpiry = new Date(now.getTime() + LINK_CODE_TTL_MS + 1);
    expect(validateLinkCode(record, record.code, afterExpiry)).toEqual({
      ok: false,
      reason: "expired",
    });
  });

  it("rejects already-used codes", () => {
    const now = new Date("2026-12-26T10:00:00.000Z");
    const record = {
      ...createLinkCodeRecord("child-1", now),
      usedAt: now.toISOString(),
    };

    expect(validateLinkCode(record, record.code, now)).toEqual({
      ok: false,
      reason: "used",
    });
  });
});

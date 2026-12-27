export function randInt(min: number, max: number): number {
  const low = Math.ceil(Math.min(min, max));
  const high = Math.floor(Math.max(min, max));
  return Math.floor(Math.random() * (high - low + 1)) + low;
}

export function pick<T>(items: readonly T[]): T {
  return items[randInt(0, items.length - 1)];
}

export function shuffle<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.trunc(a));
  let y = Math.abs(Math.trunc(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function simplifyFraction(
  num: number,
  den: number
): { num: number; den: number } {
  if (den === 0) throw new Error("Denominator cannot be zero");
  const sign = den < 0 ? -1 : 1;
  const n = num * sign;
  const d = Math.abs(den);
  const g = gcd(n, d);
  return { num: n / g, den: d / g };
}

export function formatFraction(num: number, den: number): string {
  const { num: n, den: d } = simplifyFraction(num, den);
  if (n === 0) return "0";
  if (d === 1) return String(n);
  if (Math.abs(n) > d) {
    const whole = Math.trunc(n / d);
    const rem = Math.abs(n % d);
    return rem === 0 ? String(whole) : `${whole} ${rem}/${d}`;
  }
  return `${n}/${d}`;
}

export function roundDecimal(value: number, places: number): number {
  const factor = 10 ** places;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

export function formatDecimal(value: number, maxPlaces = 3): string {
  const rounded = roundDecimal(value, maxPlaces);
  if (Object.is(rounded, -0)) return "0";
  return rounded.toFixed(maxPlaces).replace(/\.?0+$/, "");
}

export function formatNumber(n: number): string {
  return Math.trunc(n).toLocaleString("en-US");
}

export function formatRM(sen: number, includeSen?: boolean): string {
  const rounded = Math.round(sen);
  const ringgit = Math.floor(Math.abs(rounded) / 100);
  const remSen = Math.abs(rounded) % 100;
  const sign = rounded < 0 ? "-" : "";
  if (includeSen === false && remSen === 0) {
    return `${sign}RM${ringgit.toLocaleString("en-US")}`;
  }
  if (includeSen === true || remSen !== 0) {
    return `${sign}RM${ringgit.toLocaleString("en-US")}.${remSen
      .toString()
      .padStart(2, "0")}`;
  }
  return `${sign}RM${ringgit.toLocaleString("en-US")}`;
}

let questionCounter = 0;

export function makeQuestionId(nodeCode: string): string {
  questionCounter += 1;
  const stamp = Date.now().toString(36);
  const rand = Math.floor(Math.random() * 1e6).toString(36);
  return `${nodeCode}-${stamp}-${questionCounter.toString(36)}-${rand}`;
}

export function buildUniqueOptions(
  correct: string,
  distractors: string[],
  fallbackGen: (attempt: number) => string
): string[] {
  const target = correct.trim();
  const seen = new Set<string>([target]);
  const chosen: string[] = [target];

  for (const raw of distractors) {
    if (chosen.length === 4) break;
    const candidate = raw.trim();
    if (candidate.length > 0 && !seen.has(candidate)) {
      seen.add(candidate);
      chosen.push(candidate);
    }
  }

  let attempt = 1;
  while (chosen.length < 4 && attempt <= 200) {
    const candidate = fallbackGen(attempt).trim();
    if (candidate.length > 0 && !seen.has(candidate)) {
      seen.add(candidate);
      chosen.push(candidate);
    }
    attempt += 1;
  }

  let extra = 1;
  while (chosen.length < 4) {
    const candidate = `${target} (${extra})`;
    if (!seen.has(candidate)) {
      seen.add(candidate);
      chosen.push(candidate);
    }
    extra += 1;
  }

  return shuffle(chosen);
}

export const PRIMES_UNDER_100: readonly number[] = [
  2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71,
  73, 79, 83, 89, 97,
];

const PRIME_SET = new Set<number>(PRIMES_UNDER_100);

export const COMPOSITES_UNDER_100: readonly number[] = Array.from(
  { length: 97 },
  (_, idx) => idx + 4
).filter((n) => !PRIME_SET.has(n));

export function isPrime(n: number): boolean {
  if (n < 2 || !Number.isInteger(n)) return false;
  if (n === 2) return true;
  if (n % 2 === 0) return false;
  for (let i = 3; i * i <= n; i += 2) {
    if (n % i === 0) return false;
  }
  return true;
}

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

import type { DifficultyTier, GeneratedQuestion } from "@/types";
import { buildUniqueOptions, formatRM, makeQuestionId, pick, randInt } from "../utils";

export function generateYear5Unit3(
  nodeCode: string,
  tier: DifficultyTier
): GeneratedQuestion {
  // Y5-3.1: Basic ops with money (integer sen to avoid float drift)
  if (nodeCode === "Y5-3.1") {
    const isAdd = randInt(0, 1) === 0;
    const aSen = randInt(12500, 350000) * 10; // up to RM35,000
    const bSen = randInt(5000, 200000) * 10;
    if (isAdd) {
      const sum = aSen + bSen;
      const correct = formatRM(sum, true);
      return {
        id: makeQuestionId(nodeCode),
        nodeCode,
        tier,
        prompt: {
          en: `Calculate: ${formatRM(aSen, true)} + ${formatRM(bSen, true)}`,
          bm: `Hitung: ${formatRM(aSen, true)} + ${formatRM(bSen, true)}`,
        },
        inputType: "mcq",
        options: buildUniqueOptions(
          correct,
          [formatRM(sum + 10000, true), formatRM(sum - 10000, true), formatRM(sum + 1000, true)],
          (i) => formatRM(sum + i * 500, true)
        ),
        correctAnswer: correct,
        steps: {
          en: [`Align the decimal points and add Ringgit and sen.`, `Total = ${correct}.`],
          bm: [`Susun titik perpuluhan dalam satu lajur, kemudian tambah Ringgit dan sen.`, `Jumlah = ${correct}.`],
        },
      };
    }

    const high = Math.max(aSen, bSen);
    const low = Math.min(aSen, bSen);
    const diff = high - low;
    const correct = formatRM(diff, true);
    return {
      id: makeQuestionId(nodeCode),
      nodeCode,
      tier,
      prompt: {
        en: `Calculate: ${formatRM(high, true)} - ${formatRM(low, true)}`,
        bm: `Hitung: ${formatRM(high, true)} - ${formatRM(low, true)}`,
      },
      inputType: "mcq",
      options: buildUniqueOptions(
        correct,
        [formatRM(diff + 10000, true), formatRM(Math.max(0, diff - 10000), true), formatRM(diff + 100, true)],
        (i) => formatRM(diff + i * 500, true)
      ),
      correctAnswer: correct,
      steps: {
        en: [`Align the decimal points and subtract.`, `Difference = ${correct}.`],
        bm: [`Susun titik perpuluhan dalam satu lajur, kemudian tolak.`, `Beza = ${correct}.`],
      },
    };
  }

  // Y5-3.2: Mixed operations with money
  if (nodeCode === "Y5-3.2") {
    const baseRM = randInt(50, 500);
    const unitRM = randInt(12, 45);
    const qty = randInt(3, 9);
    const totalSen = (baseRM + unitRM * qty) * 100;
    const wrongSen = (baseRM + unitRM) * qty * 100;
    const correct = formatRM(totalSen, false);
    return {
      id: makeQuestionId(nodeCode),
      nodeCode,
      tier,
      prompt: {
        en: `Calculate: RM${baseRM} + RM${unitRM} × ${qty}`,
        bm: `Hitung: RM${baseRM} + RM${unitRM} × ${qty}`,
      },
      inputType: "mcq",
      options: buildUniqueOptions(
        correct,
        [formatRM(wrongSen, false), formatRM(totalSen + unitRM * 100, false), formatRM(Math.max(0, totalSen - unitRM * 100), false)],
        (i) => formatRM(totalSen + i * 1000, false)
      ),
      correctAnswer: correct,
      steps: {
        en: [
          `Multiply first: RM${unitRM} × ${qty} = RM${unitRM * qty}.`,
          `Add RM${baseRM}: RM${baseRM} + RM${unitRM * qty} = ${correct}.`,
        ],
        bm: [
          `Darab dahulu: RM${unitRM} × ${qty} = RM${unitRM * qty}.`,
          `Tambah RM${baseRM}: RM${baseRM} + RM${unitRM * qty} = ${correct}.`,
        ],
      },
    };
  }

  // Y5-3.3: Simple interest in savings
  if (nodeCode === "Y5-3.3") {
    const principal = pick([1000, 2000, 3000, 4000, 5000, 8000, 10000]);
    const rate = pick([2, 3, 4, 5]);
    const years = tier === "LOTS" ? 1 : pick([1, 2, 3]);
    const interest = (principal * rate * years) / 100;
    const correct = `RM${interest.toLocaleString("en-US")}`;
    return {
      id: makeQuestionId(nodeCode),
      nodeCode,
      tier,
      prompt: {
        en: `A pupil saves RM${principal.toLocaleString("en-US")} at ${rate}% simple interest per year. How much interest is earned after ${years} year${years > 1 ? "s" : ""}?`,
        bm: `Seorang murid menyimpan RM${principal.toLocaleString("en-US")} dengan faedah mudah ${rate}% setahun. Berapakah faedah yang diperoleh selepas ${years} tahun?`,
      },
      inputType: "mcq",
      options: buildUniqueOptions(
        correct,
        [
          `RM${(principal * rate) / 100}`,
          `RM${interest + 50}`,
          `RM${(principal + interest).toLocaleString("en-US")}`,
        ],
        (i) => `RM${interest + i * 20}`
      ),
      correctAnswer: correct,
      steps: {
        en: [
          `Yearly interest = ${rate}% × RM${principal.toLocaleString("en-US")} = RM${(principal * rate) / 100}.`,
          `For ${years} year${years > 1 ? "s" : ""}: RM${(principal * rate) / 100} × ${years} = ${correct}.`,
        ],
        bm: [
          `Faedah setahun = ${rate}% × RM${principal.toLocaleString("en-US")} = RM${(principal * rate) / 100}.`,
          `Bagi ${years} tahun: RM${(principal * rate) / 100} × ${years} = ${correct}.`,
        ],
      },
    };
  }

  // Y5-3.4: Credit (installment) vs. Cash difference
  if (nodeCode === "Y5-3.4") {
    const cashPrice = pick([1200, 1500, 2000, 2400, 3000]);
    const deposit = 200;
    const months = 12;
    const extra = pick([120, 240, 360]);
    const creditTotal = cashPrice + extra;
    const monthly = (creditTotal - deposit) / months;
    const correct = `RM${extra}`;
    return {
      id: makeQuestionId(nodeCode),
      nodeCode,
      tier,
      prompt: {
        en: `A bicycle costs RM${cashPrice} by cash. On credit, you pay RM${deposit} deposit plus ${months} monthly payments of RM${monthly}. How much MORE is the credit price?`,
        bm: `Sebuah basikal berharga RM${cashPrice} secara tunai. Secara kredit, anda bayar deposit RM${deposit} dan ${months} bayaran bulanan RM${monthly}. Berapa LEBIHKAH harga kredit?`,
      },
      inputType: "mcq",
      options: buildUniqueOptions(
        correct,
        [`RM${creditTotal}`, `RM${deposit + monthly}`, `RM${extra + 100}`],
        (i) => `RM${extra + i * 50}`
      ),
      correctAnswer: correct,
      steps: {
        en: [
          `Credit total = RM${deposit} + (${months} × RM${monthly}) = RM${creditTotal}.`,
          `Difference = RM${creditTotal} - RM${cashPrice} = ${correct}.`,
        ],
        bm: [
          `Jumlah kredit = RM${deposit} + (${months} × RM${monthly}) = RM${creditTotal}.`,
          `Beza = RM${creditTotal} - RM${cashPrice} = ${correct}.`,
        ],
      },
    };
  }

  // Y5-3.5: Problem solving
  const itemPrice = randInt(15, 45);
  const qty = randInt(3, 8);
  const paid = Math.ceil((itemPrice * qty + 10) / 50) * 50;
  const change = paid - itemPrice * qty;
  const correct = `RM${change}`;
  return {
    id: makeQuestionId(nodeCode),
    nodeCode,
    tier,
    prompt: {
      en: `A parent buys ${qty} books at RM${itemPrice} each and pays RM${paid}. How much change should they receive?`,
      bm: `Seorang ibu membeli ${qty} buah buku berharga RM${itemPrice} setiap satu dan membayar RM${paid}. Berapakah wang baki?`,
    },
    inputType: "mcq",
    options: buildUniqueOptions(
      correct,
      [`RM${itemPrice * qty}`, `RM${change + 5}`, `RM${Math.max(1, change - 5)}`],
      (i) => `RM${change + i * 2}`
    ),
    correctAnswer: correct,
    steps: {
      en: [
        `Total cost = ${qty} × RM${itemPrice} = RM${itemPrice * qty}.`,
        `Change = RM${paid} - RM${itemPrice * qty} = ${correct}.`,
      ],
      bm: [
        `Jumlah harga = ${qty} × RM${itemPrice} = RM${itemPrice * qty}.`,
        `Baki = RM${paid} - RM${itemPrice * qty} = ${correct}.`,
      ],
    },
  };
}

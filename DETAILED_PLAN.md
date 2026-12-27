# Project Naddine — Detailed Plan

This document explains how **Project Naddine** works for users and how we will build it. Everything is written in plain, direct English so you can review the full plan in one place.

---

## 1. Project Overview

**Project Naddine** is a bilingual math practice web app for Malaysian government primary school **Standard 1 (Year 1, KP2027)** and **Standard 5 (Year 5, KSSR Semakan 2017)** students. It follows the official Ministry of Education syllabus in both **English (DLP)** and **Bahasa Melayu (SK)**.

### Core Goal
- Help a child build a calm, stress-free **10-minute daily math habit**.
- Give parents clear control over what their child practices each week.
- Replace boring worksheets and empty virtual coins with **real-world family rewards**.

### One App for Every Device
The app is built as a **PWA** (Progressive Web App — a website that runs in Safari or Chrome and can be pinned to the Home Screen so it looks and feels like a normal phone or iPad app). Both parents and children use this same web app on their own devices.

---

## 2. Functional Details (How the App Works for Users)

### 2.1 Two Roles & Cross-Device Linking

The app has two separate views:
- **Child View (`/child`):** Used by the student on an iPad, tablet, or phone.
- **Parent View (`/parent`):** Used by the parent on their own phone or laptop.

Each person has their own account. They connect safely using a quick pairing flow:

1. The child opens their profile and taps **Link Parent**.
2. The app creates a **6-digit PIN** and a **QR code**. Both expire after **15 minutes**.
3. The parent opens the app on their phone, goes to **Add Child**, and scans the QR code (or types the 6-digit PIN).
4. The two accounts are now linked.
5. One parent can link **multiple children** under the same parent account.

---

### 2.2 The 10-Question Daily Drill (Core Flow)

The Daily Drill is the heart of the app. Every day, the child opens the app and taps **Start Today's Drill**.

**Key rules and screen tools:**
- **No countdown timer:** There is no ticking clock. Kids can think calmly instead of rushing and guessing.
- **EN / BM Toggle:** One tap switches the question and worked solution between English (DLP) and Bahasa Melayu (SK) without losing progress.
- **On-Screen Scratchpad:** A slide-up drawing pad where the child can do rough working with a finger or stylus (long multiplication, borrowing, fraction steps).
- **Simple Answer Input:** Clean multiple-choice buttons (4 options) for most questions, or a large number pad for selected drills.

**Immediate Worked Feedback Loop:**
- **If the child gets it RIGHT:**
  - Play a friendly chime and short celebration animation.
  - Award gems based on difficulty (`LOTS +5`, `MOTS +10`, `HOTS +15`).
  - Move to the next question.
- **If the child gets it WRONG:**
  - Show a calm message ("Good try! Let's walk through it.").
  - Immediately display the **step-by-step worked solution** in the selected language (for example, showing the exact fraction cancellation steps or `1 kg = 1,000 g` conversion).
  - Save that subtopic to the child's **Mistake Queue** so it comes back on future days.
  - Offer a **fresh-number retry variation** at the end of the drill so the child ends on a win.

**End-of-Drill Summary:**
- Score out of 10 (for example, `8 / 10`).
- **1 to 3 stars** earned for the session.
- Total gems earned, including a **`+20 gems` daily completion bonus**.
- Updated **current streak** and **longest streak** (number of days in a row the child completed a drill).

---

### 2.3 Smart Daily Queue (60 / 20 / 20 Mix)

The app does not pick 10 random questions. Every daily drill uses a balanced mix so the child learns new lessons while remembering old ones.

| Slot | Share | Count | Purpose |
| :--- | :---: | :---: | :--- |
| **Active Topic** | 60% | 6 Qs | Topics pinned by the parent to match what is taught in school right now. Questions step up from LOTS to MOTS to HOTS. |
| **Mistake Review** | 20% | 2 Qs | Uses **spaced repetition** (a study method that brings back missed topics at growing time gaps: 1 day, 3 days, or 7 days later). A mistake clears only after the child answers that subtopic right **2 times in a row**. |
| **Spiral / Stretch Review** | 20% | 2 Qs | Refresher questions from earlier completed units, or a HOTS/KBAT word problem to keep skills sharp for UASA exams. |

**Day-1 Fallback Rule:**
On Day 1 (or whenever the mistake queue or completed units list is empty), the app fills those open slots with **Active Topic** questions. The child always gets a full 10-question drill.

---

### 2.4 Gems, Stars & Parent-Controlled Real-World Rewards

Virtual points alone stop motivating kids after 2 or 3 weeks. Connecting gems to real household rewards keeps the habit alive.

**How Gems Are Earned:**

| Action | Gems Earned |
| :--- | :---: |
| Correct **LOTS** question (Lower-Order Thinking) | `+5` gems |
| Correct **MOTS** question (Middle-Order Thinking) | `+10` gems |
| Correct **HOTS** question (Higher-Order Thinking / KBAT) | `+15` gems |
| End-of-drill **Retry Recovery** (answering a missed type correctly) | `+3` gems |
| Completing all 10 daily questions (**Daily Bonus**) | `+20` gems |

**How Real-World Rewards Work:**
1. The parent opens the **Rewards Manager** and adds custom rewards with a gem price.
   - Example: `50 gems` = Pick Friday dinner
   - Example: `100 gems` = Trip to the park
   - Example: `150 gems` = 30 minutes of extra game time
2. The child opens the **Reward Shop** and taps **Redeem**.
3. The request status becomes **Pending**. Those gems are reserved right away so the child cannot spend the same gems twice.
4. The parent sees the pending request on their Parent Dashboard.
5. The parent taps **Approve** (marks the reward as given) or **Reject** (automatically refunds the gems back to the child).

---

### 2.5 Parent Dashboard & Digital Report Card

Parents can check progress in real time without sitting beside the child during every drill.

- **Real-Time Activity Log:** Live list of completed drills, scores, time taken, and exact wrong questions (showing what the child picked versus the right answer).
- **Active Topic Selector:** A simple checklist for each child's school year (Standard 1 Units `1.0–7.0` or Standard 5 Units `1.0–8.0`). Checking a topic puts it into the 60% Active Topic slot for the next daily drill.
- **Chapter-by-Chapter Digital Report Card:** A clean table and color heatmap across all units for the child's school year showing:
  - Accuracy split into **LOTS**, **MOTS**, and **HOTS**.
  - An estimated **Mastery Level (TP1–TP6)** to mirror Malaysia's school classroom assessment (PBD).
  - Subtopics currently sitting in the Mistake Queue.

---

### 2.6 Math Syllabus Coverage (Standard 1 & Standard 5)

#### Standard 1 Math Syllabus (KP2027 — 7 Units)

This syllabus follows Malaysia's **Kurikulum Persekolahan 2027 (KP2027)**, starting in 2027 for Year 1. Big visual cards and clear prompts make every drill friendly for 7-year-old beginners.

| Unit | English (DLP) / Bahasa Melayu (SK) | Key KP2027 Rules & Limits | Question Source | Visual Aids Needed |
| :---: | :--- | :--- | :--- | :--- |
| **1.0** | Whole Numbers up to 100 / *Nombor Bulat hingga 100* | Numbers 0–100; writing numbers in words (0–20); ordinal numbers (1st–10th); **Number Bonds (*Ikatan Nombor*) up to 18** | Generated + word problems | Number bond diagram & counting blocks (SVG) |
| **2.0** | Basic Operations / *Operasi Asas* | Addition and subtraction **within 30** (with and without regrouping); mental arithmetic (*congak*) up to 18; 1-step word problems | Generated + word problems | Ten-frames & number line (SVG) |
| **3.0** | Money / *Wang* | Malaysian coins (`5, 10, 20, 50 sen`) and notes (`RM1, RM5, RM10`); value up to `RM10`; basic exchange (`100 sen = RM1`); needs vs. wants | Generated + word problems | Coin & note visuals (SVG) |
| **4.0** | Space / *Ruang* | **2D shapes** (square, rectangle, triangle, circle), their basic features, and simple shape patterns | Generated + word problems | 2D shape cards & pattern grids (SVG) |
| **5.0** | Time / *Masa* | Time of day, days of the week, months of the year, and reading an analog clock in **hours only** | Generated + word problems | Analog clock face (SVG) |
| **6.0** | Length / *Ukuran Panjang* | Comparing length with non-standard units (like hand spans) and measuring with standard **centimetres (`cm`)** | Generated + word problems | Object-on-ruler diagram (SVG) |
| **7.0** | Data Handling / *Pengurusan Data* | Collecting, sorting, and reading simple **pictographs** (*piktograf*, 1 picture = 1 item) | Generated + word problems | Pictograph chart (SVG) |

> **Note on older Year 1 books (KSSR Semakan 2017):** Under KP2027, Year 1 was streamlined from 8 units to 7. Fractions, 3D shapes, mass, and liquid volume moved to later years, and basic operations narrowed from 100 to 30 so young learners build strong number sense first.

#### Standard 5 Math Syllabus (KSSR Semakan 2017 — 8 Units)

The app covers all **8 official units** of Year 5 Mathematics.

| Unit | English (DLP) / Bahasa Melayu (SK) | Key DSKP Rules & Limits | Question Source | Visual Aids Needed |
| :---: | :--- | :--- | :--- | :--- |
| **1.0** | Whole Numbers & Basic Operations / *Nombor Bulat dan Operasi Asas* | Numbers up to 1,000,000; prime numbers up to 100; rounding; patterns; basic & mixed ops; one unknown (*anu*) | Generated + KBAT bank | Number line / place-value chart (optional SVG) |
| **2.0** | Fractions, Decimals & Percentages / *Pecahan, Perpuluhan dan Peratus* | Denominators up to 10; decimals up to 3 decimal places; multiply/divide decimals by up to 2-digit numbers, 100, 1,000; percentages over 100% | Generated + KBAT bank | Fraction bar / shaded grid (SVG) |
| **3.0** | Money / *Wang* | Amounts up to RM1,000,000; basic & mixed ops; savings, simple vs. compound interest; credit vs. cash | Generated + KBAT bank | Simple table / receipt layout |
| **4.0** | Time / *Masa dan Waktu* | Duration across days, months, years (incl. leap years); convert & add/subtract hours, days, years, decades, centuries (fractions & decimals) | Generated + KBAT bank | Timeline diagram (SVG) |
| **5.0** | Measurement / *Ukuran dan Sukatan* | Length (`mm, cm, m, km`), Mass (`g, kg`), Liquid Volume (`ml, l`) in fractions & decimals up to 3 places | Generated + KBAT bank | Scale / jug helper graphic (SVG) |
| **6.0** | Space / *Ruang* | Regular polygons up to 8 sides; interior angles; perimeter of 2 combined polygons; area of squares/rectangles/triangles; volume of combined cubes/cuboids | Generated + KBAT bank | 2D shapes, angles & 3D block diagrams (SVG) |
| **7.0** | Coordinates, Ratio & Proportion / *Koordinat, Nisbah dan Kadaran* | First-quadrant coordinates (horizontal & vertical distance); ratio `a : b`; proportion using unitary method | Generated + KBAT bank | First-quadrant coordinate grid (SVG) |
| **8.0** | Data Handling / *Pengurusan Data* | Interpret pie charts; find mode, median, mean, and range from ungrouped data | Generated + KBAT bank | Pie chart & bar chart (SVG) |

---

### 2.7 Phased Roadmap

We split the build into two clear phases so Phase 1 launches quickly and cleanly.

- **Phase 1 (Core App — Build First):**
  - Parent and child accounts with 6-digit PIN and QR linking.
  - 10-question Smart Daily Drill (60/20/20 mix, no timer).
  - Procedural math generators for **Standard 1 (Units 1–7)** and **Standard 5 (Units 1–8)** plus a curated bilingual HOTS/KBAT word-problem bank.
  - On-screen Scratchpad and live EN/BM toggle.
  - Immediate worked solutions, Mistake Queue, and end-of-drill retry variations.
  - Real-world Rewards Shop with parent approve/reject flow.
  - Real-time Parent Dashboard, Active Topic Selector, and Digital Report Card (TP1–TP6 estimate).
  - Optional **Local Demo Mode** so you can test both Child and Parent screens right away before connecting Supabase keys.
- **Phase 2 (Social & Extra Fun — Build Later):**
  - **Weekly Leaderboards:** Safe, opt-in rankings (for family or invited friends only — no public chat).
  - **Quiz Battles:** Live head-to-head math matches (child vs. practice bot or invited friend).

---

## 3. Technical Details (How the System Is Built)

### 3.1 Tech Stack

| Tool / Technology | Plain-English Role & Why We Chose It |
| :--- | :--- |
| **Next.js (App Router + TypeScript)** | Main web framework. Builds both the user screens and server API routes in one project. TypeScript catches data bugs early. |
| **Tailwind CSS** | Styling tool. Makes clean, large, touch-friendly buttons for iPads and phones quickly. |
| **PWA (`manifest.json` + Service Worker)** | Turns the website into an installable app. Lets families pin it to their iPad or phone Home Screen and cache static files for fast loading. |
| **Supabase** | Cloud backend service. Gives us user login (**Auth**), a **PostgreSQL** database, live dashboard updates (**Realtime**), and built-in data protection (**RLS**). |
| **HTML5 Canvas** | Drawing surface built into every browser. Powers the finger/stylus Scratchpad with zero heavy libraries. |
| **Custom SVG Components** | **SVG** (Scalable Vector Graphics — sharp shapes drawn with simple code). Renders polygons, 3D cubes, coordinate grids, and pie charts crisply on any screen size. |
| **Vitest** | Fast automated testing tool. Checks every math generator thousands of times to confirm answers and step-by-step solutions are always exact. |

---

### 3.2 System Architecture

This diagram shows how the Child device, Parent device, web app, and Supabase backend talk to each other.

```mermaid
flowchart TD
    Child["Child Device (iPad / Phone PWA)"]
    Parent["Parent Device (Phone / Laptop PWA)"]
    App["Next.js Web App & Server API"]
    Engine["Procedural Math Engine & Smart Queue"]
    Auth["Supabase Auth (Login)"]
    DB["Supabase PostgreSQL (Database + RLS)"]
    RT["Supabase Realtime (Live Updates)"]

    Child -->|"Start drill, submit answers, redeem rewards"| App
    Parent -->|"Link child, pin topics, approve rewards"| App
    App --> Engine
    App --> Auth
    App --> DB
    DB --> RT
    RT -->|"Instant activity & redemption alerts"| Parent
```

---

### 3.3 Project Folder Structure

Keeping files grouped by purpose makes the code easy to read and update later.

```text
Project-Naddine/
├── public/
│   ├── manifest.json              # PWA install settings (app name, icons, colors)
│   └── icons/                     # App icons for iPad and phone Home Screens
├── src/
│   ├── app/
│   │   ├── (child)/               # Child screens (daily drill, summary, rewards, link code)
│   │   ├── (parent)/              # Parent screens (dashboard, topics, report card, rewards)
│   │   ├── api/                   # Server API routes (pairing, drills, grading, rewards)
│   │   ├── layout.tsx             # Root layout and language provider
│   │   └── page.tsx               # Landing / role sign-in page
│   ├── components/
│   │   ├── drill/                 # Question card, Scratchpad, Worked Solution
│   │   └── visuals/               # SVG helpers (shapes, grids, pie charts, fraction bars)
│   ├── lib/
│   │   ├── math-engine/           # Generators for Year 1 (Units 1–7) & Year 5 (Units 1–8) + KBAT bank
│   │   ├── drill-queue/           # 60/20/20 queue builder & spaced-repetition logic
│   │   ├── i18n/                  # en.json and bm.json UI text dictionaries
│   │   └── supabase/              # Supabase client helpers (browser & server)
│   └── types/                     # Shared TypeScript types
├── supabase/
│   └── migrations/                # SQL scripts for tables, indexes, and security rules
├── tests/                         # Vitest checks for math accuracy & queue rules
├── PLAN.md                        # Original idea notes (kept untouched)
└── DETAILED_PLAN.md               # This detailed plan
```

---

### 3.4 Procedural Math Engine Design

**Procedural generation** means writing small code templates that build fresh math questions with new numbers each time.

**Why this beats a static question bank:**
- Static banks run out, and kids memorize answers.
- Templates create endless fresh practice sets that strictly obey official Year 1 (KP2027) and Year 5 (KSSR) limits.
- Wrong answer choices (**distractors**) are built from real student mistakes (like adding denominators instead of multiplying, or forgetting `1 kg = 1,000 g`).
- Step-by-step worked solutions are calculated directly from the generated numbers, so the explanation always matches the question.

**Shared Question Data Format (TypeScript):**

```ts
export type DifficultyTier = "LOTS" | "MOTS" | "HOTS";

export interface BilingualText {
  en: string;
  bm: string;
}

export interface GeneratedQuestion {
  id: string;
  nodeCode: string;                 // Year-prefixed code, e.g. "Y1-1.1" or "Y5-2.1"
  tier: DifficultyTier;             // "LOTS" | "MOTS" | "HOTS"
  prompt: BilingualText;            // Question text in EN and BM
  inputType: "mcq" | "numeric";
  options?: string[];               // 4 choices when inputType is "mcq"
  correctAnswer: string;
  steps: {
    en: string[];                   // Worked solution steps in English
    bm: string[];                   // Worked solution steps in Bahasa Melayu
  };
  visual?: {
    type: "fraction_bar" | "polygon" | "composite_area" | "volume_3d" | "coord_grid" | "pie_chart" | "bar_chart" | "number_bond" | "coins_notes" | "clock_hours" | "cm_ruler" | "pictograph";
    data: Record<string, unknown>;
  };
}
```

**Concrete Example — Unit 2.1 (Multiply a Mixed Number by a Whole Number):**
- **Generated values:** Mixed number `1 2/3` and whole number `6`.
- **Correct answer:** `10`.
- **Smart distractors (common mistakes):**
  - `6 2/3` (student multiplied only the whole part, forgot the fraction).
  - `8` (student added instead of multiplying correctly).
  - `12` (student rounded up or made a multiplication slip).
- **Computed worked steps:**
  - **EN:**
    1. Convert `1 2/3` to an improper fraction: `(1 × 3 + 2) / 3 = 5/3`.
    2. Multiply by `6`: `(5/3) × 6 = 30/3`.
    3. Divide to simplify: `30 ÷ 3 = 10`.
  - **BM:**
    1. Tukar `1 2/3` kepada pecahan tak wajar: `(1 × 3 + 2) / 3 = 5/3`.
    2. Darab dengan `6`: `(5/3) × 6 = 30/3`.
    3. Bahagi untuk permudahkan: `30 ÷ 3 = 10`.

**Curated HOTS / KBAT Word Problems:**
Multi-step story problems live in JSON files inside `src/lib/math-engine/kbat/`. They use the exact same `GeneratedQuestion` format, so the drill screen displays them seamlessly alongside generated questions.

---

### 3.5 Smart Queue & Spaced Repetition Rules

When the child taps **Start Today's Drill**, the server builds today's 10-question set using these steps:

1. **Check for an existing drill today.** If today's drill is already started, resume it so the child never loses progress.
2. **Pull Active Topic slots (6 Qs).** Pick subtopics enabled in `child_settings.active_nodes`. Balance tiers (for example: 3 `LOTS`, 2 `MOTS`, 1 `HOTS`).
3. **Pull Mistake Review slots (2 Qs).** Query `mistake_queue` where `next_review_date <= today` and `cleared = false`. Order by the oldest due date first.
4. **Pull Spiral / Stretch slots (2 Qs).** Pick 1 refresher from earlier completed units and 1 `HOTS` / KBAT word problem.
5. **Apply Day-1 fallback.** If Step 3 or Step 4 returns fewer than 2 questions, fill the missing spots from Step 2 (Active Topic) until the list has 10 questions.
6. **Mix the order gently.** Start with an easier `LOTS` warm-up question to build confidence, place `MOTS` and reviews in the middle, and put the `HOTS` challenge near the end.

**How `mistake_queue` Updates After Every Answer:**
- **Child answers WRONG:**
  - Set `consecutive_correct = 0`.
  - Set `next_review_date = today + 1 day`.
  - Set `cleared = false`.
- **Child answers a queued mistake RIGHT (1st time in a row):**
  - Set `consecutive_correct = 1`.
  - Set `next_review_date = today + 3 days`.
  - *(If a later review is pushed past day 3 by a parent override or reschedule, use a `+7 days` fallback gap before final clearance.)*
- **Child answers a queued mistake RIGHT (2nd time in a row):**
  - Set `consecutive_correct = 2`.
  - Set `cleared = true` (removed from the daily mistake queue).

---

### 3.6 Database Schema (Supabase PostgreSQL)

Below are the tables for Phase 1, plus two placeholder tables reserved for Phase 2.

| Table Name | Key Columns | Purpose |
| :--- | :--- | :--- |
| `profiles` | `id` (PK, from Auth), `role` (`parent` \| `child`), `display_name`, `preferred_lang` (`en` \| `bm`), `created_at` | Stores basic info and role for every user. |
| `link_codes` | `id` (PK), `child_id` (FK → `profiles`), `code` (6-digit string), `expires_at`, `used_at` | Stores temporary 15-minute PIN/QR pairing codes. |
| `parent_child_links` | `id` (PK), `parent_id` (FK → `profiles`), `child_id` (FK → `profiles`), `linked_at` | Connects a parent account to one or more child accounts. |
| `child_settings` | `child_id` (PK, FK → `profiles`), `school_year` (`1` \| `5`), `active_nodes` (text array, e.g. `["Y1-1.1"]` or `["Y5-2.1","Y5-2.2"]`), `completed_nodes` (text array), `daily_target` (default `10`), `gems_balance`, `current_streak`, `longest_streak`, `last_drill_date` | Stores the child's school year, active syllabus topics, gem wallet, and streaks. |
| `daily_drills` | `id` (PK), `child_id` (FK → `profiles`), `drill_date`, `status` (`in_progress` \| `completed`), `score`, `total_qs`, `stars_earned`, `gems_earned`, `completed_at` | One record per child per day for the 10-question session. |
| `drill_attempts` | `id` (PK), `drill_id` (FK → `daily_drills`), `child_id` (FK → `profiles`), `slot_type` (`active` \| `mistake` \| `spiral` \| `retry`), `node_code`, `tier`, `question_payload` (JSONB), `child_answer`, `is_correct`, `time_spent_sec`, `scratchpad_used`, `created_at` | Logs every question shown, the child's answer, and worked steps. |
| `mistake_queue` | `id` (PK), `child_id` (FK → `profiles`), `node_code`, `consecutive_correct`, `next_review_date`, `cleared`, `updated_at` | Tracks subtopics the child needs to review using spaced repetition. |
| `rewards` | `id` (PK), `parent_id` (FK → `profiles`), `title`, `description`, `gem_cost`, `is_active`, `created_at` | Stores custom real-world rewards created by the parent. |
| `reward_redemptions` | `id` (PK), `reward_id` (FK → `rewards`), `child_id` (FK → `profiles`), `parent_id` (FK → `profiles`), `gem_cost_snapshot`, `status` (`pending` \| `approved` \| `rejected`), `created_at`, `resolved_at` | Tracks reward requests from the child and parent approvals/refunds. |
| `weekly_leaderboards` *(Phase 2)* | `id` (PK), `week_start`, `child_id` (FK), `gems_this_week`, `drills_completed` | Placeholder for opt-in family/friends weekly rankings. |
| `quiz_battles` *(Phase 2)* | `id` (PK), `player_a_id`, `player_b_id`, `node_code`, `status`, `winner_id`, `created_at` | Placeholder for head-to-head math matches. |

---

### 3.7 Security & Row Level Security (RLS) Rules

**Row Level Security (RLS)** is a database rule system in Supabase. It checks every read and write request so users can only touch data they are allowed to access.

Our exact access rules:
- **Child access:** A child can only read and update their **own** `daily_drills`, `drill_attempts`, `mistake_queue`, and `reward_redemptions` (create only).
- **Child restrictions:** A child **cannot** edit `active_nodes`, cannot create or change reward prices, cannot change their own `gems_balance` directly, and cannot approve their own redemptions. Gem updates and grading happen safely on the server.
- **Parent access:** A parent can read progress, set `active_nodes`, create `rewards`, and approve or reject `reward_redemptions` **only** for children linked to them in `parent_child_links`.
- **Pairing code safety:** Every `link_code` is **single-use** and expires automatically after **15 minutes**. Once redeemed, `used_at` is set so nobody else can reuse it.

---

### 3.8 Core API Routes

All sensitive updates (grading, gem math, linking, and reward approval) run through server API routes so values cannot be tampered with in the browser.

| Method & Route | Who Calls It | What It Does |
| :--- | :---: | :--- |
| `POST /api/link/create-code` | Child | Generates a unique 6-digit PIN (valid 15 min) for QR/PIN linking. |
| `POST /api/link/redeem-code` | Parent | Validates the PIN, marks it used, and inserts a row into `parent_child_links`. |
| `POST /api/drills/today` | Child | Returns today's active drill, or builds a new 10-question Smart Daily Queue. |
| `POST /api/drills/[id]/answer` | Child | Grades the answer, updates `mistake_queue`, awards gems, updates streak on Q10, and returns the worked solution. |
| `PATCH /api/parent/children/[id]/topics` | Parent | Saves the child's checked `active_nodes` and `completed_nodes`. |
| `GET /api/parent/children/[id]/report` | Parent | Returns the chapter-by-chapter accuracy breakdown for the child's school year (`LOTS` / `MOTS` / `HOTS`) and estimated `TP1–TP6` level. |
| `POST /api/rewards/redeem` | Child | Checks gem balance, reserves the gems, and creates a `pending` redemption request. |
| `PATCH /api/parent/redemptions/[id]` | Parent | Approves a pending reward or rejects it and refunds the gems. |

---

### 3.9 Bilingual (EN / BM) Architecture

The app treats English (DLP) and Bahasa Melayu (SK) as equal first-class languages:
- **UI Labels:** All buttons, menus, and headings live in two simple JSON files: `src/lib/i18n/en.json` and `src/lib/i18n/bm.json`.
- **Math Questions:** Every generated question and KBAT word problem includes both `en` and `bm` text for its prompt and worked steps.
- **Instant Switching:** Tapping **EN | BM** swaps all visible text immediately without resetting the current question or scratchpad.
- **Saved Preference:** The chosen language saves to `profiles.preferred_lang` so it stays set next time the user opens the app.

---

### 3.10 Implementation Milestones & Verification Checklist

#### Build Milestones
1. **Milestone 1 — Foundation:** Set up Next.js + Tailwind + TypeScript PWA shell, Supabase SQL migrations + RLS rules, and a built-in **Local Demo Mode** (so you can test without cloud keys first).
2. **Milestone 2 — Accounts & Linking:** Build Sign-In, Child & Parent layouts, and the 6-digit PIN + QR code linking flow.
3. **Milestone 3 — Math Engine & Visuals:** Build procedural generators for Standard 1 (Units 1–7) and Standard 5 (Units 1–8), add the curated bilingual KBAT JSON bank, create reusable SVG visual components, and write Vitest accuracy tests.
4. **Milestone 4 — Smart Daily Drill:** Build the 60/20/20 queue builder, spaced-repetition mistake queue, question screen with EN/BM toggle, Scratchpad, immediate worked feedback, retry variations, and end-of-drill summary.
5. **Milestone 5 — Parent Dashboard & Rewards:** Build the Real-Time Activity Log, Active Topic Selector, Report Card (`LOTS/MOTS/HOTS` + `TP1–TP6`), and the custom Real-World Rewards shop and approval loop.
6. **Milestone 6 — Polish & Launch:** Test touch controls and Home Screen install on iPad Safari and Android Chrome, tune sound/animations, verify security rules, and deploy.

#### Verification Checklist (Before Calling Phase 1 Done)
- [ ] **Math Generator Tests (Vitest):** Run 1,000 generated questions per unit for Standard 1 (`1.0–7.0`) and Standard 5 (`1.0–8.0`). Confirm every answer is valid, all distractors are unique, limits match KP2027 (Year 1) and DSKP (Year 5), and worked steps exist in both EN and BM.
- [ ] **Smart Queue Tests:** Verify the 6 / 2 / 2 split works when data exists, Day-1 fallback fills all 10 slots cleanly, and mistakes clear only after 2 consecutive correct answers.
- [ ] **Security (RLS) Tests:** Confirm a child cannot approve rewards, edit `active_nodes`, or read another child's drills. Confirm a parent cannot see unlinked children. Confirm expired or reused 6-digit codes are rejected.
- [ ] **Rewards Loop Test:** Confirm redeeming a reward reserves gems immediately, approving keeps gems spent, and rejecting refunds the exact gem amount.
- [ ] **iPad & Phone PWA Test:** Install the app to the Home Screen in Safari and Chrome. Test the Scratchpad with finger/stylus input and live EN/BM switching mid-drill.

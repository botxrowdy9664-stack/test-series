# readme-main.md — JEE Main Mock Test Platform (Master Context & History)

> **Purpose:** Single-file project memory for developers and AI assistants. Read this file first to immediately understand the entire project rules, tech stack, architecture, user flow, complete conversation/build history, code review findings, and exact next steps.

**Last updated:** 2026-12-19  
**Dev server:** `http://localhost:3000`  
**Status:** Steps 1–8 are **complete and verified**. Step 9 (backend + `/admin`) and the prioritized code-review fixes are **pending user approval/confirmation**.

---

## 1. Project Overview

A **no-login JEE Main mock test platform** featuring:
- Real NTA-style Computer-Based Test (CBT) interface (desktop exam layout + mobile-responsive).
- Full bilingual support (**English / हिन्दी**) with `Noto Sans Devanagari` and automatic fallback to English if a Hindi translation is missing.
- KaTeX rendering for Math, Physics, and Chemistry formulas.
- Timestamp-based countdown timer safe against page refreshes and tab sleep.
- Client-side scoring, chapter/difficulty/time analysis dashboard, Recharts visualizations, mistake tagging, retest mini-tests, and PDF print export.
- Study helpers: bookmarks, test history + progress line chart, next JEE Main session countdown, dark mode, font-size scaling (`A-`/`A+`), floating drawing scratchpad, and test mode builder (Full Mock / Subject-wise / Chapter-wise).

---

## 2. Locked Tech Stack (Do NOT switch without user approval)

> Note: The user's very first message listed Next.js 14+ App Router, then immediately updated the brief to keep the **existing Vite project**. Always follow the updated stack below:

- **Framework:** React (`^19.0.1` installed; brief originally said React 18) + Vite (`^8.3.0`) + TypeScript (`^7.0.2`)
- **Routing:** React Router v6 (`react-router-dom` `^6`, with `v7_startTransition` & `v7_relativeSplatPath` future flags)
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`) — `@import "tailwindcss";` in `src/index.css`
- **State Management:** Zustand (`^5.1.0`) with `persist` middleware (`localStorage`)
- **Math Rendering:** KaTeX (`katex` + `react-katex`)
- **Charts:** Recharts (`^3.11.3`)
- **Icons:** `lucide-react`
- **Testing:** Vitest (`^5.1.2`) **and** Node built-in `node:test` via `tsx --test` (see Section 7)
- **Fonts:** Google Fonts in `index.html` (`Plus Jakarta Sans`, `Noto Sans Devanagari`, `IBM Plex Mono`)
- **Persistence (current):** Browser `localStorage` (Supabase / Cloud SQL PostgreSQL pending Step 9 decision)
- **Deployment:** Vercel (`vercel.json` SPA rewrite to `/index.html`), env variables use `VITE_` prefix via `import.meta.env`

---

## 3. Standing Rules from User

1. Work **ONLY** on the step requested. Do not build future-step features ahead of time.
2. Never modify existing working files unless the step requires it; explicitly list which files changed and why.
3. Provide complete files (not partial snippets with `...rest of code`) when sharing code.
4. Strict TypeScript — **zero `any` types**.
5. Keep exam rules (marking scheme, duration, question counts, thresholds, countdown date) in `src/config/exam.ts`, never hardcoded inside components.
6. Every user-facing string must exist in **both English and Hindi** inside `src/lib/i18n.ts` (enforced by `src/lib/i18n.test.ts` key-parity check).
7. After each build step, report: **(a)** files created/changed, **(b)** commands to run, **(c)** manual test checklist.
8. Ask before coding if requirements are unclear.
9. Mobile-responsive, while desktop matches the real NTA exam screen.

*(Also note: avoid `window.alert`/`window.open`; PDF export uses `@media print` + `window.print()`. HMR is disabled in the AI Studio preview environment.)*

---

## 4. Complete Project & Chat History (Chronological)

> *Note: Earlier turns prior to context compaction are summarized from the verified compaction record; turns from Step 8 completion onward are recorded in full detail.*

### Initial Setup & Step 1 — Project Scaffold & Routing (DONE)
- **User:** Described the no-login NTA-style JEE Main mock test platform, rules 1–9, initially asked for Next.js 14+, then corrected to keep the **existing Vite + React + TypeScript** project with React Router v6, Tailwind CSS, Zustand, KaTeX, `localStorage`, and `vercel.json` SPA rewrite.
- **User (Step 1):** Install missing dependencies; create `/src/{pages,components,config,lib,store,data,types}`; configure routes: `/`, `/test/:id/instructions`, `/test/:id/attempt`, `/test/:id/result`.
- **Result:** Completed and verified.

### Step 2 — Instructions Page & Test Start Flow (DONE)
- **User:** Generate anonymous UUID `sessionId` stored in `localStorage`. Build NTA-style `/test/:id/instructions` with general instructions, config-driven marking scheme, palette colour legend, Hindi/English language selector, acknowledgement checkbox, Start Test button (disabled until checked), and "Resume Test" if an unfinished attempt exists.
- **Result:** Completed and verified (`src/lib/session.ts`, `src/lib/attempt.ts`, `src/store/useAttemptStore.ts`, `src/pages/InstructionsPage.tsx`, `src/components/PaletteBadge.tsx`).

### Step 3 — NTA CBT Attempt Screen Layout (DONE)
- **User:** Build `/test/:id/attempt`: left question pane, right question palette, top subject tabs (`Physics` / `Chemistry` / `Mathematics`), question number & `Marks: +4 / -1`, 5 NTA palette statuses with live counts, buttons (`Save & Next`, `Mark for Review & Next`, `Clear Response`, `Previous`), MCQ radio options, Numerical input with on-screen keypad, jump navigation, per-question time tracking, `localStorage` persistence, KaTeX math.
- **Result:** Completed and verified (`src/lib/examEngine.ts`, `src/components/QuestionPalette.tsx`, `src/components/NumericKeypad.tsx`, `src/components/MathText.tsx`, `src/pages/AttemptPage.tsx`).

### Step 4 — Countdown Timer, Submit & Refresh Safety (DONE)
- **User:** Top-bar `HH:MM:SS` timer derived from `startedAt` timestamp (never a decrementing counter so refresh/sleep cannot reset it), 10-min warning banner, 5-min red critical timer, auto-submit at 0, manual Submit confirmation modal, lock attempt on submit and redirect to result, fullscreen request + tab-switch/fullscreen-exit logging, immediate auto-submit if reopening an expired attempt.
- **Result:** Completed and verified (`src/lib/timer.ts`, `src/components/SubmitConfirmModal.tsx`, `src/pages/AttemptPage.tsx`).

### Step 5 — Bilingual Language Toggle (DONE)
- **User:** Live Hindi/English toggle in the test top bar preserving answers and current question, persisted in store, KaTeX working in both languages, `Noto Sans Devanagari` font (loaded via Google Fonts in `index.html` since this is Vite, not Next.js), graceful fallback to English when Hindi text is missing.
- **Result:** Completed and verified (`src/store/useLanguageStore.ts`, `src/lib/i18n.ts`, `index.html`).

### Step 6 — Scoring Logic & Result Page (DONE)
- **User:** Pure `src/lib/scoring.ts` returning total score, correct/wrong/unattempted, per-subject score & accuracy, configurable numerical tolerance, Vitest unit tests; `/test/:id/result` scorecard, subject-wise table, and filterable question-wise review (`All` / `Correct` / `Wrong` / `Unattempted`) with bilingual KaTeX solutions.
- **Result:** Completed and verified (`src/lib/scoring.ts`, `src/lib/scoring.test.ts` — 8 tests passed, bilingual solutions added to all 18 questions in `src/data/sampleQuestions.ts`, `src/pages/ResultPage.tsx`).

### Step 7 — Analysis Dashboard (DONE)
- **User:** Chapter-wise accuracy (weak chapters highlighted), difficulty-wise breakdown (`easy`/`medium`/`hard`), time analysis (per question, slow questions, avg per subject), marks lost to negative marking, Recharts charts (subject score bar chart, time-per-question bar chart), Weak Areas top-3 card with suggestions, mistake tagging (`Concept` / `Calculation` / `Silly`), "Retest wrong questions" mini-test generator, "Download result as PDF".
- **Result:** Completed and verified (`recharts` installed, `src/lib/analysis.ts`, `src/lib/analysis.test.ts` — 3 tests passed, `src/store/useCustomTestStore.ts`, `src/components/AnalysisDashboard.tsx`, `@media print` in `src/index.css`). Verified via Playwright with 0 console errors/warnings.

### Step 8 — Study Helper Features (DONE)
- **User:** Bookmarks page, Test History page with progress line chart, countdown to next JEE Main session (editable in `src/config/exam.ts`), dark mode + font-size `A-`/`A+` on test screen, on-screen drawing scratchpad canvas during test, test types on Home page (`Full Mock`, `Subject-wise`, `Chapter-wise` filtered from question tags).
- **Files created:** `src/lib/studyHelpers.ts`, `src/lib/studyHelpers.test.ts`, `src/store/useBookmarkStore.ts`, `src/store/usePreferencesStore.ts`, `src/pages/BookmarksPage.tsx`, `src/pages/HistoryPage.tsx`, `src/components/ScratchpadDrawer.tsx`.
- **Files updated:** `src/types/index.ts`, `src/config/exam.ts`, `src/lib/i18n.ts`, `src/App.tsx`, `src/components/AppHeader.tsx`, `src/pages/HomePage.tsx`, `src/components/QuestionPalette.tsx`, `src/components/NumericKeypad.tsx`, `src/pages/AttemptPage.tsx`, `src/pages/ResultPage.tsx`, `package.json`.
- **Verification:**
  - Vitest: 3 files, **15/15 tests passed** (`scoring`, `analysis`, `studyHelpers`).
  - Node tests: **21/21 tests passed** (`attempt`, `examEngine`, `i18n`, `session`, `timer`).
  - Build (`vite build`) & Lint (`tsc --noEmit`): **0 errors**.
  - Playwright visual check (desktop `1280x800` & mobile `390x844`, English & Hindi): fixed singular `"1 question"` label on Home chapter cards, added `XAxis` horizontal padding (`padding={{ left: 20, right: 20 }}`) on History line chart, aligned Scratchpad canvas internal dimensions to `440x240`, confirmed 0 console errors/warnings and 0 mobile overflow.

### Step 9 Request — Supabase Backend & Admin Panel (PAUSED AT CONSENT GATE)
- **User requested:**
  - Move questions & tests from JSON to Supabase tables with exact SQL & RLS policies (students read questions & insert own attempts; only admin writes questions).
  - Store attempts in Supabase using anonymous `sessionId` for cross-student rank & percentile.
  - Show percentile & estimated rank on result page from all submitted attempts.
  - Fetch server time on test start so timer cannot be cheated by device clock.
  - Password-protected `/admin` page (add/edit questions, CSV/JSON bulk upload, create/schedule tests, analytics: attempts per test, most-missed questions).
  - "Report this question" button for students.
  - Keys in `.env.local` + `.env.example`.
- **Assistant action:** Because the `cloudsql-setup` skill covers hosted SQL database requests (including Supabase), eligibility was checked (`CLOUD_SQL_DEVELOPER_EDITION` eligible on project `flash-photon-hm2sj`) and the AI Studio `cloudsql_setup` confirmation card was opened, asking the user to **confirm** (use hosted PostgreSQL + Firebase Auth) or **decline** (wire external Supabase project with SQL/RLS + `.env.example`).
- **Status:** **Waiting on user decision** — no database packages installed and no backend files created yet.

### Bug-Report Template Messages (Unfilled)
- **User** sent an unfilled template twice (`[PASTE FULL ERROR MESSAGE HERE]`, `[kya kar raha tha]`, `[file name if known]`, `[kya hona chahiye tha]`).
- **Assistant** replied politely asking for the actual error details without modifying any files.

### Full Project Audit / Code Review (DONE — Read-Only, No Code Changed)
- **User requested:** Review whole project for unhandled errors, timer/auto-submit edge cases, `localStorage` corruption, accessibility, mobile layout issues, security (RLS/keys), and 1,000 concurrent users performance. Give prioritized list with fixes; **do not change code until approved**.
- **Key findings delivered** (full list in Section 8 below):
  - 6 **P0 Critical** items
  - 6 **P1 High** items
  - 5 **P2 Medium** items
- **Status:** Waiting on user approval for **Batch A (Client hardening)** and/or **Batch B (Step 9 backend)**.

### Current Turn — Master Context File
- **User requested:** Create `readme-main.md` storing all chat history and project flow so any AI immediately remembers everything after reading one file.

---

## 5. End-to-End Project Flow

```text
                            ┌──────────────────────┐
                            │   App Mount (App.tsx)│
                            │ ensureSessionId()    │
                            │ sync <html lang=...> │
                            └──────────┬───────────┘
                                       ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│  HOME  /  (HomePage.tsx)                                                     │
│  • Live JEE Main session countdown (editable in src/config/exam.ts)          │
│  • Test Mode Tabs:                                                           │
│      - Full Mock     → /test/sample-mock-1/instructions                      │
│      - Subject-wise  → buildSubjectTest() → saveCustomTest() → /instructions │
│      - Chapter-wise  → buildChapterTest() → saveCustomTest() → /instructions │
│  • Quick Links: /bookmarks (saved count) & /history (completed count)        │
└──────────────────────────────────────┬───────────────────────────────────────┘
                                       ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│  INSTRUCTIONS  /test/:id/instructions  (InstructionsPage.tsx)                │
│  • Reads customTests[testId] first, else EXAM_CONFIG                         │
│  • General instructions, marking scheme, palette legend, subject breakdown   │
│  • Language selector (EN / हिन्दी) + guest sessionId badge                   │
│  • If unfinished attempt exists → "Resume Test" (keeps original startedAt)   │
│  • Else: tick declaration checkbox → "Start Test" (requests fullscreen,      │
│    creates in_progress Attempt with startedAt ISO timestamp)                 │
└──────────────────────────────────────┬───────────────────────────────────────┘
                                       ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│  ATTEMPT  /test/:id/attempt  (AttemptPage.tsx — AppHeader hidden)            │
│  • Top Bar: Brand | EN/हिन्दी Toggle | HH:MM:SS Timer | Submit Button        │
│    - Timer = startedAt + durationMinutes - Date.now() (refresh-safe)         │
│    - <=10m: warning banner | <=5m: red critical | 0: auto-submit             │
│    - Logs tabSwitchCount (visibilitychange) & fullscreenExitCount            │
│  • Subject Tabs: Physics | Chemistry | Mathematics (jump to 1st Q of subject)│
│  • Sub-header: Q#, Type, Marks + [A-][A+] [Bookmark] [Scratchpad] [Dark/Sun] │
│  • Question Pane: MathText (KaTeX) + MCQ radios OR NumericKeypad             │
│  • Action Bar: Mark for Review & Next | Clear Response | Previous | Save&Next│
│  • Right Sidebar: QuestionPalette (5 NTA statuses + live counts)             │
│  • Floating Tool: ScratchpadDrawer (440x240 HTML5 canvas, hidden when closed │
│    so drawings persist across question switches)                             │
│  • Submit Modal: shows live status counts → locks attempt (status=submitted) │
└──────────────────────────────────────┬───────────────────────────────────────┘
                                       ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│  RESULT & ANALYSIS  /test/:id/result  (ResultPage.tsx)                       │
│  • scoreAttempt() → Scorecard + Subject-wise breakdown table                 │
│  • analyzeAttempt() → AnalysisDashboard:                                     │
│      - Marks lost to negative, total/avg time, slow Q count                  │
│      - Weak Areas top-3 chapters with localized suggestions                  │
│      - Recharts: Subject Score BarChart + Time-per-Question BarChart         │
│      - Difficulty-wise table + Time analysis + Chapter accuracy table        │
│  • Question-wise Review: All / Correct / Wrong / Unattempted filter          │
│      - Student answer, correct answer, bilingual KaTeX solution              │
│      - Bookmark toggle + Mistake Tagging (Concept / Calculation / Silly)     │
│  • Actions: "Retest Wrong Questions" (creates custom mini-test) | "PDF"      │
└──────────────────────────────────────────────────────────────────────────────┘

  SIDE STUDY ROUTES (accessible from AppHeader & HomePage):
  • /bookmarks  (BookmarksPage.tsx)  — saved questions + expandable solutions
  • /history    (HistoryPage.tsx)    — KPIs + Recharts LineChart + attempts table
  • *           (NotFoundPage.tsx)   — 404 fallback
```

---

## 6. Architecture & File Map

```text
/
├── .env.example                 # Env var template (currently GEMINI_API_KEY, APP_URL)
├── .gitignore                   # Ignores node_modules, dist, .env* (keeps !.env.example)
├── index.html                   # Entry HTML + Google Fonts (Plus Jakarta Sans, Noto Sans Devanagari, IBM Plex Mono)
├── package.json                 # Scripts & dependencies
├── readme-main.md               # This master context file
├── tsconfig.json
├── vercel.json                  # SPA rewrite rule for /test/... routes
├── vite.config.ts               # Vite + React + Tailwind v4 + @ alias
└── src/
    ├── App.tsx                  # Routes + BrowserRouter (v7 future flags) + sessionId init + <html lang>
    ├── main.tsx                 # React mount + katex.min.css import
    ├── index.css                # Tailwind v4 @import, font theme vars, @media print styles
    ├── config/
    │   └── exam.ts              # SINGLE SOURCE OF TRUTH: duration, marking, subjects, thresholds, nextSession
    ├── data/
    │   ├── index.ts
    │   └── sampleQuestions.ts   # 18 bilingual JEE sample Qs (6 Phy / 6 Chem / 6 Math) with KaTeX solutions
    ├── types/
    │   └── index.ts             # Strict TS interfaces (zero `any`)
    ├── store/
    │   ├── useAttemptStore.ts      # localStorage: 'jee-mock-attempts' (+ sessionId)
    │   ├── useBookmarkStore.ts     # localStorage: 'jee-mock-bookmarks'
    │   ├── useCustomTestStore.ts   # localStorage: 'jee-mock-custom-tests'
    │   ├── useLanguageStore.ts     # localStorage: 'jee-mock-language'
    │   └── usePreferencesStore.ts  # localStorage: 'jee-mock-preferences'
    ├── lib/
    │   ├── session.ts           # (+ session.test.ts) UUID generator & validator ('jee-mock-session-id')
    │   ├── attempt.ts           # (+ attempt.test.ts) Attempt record factory, finders, date formatter
    │   ├── examEngine.ts        # (+ examEngine.test.ts) Palette state, nav, time tracking, keypad sanitizer
    │   ├── timer.ts             # (+ timer.test.ts) Timestamp-based remaining ms/s, HH:MM:SS, phases
    │   ├── i18n.ts              # (+ i18n.test.ts) Complete EN/HI dictionary, interpolate(), fallback resolver
    │   ├── math.ts              # Splits text into plain / inline ($...$) / block ($$...$$) segments
    │   ├── scoring.ts           # (+ scoring.test.ts) Pure scoring engine w/ configurable numeric tolerance
    │   ├── analysis.ts          # (+ analysis.test.ts) Chapter/difficulty/time analysis, weak areas, retest builder
    │   └── studyHelpers.ts      # (+ studyHelpers.test.ts) Countdown, chapters, subject/chapter tests, history builder
    ├── components/
    │   ├── AppHeader.tsx        # Desktop nav + scrollable mobile nav strip + language toggle
    │   ├── PaletteBadge.tsx     # NTA palette status shapes/colours
    │   ├── QuestionPalette.tsx  # Right-side palette grid + live counts (supports darkMode)
    │   ├── NumericKeypad.tsx    # On-screen numeric input & keypad (supports darkMode)
    │   ├── MathText.tsx         # KaTeX inline/block renderer
    │   ├── SubmitConfirmModal.tsx # Submission summary confirmation modal
    │   ├── AnalysisDashboard.tsx  # KPIs, Weak Areas, Recharts bar charts, Difficulty/Time/Chapter tables
    │   └── ScratchpadDrawer.tsx # Floating HTML5 canvas scratchpad (440x240, pen/eraser/swatches)
    └── pages/
        ├── HomePage.tsx         # Hero, countdown, Full/Subject/Chapter test builder, quick links
        ├── InstructionsPage.tsx # NTA instructions, language selector, Start/Resume flow
        ├── AttemptPage.tsx      # Full CBT screen, timer, integrity warnings, study tools, submit modal
        ├── ResultPage.tsx       # Scorecard, subject table, AnalysisDashboard, filterable review, PDF
        ├── BookmarksPage.tsx    # Saved questions + expandable solutions
        ├── HistoryPage.tsx      # KPIs + Recharts LineChart + past attempts table
        └── NotFoundPage.tsx     # 404 page
```

### `localStorage` Keys
| Key | Owner | Purpose |
|---|---|---|
| `jee-mock-session-id` | `src/lib/session.ts` | Anonymous student UUID |
| `jee-mock-attempts` | `useAttemptStore` | All attempts (active & submitted), responses, statuses, timeSpentMs, integrity counts, mistake tags |
| `jee-mock-custom-tests` | `useCustomTestStore` | Generated Subject-wise, Chapter-wise, and Retest mini-tests |
| `jee-mock-bookmarks` | `useBookmarkStore` | Saved question IDs |
| `jee-mock-language` | `useLanguageStore` | `'en' \| 'hi'` |
| `jee-mock-preferences` | `usePreferencesStore` | `examDarkMode`, `examFontSize` (`'sm' \| 'md' \| 'lg'`) |

### Current `src/config/exam.ts` Key Values
- `durationMinutes`: `180`
- `warningThresholdMinutes`: `10` | `criticalThresholdMinutes`: `5`
- `totalQuestions`: `75` | `totalMarks`: `300` *(note: sample data currently has 18 Qs = 72 marks)*
- `marking`: `{ correct: 4, incorrectMcq: -1, incorrectNumerical: -1, unattempted: 0 }`
- `numericalTolerance`: `0.01`
- `weakChapterAccuracyThreshold`: `60` | `slowQuestionThresholdSeconds`: `90`
- `defaultTestId`: `'sample-mock-1'`
- `nextSession.isoDate`: `'2027-01-22T09:00:00+05:30'`

---

## 7. Commands & Testing

**Two test runners are used** (running bare `vitest run` fails on the `node:test` files, so `package.json`'s `test` script explicitly scopes Vitest):

```bash
# Vitest unit tests (scoring, analysis, studyHelpers — 15 tests)
npm run test

# Node built-in unit tests (attempt, examEngine, i18n, session, timer — 21 tests)
npx --yes tsx --test src/lib/i18n.test.ts src/lib/session.test.ts src/lib/attempt.test.ts src/lib/examEngine.test.ts src/lib/timer.test.ts

# Type check & production build
npm run lint    # tsc --noEmit
npm run build   # vite build
```

---

## 8. Prioritized Code Review Issues (Awaiting Approval to Fix)

### P0 — Critical
1. **Device-clock timer cheating** (`src/lib/timer.ts`, `src/lib/attempt.ts`, `src/pages/AttemptPage.tsx`) — needs server-stamped `started_at` + offset sync (Step 9).
2. **Answers & solutions shipped in client bundle** (`src/data/sampleQuestions.ts`) — must strip keys before submit and score server-side once backend is added (Step 9).
3. **No React `ErrorBoundary`** (`src/App.tsx`, `src/main.tsx`) — unhandled runtime crash causes blank screen.
4. **No `localStorage` validation / `QuotaExceededError` handling** (all 5 Zustand stores) — add safe storage wrapper, `version`/`migrate`/shape validation, UUID re-validation on `sessionId`, and avoid duplicating full `Question` payloads in `useCustomTestStore`.
5. **Timer/auto-submit/visibility edge cases** (`src/pages/AttemptPage.tsx`) — `hasSubmittedRef` resets on effect re-runs; background tab wake inflates `timeSpentMs`; iOS `visibilitychange` can falsely count refreshes as tab switches.
6. **Step 9 Security checklist** — never prefix private/service-role keys with `VITE_`; verify admin RLS with `app_metadata.role = 'admin'` (not `user_metadata`); compute rank/percentile via `SECURITY DEFINER` RPC returning aggregates only; validate CSV/JSON bulk uploads.

### P1 — High
7. **1,000-user scale & re-render performance** — isolate `<SessionCountdown />` and `<ExamTimer />`; lazy-load secondary routes (`React.lazy`); debounce `localStorage` writes; for Step 9: CDN-cache test JSON, batch DB autosaves every 10–15s, index `(test_id, status, total_score)`, and jitter auto-submit by 0–5s.
8. **Unbounded `accumulateElapsedTime`** (`src/lib/examEngine.ts:101-114`) — cap per-flush delta so sleeping tabs don't spike chart scale.
9. **Silent fallback on missing custom tests** (`src/lib/studyHelpers.ts:133-136`, `src/pages/AttemptPage.tsx:91-95`) — avoid mis-scoring against default test; align `EXAM_CONFIG` 75 Qs vs `SAMPLE_QUESTIONS` 18 Qs on Instructions page.
10. **Scratchpad overlap & safety** (`src/components/ScratchpadDrawer.tsx`) — overlaps bottom action bar on desktop/mobile; guard `rect.width === 0` (`NaN`) and `setPointerCapture`; add `Escape` close; localize swatch `aria-label`s.
11. **`SubmitConfirmModal` focus trap** (`src/components/SubmitConfirmModal.tsx`) — trap Tab focus and restore focus on close.
12. **Small mobile touch targets & dark-mode radio contrast** (`AppHeader.tsx`, `AttemptPage.tsx`, `ResultPage.tsx`) — raise tap targets toward 40–44px; use `accent-blue-400` in dark mode.

### P2 — Medium
13. **`MathText` overflow & memoization** (`src/components/MathText.tsx`) — add `max-w-full overflow-x-auto` for long inline formulas and wrap in `React.memo`.
14. **Skip link, arrow-key `tablist` nav & `lg:h-dvh`** (`App.tsx`, `AppHeader.tsx`, `AttemptPage.tsx`).
15. **Sticky first column on `HistoryPage` table** (`src/pages/HistoryPage.tsx`).
16. **`formatCountdown` `NaN`/`Infinity` guard & `setMistakeTag` submitted-only check** (`src/lib/timer.ts`, `src/store/useAttemptStore.ts`).
17. **Replace `__dirname` with `import.meta.dirname`** in `vite.config.ts`.

---

## 9. Next Decisions Needed from User

1. **Batch A (Client Hardening):** Approve fixing P0 #3–#5, P1 #7 (client optimizations)–#12, and P2 #13–#17.
2. **Batch B (Step 9 Backend & `/admin`):** Confirm either:
   - **AI Studio Cloud SQL (PostgreSQL) + Firebase Auth** *(setup card already opened once)*, OR
   - **External Supabase project** *(decline Cloud SQL card, then generate SQL schema + RLS policies + `@supabase/supabase-js` client + `.env.example`)*.

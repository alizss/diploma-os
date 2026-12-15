# Phase 2 — Faculty Rules & Mentor DNA (Hybrid Auto-Discovery + Drop-in)

**Goal:** Build two compact, accurate reference files — `_sistem/RULES_REFERENCE.md` and `_sistem/STYLE_NOTES.md` — based on the student's **current** university rules and **their exact advisor's** recent approved theses.

> **Why this phase is magic:** University rules change every year (APA 6 → APA 7, Word templates, AI disclosure policies), and every advisor has unwritten preferences. Extracting both upfront prevents painful rewrites later.

---

## Part A: Current University Rules (BOTH AI + Student, With Quality Check)

### 🤖 Step A1 — AI Searches First + Invites Student Drop/Paste
1. Check if the student already dropped files into `01_Pravila_fakultete/`.
2. If you have web search available, search for the faculty's **latest** official thesis guidelines, Word template, printing/binding rules, and AI policy:
   - Slovenia (UM / UL / UP): `"[Fakulteta]" navodila za pisanje zaključnih del 2025 OR 2026 OR 2027 filetype:pdf`
   - Also search: `"[Fakulteta]" uporaba umetne inteligence zaključna dela` (catch current AI-disclosure policy!)
   - International: `"[University]" "[Department]" thesis formatting guidelines citation style PDF`
3. Present what you found (**exact URL + publication year**) AND explicitly ask the student to share everything they have (files OR pasted text/emails from referat/e-študij).

### 👤 Step A2 — User Micro-Task (2 minutes)
> **Vrzi v `01_Pravila_fakultete/` (ali prilepi direktno v klepet) VSE, kar imaš glede pravil:**
> - uradna navodila za pisanje (PDF) in uradno Word predlogo (`.docx`),
> - navodila za tiskanje/vezavo ali oddajo (če jih imaš na e-študiju),
> - morebitne maile iz referata ali mentorjeva posebna navodila.
> *(Če še nimaš ničesar, klikni linke zgoraj, shrani v mapo in napiši **`ok`**.)*

### 🤖 Step A3 — AI Audits Rules ("Ali je vse v redu in aktualno?") → `_sistem/RULES_REFERENCE.md`
Before extracting, **vet what the student dropped** and report back clearly:
- **Version / Freshness Check:** Flag if a dropped PDF/template looks outdated compared to a newer year found online (e.g. *"V mapi imaš predlogo 2023, na spletu pa sem našel 2025/2026 — preveri na e-študiju, katera velja!"*).
- **Completeness Check:** Flag if anything key is missing (e.g. Word template missing, AI policy unclear, or submission steps missing).
- **Conflict Rule:** Once confirmed, local files dropped into `01_Pravila_fakultete/` ALWAYS win over web snippets.

Then extract into `_sistem/RULES_REFERENCE.md`:
- **Typography & Layout:** font, size, line spacing, margins (L/R/T/B), alignment, page numbering (Roman vs Arabic), heading levels (max depth, e.g. 3 levels `3.3.1`).
- **Citation & Bibliography Style:** exact edition (e.g. APA 6 vs APA 7 vs Harvard vs IEEE), in-text format, first-mention rules (`et al.`), local vs foreign acronym formatting (e.g., SLO + `(ang. ...)`).
- **Mandatory Structure & Lengths:** required sections, abstract length + bilingual requirement, keywords count, optional sections (e.g., hypotheses / discussion optional for VS 1st cycle?).
- **Captions:** figures (above or below?), tables (above or below?), numbering format (e.g. `Slika 3.1`), source attribution format.
- **AI Usage & Disclosure Policy:** what the faculty currently permits/requires regarding generative AI (explicitly record this!).
- **Official Submission & Bureaucracy Checklist:** proofreading (*lektoriranje*), technical check, plagiarism check, repository upload (DKUM / RUL / etc.), library clearance, binding/copies.

---

## Part B: Mentor DNA — BOTH Find, AI Vets Examples, Student Confirms

### 🤖 Step B1 — AI Finds Candidate Theses (or Gives Exact 1-Click Search Link)
1. Check if `02_Primeri_mentorja/` already has PDFs.
2. If empty and web search is available, search the university repository for **2–3 newest approved theses** supervised by the student's advisor (ideally same degree level & study program *smer*):
   - Slovenia (UM): `site:dk.um.si "[Priimek mentorja]" diplomsko OR magistrsko`
   - Slovenia (UL): `site:repozitorij.uni-lj.si "[Priimek mentorja]"`
   - Slovenia (UP): `site:repozitorij.upr.si "[Priimek mentorja]"`
   - Slovenia (All): `site:openscience.si` / `site:dirros.openscience.si`
   - International: `"[University]" thesis repository "[Advisor Last Name]"`
3. Hand the student **2–3 direct clickable links** (title, year, degree level) — OR if web search is off, give them the exact 1-line search URL/query for DKUM/RUL.

### 👤 Step B2 — User Micro-Task (1–2 minutes)
> Klikni te 2–3 povezave (ali poišči svoje na DKUM/RUL), shrani PDF-je v mapo `02_Primeri_mentorja/` in napiši samo **`ok`**. Jaz bom najprej preveril, ali so res pravi primeri za tvojo smer in stopnjo!

### 🤖 Step B3 — AI Vets Dropped Examples ("Ali so primeri v redu?") → `_sistem/STYLE_NOTES.md`
Before building `STYLE_NOTES.md`, **check every PDF in `02_Primeri_mentorja/`** and tell the student honestly if any example is a weak match:
- ✅ **Right advisor?** (Or same department/program if advisor has few published theses)
- ✅ **Right degree level & *smer*?** (Don't calibrate a 1st-cycle VS thesis using a 2nd-cycle MAG thesis without noting the difference!)
- ✅ **Recent enough?** (Prefer last 2–3 years; flag anything >5 years old because formatting/citation rules likely changed!)
- ✅ **Matching thesis type?** (If the student is doing a company case study, warn if all 3 examples are pure surveys/theory and offer 1 better DKUM link.)

Once vetted, distill the good examples into `_sistem/STYLE_NOTES.md`:
- **Voice & Person:** e.g. 1st person plural (*"ugotovili smo"*, *"analizirali smo"*) vs passive vs 1st person singular.
- **Paragraph Cadence & Sentence Length:** average paragraph length, use of bullet lists, tone (practical/concise vs deeply theoretical).
- **Chapter Structure Patterns:** how chapters open (overview paragraph?), how subsections open (definition first? multi-author synthesis?), how subsections transition to the next.
- **Methods This Advisor Accepts:** e.g., case study + interviews + data analysis vs survey/Likert vs systematic literature review.
- **Empirical vs Theory Balance:** typical page split (e.g., 45% theory / 55% empirical & proposal).
- **Anonymization Pattern:** if any example uses an anonymized company, note exact phrasing (e.g., *"izbrano proizvodno podjetje X"*).
- **What Makes This Advisor Happy:** 3–5 concrete takeaways (e.g., concrete numbers, specific company recommendations, comparative tables).

### 👤 Step B4 — Student Confirmation Check (Keep Student in the Loop!)
Show a 5-bullet summary of both `RULES_REFERENCE.md` and `STYLE_NOTES.md` and ask:
> *"Evo kaj sem izvlekel iz pravil in mentorjevih nalog. Ali se vse ujema — ali ti je mentor na govorilnih urah omenil še kakšno posebno željo (npr. glede hipotez, virov ali dolžine)?"*
Record any special mentor preferences immediately in `_sistem/CONTEXT.md` (Decisions Log).

---

## Phase 2 Exit Checklist

Before moving to **Phase 3** (`phases/03-blueprint-sources.md`):
- [ ] `_sistem/RULES_REFERENCE.md` populated from current faculty guidelines (with source date/version noted).
- [ ] `_sistem/STYLE_NOTES.md` populated from 2–3 mentor/department examples (or general academic defaults if user explicitly skips examples).
- [ ] `_sistem/CONTEXT.md` updated: `Current Phase: Phase 3 — Blueprint & Sources` + submission checklist populated from `RULES_REFERENCE.md`.
- [ ] Tell the student clearly what you extracted (5 bullet summary so they feel confident!) and introduce Phase 3.

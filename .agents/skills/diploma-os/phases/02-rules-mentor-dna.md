# Phase 2 — Faculty Rules & Mentor DNA (Hybrid Auto-Discovery + Drop-in)

**Goal:** Build two compact, accurate reference files — `_sistem/RULES_REFERENCE.md` and `_sistem/STYLE_NOTES.md` — based on the student's **current** university rules and **their exact advisor's** recent approved theses.

> **Why this phase is magic:** University rules change every year (APA 6 → APA 7, Word templates, AI disclosure policies), and every advisor has unwritten preferences. Extracting both upfront prevents painful rewrites later.

---

## Part A: Current University Rules (Auto-Search First, Local Files Always Win)

### 🤖 AI Task
1. First, check if the student already dropped files into `01_Pravila_fakultete/`.
2. If you have web search available, search for the faculty's **latest** official thesis guidelines and AI policy, e.g.:
   - Slovenia (UM / UL / UP): `"[Fakulteta]" navodila za pisanje zaključnih del 2025 OR 2026 OR 2027 filetype:pdf`
   - Also search: `"[Fakulteta]" uporaba umetne inteligence zaključna dela` (to catch any new AI-disclosure policy!)
   - International: `"[University]" "[Department]" thesis formatting guidelines citation style PDF`
3. Present what you found clearly with **exact URL + publication year/version** and ask the student to confirm.
4. **If web search is unavailable or rules are behind Moodle / intranet login:** Do NOT guess! Tell the student exactly which 2–3 files to download from their student portal / faculty website.

### 👤 User Micro-Task (2 minutes)
Give the student a concrete, short checklist:
1. Check whether the guideline link I found matches your faculty's current version (or download the newest PDF + official `.docx` template from e-študij / faculty website and drop them into `01_Pravila_fakultete/`).
2. Drop your disposition / topic approval PDF (if you have it) into `00_Uradni_dokumenti/`.

### 🤖 AI Extraction → `_sistem/RULES_REFERENCE.md`
Once confirmed / dropped, read ALL files in `01_Pravila_fakultete/` (and `00_Uradni_dokumenti/`) and extract into `_sistem/RULES_REFERENCE.md`:
- **Typography & Layout:** font, size, line spacing, margins (L/R/T/B), alignment, page numbering (Roman vs Arabic), heading levels (max depth, e.g. 3 levels `3.3.1`).
- **Citation & Bibliography Style:** exact edition (e.g. APA 6 vs APA 7 vs Harvard vs IEEE), in-text format, first-mention rules (`et al.`), local vs foreign acronym formatting (e.g., SLO + `(ang. ...)`).
- **Mandatory Structure & Lengths:** required sections, abstract length + bilingual requirement, keywords count, optional sections (e.g., hypotheses / discussion optional for VS 1st cycle?).
- **Captions:** figures (above or below?), tables (above or below?), numbering format (e.g. `Slika 3.1`), source attribution format.
- **AI Usage & Disclosure Policy:** what the faculty currently permits/requires regarding generative AI (explicitly record this!).
- **Official Submission & Bureaucracy Checklist:** proofreading (*lektoriranje*), technical check, plagiarism check, repository upload (DKUM / RUL / etc.), library clearance, binding/copies.

> **Conflict Rule:** Local files dropped into `01_Pravila_fakultete/` ALWAYS override anything found via web search.

---

## Part B: Mentor DNA — Finding & Analyzing 2–3 Past Approved Theses

### 🤖 AI Task (Auto-Find Past Theses)
1. Check if `02_Primeri_mentorja/` already has PDFs.
2. If empty and web search is available, search the university repository for **2–3 newest approved theses** supervised by the student's advisor (ideally same degree level & similar topic):
   - Slovenia (UM): `site:dk.um.si "[Priimek mentorja]" diplomsko OR magistrsko`
   - Slovenia (UL): `site:repozitorij.uni-lj.si "[Priimek mentorja]"`
   - Slovenia (UP): `site:repozitorij.upr.si "[Priimek mentorja]"`
   - Slovenia (All): `site:dirros.openscience.si` or `site:dk.um.si` / `openscience.si`
   - International: `"[University]" thesis repository "[Advisor Last Name]"`
3. Hand the student **2–3 direct clickable links** (title, year, degree level) so they can download the PDFs in 60 seconds.
   - *(If web search is unavailable, give them the exact 1-line search string to paste into DKUM / RUL / their university repository.)*

### 👤 User Micro-Task (1–2 minutes)
> Klikni te 2–3 povezave, shrani PDF-je v mapo `02_Primeri_mentorja/` in napiši samo **`ok`**. (Če mentor še nima objavljenih nalog, vzemi 2–3 nedavne naloge z iste katedre/programa.)

### 🤖 AI Extraction → `_sistem/STYLE_NOTES.md`
Read the 2–3 PDFs in `02_Primeri_mentorja/` (focus on intro, methodology, one theory chapter, one empirical chapter, conclusion — no need to bloat context by dumping entire PDFs) and distill `_sistem/STYLE_NOTES.md`:
- **Voice & Person:** e.g. 1st person plural (*"ugotovili smo"*, *"analizirali smo"*) vs passive vs 1st person singular.
- **Paragraph Cadence & Sentence Length:** average paragraph length, use of bullet lists, tone (practical/concise vs deeply theoretical).
- **Chapter Structure Patterns:** how chapters open (overview paragraph?), how subsections open (definition first? multi-author synthesis?), how subsections transition to the next.
- **Methods This Advisor Accepts:** e.g., case study + interviews + data analysis vs survey/Likert vs systematic literature review.
- **Empirical vs Theory Balance:** typical page split (e.g., 45% theory / 55% empirical & proposal).
- **Anonymization Pattern:** if any example uses an anonymized company, note exact phrasing (e.g., *"izbrano proizvodno podjetje X"*).
- **What Makes This Advisor Happy:** 3–5 concrete takeaways (e.g., concrete numbers, specific company recommendations, comparative tables).

---

## Phase 2 Exit Checklist

Before moving to **Phase 3** (`phases/03-blueprint-sources.md`):
- [ ] `_sistem/RULES_REFERENCE.md` populated from current faculty guidelines (with source date/version noted).
- [ ] `_sistem/STYLE_NOTES.md` populated from 2–3 mentor/department examples (or general academic defaults if user explicitly skips examples).
- [ ] `_sistem/CONTEXT.md` updated: `Current Phase: Phase 3 — Blueprint & Sources` + submission checklist populated from `RULES_REFERENCE.md`.
- [ ] Tell the student clearly what you extracted (5 bullet summary so they feel confident!) and introduce Phase 3.

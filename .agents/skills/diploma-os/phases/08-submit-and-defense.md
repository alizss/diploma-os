# Phase 8 — Final Submission Bureaucracy & Defense Prep (`zagovor`)

**Goal:** Guide the student smoothly from advisor approval through every administrative submission step (zero missed paperwork!), build a crisp defense presentation, and run a realistic mock defense Q&A.

---

## Part A: Official Submission & Bureaucracy Checklist

### 🤖 AI Task
Pull the faculty's exact submission procedure from `_sistem/RULES_REFERENCE.md` (and verify nothing changed!) and turn it into an interactive checklist in `_sistem/CONTEXT.md`.

Typical Slovenian university workflow (always verified against the student's actual faculty rules in `RULES_REFERENCE.md`):
1. [ ] **Potrditev mentorja** (written email approval from advisor)
2. [ ] **Lektoriranje / Proofreading** (book early! After proofreader returns tracked changes, review carefully so technical terms/citations didn't get accidentally altered — you can run `verify_docx_sync.py` to double-check!)
3. [ ] **Končni tehnični pregled dokumenta:**
   - Font, margins, line spacing, Roman vs Arabic page numbers
   - Auto-updated Table of Contents, List of Figures, List of Tables, Acronyms list
   - Cover page + inner title pages match official template exactly
   - Official statements (*Izjava o avtorstvu*, *istovetnosti*, etc.)
4. [ ] **Tehnični pregled na fakulteti** (if required by faculty, e.g., sending `.docx` to technical review email)
5. [ ] **Oddaja v repozitorij (DKUM / RUL / institutional repo) & detektor plagiatov**
6. [ ] **Potrdilo knjižnice** (often required EVEN if the student never borrowed a single book!)
7. [ ] **Tisk, vezava & oddaja v referat** (check exact required copies, cover color/lettering, and which signed forms are bound vs. loose!)

Track each checkbox with the student one by one until officially submitted.

---

## Part B: Defense Presentation Blueprint (`06_Oddaja_in_zagovor/`)

### 🤖 AI Task
Check if the faculty has an official defense PowerPoint template in `01_Pravila_fakultete/`. Then design a **tight 10–12 slide deck** tailored for a typical **10–15 minute defense** (never read walls of text off slides!):

| Slide | Focus | Rule |
|-------|-------|------|
| **1. Title Slide** | Title, Student, Mentor, Faculty, Date | Official template |
| **2. Problem & Motivation** | Why this problem matters (1–2 strong stats) | Max 4 short bullets |
| **3. Goals & Research Questions** | Exact goals from Chapter 2 | Crisp bullet list |
| **4. Methodology & Data** | Research design, methods, real vs. simulated clarity | Simple visual flow |
| **5. Theoretical Foundation** | Only the 2–3 core frameworks actually used | Diagram > text |
| **6–7. Empirical Analysis / Findings** | Key baseline numbers + best 1–2 charts from Ch. 5 | Big legible numbers |
| **8–9. Proposed Solution & Validation** | Concrete model/proposal + honest validation/sensitivity | Highlight trade-offs |
| **10. Limitations & Critical Reflection** | 3 honest limitations (shows maturity to committee!) | Builds instant trust |
| **11. Key Contributions & Conclusion** | What was achieved + next steps | Memorable close |
| **12. Thank You / Questions** | Simple closing slide | Keep backup slides after this if needed |

For each slide, provide:
- **Exact slide text** (minimal, visual, max ~30–40 words per slide)
- **Visual cue** (which exact chart/table from `05_Podatki_in_slike/` to drop in)
- **Speaker notes** (natural spoken Slovenian/English script timed to ~60–90 seconds per slide!)

---

## Part C: Mock Defense Q&A Grilling (Committee Simulation)

### 🤖 AI Task
Read the student's final thesis (especially **Methodology, Findings, Limitations, and Mentor Feedback History** — because committee members almost always probe those exact spots!) and generate **10 realistic committee questions**:
- 3 Methodology / Data questions (*"Why this method instead of X? How reliable is your sample/data?"*)
- 3 Results & Assumptions questions (*"What if assumption Y doesn't hold in practice? How would you pilot this?"*)
- 2 Theory / Critical Comparison questions (*"Why did you pick framework A over B?"*)
- 2 Curveball / Limitations questions (*"What is the biggest weakness of your work, and what would you do differently?"*)

### Interactive Practice Mode
Offer to grill the student **one question at a time**:
1. Ask Question 1 like a real committee member.
2. Wait for the student's spoken/typed answer.
3. Give crisp 3-line feedback: **✅ What was strong**, **⚠️ Watch out for**, **💡 Tighter 2-sentence phrasing**.
4. Repeat until they feel calm, sharp, and 100% ready for defense day!

---

## Completion
Once submitted and defended: congratulate the graduate 🎓 and mark `Status: COMPLETED` in `_sistem/CONTEXT.md`.

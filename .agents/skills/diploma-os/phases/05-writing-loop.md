# Phase 5 — Guided Co-Writing Loop (Subsection by Subsection)

**Goal:** Write high-quality, well-cited, mentor-calibrated chapters in `04_Poglavja/` one subsection at a time, with zero context drift and automatic memory updates.

---

## Writing Architecture

- **One `.md` file per chapter** in `04_Poglavja/` (e.g., `01_uvod.md`, `02_metodologija.md`, `03_teorija_1.md`, `04_teorija_2.md`, `05_analiza.md`, `06_predlog.md`, `07_zakljucek.md`, `00_povzetek.md`).
- **Smart Order (follow `_sistem/OUTLINE.md`):**
  1. Core Theory Chapters (e.g., Ch. 3 → Ch. 4)
  2. Empirical Analysis & Proposal (e.g., Ch. 5 → Ch. 6) — *ensure Phase 4 (`CASE_PROFILE.md`) is ready first!*
  3. Methodology (Ch. 2) — *now reflects exact final methods, metrics, and data provenance*
  4. Introduction (Ch. 1)
  5. Conclusion (Ch. 7) — *must include contribution, limitations, feasibility, future work*
  6. Abstract / Povzetek (SLO + ENG) + Keywords — *written LAST!*

### Chapter Opening Hierarchy
- **New Top-Level Chapter (e.g., `3. ...`):** Start with a 3–5 sentence overview paragraph explaining what the chapter covers and why it matters for the thesis.
- **New Section with Subsections (e.g., `3.1`):** Start with 2–3 sentences previewing the subsections below.
- **Leaf Subsection (e.g., `3.1.1`):** Open with a clear definition/framing, synthesize multiple authors (compare & contrast, don't just list!), connect to the practical problem/case study, and end with a smooth bridge to the next subsection.

---

## The 3-Step Micro-Loop (Run for EVERY Subsection)

### Step 1: Pre-Flight Check (Before Drafting)
1. Read `_sistem/STYLE_NOTES.md`, `_sistem/RULES_REFERENCE.md`, `_sistem/OUTLINE.md` (this subsection), and `_sistem/SOURCES.md` (assigned sources). If writing Ch. 5 or 6, also read `_sistem/CASE_PROFILE.md`.
2. **Proactive Blocker Check:** Stop and warn the student BEFORE writing if:
   - A required source is not yet `✅ Verified` in `_sistem/SOURCES.md`.
   - A required number/interview insight is missing from `_sistem/CASE_PROFILE.md`.
   - A referenced figure or table doesn't exist yet.
3. Show the student a compact 4-line brief before drafting:
   - **Podpoglavje / Subsection:** number + title
   - **Cilj / Goal:** 1 sentence
   - **Viri / Verified Sources:** list
   - **Ciljna dolžina / Target length:** e.g. ~1 page (~300–400 words)

### Step 2: Co-Write & Review
1. Draft the subsection strictly following:
   - Required academic voice from `_sistem/STYLE_NOTES.md` (e.g. Slovenian 1st person plural: *"ugotovili smo"*, *"analizirali smo"*; company in 3rd person).
   - **Comparative literature style** (for theory): don't write "Author A says X. Author B says Y." Compare where they agree, where they diverge, and **which approach fits this thesis's context and why**.
   - **Empirical vs. Simulated precision** (for Ch. 5–6): label every simulated/expected number transparently.
   - **Zero AI-slop habits:** vary sentence lengths naturally, avoid excessive em-dashes (`—`), avoid clichéd filler transitions (*"V današnjem hitro spreminjajočem se svetu..."*, *"Ključnega pomena je poudariti..."*).
   - Every factual claim supported by a `✅ Verified` citation in the exact faculty style.
   - Every figure/table explicitly referenced in prose BEFORE it appears, with captions placed per `_sistem/RULES_REFERENCE.md` (e.g. tables ABOVE, figures BELOW).
2. Save the draft to `04_Poglavja/0X_chapter.md`.
3. Ask the student for a quick human review:
   - **👤 Tvoja 1-minutna naloga:** *"Preberi zgornje podpoglavje. Ali drži vse vsebinsko in se bere kot tvoj glas? Če kaj spremeniva, povej — drugače napiši **`ok`** in greva na naslednje podpoglavje."*

### Step 3: Post-Flight Quality Gate & Memory Sync (Mandatory After Approval!)
Before starting the next subsection, verify and update:
- [ ] **Acronyms:** Every newly introduced acronym is explained on FIRST use in the required format (e.g., Slovenian + English) and added to the **Acronyms Table** in `_sistem/PROGRESS.md`.
- [ ] **Citations:** Every citation matches a `✅ Verified` entry in `_sistem/SOURCES.md` and obeys first-mention rules (e.g. APA 6 full author list on first mention in reading order, `et al.` afterwards!).
- [ ] **Consistency:** Any numbers match `_sistem/CASE_PROFILE.md` exactly.
- [ ] **Transitions:** Final sentence bridges naturally to the next subsection.
- [ ] **Memory Sync:** Update `_sistem/PROGRESS.md` (mark subsection `✅`) and `_sistem/CONTEXT.md` (`HANDOFF` → exact next subsection).
- [ ] **Context-Window Check:** If you just finished 2–3 subsections in this chat, explicitly invite the student to start a fresh chat and type `nadaljujemo` / `continue`!

---

## When All Chapters Are Drafted

Do NOT let the student send raw drafts straight to their advisor! Route straight to **Phase 6 — Audit, Critique & Humanize** (`phases/06-audit-and-humanize.md`).

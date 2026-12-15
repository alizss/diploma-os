# Phase 3 — Master Blueprint & Verified Literature Co-Discovery

**Goal:** Turn the approved topic/disposition into a crystal-clear chapter-by-chapter map (`_sistem/OUTLINE.md`), define the smartest writing order, and assemble a **100% verified bibliography** (`_sistem/SOURCES.md` + `_sistem/PROGRESS.md`) with zero hallucinated citations.

---

## Step 1: Build `_sistem/OUTLINE.md` (Smart Writing Order)

### 🤖 AI Task
Read `00_Uradni_dokumenti/` (disposition/proposal), `_sistem/RULES_REFERENCE.md`, and `_sistem/STYLE_NOTES.md`.

Build `_sistem/OUTLINE.md` with:
1. **Smart Writing Order** (NEVER write Chapter 1 Introduction first!):
   - Default order: **`Core Theory (Ch. 3, 4) → Empirical / Analysis (Ch. 5) → Proposal / Discussion (Ch. 6) → Methodology (Ch. 2) → Introduction (Ch. 1) → Conclusion (Ch. 7) → Abstract (SLO + ENG)`**
   - *(Adapt chapter numbers to the student's actual disposition!)*
   - Explain briefly to the student *why*: writing Methodology, Intro, Conclusion, and Abstract *last* guarantees they match the real finished thesis with zero contradictions.
2. **Subsection Breakdown (up to max depth allowed by `RULES_REFERENCE.md`, typically 3 levels like `3.2.1`):**
   - Rule of thumb: Only create a level-3 subsection if there are at least 2 sibling subsections and ~0.5+ page of real substance.
   - For **every subsection**, include:
     - Target length (pages / words)
     - 3–5 concrete bullet points of what to cover
     - Planned figures/tables (if any)
     - **Assigned verified sources** (initially `[TBD — search in Step 2]`)
3. Present the proposed outline to the student for quick approval.

### 👤 User Micro-Task (2 minutes)
> Preglej predlagano kazalo v 2 minutah — ali vse ustreza tvoji dispoziciji in pričakovanjem mentorja? Če bi kaj dodal/a ali črtal/a, povej zdaj.

---

## Step 2: Seamless Co-Discovery of Academic Sources (AI + Student)

> **🔒 ANTI-HALLUCINATION LOCK:** NEVER invent a paper, author, year, page number, or DOI from memory. Every single source in `_sistem/SOURCES.md` MUST be verified via either:
> 1. A real PDF dropped into `03_Literatura/`, OR
> 2. A verified URL / DOI retrieved live via web search and confirmed to exist with matching title/authors/year.

### 🤖 AI Task — Chapter-by-Chapter Source Discovery
1. Check `03_Literatura/` and `00_Uradni_dokumenti/` (disposition bibliography) first — catalog any sources the student already has.
2. Identify source gaps per chapter (aim for a healthy mix of foundational textbooks + recent peer-reviewed journal articles from the last 5–7 years, e.g., MDPI, Springer, Elsevier/ScienceDirect, Taylor & Francis, IEEE, Open Book Publishers).
3. If web search is available, search for **real candidate papers** for each chapter's gaps:
   - Prefer open-access peer-reviewed sources (MDPI, Frontiers, Open Book Publishers, arXiv/preprints clearly labeled as preprints, university repositories) + canonical textbooks.
   - Present a clean table to the student: **Author (Year) | Title | Why it fits Chapter X | Direct Link / DOI**.
4. If web search is unavailable, give the student **3–5 ready-to-paste Google Scholar / MDPI search queries** tailored to their exact subsections.

### 👤 User Micro-Task (5–10 minutes, can be done chapter-by-chapter!)
> 1. Poglej predlagane vire zgoraj in shrani PDF-je tistih, ki so ti všeč (in/ali dodaj svoje vire iz knjižnice/Google Scholarja) v mapo `03_Literatura/`.
> 2. *(Opcijsko, močno priporočeno)* Dodaj jih v **Zotero**, da boš na koncu z 1 klikom generiral/a literaturo v Wordu.
> 3. Napiši **`ok`** (lahko tudi najprej samo za Poglavje 3, da greva hitreje pisat!).

> **Pro tip for students:** Don't force them to find all 25 sources on Day 1! Let them verify sources for **Chapter 3 first** so they feel momentum fast, then gather Chapter 4 sources right before writing Chapter 4.

---

## Step 3: Vet Sources & Populate `_sistem/SOURCES.md` + `_sistem/PROGRESS.md`

### 🤖 AI Task — Source Vetting ("Ali so viri v redu?") & `_sistem/SOURCES.md`
Before locking ANY student-dropped or web-found source into `_sistem/SOURCES.md`, **vet its academic quality** and report briefly to the student:
- ✅ **Credible & peer-reviewed?** (Flag blog posts, Wikipedia, random non-academic sites, or predatory journals — allow industry reports like McKinsey/NVIDIA/Siemens only when labeled clearly as industry reports, not peer-reviewed studies.)
- ✅ **Fresh enough?** (Prefer last 5–7 years for fast-moving fields; allow classic foundational textbooks.)
- ✅ **Actually supports the mapped subsection?** (Don't stuff irrelevant citations.)
- If a source is weak or doesn't fit, tell the student politely why and suggest a stronger replacement link.

For every vetted & verified source (read dropped PDFs in `03_Literatura/` or verified web pages):
1. Format the full reference strictly in the faculty's required citation style (`_sistem/RULES_REFERENCE.md` — e.g., APA 6 or APA 7).
2. Add an entry in `_sistem/SOURCES.md` with:
   - Full formatted citation + DOI/URL
   - **Key Claims & Findings** (4–6 concise bullets grounded strictly in the actual source — including concrete numbers/methods/findings!)
   - **Where to Cite** (exact subsection numbers from `OUTLINE.md`, e.g., `3.2.1, 3.3.2, 6.1`)
   - **Contrast / Debate Note** (how this author agrees or disagrees with another verified source — gold for critical literature analysis!)
3. Mark the source `✅` in `_sistem/PROGRESS.md` and map it into `_sistem/OUTLINE.md`.

---

## Phase 3 Exit Checklist

- [ ] `_sistem/OUTLINE.md` approved by student (smart writing order + subsection targets).
- [ ] At least the first writing chapter's sources are `✅ Verified` in `_sistem/SOURCES.md` and `_sistem/PROGRESS.md`.
- [ ] If the thesis has empirical data / company case study / charts → route to **Phase 4** (`phases/04-data-and-figures.md`) before empirical chapters (or go straight to **Phase 5** for theory chapters first, then Phase 4 before empirical chapters!).
- [ ] Update `_sistem/CONTEXT.md` `HANDOFF` with the exact next subsection to write.

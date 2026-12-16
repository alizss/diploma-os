# Phase 7 — Mentor Feedback & Revision Engine (V1 → V2 → V3 → Approval)

**Goal:** Turn raw advisor emails/comments into a bulletproof, traceable revision cycle where **not a single comment is missed**, **chapters stay 100% consistent**, and **Word/LaTeX updates are effortless**.

> **Trigger:** Student types `mentor` or pastes advisor feedback / attaches annotated `.docx`.

---

## The 6-Step Revision Protocol (Proven Across Multiple Real Review Cycles)

### Step 1: Snapshot Baseline, Log Verbatim Feedback & Create Numbered Tickets
1. **Auto-snapshot the current chapters BEFORE editing anything** (so Diploma OS Studio's **`Popravki`** tab can show exact red `−` / green `+` diffs for every change):
   ```bash
   node studio/server/snapshot.mjs "Oddaja V{N} mentorju"
   ```
   *(Skip silently if `node` or `studio/` is unavailable. Deduplicated automatically if nothing changed since the last snapshot.)*
2. Paste the advisor's **exact verbatim email/comments** into `_sistem/MENTOR_FEEDBACK_LOG.md` under a new section `## Krog #{N} (V{N} → V{N+1})` (or `## Feedback Round #{N} (V{N} → V{N+1})`) with a `### Originalno sporočilo mentorja` / `### Verbatim Advisor Feedback` blockquote (`> ...`) so Studio displays the raw message cleanly.
3. Break every single remark into numbered tickets (`M1, M2, ...` for Round 1; continue numbering `M8, M9, ...` for Round 2 so IDs never collide!) using the standard 5-column Markdown table (`| ID | Summary | Chapters | Priority | Status |` with `[ ]` / `[x]`).
4. Show the ticket table to the student and confirm if any ticket needs **student input** (e.g., new data, a decision on scope, or personal reflection) BEFORE editing.

---

### Step 2: Plan & Execute Fixes One `.md` File at a Time
1. Open a new section in `_sistem/REVISION_PLAN.md` (or create `_sistem/REVISION_PLAN_V{n}.md` for clean separation per round — keep old rounds as history, NEVER delete them!).
2. Fix tickets in `04_Poglavja/*.md` **one file at a time**, starting with `🔴 Critical` tickets.
3. For EVERY change made in `.md`, record an exact copy-paste block in `_sistem/REVISION_PLAN.md` so the student can sync into Word in seconds without hunting:

```markdown
### [Ticket M8] Chapter 6.3 — Clarify simulated vs. actual results

**Ctrl+F (NAJDI / FIND):**
> [exact 1–2 existing sentences in the Word document]

**ZAMENJAJ Z / REPLACE WITH (or PRILEPI ZA / INSERT AFTER):**
> [exact new polished text]

**STATUS:** [ ] Pending in Word | [x] Done in .md
```

---

### Step 3: Mandatory Cross-Chapter Consistency Audit (`grep` Rule!)
> **Hard-Won Lesson:** Fixing a number, claim, or method in Chapter 2.4 without checking Chapters 5, 6, and 7 creates silent contradictions that advisors catch immediately.

Immediately after fixing ANY factual claim, number, metric, algorithm name, or scope boundary:
1. Search across ALL files in `04_Poglavja/*.md` (and `_sistem/CASE_PROFILE.md`, `_sistem/PROGRESS.md`) for that term/number.
2. Update every other occurrence right away and add its `NAJDI / ZAMENJAJ` block to `_sistem/REVISION_PLAN.md`.
3. Run the checker scripts:
   ```bash
   python3 .agents/skills/diploma-os/scripts/check_acronyms.py 04_Poglavja _sistem/PROGRESS.md
   python3 .agents/skills/diploma-os/scripts/check_consistency.py 04_Poglavja _sistem/CASE_PROFILE.md
   ```

---

### Step 4: Student Syncs Into Word / LaTeX
Give the student a super clean micro-task:
- **👤 Tvoja naloga:**
  1. Shrani kopijo svojega Worda kot `06_Oddaja_in_zagovor/Naloga_v{N}.docx` (nikoli ne prepiši prejšnje verzije!).
  2. Odpri **Diploma OS Studio (`http://127.0.0.1:3456`) → zavihek `Popravki`**: klikni **`M1`**, pritisni **`Poišči (Cmd+F)`**, nato **`Kopiraj novo`**, prilepi v Word in označi **`Opravljeno`** → **`Naprej (M2)`** … *(ali sledi `_sistem/REVISION_PLAN.md`, če ne uporabljaš Studia)*.
  3. Posodobi kazala v Wordu (desni klik na Kazalo → *Update Field / Posodobi polje*).
  4. Ko končaš, napiši **`preveri word`** — naredil bom končni pressure-test direktno nad tvojo `.docx` datoteko!

---

### Step 5: Pressure-Test Against the ACTUAL `.docx` (Never Trust Blind Copy-Paste!)
When the student says `preveri word` / `check word`:
1. Run the built-in Word verification script against `06_Oddaja_in_zagovor/Naloga_v{N}.docx`:
   ```bash
   python3 .agents/skills/diploma-os/scripts/verify_docx_sync.py 06_Oddaja_in_zagovor/Naloga_v{N}.docx _sistem/REVISION_PLAN.md
   ```
2. Verify EVERY single advisor ticket (`M1..Mn`) literally against the actual text inside the `.docx` (catching missed pastes, broken numbering, leftover old figures, or formatting glitches).
3. If anything was missed, add a short `### PART 2 — MISSED IN WORD` list so the student fixes the last 1–2 items in 2 minutes.

---

### Step 6: Draft a Concise, Professional Email to the Advisor
Only AFTER the pressure-test is 100% clean, draft a short, respectful email for the student to send with `Naloga_v{N}.docx`:
- Polite greeting
- Brief bullet list mapping each advisor comment → exact fix made (with chapter numbers)
- Warm sign-off asking for review / approval

Update `_sistem/MENTOR_FEEDBACK_LOG.md` (mark round status) and `_sistem/CONTEXT.md` (`HANDOFF`).

**When the advisor replies with approval (e.g., *"naloga je ok, lahko nadaljuješ s postopkom za zagovor"*):**
- Celebrate briefly 🎉, log approval in `_sistem/MENTOR_FEEDBACK_LOG.md`, and transition to **Phase 8 — Final Submission & Defense** (`phases/08-submit-and-defense.md`)!

# REVISION_PLAN — Mentor Feedback → Word/LaTeX Patch Guide (Managed by AI)

## Standard Revision Process (Every Round)
1. Log verbatim advisor feedback in `_sistem/MENTOR_FEEDBACK_LOG.md` as numbered tickets (`M1..Mn`).
2. Add a new round section below (`## V2 — Fixes for Feedback Round #1`) — never delete past rounds.
3. Edit `04_Poglavja/*.md` one file at a time; immediately search across ALL other chapters for consistency (`grep` rule).
4. Record every exact `Ctrl+F (NAJDI / FIND)` → `ZAMENJAJ Z / REPLACE WITH` block below for effortless Word/LaTeX syncing.
5. After syncing into `.docx`, run `verify_docx_sync.py` to pressure-test every ticket directly against the Word file before emailing the advisor.

---

<!-- Template per revision block:

## V2 — Fixes for Feedback Round #1 (YYYY-MM-DD)

### [M1] Chapter 2.4 — Clarify empirical vs. simulated data

**Ctrl+F (NAJDI / FIND):**
> [Exact existing sentence in Word]

**ZAMENJAJ Z / REPLACE WITH (or PRILEPI ZA / INSERT AFTER):**
> [Exact new text]

**STATUS:** `[x]` Done in `.md` | `[ ]` Synced in Word | `[ ]` Pressure-tested

-->

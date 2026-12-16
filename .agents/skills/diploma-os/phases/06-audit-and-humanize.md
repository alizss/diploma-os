# Phase 6 — Audit, Critical Thinking & Humanization Pass

**Goal:** Either **(A) Audit an existing student draft** (Entry Point 2) OR **(B) Mentor-proof the full draft before sending V1 to the advisor**.

> **Why this phase exists:** Real advisors immediately spot uniform, generic AI prose and thin critical thinking. Passing this gate BEFORE sending V1 saves weeks of painful rejections.

---

## Mode A: Auditing an Existing Student Draft (Entry Point 2)

When a student arrives with an existing `.docx` or `.md` draft:
1. Extract/read the text (if `.docx`, you can run `python3 .agents/skills/diploma-os/scripts/verify_docx_sync.py --extract <file.docx>` or inspect directly).
2. Audit it against 6 dimensions and return a clear, encouraging **Traffic-Light Report (🔴 Critical / 🟠 Important / 🟢 Good)**:
   - **Structure & Rules Compliance** (vs. `_sistem/RULES_REFERENCE.md` and disposition)
   - **Citations & Source Integrity** (unsupported claims? outdated/unverified citations? APA format errors?)
   - **Literature Depth** (just summarizing authors one-by-one, or actual comparative synthesis?)
   - **Empirical vs. Simulated Clarity** (are assumptions, validation, and real data clearly separated?)
   - **Critical Thinking & Limitations** (is there an honest limitations section and student voice?)
   - **Style & AI-Tell Risk** (uniform cadence, repetitive clichés, em-dash overuse, missing acronyms)
3. Convert findings into a concrete step-by-step action plan in `_sistem/CONTEXT.md` and ask the student: *"Gremo reševat po vrsti od rdečih točk naprej?"*

---

## Mode B: Pre-Submission Mentor-Proofing (4 Mandatory Passes)

Run all 4 passes before the student exports V1 for their advisor:

### Pass 1: The 5-Question Author Critical-Thinking Interview (Student's Real Voice!)
Never fake personal critical reflection — **interview the student**! Ask them these 5 short questions in plain language (they can answer in casual bullet points or voice-to-text):

**Slovenian:**
> Preden pošljeva nalogo mentorju, rabiva tvoje **lastno kritično razmišljanje** (to je tisto, kar loči odlično nalogo od generičnega besedila). Odgovori čisto po svoje, v 2–3 stavkih na vprašanje:
> 1. **Zakaj meniš, da je tvoj predlog/pristop res najbolj primeren za to konkretno okolje/podjetje?**
> 2. **Katere so po tvojem mnenju največje slabosti ali tveganja tvojega predloga v praksi?**
> 3. **Katera predpostavka v tvoji analizi je najbolj tvegana (kaj se zgodi, če ne drži)?**
> 4. **Kaj bi danes, ko si pregledal/a literaturo in podatke, naredil/a drugače?**
> 5. **Kateri rezultat analize ali podatek te je osebno najbolj presenetil in zakaj?**

**English:**
> Before sending your draft to your advisor, we need **your own critical perspective** (this is what separates a real thesis from generic AI text). Answer casually in 2–3 sentences each:
> 1. **Why do you believe your proposed approach fits this specific company/problem best?**
> 2. **What are the biggest real-world weaknesses or risks of your proposal?**
> 3. **Which assumption in your analysis is the riskiest (what breaks if it's wrong)?**
> 4. **Knowing what you know now, what would you do differently?**
> 5. **Which finding or number genuinely surprised you most, and why?**

**🤖 AI Task after receiving answers:** Weave the student's *genuine ideas and reasoning* (preserving their authentic logic, polished into clean academic prose) into:
- Analysis / Proposal discussion
- Dedicated **Limitations & Risks** subsection (make sure one exists!)
- **Conclusion** (research contribution, honest critique, implementation feasibility, future research)

---

### Pass 2: Comparative Literature Upgrade
Scan theory chapters (`04_Poglavja/`):
- Flag any section that reads like a shopping list (*"Author A states... Author B states... Author C states..."*).
- Upgrade with brief synthesis bridges: *where authors agree, where they diverge, and what that means for this thesis*.

---

### Pass 3: Style Calibration & Anti-AI-Tell Pass
Read `_sistem/STYLE_NOTES.md` and scan all chapters in `04_Poglavja/` for common AI tells:
- **Em-dash overuse (`—`):** Cut excessive parenthetical dashes; replace with periods, commas, or natural clauses.
- **Cliché openers & filler:** Remove *"V današnjem dinamičnem svetu"*, *"Ključnega pomena je"*, *"Pomembno je poudariti, da"*, *"delve into"*, *"in conclusion, it is clear that"*.
- **Uniform sentence rhythm:** Mix crisp short sentences (10–15 words) with compound analytical sentences.
- **Overconfident claims:** Soften unbacked claims about future outcomes into transparent, evidence-grounded language (*"simulirani učinki kažejo..."*, *"pod predpostavko..."*).
- **Check against faculty AI disclosure policy** in `_sistem/RULES_REFERENCE.md` — remind the student of their faculty's exact rule so *they* decide how to handle compliance.

---

### Pass 4: Automated Consistency & Integrity Checks (Run Scripts!)
Run the zero-dependency Python checkers if Python 3 is available:
```bash
python3 .agents/skills/diploma-os/scripts/check_acronyms.py 04_Poglavja _sistem/PROGRESS.md
python3 .agents/skills/diploma-os/scripts/check_consistency.py 04_Poglavja _sistem/CASE_PROFILE.md
```
Also verify manually / via search:
- Every figure (`Slika X.Y`) and table (`Tabela X.Y`) is numbered sequentially in reading order AND referenced in prose.
- First-mention citation rules hold across **reading order** (remember: Ch. 2 is read BEFORE Ch. 3 & 4 even though it was written later!).
- Zero forbidden real company/person names appear anywhere if the thesis is anonymized.
- Zero `[MANJKA VIR / SOURCE NEEDED]` placeholders remain.

---

## Phase 6 Exit Checklist

- [ ] Student's 5 critical-thinking answers woven into analysis, limitations, and conclusion.
- [ ] Limitations subsection present and honest.
- [ ] Style & anti-AI pass completed across all chapters.
- [ ] Acronym, citation, figure/table numbering, and cross-chapter consistency checks passed.
- [ ] Run `node studio/server/snapshot.mjs "Oddaja V1 mentorju"` (if `node` & `studio/` exist) to lock the clean `v1` baseline in Studio.
- [ ] Give the student an explicit, zero-guesswork **V1 Word Assembly Micro-Task**:
  - **👤 Tvoja naloga (sestavljanje V1 v Wordu):**
    1. Odpri uradno predlogo fakultete iz `01_Pravila_fakultete/` in jo takoj shrani kot **`06_Oddaja_in_zagovor/Naloga_v1.docx`** (*File → Save As / Shrani kot* — nikoli ne piši čez originalno predlogo!).
    2. V **Diploma OS Studio (`http://127.0.0.1:3456`) → `Naloga`** pojdi poglavje po poglavje (`Povzetek` → `7. Zaključek`), klikni **`Kopiraj za Word`** in pritisni `Cmd+V` / `Ctrl+V` v Word.
    3. V Wordu posodobi kazala (desni klik na Kazalo → *Update Field / Posodobi polje*) in shrani `Naloga_v1.docx`.
    4. Pošlji `Naloga_v1.docx` mentorju — ko dobiš odgovor, samo napiši **`mentor`**!
- [ ] Update `_sistem/CONTEXT.md` `HANDOFF` → **Phase 7** (waiting on advisor feedback).

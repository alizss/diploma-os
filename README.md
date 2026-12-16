![Diploma OS — A-to-Z Operating System for Writing, Revising & Defending Your Thesis](./assets/hero-banner.jpg)

# 🎓 Diploma OS

> **🇸🇮 Pišeš diplomsko ali magistrsko v slovenščini? Začni tukaj → [PREBERI_ME.md](./PREBERI_ME.md)** *(brez programerskega žargona, 5 minut do začetka)*

**An open-source, A-to-Z operating system for writing, revising, and defending a Bachelor's or Master's thesis — combining persistent AI agent memory (`_sistem/`), a zero-install local visual workspace (**Diploma OS Studio**), and battle-tested advisor revision workflows.**

Works plug-and-play in **Claude Desktop (`Code` tab)**, **Antigravity**, **Codex app**, **Cursor**, **T3 Code**, **Windsurf**, **Claude Code CLI**, and **OpenCode**.

---

## How All 3 Pieces Work Together (Zero Chaos)

Everything lives inside **one local folder** on your computer — $0 hosting, 100% private:

| Piece | Role | Why It Works |
|-------|------|--------------|
| **1. Your AI App + Model** *(e.g. Claude Desktop + Claude Pro, Antigravity + Google, Codex + ChatGPT Plus, Cursor + Cursor Pro, or T3 Code + your AI account)* | **The Brain (Chat).** Type `start` / `začni`, discover rules & verified sources, co-write chapters, and paste advisor emails. | Uses your normal AI account — **zero API keys**. *(Note: downloading an editor/harness like Cursor or T3 Code alone does not include unlimited AI — see **[SETUP.md](./SETUP.md)** & **[MODELS.md](./MODELS.md)**.)* |
| **2. Diploma OS Studio** *(auto-opens at `http://127.0.0.1:3456`)* | **The Clean Visual Desk.** Read & edit chapters (`Normal` or `MD`), view PDFs/CSVs side-by-side, 1-click **`Copy for Word`** / **`Copy MD`**, and step through advisor revisions (`M1 → M2 …`) as coding-tool red (`−`) / green (`+`) diffs. | Never stare at raw Markdown syntax or lose track of edits across rounds. Runs locally with zero `npm install` (just Node.js). |
| **3. Official Word `.docx` Template** | **Your Final Submission File.** Paste cleanly from Studio (`Cmd+V` / `Ctrl+V`) so faculty margins, headers, page numbers, and Table of Contents never break. | 100% university formatting compliance without fragile Word automation. |

### Diploma OS Studio — Live Preview

![Diploma OS Studio — Clean Chapters, MD Mode & Side-by-Side Files](./assets/studio-workspace.png)

![Diploma OS Studio — Multi-Round Mentor Revisions with Red/Green Cmd+F Diffs](./assets/studio-revisions.png)

---

## Why Diploma OS Exists

Most students try to write a thesis by pasting paragraphs into a browser chat (ChatGPT / Claude web). After 10 pages, the chat forgets earlier chapters, invents fake citations, blurs real data with estimates, and produces robotic prose that advisors reject immediately.

**Diploma OS fixes all of that automatically:**
- **Zero-Context-Loss Memory (`_sistem/`):** Every decision, source, acronym, chapter status, and handoff lives in structured files managed 100% by the AI. Start a new chat anytime and type **`continue`** *(or **`nadaljujemo`**)*.
- **Fresh Faculty Rules (Never Stale):** Searches for your university's *current* guidelines + prioritizes any PDF/template you drop into `01_Pravila_fakultete/`.
- **Mentor DNA Calibration:** Finds 2–3 recent approved theses by *your exact advisor* (DKUM / RUL / university repo) and extracts their real style and expectations.
- **Zero Hallucinated Citations:** AI + Student co-discover real peer-reviewed sources with verified PDFs or DOIs. Unverified citations are blocked.
- **Built-in Anti-AI-Slop & Critical Thinking Gate:** Interviews *you* on 5 critical questions, upgrades literature into comparative synthesis, and strips robotic AI tells before you ever send V1.
- **Visual Mentor Revision Engine (`Popravki` / `Revisions`):** Paste your advisor's email in your AI chat → numbered tickets (`M1..Mn`) → chapter edits → open Studio to read the original advisor email, step **`M1 → M2 → Mn`**, copy exact `Cmd+F` anchor phrases, and paste only changed paragraphs into Word.

---

## The A → Z Journey

![How Diploma OS Works — From Blank Page to Defense (A → Z)](./assets/how-it-works-a2z.jpg)

<details>
<summary>Text / Mermaid diagram version</summary>

```mermaid
flowchart LR
    P1["1. Onboarding<br/>(Start / Draft / Mentor)"] --> P2["2. Faculty Rules<br/>& Mentor DNA"]
    P2 --> P3["3. Blueprint &<br/>Verified Sources"]
    P3 --> P4["4. Empirical Data<br/>& Figures (Opt.)"]
    P4 --> P5["5. Guided Co-Writing<br/>(Subsection Loop)"]
    P5 --> P6["6. Author Interview<br/>& Anti-AI Audit"]
    P6 --> P7["7. Mentor Revisions<br/>& Word Sync"]
    P7 -.->|"New round"| P7
    P7 --> P8["8. Submission &<br/>Defense Q&A"]
```

</details>

---

## Quickstart (Pick Your Path)

![Start in 5 Minutes — Zero Coding Needed](./assets/quickstart-4-steps.jpg)

### Path A — Regular Student (Zero Terminal, ~5 Minutes)
1. Set up **one** desktop AI app paired with your AI account *(important: App/Editor ≠ AI Model — see **[SETUP.md](./SETUP.md)** or **[NASTAVITEV.md](./NASTAVITEV.md)** for click-by-click setup with zero API keys)*.
2. Click **`<> Code` → `Download ZIP`** at the top of this page and unzip the folder anywhere on your computer.
3. Open the unzipped `diploma-os` folder in your AI app and type **one word**:
   - **`začni`** (for Slovenian 🇸🇮)
   - **`start`** (for English 🇬🇧 or any other language)
4. **Diploma OS Studio opens automatically** in your browser (`http://127.0.0.1:3456`) and stays live in the background as you work *(requires free [Node.js](https://nodejs.org/); you can also double-click `Zaženi_Diploma_OS.command` on Mac or `Zazeni_Diploma_OS.bat` on Windows anytime)*.

### Path B — Power User / Developer (1-Command Agent Skill)
Install directly as an Agent Skill (Claude Code, Cursor, Antigravity, Codex, T3 Code, OpenCode):
```bash
npx skills add alizss/diploma-os
```
Then open any empty folder and tell your agent: *"use diploma-os to start my thesis"* — it automatically scaffolds `00_`–`06_` and `_sistem/` and starts Phase 1.

---

## What the Student Brings vs. What Diploma OS Does

> **Academic Integrity First:** Diploma OS is a **research & writing co-pilot**, not a ghostwriter. Submitting raw AI text without real sources and your own analysis will get rejected by your advisor (and violate university rules).

| 👤 What YOU Must Bring | 🤖 What Diploma OS Handles |
|------------------------|----------------------------|
| Your topic / approved disposition | Persistent memory & instant `continue` resume |
| Latest faculty rules PDF + Word template *(AI helps search!)* | Extracting rules, citation format & AI policy |
| 2–3 recent mentor theses *(AI finds DKUM/repo links!)* | Extracting your advisor's style & expectations |
| Real sources *(co-discovered with AI, DOI-verified)* | Mapping claims to chapters with zero fake citations |
| Real company / survey / interview data (if empirical) | Drafting, comparative critique & acronym/consistency checks |
| **Your own answers** to the 5 Critical-Thinking questions | Turning mentor emails into tracked `M1..Mn` tickets & visual `Cmd+F` Word diffs |
| Final read-through & ownership of every claim | Submission checklist, defense slides & mock Q&A grilling |

---

## Folder Overview (You Only Touch `00`–`06`)

![Where Does Everything Go? — Simple Folder Guide](./assets/folder-drop-guide.png)

```text
diploma-os/
├── Zaženi_Diploma_OS.command  # 🍎 Mac double-click launcher for Studio (auto-opens via AI too)
├── Zazeni_Diploma_OS.bat      # 🪟 Windows double-click launcher for Studio
├── PREBERI_ME.md              # 🇸🇮 Stupid-simple Slovenian quickstart
├── NASTAVITEV.md              # 🇸🇮 Slovenian setup guide (Apps vs. Models)
├── SETUP.md                   # 🇬🇧 English setup guide (Apps vs. Models)
├── MODELS.md                  # Traffic-light LLM model recommendations
├── 00_Uradni_dokumenti/       # Drop: disposition, approval, consent
├── 01_Pravila_fakultete/      # Drop: current faculty guidelines PDF + Word template
├── 02_Primeri_mentorja/       # Drop: 2–3 recent approved theses from your advisor
├── 03_Literatura/             # Drop: verified PDFs of articles & books
├── 04_Poglavja/               # AI & Studio save chapters here (.md)
├── 05_Podatki_in_slike/       # Optional: datasets, interview notes, charts
├── 06_Oddaja_in_zagovor/      # Official Word versions (v1, v2, v3), final PDF, defense slides
├── studio/                    # Local Diploma OS Studio web UI (zero-install runtime)
└── _sistem/                   # Managed 100% automatically by the AI (hands-off!)
```

---

## Simple Chat Commands Anytime

| Slovenian | English | What It Does |
|-----------|---------|--------------|
| `začni` | `start` | Launch Phase 1 onboarding + auto-open Studio |
| `nadaljujemo` | `continue` | Resume instantly in a fresh chat with full memory |
| `stanje` | `status` | Show chapter progress, verified sources, and next step |
| `viri` | `sources` | Co-discover and verify academic sources for the active chapter |
| `pregled` | `audit` | Run critical-thinking audit, style check, and consistency scripts |
| `mentor` | `mentor` | Start a structured mentor feedback → visual Word diff cycle |
| `zagovor` | `defense` | Submission checklist, defense slide blueprint & mock Q&A grilling |

---

## Setup & Models

- 🇬🇧 Full Setup Guide (Apps vs. Models, Studio, Word, Zotero): **[SETUP.md](./SETUP.md)**
- 🇸🇮 Celotna slovenska navodila za nastavitev: **[NASTAVITEV.md](./NASTAVITEV.md)**
- 🧠 AI Apps vs. Models Guide: **[MODELS.md](./MODELS.md)**

---

## License

MIT — free to use, adapt, share, and contribute presets for your university. See [LICENSE](./LICENSE).

![Diploma OS — A-to-Z Operating System for Writing, Revising & Defending Your Thesis](./assets/hero-banner.jpg)

# 🎓 Diploma OS

> **🇸🇮 Pišeš diplomsko ali magistrsko v slovenščini? Začni tukaj → [PREBERI_ME.md](./PREBERI_ME.md)** *(brez programerskega žargona, 5 minut do začetka)*

**An open-source, A-to-Z operating system for writing, revising, and defending a Bachelor's or Master's thesis — built to be stupid simple for any student, powered by persistent AI memory and battle-tested through real advisor review cycles.**

Works plug-and-play in **Antigravity**, **Cursor**, **Claude Code / Claude Desktop**, **Codex**, **Windsurf**, and **OpenCode**.

---

## Why Diploma OS Exists

Most students try to write a thesis by pasting paragraphs into a browser chat (ChatGPT / Claude web). After 10 pages, the chat forgets earlier chapters, invents fake citations, blurs real data with estimates, and produces robotic prose that advisors reject immediately.

**Diploma OS fixes all of that automatically:**
- **Zero-Context-Loss Memory (`_sistem/`):** Every decision, source, acronym, chapter status, and handoff lives in structured files managed 100% by the AI. Start a new chat anytime and type **`continue`** *(or **`nadaljujemo`**)*.
- **Fresh Faculty Rules (Never Stale):** Instead of hardcoding outdated 2024 rules, the AI searches for your university's *current* guidelines + lets you drop local PDFs (`01_Pravila_fakultete/`) that always take priority.
- **Mentor DNA Calibration:** The AI helps you find 2–3 recent approved theses by *your exact advisor* (e.g. DKUM / RUL / university repo) and extracts their real style, structure, and expectations.
- **Zero Hallucinated Citations:** AI + Student co-discover real peer-reviewed sources with verified PDFs or DOIs. Unverified citations are blocked.
- **Built-in Anti-AI-Slop & Critical Thinking Gate:** Born directly from real advisor rejections — interviews *you* on 5 critical questions, upgrades literature into comparative synthesis, and strips robotic AI tells before you ever send V1.
- **Mentor Feedback → Revision Engine:** Paste your advisor's email → numbered tickets (`M1..Mn`) → chapter edits → cross-chapter consistency audit → exact `Ctrl+F` (`FIND / REPLACE`) patch guide for Word/LaTeX → automated `.docx` pressure-test.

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
    P6 --> P7["7. Mentor Revisions<br/>& DOCX Sync"]
    P7 -.->|"New round"| P7
    P7 --> P8["8. Submission &<br/>Defense Q&A"]
```

</details>

---

## Quickstart (Pick Your Path)

![Start in 5 Minutes — Zero Coding Needed](./assets/quickstart-4-steps.jpg)

### Path A — Regular Student (Zero Terminal, ~5 Minutes)
1. Install **one** AI workspace app *(no API keys, no terminal, click-by-click beginner walkthrough in **[SETUP.md](./SETUP.md)** or **[NASTAVITEV.md](./NASTAVITEV.md)** — Cursor, Antigravity, Claude Desktop Code tab, or Codex)*.
2. Click the green **`Code` → `Download ZIP`** button at the top of this page and unzip the folder anywhere on your computer.
3. Open the unzipped `diploma-os` folder in your AI app.
4. Type **one word** in the chat:
   - **`začni`** (for Slovenian 🇸🇮)
   - **`start`** (for English 🇬🇧 or any other language)

That's it. The AI takes over, asks 1 simple question at a time, and clearly splits every step into **🤖 AI Task** vs **👤 Your 2-minute Task**.

### Path B — Power User / Developer (1-Command Agent Skill)
Install directly as an Agent Skill (Claude Code, Cursor, Antigravity, Codex, OpenCode):
```bash
npx skills add alizss/diploma-os
```
Then open any empty folder and tell your agent: *"use diploma-os to start my thesis"* — it automatically scaffolds the folders (`00_`–`06_` and `_sistem/`) and starts Phase 1.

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
| **Your own answers** to the 5 Critical-Thinking questions | Turning mentor emails into tracked tickets & Word patches |
| Final read-through & ownership of every claim | Submission checklist, defense slides & mock Q&A grilling |

---

## Folder Overview (You Only Touch `00`–`06`)

![Where Does Everything Go? — Simple Folder Guide](./assets/folder-drop-guide.png)

```text
diploma-os/
├── PREBERI_ME.md            # 🇸🇮 Stupid-simple Slovenian quickstart
├── NASTAVITEV.md            # 🇸🇮 Slovenian tool & LLM setup guide
├── SETUP.md                 # 🇬🇧 English tool & LLM setup guide
├── MODELS.md                # Traffic-light LLM model recommendations
├── 00_Uradni_dokumenti/     # Drop: disposition, approval, consent
├── 01_Pravila_fakultete/    # Drop: current faculty guidelines PDF + Word template
├── 02_Primeri_mentorja/     # Drop: 2–3 recent approved theses from your advisor
├── 03_Literatura/           # Drop: verified PDFs of articles & books
├── 04_Poglavja/             # AI writes & updates chapters here (.md)
├── 05_Podatki_in_slike/     # Optional: datasets, interview notes, charts
├── 06_Oddaja_in_zagovor/    # Word versions (v1, v2, v3), final PDF, defense slides
└── _sistem/                 # Managed 100% automatically by the AI (hands-off!)
```

---

## Simple Chat Commands Anytime

| Slovenian | English | What It Does |
|-----------|---------|--------------|
| `začni` | `start` | Launch Phase 1 onboarding (from scratch, partial draft, or mentor feedback) |
| `nadaljujemo` | `continue` | Resume instantly in a fresh chat with full memory |
| `stanje` | `status` | Show chapter progress, verified sources, and next step |
| `viri` | `sources` | Co-discover and verify academic sources for the active chapter |
| `pregled` | `audit` | Run critical-thinking audit, style check, and consistency scripts |
| `mentor` | `mentor` | Start a structured mentor feedback → Word patch revision cycle |
| `zagovor` | `defense` | Submission checklist, defense slide blueprint & mock Q&A grilling |

---

## Setup & Models

- 🇬🇧 Full Setup Guide (Tools, Word, Zotero, Models): **[SETUP.md](./SETUP.md)**
- 🇸🇮 Celotna slovenska navodila za nastavitev: **[NASTAVITEV.md](./NASTAVITEV.md)**
- 🧠 Model Recommendations: **[MODELS.md](./MODELS.md)**

---

## License

MIT — free to use, adapt, share, and contribute presets for your university. See [LICENSE](./LICENSE).

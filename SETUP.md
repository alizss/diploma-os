# 🛠️ Setup Guide (Plug & Play — 5 Minutes)

![Start in 5 Minutes — Zero Coding Needed](./assets/quickstart-4-steps.jpg)

You only need **3 core tools** to run **Diploma OS** from A to Z.

---

## 1. Choose ONE AI Workspace App

> **Why NOT ChatGPT / Claude in the web browser?**
> Browser chat cannot read your local folders, cannot verify your literature PDFs, and cannot maintain persistent `_sistem/` memory files. After ~10 pages, browser chats lose track of earlier chapters and start hallucinating.

Pick **one** desktop/CLI app that can open a local folder — **Diploma OS is pre-wired for all of them**:

| App | Best For | How to Start | Recommended Tier |
|-----|----------|--------------|------------------|
| **Antigravity** | Beginners & power users (clean UI, built-in skills & web search) | Open `diploma-os` folder → type `start` | Free to try / Pro (~$20/mo) |
| **Cursor** | Non-coders wanting a clean visual UI (pick Claude / Gemini / GPT) | *File → Open Folder* (`diploma-os`) → type `start` | Free trial / Pro (~$20/mo) |
| **Claude Desktop (Code tab)** / **Claude Code** | Top-tier academic prose & long-document consistency | Open `diploma-os` folder → type `start` | Claude Pro (~$20/mo) |
| **Codex App / CLI** | Existing ChatGPT Plus subscribers | Open `diploma-os` folder → type `start` | ChatGPT Plus (~$20/mo) |

*(Also works out-of-the-box in Windsurf, OpenCode, and VS Code + Copilot. Developers can alternatively run `npx skills add alizss/diploma-os`.)*

---

## 2. Which LLM Model Should You Pick?

See **[MODELS.md](./MODELS.md)** for the full traffic-light guide. Short version:
- 🟢 **Use flagship reasoning/writing models** (Claude Opus / Sonnet, Gemini Pro, GPT-5 class) for outlining, drafting, critical literature comparison, and mentor revisions.
- 🔴 **Avoid weak/tiny free models** for citations or drafting — they fabricate references and write obvious AI prose that advisors reject.
- 🌐 **Keep Web Search enabled** if your app supports it so Diploma OS can auto-discover current faculty rules, past advisor theses, and real peer-reviewed papers. (If offline/disabled, Diploma OS seamlessly gives you 1-click search queries instead.)

---

## 3. Minimalist Companion Tools

1. **Microsoft Word** (or **LaTeX / Overleaf**)
   - Most universities provide Microsoft 365 free with your student email and require their official `.docx` template.
   - Diploma OS keeps clean, diffable `.md` chapters in `04_Poglavja/` and generates exact `Ctrl+F` (`FIND / REPLACE`) patch guides + automated `.docx` verification when you sync to Word.
2. **Zotero** *(free — [zotero.org](https://www.zotero.org/))*
   - Install Zotero + its Word plugin before drafting. It formats APA/Harvard/IEEE bibliographies cleanly so nothing breaks during revisions.
3. *(Optional)* **Python 3**
   - Only needed if you run quantitative analysis/charts or want to run the built-in zero-dependency checker scripts (`check_acronyms.py`, `check_consistency.py`, `verify_docx_sync.py`). No `pip install` needed — all built-in scripts use only Python's standard library!

---

## Ready?

1. Unzip `diploma-os` (or install via `npx skills add alizss/diploma-os`).
2. Open the folder in your AI app.
3. Type **`start`** *(or **`začni`** for Slovenian)*.

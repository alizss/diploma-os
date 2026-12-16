# 🛠️ Complete Beginner Setup Guide (Step-by-Step, 5 Minutes)

![Start in 5 Minutes — Zero Coding Needed](./assets/quickstart-4-steps.jpg)

> **First, relax — zero tech skills required:**
> - ❌ **NO** coding required.
> - ❌ **NO** terminal / command line required.
> - ❌ **NO** API keys or developer billing required — you sign in with a regular account just like Netflix or Spotify.
> - ✅ Takes **5–10 minutes** once. Just follow the clicks below.

---

## ⚠️ Important First: App / Editor ≠ AI Model

Before downloading anything, understand this 10-second rule so you don't get stuck:

> **Downloading an app like Cursor, T3 Code, or VS Code alone does NOT give you free unlimited AI.**
> To work with Diploma OS, you need **two things** (most official apps bundle both together):
> 1. **An AI Account / Model (the brain):** e.g. **Claude Pro**, **ChatGPT Plus**, **Google AI / Gemini Pro**, or **Cursor Pro**.
> 2. **A Desktop App / Harness (the hands):** an app that can actually read your local `diploma-os` folder and edit your chapters.

**Pick the easiest match for what you already have:**
- Already have **Claude Pro**? → Install **Claude Desktop** (click the `Code` tab) — **$0 extra**.
- Already have **ChatGPT Plus**? → Install **Codex app** — **$0 extra**.
- Already have a **Google / Gemini** account? → Install **Antigravity** — **$0 extra**.
- Don't have any AI subscription yet & want one app with Claude + Gemini + GPT? → Install **Cursor** *(free trial included; Pro plan ~$20/mo for full thesis writing)*.
- Power user with **T3 Code**, **VS Code**, or **Windsurf**? → These are **harnesses/editors** — sign in / connect your existing Claude, ChatGPT, or Gemini account inside them.

> **Why NOT regular ChatGPT / Claude in the web browser?**
> Browser chat cannot read your local folders, cannot inspect your literature PDFs in `03_Literatura/`, and cannot save persistent memory into `_sistem/`. After ~10 pages, browser chats lose track and start hallucinating.

---

## Step 1: Download & Unzip `diploma-os`

1. At the top of this GitHub page, click the green **`<> Code`** button → click **`Download ZIP`**.
2. Find `diploma-os-main.zip` in your *Downloads* folder.
3. **IMPORTANT — Unzip it first:**
   - **Windows:** Right-click `diploma-os-main.zip` → click **`Extract All...`** → choose Desktop / OneDrive → click **Extract**. *(Never open files directly inside the `.zip` archive!)*
   - **Mac:** Double-click `diploma-os-main.zip` → it creates a normal folder `diploma-os-main`. Move it to Desktop or iCloud Drive.
4. *(Optional)* Rename the folder to `my-thesis`.

---

## Step 2: Install ONE Desktop AI App (Pick Just One!)

| Desktop App (Harness) | What AI Account / Plan Powers It | Best For |
|-----------------------|----------------------------------|----------|
| **Claude Desktop (`Code` tab)** | Your regular **Claude Pro** (~$20/mo) | Best academic prose & long-document consistency |
| **Antigravity** | Your regular **Google** account (Free to start / Google AI Pro) | Clean UI, Google sign-in, built-in web search |
| **Codex app** | Your regular **ChatGPT Plus** (~$20/mo) | If you already pay for ChatGPT Plus |
| **Cursor** | **Cursor** account (small free trial; **Cursor Pro ~$20/mo** needed for full thesis) | One editor to switch between Claude, Gemini & GPT |
| **T3 Code / VS Code / Windsurf** *(power users)* | **Bring your own** Claude / ChatGPT / Gemini account (editor alone has no bundled AI) | Developers & multi-provider workflows |

<details open>
<summary><b>🟠 Option A: Claude Desktop (Code Tab) — Click-by-Click</b></summary>

1. Go to **[claude.ai/download](https://claude.ai/download)** and install **Claude** for Mac or Windows.
2. Sign in with your normal **Claude Pro** account *(no API key needed!)*.
3. At the top of the app, click the **`Code`** tab (next to *Chat*).
4. Select your unzipped **`diploma-os-main`** folder.
5. Pick **Claude Sonnet** or **Claude Opus**, type **`start`** *(or **`začni`**)*, and hit Enter!

</details>

<details>
<summary><b>🔵 Option B: Antigravity — Click-by-Click</b></summary>

1. Install and open **Antigravity** on Mac or Windows.
2. Sign in with your **Google account** *(no API keys needed)*.
3. Click **Open Folder / Workspace** and select your unzipped **`diploma-os-main`** folder.
4. Pick a flagship model (**Gemini Pro** or **Claude Sonnet/Opus**).
5. Type **`start`** *(or **`začni`**)* and hit Enter!

</details>

<details>
<summary><b>⚫ Option C: Codex App (For ChatGPT Plus Users) — Click-by-Click</b></summary>

1. Install the **Codex** desktop app from OpenAI.
2. Sign in with your regular **ChatGPT Plus** account *(no API key needed!)*.
3. Open your unzipped **`diploma-os-main`** folder.
4. Type **`start`** *(or **`začni`**)* and hit Enter!

</details>

<details>
<summary><b>🟢 Option D: Cursor — Click-by-Click</b></summary>

1. Go to **[cursor.com](https://www.cursor.com/)** and click **Download** (works on Mac & Windows).
2. Install and open Cursor like any regular app.
3. Sign in with **Google or Email** *(note: free trial is small; Cursor Pro ~$20/mo gives access to top models without API keys)*.
4. Click **`Open Project`** *(or `File` → `Open Folder...`)* and select your unzipped **`diploma-os-main`** folder.
5. Open the **AI Chat / Agent panel** on the right (`Cmd + L` on Mac / `Ctrl + L` on Windows).
6. Pick a flagship model: **`Claude Sonnet`**, **`Claude Opus`**, or **`Gemini Pro`** *(avoid "mini" or "fast" models)*.
7. Type **`start`** *(or **`začni`** for Slovenian)* and hit Enter!

</details>

<details>
<summary><b>💻 Power Users: T3 Code, Claude Code CLI, Codex CLI, Windsurf & 1-Command Skill</b></summary>

Works out-of-the-box in **T3 Code**, **Claude Code CLI**, **Codex CLI**, **OpenCode**, and **Windsurf** (connect your Claude / OpenAI / Google provider inside your harness). You can also install Diploma OS directly as an Agent Skill into any empty folder:
```bash
npx skills add alizss/diploma-os
```
Then open an empty folder and tell your agent: *"use diploma-os to start my thesis"*.

</details>

---

## Step 3: Diploma OS Studio (Auto-Opens Your Visual Workspace)

When you type **`start`** or **`začni`**, your AI automatically launches **Diploma OS Studio** in the background and opens **`http://127.0.0.1:3456`** in your browser — giving you a clean visual desk (chapters, side-by-side PDFs, 1-click **Copy for Word** / **Copy MD**, and **Revisions** red/green `Cmd+F` diffs) so you never have to stare at raw Markdown files.

- **Requirement (free, 1-minute install):** **[Node.js](https://nodejs.org/)** *(if not installed yet, Diploma OS still works 100% natively in Markdown — Studio simply activates once Node.js is present)*.
- **Open Studio manually anytime:** Double-click **`Zaženi_Diploma_OS.command`** (Mac) or **`Zazeni_Diploma_OS.bat`** (Windows) inside your `diploma-os` folder — zero `npm install`, opens in under a second and stays running cleanly in the background.

---

## Step 4: "Subscription vs. API Key" & Picking the Right Model

- **Regular ~$20/mo Subscription (RECOMMENDED):** Sign in with your normal Pro/Plus account for the 1–2 months you're writing your thesis. Flat price, zero developer setup.
- **API Keys (YOU DO NOT NEED THIS):** API keys are for developers paying per token. Ignore any *"Bring Your Own API Key"* screens.

**Which LLM model to pick?** *(Full matrix in **[MODELS.md](./MODELS.md)**)*
- 🟢 **USE:** **Claude Opus / Sonnet**, **Gemini Pro**, or **GPT-5 class** for outlining, writing, critical synthesis, and mentor revisions.
- 🔴 **AVOID:** Tiny/free "mini / lite / fast" models for drafting or citations — they invent fake papers and write robotic prose.
- 🌐 **Web Search:** Leave Web Search **enabled** so Diploma OS can find current faculty rules, past advisor theses, and real peer-reviewed papers.

---

## Step 5: Two Free Companion Tools

1. **Microsoft Word** (or **LaTeX / Overleaf**)
   - Most universities give you Microsoft 365 free with your student email and require their official `.docx` template.
   - Keep your faculty's official `.docx` template untouched — use Studio's 1-click **Copy for Word** (clean semantic Rich Text) and **Revisions** (`Cmd+F` red/green cards) to update Word without ever breaking margins, headers, or Table of Contents.
2. **Zotero** *(free — [zotero.org](https://www.zotero.org/))*
   - Install Zotero + its Word plugin before drafting so APA / Harvard / IEEE citations and bibliographies stay spotless.
3. *(Optional)* **Python 3** — only needed for empirical charts or running the zero-dependency checker scripts.

---

## 🆘 Beginner Troubleshooting FAQ

- **I installed Cursor / T3 Code / VS Code, why is it asking me to sign in or upgrade?**
  - Those apps are the **workspace/harness**, not free unlimited AI. Sign in with your **Claude Pro / ChatGPT Plus / Google** account (or a **Cursor Pro** plan) so a flagship model powers the chat.
- **The AI asks permission (*Allow / Approve / Accept*) to edit a file or open Studio — should I click Allow?**
  - **Yes!** Desktop AI apps ask permission before editing files or running `node studio/server/ensure-running.mjs`. Click **Allow / Accept**.
- **I typed `start` and the AI didn't launch Diploma OS:**
  - Make sure you opened the unzipped **`diploma-os-main`** folder itself (not your whole Desktop and not the `.zip` file). If needed, paste:
    > `Read CLAUDE.md and AGENTS.md in this folder and start Phase 1.`
- **My chat is getting very long or I hit a rate limit:**
  - Nothing is lost! Everything is saved in `_sistem/`. Open **`+ New Chat`** and type one word: **`continue`** *(or **`nadaljujemo`**)*.

---

## Ready?

Open your unzipped **`diploma-os-main`** folder in your AI app and type: **`start`** *(or **`začni`** for Slovenian)* 🚀

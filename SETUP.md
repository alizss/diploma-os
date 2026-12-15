# 🛠️ Complete Beginner Setup Guide (Step-by-Step, 5 Minutes)

![Start in 5 Minutes — Zero Coding Needed](./assets/quickstart-4-steps.jpg)

> **First, relax — zero tech skills required:**
> - ❌ **NO** coding required.
> - ❌ **NO** terminal / command line required.
> - ❌ **NO** API keys or developer billing required — you sign in with a regular account just like Netflix or Spotify.
> - ✅ Takes **5–10 minutes** once. Just follow the clicks below.

---

## Step 1: Download & Unzip `diploma-os`

1. At the top of this GitHub page, click the green **`<> Code`** button → click **`Download ZIP`**.
2. Find `diploma-os-main.zip` in your *Downloads* folder.
3. **IMPORTANT — Unzip it first:**
   - **Windows:** Right-click `diploma-os-main.zip` → click **`Extract All...`** → choose Desktop / OneDrive → click **Extract**. *(Never open files directly inside the `.zip` archive!)*
   - **Mac:** Double-click `diploma-os-main.zip` → it creates a normal folder `diploma-os-main`. Move it to Desktop or iCloud Drive.
4. *(Optional)* Rename the folder to `my-thesis`.

---

## Step 2: Install ONE AI Workspace App (Pick Just One!)

> **Why NOT regular ChatGPT / Claude in the web browser?**
> Browser chat cannot read your local folders, cannot inspect your literature PDFs in `03_Literatura/`, and cannot save persistent memory into `_sistem/`. After ~10 pages, browser chats lose track and start hallucinating.
>
> The apps below are **normal desktop apps** (like Word) with an AI chat panel on the side that can see your thesis folder and manage everything for you.

### Pick ONE app and expand its click-by-click instructions:

| App | Best For | Plan |
|-----|----------|------|
| **Cursor** *(easiest for non-coders)* | First-timers on Mac or Windows (lets you switch between Claude, Gemini & GPT) | Free trial / Pro (~$20/mo) |
| **Antigravity** | Beginners & power users (clean UI, Google sign-in, built-in web search) | Free to try / Pro (~$20/mo) |
| **Claude Desktop (Code tab)** | Best academic prose & long-document consistency | Claude Pro (~$20/mo) |
| **Codex App** | If you already pay for ChatGPT Plus | ChatGPT Plus (~$20/mo) |

<details open>
<summary><b>🟢 Option A: Cursor — Click-by-Click (Recommended for Total Beginners)</b></summary>

1. Go to **[cursor.com](https://www.cursor.com/)** and click **Download** (works on Mac & Windows).
2. Install and open Cursor like any regular app.
3. Sign in with **Google or Email** *(do NOT enter any API keys — click Skip/Continue on any developer setup popups)*.
4. Click **`Open Project`** *(or top menu: `File` → `Open Folder...`)* and select your unzipped **`diploma-os-main`** folder.
5. On the right side you'll see the **AI Chat / Agent panel** (if hidden, press `Cmd + L` on Mac or `Ctrl + L` on Windows).
6. At the bottom of the chat box, select a flagship model: **`Claude Sonnet`**, **`Claude Opus`**, or **`Gemini Pro`** *(avoid "mini" or "fast" models)*.
7. Type **`start`** *(or **`začni`** for Slovenian)* and hit Enter!

</details>

<details>
<summary><b>🔵 Option B: Antigravity — Click-by-Click</b></summary>

1. Install and open **Antigravity** on Mac or Windows.
2. Sign in with your **Google account** *(no API keys needed)*.
3. Click **Open Folder / Workspace** and select your unzipped **`diploma-os-main`** folder.
4. Pick a top model (**Gemini Pro** or **Claude Sonnet/Opus**).
5. Type **`start`** *(or **`začni`**)* and hit Enter!

</details>

<details>
<summary><b>🟠 Option C: Claude Desktop (Code Tab) — Click-by-Click</b></summary>

1. Go to **[claude.ai/download](https://claude.ai/download)** and install **Claude** for Mac or Windows.
2. Sign in with your normal **Claude Pro** account *(no API key needed!)*.
3. At the top of the app, click the **`Code`** tab (next to *Chat*).
4. Select your unzipped **`diploma-os-main`** folder.
5. Pick **Claude Sonnet** or **Claude Opus**, type **`start`** *(or **`začni`**)*, and hit Enter!

</details>

<details>
<summary><b>⚫ Option D: Codex App (For ChatGPT Plus Users) — Click-by-Click</b></summary>

1. Install the **Codex** desktop app from OpenAI.
2. Sign in with your regular **ChatGPT Plus** account *(no API key needed!)*.
3. Open your unzipped **`diploma-os-main`** folder.
4. Type **`start`** *(or **`začni`**)* and hit Enter!

</details>

<details>
<summary><b>💻 Developers / Power Users Only (CLI & 1-Command Skill)</b></summary>

Works out-of-the-box in **Claude Code CLI**, **Codex CLI**, **OpenCode**, and **Windsurf**, or install directly as an Agent Skill into any empty folder:
```bash
npx skills add alizss/diploma-os
```
Then open an empty folder and tell your agent: *"use diploma-os to start my thesis"*.

</details>

---

## Step 3: "Subscription vs. API Key — What Do I Need?" (10-Second Answer)

- **Regular ~$20/mo Subscription (RECOMMENDED):** Just sign in with Google/email on a standard Pro/Plus plan for the 1–2 months you're writing your thesis. Predictable flat price, zero technical setup.
- **API Keys (YOU DO NOT NEED THIS):** API keys are for software developers who pay per token. Ignore any "Bring Your Own API Key" screens — just use normal account sign-in.

**Which LLM model to pick?** (Full guide in **[MODELS.md](./MODELS.md)**)
- 🟢 **USE:** **Claude Opus / Sonnet**, **Gemini Pro**, or **GPT-5 class** for outlining, writing, critical synthesis, and mentor revisions.
- 🔴 **AVOID:** Tiny/free "mini / lite / fast" models for drafting or citations — they invent fake papers and write robotic prose.
- 🌐 **Web Search:** Leave Web Search **enabled** if your app has a toggle so Diploma OS can auto-discover current faculty rules, past advisor theses, and real peer-reviewed papers.

---

## Step 4: Two Free Companion Tools

1. **Microsoft Word** (or **LaTeX / Overleaf**)
   - Most universities give you Microsoft 365 free with your student email and require their official `.docx` template.
   - Diploma OS drafts cleanly in `04_Poglavja/` and generates exact `Ctrl+F` (`FIND / REPLACE`) patch guides + automated `.docx` verification when you sync to Word.
2. **Zotero** *(free — [zotero.org](https://www.zotero.org/))*
   - Install Zotero + its Word plugin before drafting so APA / Harvard / IEEE citations and bibliographies stay spotless.
3. *(Optional)* **Python 3** — only needed for empirical charts or running the zero-dependency checker scripts.

---

## 🆘 Beginner Troubleshooting FAQ ("What If Something Looks Weird?")

- **The AI asks permission (*Allow / Approve / Accept*) to edit a file or run a check — should I click Allow?**
  - **Yes!** Desktop AI apps ask permission before saving files. Click **Allow / Accept** so Diploma OS can update your `_sistem/` memory and write chapters into `04_Poglavja/`.
- **I typed `start` and the AI didn't launch Diploma OS:**
  - Make sure you opened the unzipped **`diploma-os-main`** folder itself (not your whole Desktop and not the `.zip` file). If needed, paste:
    > `Read CLAUDE.md and AGENTS.md in this folder and start Phase 1.`
- **I hit a rate limit / quota message:**
  - Nothing is lost! Everything is already saved in `_sistem/`. Wait for reset (or switch models), open a new chat, and type **`continue`**.
- **My chat is getting very long or slow:**
  - Click **`+ New Chat`** and type one word: **`continue`** *(or **`nadaljujemo`**)*. Diploma OS reads `_sistem/` and picks up seamlessly in 3 seconds.

---

## Ready?

Open your unzipped **`diploma-os-main`** folder in your AI app and type: **`start`** *(or **`začni`** for Slovenian)* 🚀

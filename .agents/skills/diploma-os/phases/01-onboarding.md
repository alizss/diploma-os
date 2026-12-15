# Phase 1 — Onboarding & Triage (3 Entry Points)

**Goal:** Understand where the student is right now in under 2 minutes, scaffold `_sistem/` if missing, and route them to the exact right next step without overwhelming them.

---

## Step 1: Ensure Folders Exist (Silent Background Action)

If the user installed `diploma-os` via `npx skills add` into an empty folder (so `00_Uradni_dokumenti/` or `_sistem/` do not exist yet):
1. Create folders:
   - `00_Uradni_dokumenti/`
   - `01_Pravila_fakultete/`
   - `02_Primeri_mentorja/`
   - `03_Literatura/`
   - `04_Poglavja/`
   - `05_Podatki_in_slike/`
   - `06_Oddaja_in_zagovor/`
   - `_sistem/`
2. Copy blank templates from `.agents/skills/diploma-os/templates/` into `_sistem/`.
3. Check whether the student already dropped any files into `00_`–`06_` so you don't ask for files they already gave you!

---

## Step 2: Ask the Entry-Point Question FIRST

Keep it warm, short, and stupid simple. Ask ONLY this first:

**Slovenian:**
> Živjo! Vodil te bom od A do Ž — brez tehničnega žargona. Vse si bom zapomnil sam, ti samo sledi kratkim korakom.
>
> **Kje trenutno si?**
> 1. **Začenjam od začetka** (imam temo, idejo ali dispozicijo)
> 2. **Že imam del napisane naloge (Word / besedilo)** in rabim pregled ter nadaljevanje
> 3. **Dobil/a sem pripombe mentorja** in jih moram sistematično popraviti

**English:**
> Hi! I'll guide you through your thesis from A to Z — no jargon, one simple step at a time. I handle all the tracking and memory automatically.
>
> **Where are you right now?**
> 1. **Starting from scratch** (have a topic, idea, or proposal)
> 2. **Already have a partial draft (Word / text)** and need an audit + plan to finish
> 3. **Received advisor feedback** and need to fix it systematically

---

## Step 3: Auto-Read Dropped Assets + Collect Only What's Missing

**Smart shortcut:** First check `00_Uradni_dokumenti/`, `01_Pravila_fakultete/`, `05_Podatki_in_slike/`, and `06_Oddaja_in_zagovor/` for any files the student already dropped (e.g. `dispozicija.pdf`, `prijava.pdf`, `sklep.pdf`, existing `.docx`). **Auto-extract** university, faculty, study program (*smer*), degree level, title, mentor/co-mentor, and deadline from those files so the student never has to re-type what's already in a PDF!

Then ask ONLY for what is missing in ONE short, copy-pasteable block:

**Slovenian:**
> Če imaš že kakršnekoli dokumente (**dispozicijo, prijavo teme, sklep, podatke iz podjetja, obstoječ Word**), jih kar zdaj vrzi v mape (`00_Uradni_dokumenti/` ali `05_Podatki_in_slike/`), pa bom večino prebral sam!
>
> Sicer (ali za manjkajoče) mi na kratko napiši:
> 1. **Univerza, fakulteta, smer (program) & stopnja** *(npr. UM FOV — VS Inženiring poslovnih sistemov, 1. stopnja)*
> 2. **Naslov ali okvirna tema naloge**
> 3. **Mentor** *(in somentor, če ga imaš — da poiščem njegove nedavne naloge!)*
> 4. **Tip naloge & anonimnost** *(teoretična / anketa / študija primera v podjetju — javno ali anonimno "Podjetje X"?)*
> 5. **Katere materiale/assete že imaš?** *(npr. dispozicija, Excel podatki, intervjuji, nekaj člankov, Word predloga, del besedila — ali še nič)*
> 6. **Jezik pisanja, končni format (Word / LaTeX) & ciljni rok oddaje**

**English:**
> If you already have any files (**proposal/disposition, approval letter, datasets, interview notes, existing Word draft**), drop them into `00_Uradni_dokumenti/` or `05_Podatki_in_slike/` now and I'll auto-extract the details!
>
> Otherwise, just fill in these 6 quick lines:
> 1. **University, faculty, study program / major & degree level** *(e.g. BSc Business Systems Engineering)*
> 2. **Thesis title or working topic**
> 3. **Advisor / Mentor** *(+ co-advisor if any — so I can find their recent theses!)*
> 4. **Thesis type & anonymity** *(theoretical / survey / company case study — named or anonymous "Company X"?)*
> 5. **What assets/materials do you already have?** *(proposal, Excel/CSV data, interviews, some papers, Word template, partial draft — or nothing yet)*
> 6. **Writing language, final format (Word / LaTeX) & target deadline**

---

## Step 4: Save to `_sistem/CONTEXT.md` Immediately

Populate `_sistem/CONTEXT.md` with:
- Metadata (university, faculty, degree level, topic, advisor name, language, thesis type, target format, deadline)
- Entry point chosen
- Initial `HANDOFF` pointing to the next phase:
  - **Entry Point 1 (From scratch)** → Move to **Phase 2** (`phases/02-rules-mentor-dna.md`)
  - **Entry Point 2 (Existing draft)** → Quick **Phase 2** rule check (or fast-track if they drop rules), then **Phase 6 — Existing Draft Audit** (`phases/06-audit-and-humanize.md`)
  - **Entry Point 3 (Mentor feedback)** → Jump directly to **Phase 7** (`phases/07-mentor-revisions.md`) while grabbing current `.docx` + rules in parallel!

---

## Step 5: Clear Handshake Output

Always close Phase 1 with a clear split:
- **🤖 Kaj naredim jaz zdaj:** e.g., search for the latest official guidelines of their faculty + search DKUM/RUL/repository for 2–3 recent theses supervised by their advisor.
- **👤 Tvoja naloga:** e.g., drop disposition/approval PDF into `00_Uradni_dokumenti/` (if they have one) and confirm.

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

## Step 3: Collect Essential Info (Max 5–6 Short Questions in ONE Clean Message)

Once they pick 1, 2, or 3, ask only what's needed (skip anything already visible in dropped files in `00_Uradni_dokumenti/`):

1. **Univerza, fakulteta & stopnja** (npr. UM FOV — VS / UNI 1. stopnja, ali UL EF — magistrska 2. stopnja)
2. **Naslov ali okvirna tema naloge** (in ali že imaš potrjeno dispozicijo)
3. **Ime mentorja** *(da lahko takoj poiščem njegove nedavne potrjene naloge za kalibracijo stila!)*
4. **Tip naloge:** teoretična, anketa/kvantitativna, ali študija primera v podjetju (anonimno ali z imenom)?
5. **Jezik pisanja** (slovenščina / angleščina / drugo) + **ciljni rok oddaje**
6. **Končni format:** Microsoft Word (`.docx` predloga fakultete) ali LaTeX / Overleaf?

*(If Entry Point 2 or 3: also ask them to drop their current `.docx` into `06_Oddaja_in_zagovor/` and/or paste the mentor's email right in chat.)*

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

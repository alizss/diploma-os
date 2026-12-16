# 🛠️ Nastavitev za popolne začetnike (korak za korakom)

![Začni v 5 minutah brez programiranja](./assets/quickstart-4-steps.jpg)

> **Najprej brez panike:**
> - ❌ **NE** potrebuješ znati programirati.
> - ❌ **NE** potrebuješ terminala ali ukazne vrstice.
> - ❌ **NE** potrebuješ nobenih **API ključev** (API keys) — uporabiš čisto navadno prijavo (kot pri Netflixu ali Spotifyju).
> - ✅ Vse skupaj traja **5–10 minut**, samo slediš klikom spodaj.

---

## ⚠️ Zelo pomembno najprej: Aplikacija / urejevalnik ≠ AI model

Da se ne zatakneš na začetku, si zapomni to preprosto razliko:

> **Če samo preneseš program (npr. Cursor, T3 Code ali VS Code), s tem še NIMAŠ brezplačnega AI modela.**
> Za delo z Diploma OS potrebuješ **dve stvari** (večina uradnih aplikacij ima obe že skupaj):
> 1. **AI račun / model (možgani):** npr. **Claude Pro**, **ChatGPT Plus**, **Google AI / Gemini Pro** ali **Cursor Pro**.
> 2. **Namizno aplikacijo / vmesnik (roke):** program na računalniku, ki lahko prebere tvojo lokalno mapo `diploma-os` in ureja poglavja.

**Najlažja izbira glede na to, kar že imaš:**
- Že plačuješ **Claude Pro**? → Namesti **Claude Desktop** (klikni zavihek `Code`) — **0 € dodatno**.
- Že plačuješ **ChatGPT Plus**? → Namesti **Codex app** — **0 € dodatno**.
- Imaš **Google / Gemini** račun? → Namesti **Antigravity** — **0 € dodatno**.
- Še nimaš nobene AI naročnine in želiš en program z vsemi modeli (Claude + Gemini + GPT)? → Namesti **Cursor** *(kratek brezplačni preizkus; za celo diplomo potrebuješ Cursor Pro ~20 $/mesec)*.
- Napredni uporabniki (**T3 Code**, **VS Code**, **Windsurf**): to so **urejevalniki / vmesniki (harness)** — sam prenos programa ne vsebuje AI modela; znotraj aplikacije povežeš svoj obstoječi Claude, ChatGPT ali Gemini račun.

> **Zakaj NE navadnega ChatGPT / Claude v spletnem brskalniku?**
> Spletni brskalnik **ne vidi tvojih map na računalniku**, ne zna prebrati PDF-jev iz `03_Literatura/` in ne zna sam shranjevati spomina v `_sistem/`. Po 10 straneh pozabi, kaj sta napisala na začetku.

---

## Korak 1: Prenesi in razpakiraj mapo `diploma-os`

1. Na vrhu te GitHub strani klikni zeleni gumb **`<> Code`** → nato klikni **`Download ZIP`**.
2. Prenesla se bo datoteka `diploma-os-main.zip` (običajno v mapo *Prenosi / Downloads*).
3. **ZELO POMEMBNO — razpakiraj jo:**
   - **Windows:** klikni z desnim gumbom na `diploma-os-main.zip` → **`Extract All...` (Izvleci vse...)** → izberi kam (npr. Namizje ali OneDrive) → klikni **Extract**. *(Ne odpiraj datotek direktno znotraj `.zip` mape!)*
   - **Mac:** dvoklikni na `diploma-os-main.zip` → samo se ustvari navadna modra mapa `diploma-os-main`. Premakni jo na Namizje ali v iCloud Drive.
4. *(Opcijsko)* Preimenuj mapo v `moja-diplomska`.

---

## Korak 2: Namesti ENO namizno AI aplikacijo (izberi samo eno!)

| Namizna aplikacija (vmesnik) | Kateri AI račun / naročnina jo poganja | Najboljša izbira, če ... |
|------------------------------|----------------------------------------|--------------------------|
| **Claude Desktop (zavihek `Code`)** | Tvoj navaden **Claude Pro** (~20 €/mesec) | Že imaš Claude Pro in želiš vrhunsko akademsko slovenščino |
| **Antigravity** | Tvoj navaden **Google** račun (brezplačen začetek / Google AI Pro) | Želiš pregleden vmesnik, Google prijavo in spletno iskanje |
| **Codex app** | Tvoj navaden **ChatGPT Plus** (~20 $/mesec) | Že plačuješ ChatGPT Plus in nočeš nove naročnine |
| **Cursor** | **Cursor** račun (kratek preizkus; **Cursor Pro ~20 $/mesec** za celo diplomo) | Želiš en urejevalnik, kjer preklapljaš med Claude, Gemini in GPT |
| **T3 Code / VS Code / Windsurf** *(napredni)* | **Povežeš svoj** Claude / ChatGPT / Gemini račun *(sam program nima AI)* | Si razvijalec ali uporabljaš več AI ponudnikov hkrati |

<details open>
<summary><b>🟠 Možnost A: Claude Desktop (zavihek Code) — klik za klikom</b></summary>

1. Pojdi na **[claude.ai/download](https://claude.ai/download)** in namesti **Claude** za Windows ali Mac.
2. Prijavi se s svojim navadnim **Claude Pro** računom *(NE rabiš API računa!)*.
3. Na vrhu aplikacije klikni zavihek **`Code`** (poleg *Chat*).
4. Izberi svojo razpakirano mapo **`diploma-os-main`**.
5. Izberi model **Claude Sonnet** ali **Claude Opus**, napiši **`začni`** in pritisni Enter!

</details>

<details>
<summary><b>🔵 Možnost B: Antigravity — klik za klikom</b></summary>

1. Namesti aplikacijo **Antigravity** (Windows ali Mac) in jo odpri.
2. Prijavi se s svojim **Google računom** *(nobenih API ključev!)*.
3. Odpri svojo razpakirano mapo **`diploma-os-main`** (*Open Folder / Open Workspace*).
4. V klepetu izberi vrhunski model (**Gemini Pro** ali **Claude Sonnet/Opus**).
5. Napiši samo **`začni`** in pritisni Enter!

</details>

<details>
<summary><b>⚫ Možnost C: Codex App (če že imaš ChatGPT Plus) — klik za klikom</b></summary>

1. Namesti **Codex** aplikacijo (OpenAI) za svoj računalnik.
2. Prijavi se s svojim navadnim **ChatGPT Plus** računom *(NE rabiš API ključa!)*.
3. Izberi svojo razpakirano mapo **`diploma-os-main`**.
4. Napiši **`začni`** in pritisni Enter!

</details>

<details>
<summary><b>🟢 Možnost D: Cursor — klik za klikom</b></summary>

1. Pojdi na **[cursor.com](https://www.cursor.com/)** in klikni **Download** (sam zazna Windows ali Mac).
2. Namesti program tako kot vsak drug program in ga odpri.
3. Prijavi se z **Google računom ali e-pošto** *(opomba: brezplačni preizkus je omejen — za celo diplomo brez API ključev vzemi Cursor Pro za 1–2 meseca)*.
4. Klikni **`Open Project`** *(ali `File` → `Open Folder...`)* in izberi svojo razpakirano mapo **`diploma-os-main`**.
5. Na desni strani odpri **okno za klepet (Agent / Chat)** (`Ctrl + L` na Windows ali `Cmd + L` na Mac).
6. Izberi vrhunski model: **`Claude Sonnet`**, **`Claude Opus`** ali **`Gemini Pro`** *(ne izbiraj "mini" ali "fast")*.
7. V klepet napiši samo **`začni`** in pritisni Enter!

</details>

<details>
<summary><b>💻 Za programerje / napredne (T3 Code, CLI & 1 ukaz)</b></summary>

Deluje direktno v **T3 Code**, **Claude Code CLI**, **Codex CLI**, **OpenCode** in **Windsurf** (znotraj vmesnika poveži svoj Claude / OpenAI / Google račun). Namestiš ga lahko tudi kot Agent Skill v prazno mapo:
```bash
npx skills add alizss/diploma-os
```
Nato odpri prazno mapo in napiši: *"uporabi diploma-os in začni mojo diplomsko"*.

</details>

---

## Korak 3: Diploma OS Studio (tvoj vizualni delovni prostor se odpre sam)

Ko v svoji AI aplikaciji napišeš **`začni`** ali **`nadaljujemo`**, AI sam zažene **Diploma OS Studio** v ozadju in ti v brskalniku odpre **`http://127.0.0.1:3456`** — čist vizualni prostor, kjer vidiš vsa poglavja, bereš PDF-je vzporedno, z enim klikom klikneš **`Kopiraj za Word`** (ali **`Kopiraj MD`**) in v zavihku **`Popravki`** korak za korakom (`M1 → M2 …`) pregledaš rdeče (−) / zelene (+) spremembe mentorja.

- **Pogoj (brezplačno, 1 minuta):** **[Node.js](https://nodejs.org/)** *(če ga nimaš, Diploma OS še vedno normalno deluje v Markdownu — Studio se vklopi takoj, ko je Node.js nameščen)*.
- **Ročni zagon kadarkoli:** v mapi `diploma-os` samo dvoklikni **`Zaženi_Diploma_OS.command`** (Mac) ali **`Zazeni_Diploma_OS.bat`** (Windows) — brez `npm install`, odpre se v manj kot sekundi in ostane odprt v ozadju.

---

## Korak 4: "Naročnina vs. API ključ" in izbira modela

- **Navadna naročnina (~20 €/mesec — PRIPOROČAMO):** plačaš 1–2 meseca Pro/Plus paketa, prijaviš se z e-pošto in to je to. Brez presenečenj na računu, brez tehničnih nastavitev.
- **API ključ (NE RABIŠ):** to je za programerje, kjer se plačuje vsak stavek posebej. Za pisanje diplomske ga **sploh ne potrebuješ**.

**Kateri model izbrati v klepetu?** *(Podrobnosti so v **[MODELS.md](./MODELS.md)**)*
- 🟢 **DA:** **Claude Opus / Sonnet**, **Gemini Pro**, **GPT-5 razred** *(odlična slovenščina, sledi pravilom, ne izmišlja si virov)*.
- 🔴 **NE:** brezplačni ali "mini / lite / fast" modeli za pisanje poglavij in preverjanje virov.
- 🌐 **Spletno iskanje (Web Search):** pusti **vklopljeno**, da AI sam išče sveža pravila fakultete, naloge na DKUM in znanstvene članke.

---

## Korak 5: Še 2 brezplačni orodji za diplomo

1. **Microsoft Word**
   - Kot študent slovenske univerze (UM, UL, UP ...) imaš Microsoft 365 **brezplačno** s študentsko e-pošto.
   - Uradno `.docx` predlogo fakultete pusti nedotaknjeno — v Diploma OS Studio klikni **`Kopiraj za Word`** in pritisni `Cmd+V` / `Ctrl+V`, da se naslovi, krepko besedilo, seznami in tabele čisto prilepijo brez pokvarjenih robov ali kazala.
2. **Zotero** *(brezplačno — [zotero.org](https://www.zotero.org/))*
   - Namesti Zotero + Word dodatek (*Word plugin*) pred pisanjem — z 1 klikom oblikuje APA 6 / APA 7 citate in seznam literature.
3. *(Opcijsko — samo če imaš podatke/grafe)* **Python 3** — AI ti sam pove, ali ga sploh rabiš.

---

## Korak 6: Kje slovenski študenti najdejo ključne datoteke?

- **Pravila fakultete + uradna Word predloga:** spletna stran tvoje fakultete → *Študij / Zaključna dela* ali tvoj **e-študij / Moodle**.
- **2–3 nedavne naloge tvojega mentorja:**
  - Univerza v Mariboru: **[dk.um.si](https://dk.um.si/)** (vpiši priimek mentorja, razvrsti od najnovejših)
  - Univerza v Ljubljani: **[repozitorij.uni-lj.si](https://repozitorij.uni-lj.si/)**
  - Univerza na Primorskem: **[repozitorij.upr.si](https://repozitorij.upr.si/)**
  - Vse slovenske univerze skupaj: **[openscience.si](https://openscience.si/)**
- **Preverjeni znanstveni viri (brezplačni PDF-ji):**
  - **[scholar.google.com](https://scholar.google.com/)**, **[mdpi.com](https://www.mdpi.com/)**, **[openbookpublishers.com](https://openbookpublishers.com/)** + oddaljeni dostop univerzitetne knjižnice (ScienceDirect, Springer, Taylor & Francis).

---

## 🆘 Kaj če se kaj zatakne? (Najpogostejša vprašanja)

- **Namestil/a sem Cursor / T3 Code / VS Code — zakaj me vpraša za prijavo ali naročnino?**
  - Ti programi so le **delovno okolje (urejevalnik / harness)**, ne brezplačen neomejen AI. Prijavi se s svojim **Claude Pro / ChatGPT Plus / Google** računom (ali **Cursor Pro** naročnino), da v klepetu teče vrhunski model.
- **AI me vpraša za dovoljenje (*Allow / Approve / Accept*), da uredi datoteko ali zažene Studio — ali naj dovolim?**
  - **Da!** Klikni **Allow / Accept**, da lahko AI posodobi spomin v `_sistem/`, piše poglavja v `04_Poglavja/` in ti odpre Diploma OS Studio.
- **Napisal/a sem `začni`, pa AI ne ve, o čem govorim:**
  - Preveri, da si v aplikaciji res odprl/a mapo **`diploma-os-main`** (ne celega Namizja in ne `.zip` datoteke). Če še vedno ne zazna, prilepi v klepet:
    > `Preberi datoteko CLAUDE.md in AGENTS.md v tej mapi ter začniva fazo 1.`
- **Zmanjkalo mi je limita ali klepet postaja dolg:**
  - Nič nisi izgubil/a! Vse je shranjeno v `_sistem/`. Odpri **nov klepet** (`+ New Chat`) in napiši samo **`nadaljujemo`**.

---

## Pripravljen/a?

Odpri razpakirano mapo **`diploma-os-main`** v svoji AI aplikaciji in napiši samo: **`začni`** 🚀

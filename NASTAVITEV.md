# 🛠️ Nastavitev za popolne začetnike (korak za korakom)

![Začni v 5 minutah brez programiranja](./assets/quickstart-4-steps.jpg)

> **Najprej brez panike:**
> - ❌ **NE** potrebuješ znati programirati.
> - ❌ **NE** potrebuješ terminala ali ukazne vrstice.
> - ❌ **NE** potrebuješ nobenih **API ključev** (API keys) — uporabiš čisto navadno prijavo (kot pri Netflixu ali Spotifyju).
> - ✅ Vse skupaj traja **5–10 minut**, samo slediš klikom spodaj.

---

## Korak 1: Prenesi in razpakiraj mapo `diploma-os`

1. Na vrhu te GitHub strani klikni zeleni gumb **`<> Code`** → nato klikni **`Download ZIP`**.
2. Prenesla se bo datoteka `diploma-os-main.zip` (običajno v mapo *Prenosi / Downloads*).
3. **ZELO POMEMBNO — razpakiraj jo:**
   - **Windows:** klikni z desnim gumbom na `diploma-os-main.zip` → **`Extract All...` (Izvleci vse...)** → izberi kam (npr. Namizje ali OneDrive) → klikni **Extract**. *(Ne odpiraj datotek direktno znotraj `.zip` mape!)*
   - **Mac:** dvoklikni na `diploma-os-main.zip` → samo se ustvari navadna modra mapa `diploma-os-main`. Premakni jo na Namizje ali v iCloud Drive.
4. *(Opcijsko)* Preimenuj mapo v `moja-diplomska`.

---

## Korak 2: Namesti ENO AI aplikacijo (izberi samo eno!)

> **Zakaj NE navadnega ChatGPT / Claude v spletnem brskalniku?**
> Spletni brskalnik **ne vidi tvojih map na računalniku**, ne zna prebrati PDF-jev iz `03_Literatura/` in ne zna sam shranjevati spomina v `_sistem/`. Po 10 straneh pozabi, kaj sta napisala na začetku.
>
> Aplikacije spodaj so **čisto navadni programi za računalnik** (kot Word), le da imajo na desni AI klepet, ki vidi tvojo mapo in dela namesto tebe.

### Katero izbrati? (Izberi SAMO ENO in klikni puščico za točna navodila!)

| Aplikacija | Najboljša izbira, če ... | Cena / paket |
|------------|--------------------------|--------------|
| **Cursor** *(najlažja za začetnike)* | Še nikoli nisi uporabljal/a takih orodij (deluje na Mac in Windows, izbiraš Claude / Gemini / GPT) | Brezplačni preizkus / Pro (~20 $/mesec) |
| **Antigravity** | Želiš pregleden vmesnik, brezplačen začetek z Google računom in vgrajeno spletno iskanje | Brezplačno za začetek / Pro (~20 €/mesec) |
| **Claude Desktop (zavihek Code)** | Že imaš **Claude Pro** in želiš vrhunsko akademsko slovenščino | Claude Pro (~20 €/mesec) |
| **Codex App** | Že plačuješ **ChatGPT Plus** in nočeš nove naročnine | ChatGPT Plus (~20 $/mesec) |

<details open>
<summary><b>🟢 Možnost A: Cursor — klik za klikom (priporočeno za popolne začetnike)</b></summary>

1. Pojdi na **[cursor.com](https://www.cursor.com/)** in klikni **Download** (sam zazna Windows ali Mac).
2. Namesti program tako kot vsak drug program in ga odpri.
3. Prijavi se z **Google računom ali e-pošto** *(ne vpisuj nobenih API ključev — če te kaj vpraša za nastavitve, samo klikni Continue / Skip)*.
4. Klikni **`Open Project`** *(ali v meniju zgoraj: `File` → `Open Folder...`)* in izberi svojo razpakirano mapo **`diploma-os-main`**.
5. Na desni strani boš videl/a **okno za klepet (Agent / Chat)** — če ga ni, pritisni `Ctrl + L` (Windows) ali `Cmd + L` (Mac).
6. Na dnu klepeta izberi dober model: **`Claude Sonnet`**, **`Claude Opus`** ali **`Gemini Pro`** *(ne izbiraj "mini" ali "fast")*.
7. V klepet napiši samo **`začni`** in pritisni Enter!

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
<summary><b>🟠 Možnost C: Claude Desktop (zavihek Code) — klik za klikom</b></summary>

1. Pojdi na **[claude.ai/download](https://claude.ai/download)** in namesti **Claude** za Windows ali Mac.
2. Prijavi se s svojim navadnim **Claude Pro** računom *(NE rabiš API računa!)*.
3. Na vrhu aplikacije klikni zavihek **`Code`** (poleg *Chat*).
4. Izberi svojo razpakirano mapo **`diploma-os-main`**.
5. Izberi model **Claude Sonnet** ali **Claude Opus**, napiši **`začni`** in pritisni Enter!

</details>

<details>
<summary><b>⚫ Možnost D: Codex App (če že imaš ChatGPT Plus) — klik za klikom</b></summary>

1. Namesti **Codex** aplikacijo (OpenAI) za svoj računalnik.
2. Prijavi se s svojim navadnim **ChatGPT Plus** računom *(NE rabiš API ključa!)*.
3. Izberi svojo razpakirano mapo **`diploma-os-main`**.
4. Napiši **`začni`** in pritisni Enter!

</details>

<details>
<summary><b>💻 Samo za programerje / napredne (CLI + 1 ukaz)</b></summary>

Deluje direktno v **Claude Code CLI**, **Codex CLI**, **OpenCode** in **Windsurf**, ali pa namestiš kot Agent Skill v katerokoli prazno mapo:
```bash
npx skills add alizss/diploma-os
```
Nato odpri prazno mapo in napiši: *"use diploma-os to start my thesis"* (ali *"uporabi diploma-os in začni mojo diplomsko"*).

</details>

---

## Korak 3: "Kaj je razlika med naročnino in API ključem?" (10-sekundna razlaga)

- **Navadna naročnina (~20 €/mesec — PRIPOROČAMO):** plačaš 1–2 meseca Pro/Plus paketa, prijaviš se z e-pošto in to je to. Brez presenečenj na računu, brez tehničnih nastavitev.
- **API ključ (NE RABIŠ):** to je za programerje, kjer se plačuje vsak stavek posebej. Za pisanje diplomske ga **sploh ne potrebuješ** — povsod klikni normalno prijavo (*Sign in with Google / Email*).

**Kateri model izbrati v klepetu?** (Podrobnosti so v **[MODELS.md](./MODELS.md)**)
- 🟢 **DA:** **Claude Opus / Sonnet**, **Gemini Pro**, **GPT-5 razred** *(odlična slovenščina, sledi pravilom, ne izmišlja si virov)*.
- 🔴 **NE:** brezplačni ali "mini / lite / fast" modeli za pisanje poglavij in preverjanje virov.
- 🌐 **Spletno iskanje (Web Search):** če ima aplikacija stikalo za spletno iskanje, ga pusti **vklopljenega** — AI bo sam iskal sveža pravila fakultete, naloge na DKUM in znanstvene članke.

---

## Korak 4: Še 2 orodji, ki jih potrebuješ za diplomo (obe brezplačni)

1. **Microsoft Word**
   - Kot študent slovenske univerze (UM, UL, UP ...) imaš Microsoft 365 **brezplačno** s študentsko e-pošto.
   - Zakaj: fakultete zahtevajo oddajo v njihovi uradni `.docx` predlogi. Z AI pišeš čisto v mapi `04_Poglavja/`, nato pa zložiš v Word in sinhroniziraš popravke s `Ctrl+F`.
2. **Zotero** *(brezplačno — [zotero.org](https://www.zotero.org/))*
   - Namesti Zotero + Word dodatek (*Word plugin*) pred pisanjem — z 1 klikom oblikuje APA 6 / APA 7 citate in seznam literature.
3. *(Opcijsko — samo če imaš podatke/grafe)* **Python 3** — AI ti sam pove, ali ga sploh rabiš.

---

## Korak 5: Kje slovenski študenti najdejo ključne datoteke?

*(AI ti jih bo najprej poskusil poiskati sam — spodaj so bližnjice, če so za prijavo v e-študij / Moodle)*

- **Pravila fakultete + uradna Word predloga:** spletna stran tvoje fakultete → *Študij / Zaključna dela* ali tvoj **e-študij / Moodle**.
- **2–3 nedavne naloge tvojega mentorja:**
  - Univerza v Mariboru: **[dk.um.si](https://dk.um.si/)** (vpiši priimek mentorja, razvrsti od najnovejših)
  - Univerza v Ljubljani: **[repozitorij.uni-lj.si](https://repozitorij.uni-lj.si/)**
  - Univerza na Primorskem: **[repozitorij.upr.si](https://repozitorij.upr.si/)**
  - Vse slovenske univerze skupaj: **[openscience.si](https://openscience.si/)**
- **Preverjeni znanstveni viri (brezplačni PDF-ji):**
  - **[scholar.google.com](https://scholar.google.com/)**, **[mdpi.com](https://www.mdpi.com/)**, **[openbookpublishers.com](https://www.openbookpublishers.com/)** + oddaljeni dostop univerzitetne knjižnice (ScienceDirect, Springer, Taylor & Francis).

---

## 🆘 Kaj če se kaj zatakne? (Najpogostejša vprašanja začetnikov)

- **AI me vpraša za dovoljenje (*Allow / Approve / Accept*), da ustvari datoteko ali prebere mapo — ali naj dovolim?**
  - **Da!** To je normalno varnostno vprašanje aplikacije. Samo klikni **Allow / Accept**, da lahko AI shrani tvoj napredek v `_sistem/` in piše poglavja v `04_Poglavja/`.
- **Napisal/a sem `začni`, pa AI ne ve, o čem govorim:**
  - Preveri, da si v aplikaciji res odprl/a mapo **`diploma-os-main`** (ne celega Namizja in ne `.zip` datoteke). Če še vedno ne zazna, prilepi v klepet tole:
    > `Preberi datoteko CLAUDE.md in AGENTS.md v tej mapi ter začniva fazo 1.`
- **Zmanjkalo mi je limita / pojavila se je napaka *Rate limit / Quota*:**
  - Brez skrbi — nič nisi izgubil/a! Vse je shranjeno v mapi `_sistem/`. Ko se limit ponastavi (ali preklopiš model), samo odpri nov klepet in napiši **`nadaljujemo`**.
- **Klepet postaja počasen ali zelo dolg:**
  - Odpri **nov klepet** (`+ New Chat`) in napiši samo **`nadaljujemo`** — AI v 3 sekundah prebere `_sistem/` in nadaljuje točno tam, kjer sta ostala.

---

## Pripravljen/a?

Odpri razpakirano mapo **`diploma-os-main`** v svoji AI aplikaciji in napiši samo: **`začni`** 🚀

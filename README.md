![Diploma OS — Sistem A → Ž za diplomo in magisterij](./assets/hero-banner-slo.png)

# 🎓 Diploma OS

> **🇬🇧 Writing in English? Read [README_EN.md](./README_EN.md)** *(auto-detects your language when you type `start`)*

**Odprtokodni sistem od A do Ž za pisanje, popravljanje in zagovor diplomske ali magistrske naloge — brez programiranja, brez tehničnega žargona, s trajnim spominom AI in preglednim lokalnim delovnim prostorom (Diploma OS Studio).**

> **🏆 Preverjeno v praksi:** S tem sistemom sem napisal in uspešno zagovarjal diplomsko nalogo na področju **inženiringa** skozi **3 kroge pravih pripomb mentorja (`V1 → V2 → V3`)** — na uradnem detektorju podobnih vsebin je naloga dosegla **1,39 % podobnosti** (največje posamezno ujemanje **0,54 %**, pretežno standardni naslovi predloge).

Deluje v **Claude Desktop (zavihek `Code`)**, **Antigravity**, **Codex app**, **Cursor**, **T3 Code**, **Windsurf**, **Claude Code CLI** in **OpenCode**.

---

## Kako delujejo 3 deli skupaj (brez zmede)

Vse ostane **100 % lokalno na tvojem računalniku** — 0 € gostovanja, popolna zasebnost:

| Del | Vloga | Zakaj deluje |
|-----|-------|--------------|
| **1. Tvoja AI aplikacija + račun** *(npr. Claude Desktop + Claude Pro, Antigravity + Google, Codex + ChatGPT Plus, Cursor + Cursor Pro ali T3 Code + tvoj AI račun)* | **Možgani (klepet).** Napišeš `začni`, skupaj poiščeta pravila in preverjene vire, pišeš poglavja in prilepiš mail mentorja. | Uporabiš obstoječ račun — **brez API ključev**. *(Pomembno: sam prenos urejevalnika, kot je Cursor ali T3 Code, še ne vključuje brezplačnega AI modela — glej **[NASTAVITEV.md](./NASTAVITEV.md)** in **[MODELS.md](./MODELS.md)**.)* |
| **2. Diploma OS Studio** *(samodejno se odpre na `http://127.0.0.1:3456`)* | **Čist vizualni delovni prostor.** Beri in urejaj poglavja (`Običajno` ali `MD`), odpri PDF-je vzporedno, z enim klikom klikni **`Kopiraj za Word`** (ali **`Kopiraj MD`**) in v zavihku **`Popravki`** preglej rdeče (−) / zelene (+) spremembe po točkah (`M1 → M2 …`). | Nikoli ti ni treba gledati surove Markdown sintakse ali izgubljati pregleda nad popravki. Zažene se sam brez `npm install` (potrebuje le brezplačni Node.js). |
| **3. Uradna Word predloga (`.docx`)** | **Končna datoteka za oddajo.** V uradno predlogo fakultete samo prilepiš (`Cmd+V` / `Ctrl+V`) iz Studia — robovi, glava, številke strani in kazalo ostanejo 100 % nedotaknjeni. | Popolna skladnost s pravili fakultete brez polomljenega oblikovanja. |

### 🎬 Video predstavitev v živo (AI + Studio + Word)

[![▶ Oglej si video predstavitev — AI aplikacija, Diploma OS Studio in Word (1:08 · 1080p 60fps)](./assets/walkthrough-thumb-slo.png)](./assets/diploma-os-walkthrough-slo.mp4)

> **▶ Klikni na sliko za ogled videa** · **[🇸🇮 Slovenska predstavitev (1:08)](./assets/diploma-os-walkthrough-slo.mp4)** *(prikazuje uporabo AI ukaza `začni`, navigacijo v Studiu, 50/50 PDF pogled, prilepek v Word in krog popravkov `mentor`)* · **[🇬🇧 English Walkthrough (1:00)](./assets/diploma-os-walkthrough.mp4)**

### Diploma OS Studio — Posnetki zaslona

![Diploma OS Studio — Pregledna poglavja, MD pogled in vzporedne datoteke](./assets/studio-workspace.png)

![Diploma OS Studio — Več krogov pripomb mentorja z rdeče/zelenimi Cmd+F popravki](./assets/studio-revisions.png)

---

## Začni v 4 preprostih korakih (~5 minut)

1. **Namesti eno namizno AI aplikacijo** *(brez API ključev, brez terminala — z jasno razlago razlike med aplikacijo in AI modelom)* → glej **[NASTAVITEV.md](./NASTAVITEV.md)**.
2. **Prenesi to mapo:** na vrhu GitHub strani klikni zeleni gumb **`<> Code` → `Download ZIP`** in razpakiraj mapo kamorkoli (npr. Namizje, iCloud ali OneDrive).
3. **Odpri mapo `diploma-os`** v svoji AI aplikaciji.
4. V klepet napiši **samo eno besedo**:

```text
začni
```

**To je vse.** AI samodejno zažene **Diploma OS Studio** v ozadju (`http://127.0.0.1:3456`), te vodi kot GPS z enim vprašanjem naenkrat in ti vedno jasno loči:
- **🤖 Kaj naredi AI** (poišče aktualna navodila fakultete, 2–3 stare naloge tvojega mentorja na DKUM/RUL, predlaga preverjene znanstvene vire, vodi spomin, piše osnutke, preverja kratice in konsistentnost).
- **👤 Tvoja 2-minutna naloga** (kaj konkretno klikneš, shraniš ali odgovoriš).

*(Studio lahko kadarkoli odpreš tudi ročno z dvoklikom na **`Zaženi_Diploma_OS.command`** na Macu ali **`Zazeni_Diploma_OS.bat`** na Windowsu.)*

<details>
<summary><b>💻 Za programerje / napredne (namestitev z 1 ukazom kot Agent Skill)</b></summary>

```bash
npx skills add alizss/diploma-os
```
Nato odpri prazno mapo in napiši: *"uporabi diploma-os in začni mojo diplomsko"* (ali *"use diploma-os to start my thesis"*).

</details>

---

## Pot od A do Ž

```mermaid
flowchart LR
    P1["1. Začetek<br/>(Nula / Osnutek / Mentor)"] --> P2["2. Pravila fakultete<br/>& slog mentorja"]
    P2 --> P3["3. Kazalo &<br/>preverjeni viri"]
    P3 --> P4["4. Podatki &<br/>grafi (opcijsko)"]
    P4 --> P5["5. Vodeno pisanje<br/>po podpoglavjih"]
    P5 --> P6["6. 5 vprašanj &<br/>čiščenje AI sloga"]
    P6 --> P7["7. Popravki mentorja<br/>& prenos v Word"]
    P7 -.->|"Nov krog"| P7
    P7 --> P8["8. Oddaja &<br/>vaja zagovora"]
```

---

## Zakaj to deluje (in zakaj navaden ChatGPT v brskalniku pogrne)

1. **AI si vse zapomni za vedno (`_sistem/`):** Ko klepet postane predolg, te AI sam opozori: *"Vse sem shranil — odpri nov klepet in napiši samo `nadaljujemo`."* Ti nikoli ročno ne urejaš sistemskih datotek.
2. **Vedno sveža pravila tvoje fakultete:** AI poišče aktualna pravila tvoje fakultete na spletu, ti pa v mapo `01_Pravila_fakultete/` odložiš najnovejši PDF in Word predlogo z e-študija — tvoje datoteke imajo vedno prednost.
3. **Kalibracija na tvojega mentorja:** AI na DKUM / RUL poišče 2–3 najnovejše potrjene naloge tvojega mentorja, ti jih shraniš v `02_Primeri_mentorja/`, AI pa izvleče njegov realni stil pisanja.
4. **Nič izmišljenih virov:** AI ne sme citirati nobenega vira na pamet. Skupaj poiščeta prave, preverjene članke (Google Scholar, MDPI, Springer ...) z dejanskim DOI ali PDF-jem.
5. **Preživi pregled mentorja (brez "AI-slopa"):** Pred oddajo V1 te AI intervjuva s **5 vprašanji za tvoje lastno kritično razmišljanje**, očisti generičen AI slog in preveri skladnost številk po vseh poglavjih.
6. **Brezbolečinski popravki po mentorju (`Popravki`):** Prilepiš mentorjev mail v AI klepet → AI sam shrani verzijo (`v1`, `v2` …), razbije pripombe na `M1, M2 …` in popravi poglavja → v Diploma OS Studio vidiš originalno sporočilo mentorja, klikaš **`M1 → M2 → Mn`**, z enim klikom kopiraš stavek za **`Poišči (Cmd+F)`** in **`Kopiraj novo`** ter obkljukaš **`Opravljeno`**.

---

## Jasen dogovor: kaj moraš prinesti TI

> **Iskreno opozorilo:** Diploma OS je tvoj **kopilot in organizacijski sistem**, ne avtomat za slepo kopiranje. Mentorji danes takoj prepoznajo generično AI besedilo brez pravih virov in lastnega razmišljanja.

| 👤 Kaj prineseš TI | 🤖 Kaj uredi Diploma OS |
|--------------------|-------------------------|
| Temo / potrjeno dispozicijo | Trajni spomin in takojšen `nadaljujemo` |
| Aktualna navodila + Word predlogo *(AI pomaga najti!)* | Izvleček pravil, citiranja in AI smernic fakultete |
| 2–3 nedavne naloge mentorja *(AI najde linke na DKUM/RUL!)* | Kalibracija na realni slog tvojega mentorja |
| Prave vire *(skupno iskanje z AI, preverjen DOI/PDF)* | Citiranje brez izmišljenih virov |
| Resnične podatke / anketo / intervju (če je empirično) | Osnutki, primerjalna sinteza, preverjanje kratic in številk |
| **Svoje misli** pri 5 vprašanjih kritičnega razmišljanja | Pretvorba maila mentorja v `M1..Mn` in rdeče/zelene `Cmd+F` popravke |
| Končno branje in odgovornost za vsako trditev | Seznam oddaje, prosojnice in vaja vprašanj komisije |

---

## Pregled map (dotikaš se samo `00`–`06`)

Mape `_sistem/` se ti sploh ni treba dotikati — upravlja jo AI sam. V Diploma OS Studio lahko datoteke preprosto povlečeš na desno okno **`Datoteke`** in se razvrstijo samodejno.

```text
diploma-os/
├── Zaženi_Diploma_OS.command  # 🍎 Mac dvoklik za Studio (odpre pa ga tudi AI sam)
├── Zazeni_Diploma_OS.bat      # 🪟 Windows dvoklik za Studio
├── NASTAVITEV.md              # 🇸🇮 Navodila korak za korakom (Aplikacija vs. AI model)
├── SETUP.md                   # 🇬🇧 English setup guide
├── MODELS.md                  # Priporočeni AI modeli (semafor po fazah)
├── 00_Uradni_dokumenti/       # Dispozicija, prijava teme, sklep, soglasje
├── 01_Pravila_fakultete/      # Aktualna navodila fakultete (PDF) + uradna Word predloga (.docx)
├── 02_Primeri_mentorja/       # 2–3 nedavne naloge tvojega mentorja iz DKUM / RUL
├── 03_Literatura/             # PDF-ji člankov in knjig
├── 04_Poglavja/               # AI in Studio tukaj shranjujeta poglavja (.md)
├── 05_Podatki_in_slike/       # (Opcijsko) Excel/CSV podatki, zapiski intervjujev, grafi, slike
├── 06_Oddaja_in_zagovor/      # Tvoje uradne Word verzije (Naloga_v1.docx, v2...), PDF, zagovor
├── studio/                    # Lokalni Diploma OS Studio vmesnik (brez npm install)
└── _sistem/                   # 100 % samodejni spomin AI (ne rabiš urejati!)
```

---

## Preprosti ukazi kadarkoli v klepetu

| Ukaz (SLO) | Command (ENG) | Kaj naredi |
|------------|---------------|------------|
| `začni` | `start` | Zažene fazo 1 (od nule, obstoječ osnutek ali pripombe mentorja) + odpre Studio |
| `nadaljujemo` | `continue` | Nadaljuje v novem klepetu točno tam, kjer sta ostala |
| `stanje` | `status` | Prikaže napredek poglavij, preverjene vire in naslednji korak |
| `viri` | `sources` | Skupno iskanje in preverjanje pravih znanstvenih virov |
| `pregled` | `audit` | 5 vprašanj kritičnega razmišljanja, čiščenje AI sloga in preverjanje konsistentnosti |
| `mentor` | `mentor` | Shrani verzijo, razbije mail mentorja na `M1..Mn` in pripravi rdeče/zelene popravke v Studiu |
| `zagovor` | `defense` | Seznam oddaje (lektoriranje, DKUM, plagiatorstvo), prosojnice in simulacija komisije |

---

## Naslednji korak & licenca

- 🇸🇮 **Začni tukaj:** [NASTAVITEV.md](./NASTAVITEV.md) *(2 minuti branja — jasno razloži razliko med AI aplikacijo in modelom)*
- 🧠 **Kateri model izbrati:** [MODELS.md](./MODELS.md)
- 🇬🇧 **English version:** [README_EN.md](./README_EN.md) & [SETUP.md](./SETUP.md)

Licenca: **MIT** — prosto za uporabo, prilagajanje in deljenje s sošolci. Glej [LICENSE](./LICENSE).

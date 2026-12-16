![Diploma OS — Slovenski vodič od A do Ž](./assets/hero-banner.jpg)

# 🎓 Diploma OS — Slovenski vodič (od A do Ž)

**Brez programiranja. Brez tehničnega žargona. Od praznega lista (ali komentarjev mentorja) do oddaje in zagovora.**

Ta sistem je nastal iz prave izkušnje pisanja in uspešnega zagovora diplomske naloge (čez 3 kroge pravih pripomb mentorja). Vse, kar je delovalo — spomin med klepeti, analiza mentorjevega stila, preverjeni viri, pregleden lokalni prostor **Diploma OS Studio** ter neboleči popravki v Wordu — je zdaj zapakirano v eno preprosto mapo.

---

## Kako delujejo 3 deli skupaj (brez zmede)

Vse ostane **100 % lokalno na tvojem računalniku** — 0 € gostovanja, popolna zasebnost:

| Del | Vloga | Zakaj deluje |
|-----|-------|--------------|
| **1. Tvoja AI aplikacija + račun** *(npr. Claude Desktop + Claude Pro, Antigravity + Google, Codex + ChatGPT Plus, Cursor + Cursor Pro ali T3 Code + tvoj AI račun)* | **Možgani (klepet).** Napišeš `začni`, skupaj poiščeta pravila in preverjene vire, pišeš poglavja in prilepiš mail mentorja. | Uporabiš obstoječ račun — **brez API ključev**. *(Pomembno: sam prenos urejevalnika kot je Cursor ali T3 Code še ne pomeni brezplačnega AI modela — glej **[NASTAVITEV.md](./NASTAVITEV.md)**.)* |
| **2. Diploma OS Studio** *(samodejno se odpre na `http://127.0.0.1:3456`)* | **Čist vizualni delovni prostor.** Beri in urejaj poglavja (`Običajno` ali `MD`), odpri PDF-je vzporedno, z enim klikom klikni **`Kopiraj za Word`** (ali **`Kopiraj MD`**) in v zavihku **`Popravki`** preglej rdeče (−) / zelene (+) spremembe po točkah (`M1 → M2 …`). | Nikoli ti ni treba gledati surove Markdown sintakse ali izgubljati pregleda nad popravki. Zažene se sam brez `npm install` (potrebuje le brezplačni Node.js). |
| **3. Uradna Word predloga (`.docx`)** | **Končna datoteka za oddajo.** V uradno predlogo fakultete samo prilepiš (`Cmd+V` / `Ctrl+V`) iz Studia — robovi, glava, številke strani in kazalo ostanejo 100 % nedotaknjeni. | Popolna skladnost s pravili fakultete brez polomljenega oblikovanja. |

### Diploma OS Studio v živo

![Diploma OS Studio — Pregledna poglavja, MD pogled in vzporedne datoteke](./assets/studio-workspace.png)

![Diploma OS Studio — Več krogov pripomb mentorja z rdeče/zelenimi Cmd+F popravki](./assets/studio-revisions.png)

---

## Začni v 4 preprostih korakih (~5 minut)

![Začni v 5 minutah brez programiranja](./assets/quickstart-4-steps.jpg)

1. **Namesti eno namizno AI aplikacijo** *(brez API ključev, brez terminala — in z jasno razlago razlike med aplikacijo in AI modelom)* → glej **[NASTAVITEV.md](./NASTAVITEV.md)**.
2. **Prenesi to mapo:** na vrhu GitHub strani klikni zeleni gumb **`<> Code` → `Download ZIP`** in razpakiraj mapo kamorkoli (npr. Namizje, iCloud ali OneDrive).
3. **Odpri mapo `diploma-os`** v svoji AI aplikaciji.
4. V klepet napiši **samo eno besedo**:

```text
začni
```

**To je vse.** AI samodejno zažene **Diploma OS Studio** v ozadju (`http://127.0.0.1:3456`), te vodi kot GPS z enim vprašanjem naenkrat in ti vedno jasno loči:
- **🤖 Kaj naredi AI** (poišče aktualna navodila fakultete, 2–3 stare naloge tvojega mentorja na DKUM/RUL, predlaga preverjene znanstvene vire, piše osnutke, preverja kratice in konsistentnost).
- **👤 Tvoja 2-minutna naloga** (kaj konkretno klikneš, shraniš ali odgovoriš).

*(Studio lahko kadarkoli odpreš tudi ročno z dvoklikom na **`Zaženi_Diploma_OS.command`** na Macu ali **`Zazeni_Diploma_OS.bat`** na Windowsu.)*

---

## Kako deluje od A do Ž

![Kako deluje Diploma OS — od praznega lista do zagovora](./assets/how-it-works-a2z.jpg)

## Zakaj to deluje (in zakaj navaden ChatGPT v brskalniku pogrne)

1. **AI si vse zapomni za vedno (`_sistem/`):** Ko klepet postane predolg, te AI sam opozori: *"Vse sem shranil — odpri nov klepet in napiši samo `nadaljujemo`."* Ti nikoli ročno ne urejaš sistemskih datotek.
2. **Vedno sveža pravila tvoje fakultete:** AI poišče aktualna pravila tvoje fakultete na spletu, ti pa v mapo `01_Pravila_fakultete/` odložiš najnovejši PDF in Word predlogo z e-študija — tvoje datoteke imajo vedno prednost.
3. **Kalibracija na tvojega mentorja:** AI na DKUM / RUL poišče 2–3 najnovejše potrjene naloge tvojega mentorja, ti jih shraniš v `02_Primeri_mentorja/`, AI pa izvleče njegov realni stil pisanja.
4. **Nič izmišljenih virov:** AI ne sme citirati nobenega vira na pamet. Skupaj poiščeta prave, preverjene članke (Google Scholar, MDPI, Springer ...) z dejanskim DOI ali PDF-jem.
5. **Preživi pregled mentorja (brez "AI-slopa"):** Pred oddajo mentorju te AI intervjuva s **5 vprašanji za tvoje lastno kritično razmišljanje**, očisti generičen AI slog in preveri skladnost številk po vseh poglavjih.
6. **Brezbolečinski popravki po mentorju (`Popravki`):** Prilepiš mentorjev mail v AI klepet → AI ga razbije na oštevilčene točke (`M1, M2...`) in popravi poglavja → v Diploma OS Studio vidiš originalno sporočilo mentorja, klikaš **`M1 → M2 → Mn`**, z enim klikom kopiraš stavek za **`Poišči (Cmd+F)`** in **`Kopiraj novo`** (čisto oblikovanje za Word) ter obkljukaš **`Opravljeno`**.

---

## Jasen dogovor: kaj moraš prinesti TI

> **Iskreno opozorilo:** Diploma OS je tvoj **kopilot in organizacijski sistem**, ne avtomat za slepo kopiranje. Mentorji danes takoj prepoznajo generično AI besedilo brez pravih virov in lastnega razmišljanja.

**Ti prineseš:**
- Temo / potrjeno dispozicijo (vržeš v `00_Uradni_dokumenti/` ali kar v desni panel `Datoteke` v Studiu)
- Aktualna navodila + Word predlogo fakultete (`01_Pravila_fakultete/` — AI ti pomaga najti!)
- 2–3 nedavne naloge tvojega mentorja (`02_Primeri_mentorja/` — AI ti poišče linke na DKUM/RUL!)
- Prave vire (`03_Literatura/` — AI ti predlaga konkretne članke z linki!)
- Resnične podatke / zapiske intervjuja / anketo (če imaš empirični del)
- **Svoje misli** pri 5 kratkih vprašanjih kritičnega razmišljanja + končno branje svojega dela

---

## Kam gre katera datoteka? (Samo 7 oštevilčenih map)

![Kam gre katera datoteka — preprost vodič po mapah](./assets/folder-drop-guide.png)

Mape `_sistem/` se ti sploh ni treba dotikati — upravlja jo AI sam. V Diploma OS Studio lahko datoteke samo povlečeš na desno okno **`Datoteke`** in se razvrstijo samodejno.

| Mapa | Kaj vržeš notri |
|------|-----------------|
| `00_Uradni_dokumenti/` | Prijava teme, dispozicija, sklep, soglasje podjetja |
| `01_Pravila_fakultete/` | Aktualna navodila fakultete (PDF) + uradna Word predloga (`.docx`) |
| `02_Primeri_mentorja/` | 2–3 nedavne naloge tvojega mentorja iz DKUM / RUL |
| `03_Literatura/` | PDF-ji člankov in knjig, ki jih najdeš sam/a ali z AI |
| `04_Poglavja/` | Tukaj AI in Studio shranjujeta tvoja poglavja (`.md`) |
| `05_Podatki_in_slike/` | *(Opcijsko)* Excel/CSV podatki, zapiski intervjujev, grafi, slike |
| `06_Oddaja_in_zagovor/` | Tvoje Word verzije (`Naloga_v1.docx`, `v2.docx`...), končni PDF, prosojnice za zagovor |

---

## Preprosti ukazi, ki si jih zapomniš

Karkoli napišeš v klepet, bo AI razumel — te kratke besede pa sprožijo točno določeno fazo:

- **`začni`** — začetek od nule, pregled obstoječega Word osnutka ali reševanje pripomb mentorja (+ odpre Studio)
- **`nadaljujemo`** — nadaljevanje v novem klepetu točno tam, kjer sta ostala
- **`stanje`** — kratek pregled napredka (kaj je narejeno, kaj sledi)
- **`viri`** — skupno iskanje in preverjanje pravih virov za trenutno poglavje
- **`pregled`** — celovit pregled osnutka, kritično razmišljanje in čiščenje AI sloga
- **`mentor`** — prilepiš mail mentorja → AI posodobi poglavja, Studio pa ti prikaže `M1 → Mn` rdeče/zelene popravke za Word
- **`zagovor`** — seznam korakov oddaje (lektoriranje, DKUM, plagiatorstvo, knjižnica), prosojnice in vaja vprašanj komisije

---

## Naslednji korak

Odpri **[NASTAVITEV.md](./NASTAVITEV.md)** (2 minuti branja — jasno razloži razliko med AI aplikacijo in modelom), nato pa v klepet napiši **`začni`**. Srečno pri pisanju! 🎓

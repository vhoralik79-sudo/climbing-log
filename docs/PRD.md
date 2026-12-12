# PRD: Climbing Log – webová aplikace pro telefon

12. 12. 2026

## Shrnutí

Climbing Log je webová aplikace pro telefon (PWA), do které lezec za méně než 15 sekund zapíše každou lezenou cestu nebo boulder a pak vidí svůj pokrok v čase. MVP pokrývá lezení na stěně i na skalách, funguje offline a zatím slouží jednomu lezci, který dnes vede deník na papíře, v poznámkách v telefonu nebo vůbec.

První verze je osobní nástroj pro jednoho uživatele: data jsou uložená v prohlížeči telefonu a zálohují se na Google Disk, bez vlastního serveru. Cíl: zapsat každý lezecký den a mít jeden zápis hotový do 15 sekund.

## Problém a příležitost

Lezci chtějí vědět, jestli se zlepšují, ale záznamy mají roztroušené nebo žádné. Zápis během tréninku musí být rychlý, protože ruce jsou od magnézia a pauza mezi pokusy je krátká.

- **Papírový deník a poznámky v telefonu** se nedají vyhodnotit: žádné grafy, žádné hledání podle cesty nebo obtížnosti.
- **Existující aplikace** jsou často zaměřené jen na boulder, jen na skály, nebo vyžadují připojení, které na skalách chybí.
- **Různé stupnice** (UIAA, francouzská, Fontainebleau, V-stupnice) komplikují porovnání výkonů mezi oblastmi a stěnami.

Příležitost: jeden jednoduchý deník pro všechny typy lezení, offline, s převodem stupnic a přehlednými statistikami pokroku.

## Uživatel

Aplikaci zatím používá jeden lezec pro vlastní záznamy z lezení na stěně i na skalách.

Persony pro širší publikum se doplní, až se aplikace později otevře dalším lezcům.

## Cíle a metriky úspěchu

Aplikace je úspěšná, když ji uživatel používá při každém lezení a nikdy nepřijde o data.

| Metrika | Definice | Cíl |
| --- | --- | --- |
| Doba zápisu | Od otevření formuláře po uložení | < 15 s |
| Pokrytí | Podíl lezeckých dní, které jsou v aplikaci zapsané | ≥ 90 % |
| Spolehlivost | Ztracené záznamy | 0 |

## Uživatelské příběhy

Příběhy US-1 až US-7 tvoří MVP; US-8 a US-9 přijdou v další fázi.

1. **US-1 Rychlý zápis:** Jako lezec chci zapsat cestu (obtížnost, styl, počet pokusů) několika ťuknutími, abych nepřerušil trénink.
2. **US-2 Session:** Jako lezec chci zahájit a ukončit lezecký den (místo, datum, délka), aby se zápisy seskupily.
3. **US-3 Offline:** Jako skalní lezec chci zapisovat bez signálu, protože aplikace i data jsou uložené v telefonu.
4. **US-4 Stupnice:** Jako lezec chci zvolit svou stupnici a vidět převod na ostatní, abych porovnal výkony.
5. **US-5 Statistiky:** Jako lezec chci vidět graf nejtěžších přelezů v čase a počet cest za týden, abych věděl, jestli se zlepšuji.
6. **US-6 Historie a hledání:** Jako lezec chci najít všechny pokusy na konkrétní cestě, abych viděl, jak se mi dařilo.
7. **US-7 Záloha:** Jako uživatel chci zálohu dat na Google Disk, abych o ně nepřišel při výměně telefonu.
8. **US-8 Fotky a poznámky:** Jako lezec chci k cestě přidat fotku a poznámku k sekvenci kroků.
9. **US-9 Sdílení:** Jako lezec chci sdílet session s přáteli nebo s trenérem.

## Funkční požadavky

MVP obsahuje zápis, sessions, stupnice, offline režim, základní statistiky a zálohu; sociální funkce a databáze cest jsou až v dalších fázích.

| ID | Požadavek | Příběh | Fáze |
| --- | --- | --- | --- |
| F-1 | Zápis výstupu: typ (boulder, top rope, prvolezec), obtížnost, styl (OS, flash, RP, pokus, projíždění), počet pokusů, název cesty volitelně | US-1 | MVP |
| F-2 | Opakování posledního zápisu jedním ťuknutím („dát znovu“) | US-1 | MVP |
| F-3 | Session: místo (stěna nebo oblast), datum, začátek a konec, poznámka | US-2 | MVP |
| F-4 | Seznam míst vytvářený uživatelem, s naposledy použitými nahoře | US-2 | MVP |
| F-5 | Stupnice UIAA, francouzská, YDS, V, Fontainebleau; volba výchozí a převodní tabulka | US-4 | MVP |
| F-6 | Lokální úložiště v prohlížeči (IndexedDB), offline režim přes service worker | US-3 | MVP |
| F-7 | Statistiky: nejtěžší přelez po měsících, počet výstupů za týden, rozložení obtížností | US-5 | MVP |
| F-8 | Historie s filtrem (typ, obtížnost, místo, styl) a hledáním podle názvu | US-6 | MVP |
| F-9 | Automatická záloha po každé session a obnova přes Google Disk (přihlášení Googlem jen kvůli záloze), export do CSV | US-7 | MVP |
| F-10 | Fotka a poznámka k výstupu | US-8 | Fáze 2 |
| F-11 | Sdílení session odkazem, přátelé | US-9 | Fáze 2 |
| F-12 | Databáze skalních oblastí a cest | — | Fáze 3 |
| F-13 | Přehled pro trenéra | — | Fáze 3 |

## Nefunkční požadavky

Aplikace musí být rychlá a plně použitelná bez připojení, protože se používá přímo při lezení.

- **Platforma:** webová aplikace (PWA) pro mobilní Chrome na Androidu a Safari na iOS 16.4+; jde přidat na plochu a spouštět jako aplikaci. Na počítači funguje také, ale není prioritou.
- **Výkon:** první načtení < 2 s na mobilních datech, uložení zápisu < 200 ms.
- **Offline:** po prvním načtení funguje bez sítě (service worker a IndexedDB); bez sítě se jen neodešle záloha, ta proběhne po připojení.
- **Ovládání:** velké dotykové plochy (min. 48 × 48 px), ovládání jednou rukou, tmavý režim.
- **Baterie:** žádné trvalé sledování polohy; poloha jen na vyžádání při založení místa.
- **Data:** v prohlížeči telefonu a v záloze na Google Disku uživatele; vlastní server ani databáze nejsou.
- **Hosting:** statický web na GitHub Pages (HTTPS), postavený v Reactu.
- **Jazyk:** čeština.

## Datový model

Základem je Výstup, který patří do Session na konkrétním Místě. Obtížnost se ukládá jako interní číselná hodnota a zobrazuje se ve zvolené stupnici, díky tomu funguje převod i statistiky.

| Entita | Hlavní pole | Vazby |
| --- | --- | --- |
| Nastavení | výchozí stupnice (lano, boulder), jazyk, čas poslední zálohy | jedno na aplikaci |
| Místo | id, název, typ (stěna, skály), poloha volitelně | má Sessions |
| Session | id, datum, začátek, konec, poznámka | je na Místě, má Výstupy |
| Výstup | id, typ, obtížnost (číslo), původní stupnice, styl, pokusy, název cesty, poznámka, čas | patří Session |

## UX a hlavní obrazovky

Aplikace má spodní lištu se čtyřmi záložkami a velké tlačítko „+ Zápis“, které je dostupné odkudkoli.

1. **Dnes:** probíhající session, seznam dnešních výstupů, tlačítko „Začít session“.
2. **Zápis (spodní panel):** typ, mřížka obtížností, styl jako přepínač, počet pokusů +/−, Uložit. Výchozí hodnoty z posledního zápisu.
3. **Historie:** sessions podle data, rozbalení na výstupy, filtry a hledání.
4. **Statistiky:** graf nejtěžšího přelezu, týdenní objem, pyramida obtížností; přepínač lano / boulder.
5. **Profil:** stupnice, místa, záloha a export.

První spuštění má 3 kroky: typ lezení, výchozí stupnice a výzva k přidání aplikace na plochu telefonu.

## Mimo rozsah MVP

- Nativní aplikace pro iOS a Android.
- Vlastní server a uživatelské účty (přihlášení Googlem slouží jen pro zálohu).
- Sociální síť, žebříčky a komentáře.
- Veřejná databáze skalních cest a průvodce.
- Napojení na hodinky a měření tepu.
- Tréninkové plány a hangboard.

## Rizika

| Riziko | Dopad | Opatření |
| --- | --- | --- |
| Zápis je pomalý a přestane se zapisovat | Vysoký | Testovat dobu zápisu na stěně už v prototypu, cíl < 15 s |
| Prohlížeč smaže lokální data (Safari na iOS to dělá u webů nepřidaných na plochu po 7 dnech bez návštěvy) | Vysoký | Přidat aplikaci na plochu, požádat o trvalé úložiště, automatická záloha na Google Disk |
| Ztráta nebo výměna telefonu | Střední | Obnova ze zálohy na Google Disku po přihlášení na novém zařízení |
| Převody stupnic jsou sporné | Nízký | Vždy uložit a zobrazit původní stupnici |

## Roadmapa

| Fáze | Kdy | Obsah | Brána na konci |
| --- | --- | --- | --- |
| MVP | Měsíce 1–4 | Zápis a sessions, stupnice, offline, statistiky, záloha | Start testování: F-1 až F-9 hotové |
| Vlastní testování | Měsíc 5 | Na stěně i na skalách, ladění zápisu | Stabilní verze: zápis pod 15 s, bez ztráty dat |
| Fáze 2 | Měsíce 6–9 | Fotky a poznámky, sdílení session, přátelé | Start fáze 3: otevření dalším lezcům |
| Fáze 3 | Od měsíce 10 | Databáze oblastí a cest, přehled trenéra | — |

Každá další fáze začíná až po splnění kritéria brány; délky fází jsou hrubý odhad.

## Technická rozhodnutí

- **Technologie:** React.
- **Hosting:** GitHub Pages.
- **Záloha:** automaticky na Google Disk po každé session; bez sítě se odešle po připojení.

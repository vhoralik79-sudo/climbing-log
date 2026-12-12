# Implementační plán: Climbing Log

Vychází z [PRD](PRD.md). Pokrývá MVP (požadavky F-1 až F-9) rozdělené do 6 milníků na zhruba 4 měsíce práce jednoho vývojáře. Každý milník končí funkční verzí nasazenou na GitHub Pages.

## 1. Technologie

| Oblast | Volba | Proč |
| --- | --- | --- |
| Jazyk | TypeScript | Typy pro datový model a převody stupnic |
| Build | Vite | Rychlý vývoj, jednoduchý statický build pro GitHub Pages |
| UI | React 18 | Rozhodnuto v PRD |
| Routování | React Router, `HashRouter` | GitHub Pages neumí přesměrovat neznámé cesty na `index.html` |
| Lokální data | IndexedDB přes Dexie.js | Jednoduché dotazy a indexy, `useLiveQuery` pro React |
| PWA a offline | `vite-plugin-pwa` (Workbox) | Service worker a manifest bez ručního psaní |
| Grafy | Recharts | Stačí na čárový a sloupcový graf, dobře funguje s Reactem |
| Styly | CSS Modules a CSS proměnné | Žádná těžká knihovna, snadný tmavý režim |
| Záloha | Google Identity Services a Google Drive API v3 | Bez vlastního serveru, data ve skryté složce aplikace |
| Testy | Vitest, React Testing Library, `fake-indexeddb` | Testy logiky stupnic, databáze a formulářů |
| Nasazení | GitHub Actions do GitHub Pages | Push do `main` automaticky nasadí |

## 2. Struktura projektu

```
climbing-log/
├─ docs/                     PRD a tento plán
├─ public/                   ikony PWA
├─ src/
│  ├─ app/                   App.tsx, router, layout se spodní lištou
│  ├─ db/                    Dexie schéma, migrace, repozitáře
│  ├─ domain/                typy, stupnice a převody, statistiky
│  ├─ features/
│  │  ├─ today/              obrazovka Dnes, session
│  │  ├─ log/                formulář Zápis
│  │  ├─ history/            historie, filtry, hledání
│  │  ├─ stats/              statistiky a grafy
│  │  ├─ profile/            nastavení, místa, záloha, export
│  │  └─ onboarding/         první spuštění
│  ├─ backup/                Google přihlášení, Drive API, fronta záloh
│  ├─ ui/                    sdílené komponenty (tlačítka, panel, mřížka)
│  └─ main.tsx
├─ .github/workflows/deploy.yml
└─ vite.config.ts
```

## 3. Datový model v IndexedDB

Dexie schéma verze 1:

```ts
db.version(1).stores({
  settings: 'id',
  places:   'id, name, type, lastUsedAt',
  sessions: 'id, placeId, date, startedAt',
  ascents:  'id, sessionId, type, gradeValue, style, routeName, createdAt',
});
```

- **Id** jsou UUID (`crypto.randomUUID()`), aby záloha a obnova nekolidovaly.
- **Obtížnost** se ukládá dvakrát: `gradeValue` (interní číslo pro řazení a statistiky) a `gradeLabel` se `gradeScale` (původní zápis, který se vždy zobrazuje).
- **Časy** jsou ISO řetězce v UTC; `date` session je místní datum `YYYY-MM-DD`.
- **Změny schématu** pouze přes nové `db.version(n)` s migrací, nikdy úpravou staré verze.

## 4. Stupnice a převody

- Dvě oddělené interní škály: **lano** (UIAA, francouzská, YDS) a **boulder** (V, Fontainebleau).
- Převodní tabulka je statický soubor `src/domain/grades.ts`: pole řádků `{ value, uiaa, french, yds }` a `{ value, v, font }`.
- Funkce `toValue(scale, label)` a `toLabel(scale, value)` pokryté jednotkovými testy pro každou stupnici.
- Mřížka obtížností ve formuláři zobrazuje jen výchozí stupnici uživatele, seřazenou podle `value`.

## 5. Záloha na Google Disk

**Jak funguje**

1. Uživatel v Profilu klikne na „Připojit Google Disk“. Google Identity Services (token model) si vyžádá rozsah `https://www.googleapis.com/auth/drive.appdata`.
2. Záloha je jeden soubor `climbing-log-backup.json` ve skryté složce aplikace (`appDataFolder`). Obsahuje verzi schématu, čas zálohy a všechny tabulky.
3. **Automatická záloha** se spustí při kliknutí na „Ukončit session“. Je to akce uživatele, takže prohlížeč nezablokuje případné okno pro obnovení tokenu.
4. Když je telefon offline nebo vypršel token, záloha se označí jako čekající. Po připojení se zkusí znovu; pokud je potřeba přihlášení, zobrazí se lišta „Zálohovat teď“.
5. **Obnova:** v Profilu nebo při prvním spuštění na novém zařízení. Načte soubor, ověří verzi schématu a nahradí lokální data (po potvrzení).

**Příprava (jednorázově, ručně)**

- Projekt v Google Cloud Console, zapnuté Google Drive API.
- OAuth klient typu „Web application“ s povoleným originem `https://vhoralik79-sudo.github.io` a `http://localhost:5173`.
- Obrazovka souhlasu v režimu „Testing“ s vlastním účtem jako testerem; pro jednoho uživatele stačí.
- Client ID není tajné, uloží se do `.env` jako `VITE_GOOGLE_CLIENT_ID` a do proměnné v GitHub Actions.

## 6. Offline a úložiště

- `vite-plugin-pwa` s `registerType: 'autoUpdate'` předem uloží celý build, takže aplikace po první návštěvě běží bez sítě.
- Manifest: název, ikony 192 a 512 px, `display: standalone`, `start_url` a `scope` nastavené na `/climbing-log/`.
- Po startu volat `navigator.storage.persist()`, aby prohlížeč data nemazal.
- Onboarding na iOS ukáže návod „Sdílet → Přidat na plochu“; bez toho Safari po 7 dnech nepoužívání data smaže.

## 7. Milníky

### M0: Základ projektu (týden 1)

- [ ] Vite, React a TypeScript, ESLint, Prettier, Vitest
- [ ] `HashRouter` a layout se spodní lištou (Dnes, Historie, Statistiky, Profil) a tlačítkem „+ Zápis“
- [ ] GitHub Actions workflow: testy, build, nasazení na GitHub Pages (`base: '/climbing-log/'`)
- [ ] Zapnout GitHub Pages ze zdroje „GitHub Actions“

**Hotovo, když:** prázdná aplikace se po pushi sama nasadí a otevře se v telefonu.

### M1: Data a stupnice (týdny 2–3)

- [ ] Dexie schéma a repozitáře pro místa, sessions a výstupy
- [ ] `grades.ts` s převody a testy (F-5)
- [ ] Nastavení: výchozí stupnice pro lano a boulder

**Hotovo, když:** testy převodů a ukládání procházejí; data přežijí obnovení stránky.

### M2: Session a zápis (týdny 4–7)

- [ ] Obrazovka Dnes: začít a ukončit session, výběr místa (F-3)
- [ ] Seznam míst s naposledy použitými nahoře, přidání nového místa (F-4)
- [ ] Spodní panel Zápis: typ, mřížka obtížností, styl, pokusy +/−, Uložit (F-1)
- [ ] Předvyplnění z posledního zápisu a tlačítko „dát znovu“ (F-2)
- [ ] Úprava a smazání výstupu

**Hotovo, když:** zápis jedné cesty v telefonu trvá pod 15 s (změřit stopkami 10 zápisů).

### M3: Historie a statistiky (týdny 8–10)

- [ ] Historie: sessions podle data, rozbalení na výstupy (F-8)
- [ ] Filtry (typ, obtížnost, místo, styl) a hledání podle názvu cesty (F-8)
- [ ] Statistiky: nejtěžší přelez po měsících, výstupy za týden, pyramida obtížností, přepínač lano / boulder (F-7)
- [ ] Výpočty statistik v `src/domain/stats.ts` s testy

**Hotovo, když:** grafy odpovídají ručně spočítaným hodnotám na testovacích datech.

### M4: Offline a PWA (týden 11)

- [ ] `vite-plugin-pwa`, manifest a ikony (F-6)
- [ ] `navigator.storage.persist()` a zobrazení stavu úložiště v Profilu
- [ ] Onboarding: typ lezení, výchozí stupnice, výzva k přidání na plochu

**Hotovo, když:** v režimu letadlo jde aplikaci otevřít z plochy a zapsat session.

### M5: Záloha a export (týdny 12–14)

- [ ] Google Cloud projekt a OAuth klient (ručně, viz kapitola 5)
- [ ] Přihlášení přes Google Identity Services, rozsah `drive.appdata`
- [ ] Nahrání a stažení `climbing-log-backup.json` (F-9)
- [ ] Automatická záloha při ukončení session, fronta při offline, lišta „Zálohovat teď“
- [ ] Obnova ze zálohy s potvrzením
- [ ] Export do CSV (výstupy se session a místem)

**Hotovo, když:** smazání dat v prohlížeči a obnova ze zálohy vrátí všechno beze ztráty.

### M6: Vlastní testování (týdny 15–18)

- [ ] Používat aplikaci při každém lezení na stěně i na skalách
- [ ] Měřit dobu zápisu a zapisovat chyby jako GitHub Issues
- [ ] Ladění: tmavý režim, velikost tlačítek, rychlost načtení

**Hotovo, když:** splněna brána „Stabilní verze“ z PRD: zápis pod 15 s a žádná ztráta dat za 4 týdny.

## 8. Testování

- **Jednotkové testy:** převody stupnic, statistiky, serializace zálohy (Vitest).
- **Testy komponent:** formulář Zápis a filtry historie (React Testing Library).
- **Databáze:** repozitáře proti `fake-indexeddb`.
- **Ručně v telefonu:** před každým milníkem iPhone (Safari, přidáno na plochu) a Android (Chrome), včetně režimu letadlo.

## 9. Rizika implementace

| Riziko | Opatření |
| --- | --- |
| Token Googlu platí asi hodinu a automatická záloha bez akce uživatele může selhat | Spouštět zálohu při kliknutí na „Ukončit session“; jinak lišta „Zálohovat teď“ |
| Safari smaže data webu, který není na ploše | Onboarding s návodem, `storage.persist()`, automatická záloha |
| Starý service worker drží starou verzi aplikace | `autoUpdate` a hláška „Je dostupná nová verze“ |
| Změna schématu rozbije starou zálohu | Verze schématu v souboru zálohy a migrace při obnově |

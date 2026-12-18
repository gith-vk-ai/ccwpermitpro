# CCWPermitPro

Pre-sell web pro ccwpermitpro.com: landing page → 7krokový kvíz (stát + 6 základních podmínek tréninkového programu) → výsledek → affiliate odkaz (online kurz Countrywide Concealed).
Next.js 16 (App Router, TypeScript, Tailwind 4) exportovaný staticky do `out/` a servírovaný přes Cloudflare Workers static assets.
Stejná kostra jako [languagesup](https://github.com/gith-vk-ai/languagesup).

## Kde co upravit

| Co | Soubor |
| --- | --- |
| Affiliate odkaz, sub-ID | `src/config/affiliate.ts` |
| GTM / GA4 ID, sledované URL parametry, consent banner, CPV One (`cpvOne`) | `src/config/tracking.ts` |
| CPV One: čtení cookie `cpvlabsubid`, načtení `landing.js` | `src/lib/cpvone.ts` |
| GPC + souhlas (společné pro analytiku i CPV One) | `src/lib/privacy.ts` |
| Volba cíle CTA (CPV One / přímý affiliate odkaz) | `src/lib/outbound.ts` |
| Otázky a odpovědi kvízu, příznak `eligibilityCheck` | `src/config/quiz.ts` |
| Logika výsledku (fit / check / notfit / outside) | `src/lib/personalize.ts` |
| Texty výsledkové stránky | `src/components/Results.tsx` (`copy`) |
| Kde se ukládají odpovědi (citlivé jen v paměti) | `src/lib/quiz-state.ts` |
| Modální okno „Just to confirm“ | `src/components/ConfirmAnswerDialog.tsx` |
| Geolokace: endpoint `/api/geo` | `worker/index.js` |
| S2S postback do NewsBreak: `/api/newsbreak-postback` | `worker/newsbreak-postback.js` (routing a evidence v `worker/index.js`) |
| Geolokace: klient, seznam států | `src/lib/geo.ts`, `src/config/geo.ts` |
| Kontaktní e-mail, datum právních textů | `src/config/site.ts` |
| Hlavní stránka | `src/app/page.tsx` |
| Barvy, gradient hero, dekorace | `src/app/globals.css` (tokeny v `@theme`) |
| Vlajka a hvězdy v hero sekci | `src/components/HeroFlag.tsx` |
| Hlavička, patička | `src/components/SiteChrome.tsx` |

### Design
Americká vizuální identita (redesign 2026-12-14): dominantní tmavě modrá, bílá, decentní červené akcenty.

| Token | Barva | Použití |
| --- | --- | --- |
| `navy` | `#0A1628` Deep Navy | nadpisy, hero, patička |
| `royal` | `#002868` American Blue | ikony, sekundární akcenty, fokus |
| `accent` | `#BF0A30` American Red | CTA tlačítka, drobné detaily |
| `canvas` | `#F4F5F7` Off White | světle šedé sekce |
| `surface` | `#FFFFFF` | bílé sekce, karty |

Hero: tmavě modrý gradient (`.bg-hero`) + zvlněná vlajka jako inline SVG generované při buildu (bez rastrových obrázků),
průhlednost ~9 % mobil / ~13 % desktop, prolnutí maskou (`.flag-fade`). Sekce se střídají tmavá → bílá → světle šedá → tmavá patička.
Záměrně bez vládních pečetí/odznaků, militaristických prvků a vyobrazení zbraní – web nesmí působit jako oficiální portál.

### Affiliate
Dokud je `liveUrl` prázdné, CTA vede na neaffiliate `previewUrl` (teď `https://countrywideconcealed.com/`, prostý odkaz bez affiliate ID).
Po vložení schváleného affiliate odkazu do `liveUrl` se automaticky používá ten.
`NEXT_PUBLIC_AFFILIATE_MODE=preview` vynutí preview i při vyplněném `liveUrl`.

### CPV One (click tracker, nasazeno 2026-12-18)
Kampaň **40** „USA - NewsBreak - CCWPermitPro“, traffic source NewsBreak, typ Landing Page, LP **1** = `https://www.ccwpermitpro.com/`,
offer **1001** (MaxBounty, payout 85 USD, „Country Wide Carry - Concealed - Skipth Path2“), tracking doména `https://go.ccwpermitpro.com/`
(CNAME `cli-1872.clprdr.com`).

Tok: reklama NewsBreak → Campaign URL `go.ccwpermitpro.com/base.php?c=40&key=…&clickid=__CALLBACK_PARAM__&…` → 302 na
`https://www.ccwpermitpro.com/?engsec=5&clcsr=1` → kvíz → výsledek fit/check → CTA `go.ccwpermitpro.com/base2.php` → 302 na offer URL
`…&l=36514&s2={!subid!}` (MaxBounty) → S2S postback MaxBounty → CPV One → NewsBreak.

- **Interní SubID CPV One** (např. `t12dyr1n_40_6931`) je jen v cookie `cpvlabsubid`, kterou nastaví `base.php`; do MaxBounty jde jako `s2`.
  **Externí click ID NewsBreak** (`clickid=__CALLBACK_PARAM__`) zůstává v CPV One – web s ním nepracuje.
- Cookie (ověřeno testovacím klikem 2026-12-18): `cpvlabsubid`, `cpvlabclick`, `cpvlablevel`; `Domain=.ccwpermitpro.com`, `Secure`,
  `SameSite=None`, **bez HttpOnly** (čitelná na www), `Max-Age=2592000` (30 dní); navíc host-only `PHPSESSID` na `go.`.
  SubID se do URL landing page nepředává.
- Web (`src/lib/cpvone.ts`): když je cookie `cpvlabsubid` neprázdná **a** to dovolí soukromí (žádné GPC; při `requireConsent` souhlas),
  vloží oficiální kód CPV One (`window.clpconfig = {clroot, engsec: "5", clcsr: "1"}` + `go.ccwpermitpro.com/landing.js`) a CTA vede na
  `base2.php`. Jinak (organický provoz, Revcontent, GPC) se skript nenačte, na `go.` nejde žádný požadavek a CTA zůstává přímý MaxBounty
  odkaz byte po bytu – organický provoz se v CPV One neeviduje. Cíl CTA se vyhodnotí po načtení a znovu při kliku.
- `landing.js` posílá jen `addesk.php` (rozlišení obrazovky, po 1 s), `adeng.php` (engagement, po 5 s) a `adtime.php` (čas na stránce,
  se SubID). `checkdirect` (evidence přímých návštěv) se nevolá. Žádné odpovědi kvízu ani výsledek.
- Nastavení kampaně 40: Data Options = All Capture Options, Capture IP Addresses = OFF (musí odpovídat Privacy Policy).
- Vracející se návštěvník s platnou cookie (≤ 30 dní) se standardně připíše původnímu kliku (schváleno 2026-12-18).
- Vypnutí: `tracking.cpvOne.enabled = false`.
- Ověřeno 2026-12-18: 1 testovací klik přes Campaign URL (makra `TEST…`, `clickid=TEST_NOCONV_1`), `base2.php` voláno s touto cookie
  **bez** následování přesměrování → `Location` = offer URL + `&s2=t12dyr1n_40_6931`; MaxBounty nebyl kontaktován, žádná konverze.
  **S2S postbacky zatím neotestované.**

### NewsBreak postback (S2S) – nasazeno 2026-12-19, secret zatím NENASTAVEN (endpoint vrací 503)
Tok: MaxBounty → CPV One (Traffic Source Postback kampaně 40, GET) → Worker `GET /api/newsbreak-postback` → NewsBreak
`POST https://business.newsbreak.com/tracking/attributev2` (`Content-Type: text/plain`, tělo JSON
`{"callback", "tracking_id": "2090873523746541569", "event_type": "complete_payment", "nb_value": <číslo>}`).
Důvod: starší GET postback z CPV One přímo do NewsBreak hlásil Success, ale validace v NewsBreak se nedokončila; přímý POST prošel
(odpověď `HTTP/2 200`, `Content-Type: application/json`, `Content-Length: 0`; NewsBreak pak potvrdil validaci Complete Payment).

URL pro CPV One (kampaň 40 → Traffic Source Postback), `<SECRET>` = hodnota Worker Secret:
`https://www.ccwpermitpro.com/api/newsbreak-postback?secret=<SECRET>&callback={!tscode!}&revenue={!revenue!}&subid={!subid!}`

| Parametr | Význam | Validace |
| --- | --- | --- |
| `secret` | sdílený token = Worker Secret `NEWSBREAK_POSTBACK_SECRET` (min. 32 znaků, doporučeno `openssl rand -hex 32`) | porovnání v konstantním čase přes SHA-256 |
| `callback` | externí click ID NewsBreak (`{!tscode!}`), přeposílá se beze změny, **neukládá se** | 8–1024 viditelných ASCII znaků, bez nenahrazených maker |
| `revenue` | skutečná provize (`{!revenue!}`) → `nb_value` jako číslo | `0 < x ≤ 10000`, max. 4 desetinná místa, zaokrouhleno na 2 |
| `subid` | interní SubID CPV One (`{!subid!}`) – klíč evidence a kontroly duplicit | `[A-Za-z0-9_-]{4,128}` |

Query se parsuje ručně: literál `+` v `callback` zůstává `+` (URLSearchParams by z něj udělal mezeru), opakovaný parametr = 400.

**Evidence a duplicity – Cloudflare D1** (binding `POSTBACK_DB`, databáze `ccwpermitpro-postbacks`,
`database_id` `4e645d9a-8ab5-439c-81e2-6552bebea56b`, region ENAM, vytvořena 2026-12-19, migrace `0001` aplikována), schéma
`migrations/0001_postbacks.sql`, kód `worker/postback-ledger.js`). Tabulka `postbacks` má jeden řádek na SubID:

| Stav | Kdy | Další postback se stejným SubID |
| --- | --- | --- |
| `pending` | převzato, požadavek do NewsBreak běží | `409 in_progress` |
| `sent` | NewsBreak odpověděl 2xx | `200 duplicate`, NewsBreak se nevolá |
| `rejected` | NewsBreak odpověděl jednoznačně 4xx (kromě 408) – nepřijato | smí se znovu odeslat (`attempts` + 1) |
| `unknown` | timeout (10 s), síťová chyba, 5xx nebo 408, případně `pending` starší 120 s (Worker spadl uprostřed) | `409 needs_review`, **nikdy se automaticky neodesílá** |

Každý `unknown` se navíc zapíše do samostatné tabulky `postback_review` (důvod `timeout` / `network` / `http_status` /
`stale_pending`, stav NewsBreak, čas). Převzetí SubID je atomické (`INSERT … ON CONFLICT DO NOTHING`, podmíněné `UPDATE`,
D1 batch jako transakce) – ze souběžných požadavků vyhraje jen jeden. Ukládá se jen SubID, částka, stav, počet pokusů, HTTP stav
NewsBreak a časy; callback, secret ani nic z kvízu ne.

Odpovědi: `405` jiná metoda než GET · `503 not_configured` chybí/slabý secret nebo binding D1 · `401` špatný secret (před validací) ·
`400 invalid` + seznam polí · `200 duplicate` · `409 in_progress` · `409 needs_review` · `200 sent` · `502 newsbreak_rejected` (4xx) ·
`502/504 unknown_outcome` (5xx/408, síť / timeout) · `503 ledger_unavailable` (chyba D1 – nic se neodešle).
Hlavičky `no-store` + `noindex`. Logy (JSON, `src: newsbreak-postback`) obsahují jen událost, SubID, částku, HTTP stav NewsBreak,
délku jeho odpovědi a zda se zápis do D1 povedl – **nikdy secret, callback ani tělo odpovědi NewsBreak**.

**Ruční kontrola nejistých případů** (produkce: `--remote`, lokálně `--local`):

```bash
# otevřené případy
npx wrangler d1 execute ccwpermitpro-postbacks --remote --command \
  "SELECT id, subid, revenue, reason, upstream_status, datetime(created_at/1000,'unixepoch') AS at FROM postback_review WHERE resolved_at IS NULL"
# NewsBreak konverzi MÁ (ověřeno v NewsBreak Ads Manageru) → uzavřít jako odeslanou
npx wrangler d1 execute ccwpermitpro-postbacks --remote --command \
  "UPDATE postbacks SET status='sent', updated_at=unixepoch()*1000 WHERE subid='<SUBID>' AND status='unknown';
   UPDATE postback_review SET resolved_at=unixepoch()*1000, resolution='confirmed_received' WHERE subid='<SUBID>' AND resolved_at IS NULL"
# NewsBreak konverzi NEMÁ → povolit nové odeslání (pak znovu spustit postback v CPV One)
npx wrangler d1 execute ccwpermitpro-postbacks --remote --command \
  "UPDATE postbacks SET status='rejected', updated_at=unixepoch()*1000 WHERE subid='<SUBID>' AND status='unknown';
   UPDATE postback_review SET resolved_at=unixepoch()*1000, resolution='released_for_retry' WHERE subid='<SUBID>' AND resolved_at IS NULL"
```

**Postup produkčního nasazení** (každý krok jen po schválení; secret zadává uživatel, nikdy do chatu ani repozitáře):
1. ✅ 2026-12-19: `npx wrangler d1 create ccwpermitpro-postbacks` → `database_id` ve `wrangler.jsonc`.
2. ✅ 2026-12-19: `npx wrangler d1 migrations apply ccwpermitpro-postbacks --remote`; tabulky `postbacks`, `postback_review`,
   index `postback_review_open`, obě tabulky prázdné.
3. ✅ 2026-12-19: commit + push, `rm -rf .next out && npx wrangler deploy`; bez secretu endpoint vrací `503`.
4. **Další krok** – secret: `openssl rand -hex 32` → `npx wrangler secret put NEWSBREAK_POSTBACK_SECRET` (vytvoří novou verzi Workeru).
5. Ověření bez kontaktu s NewsBreak: bez/špatný secret → `401`; správný secret + nenahrazené makro → `400`; POST → `405`;
   web `/`, `/quiz/`, `/results/`, `/api/geo` → 200; `wrangler deployments list`.
6. V CPV One (kampaň 40) vložit URL do Traffic Source Postback a **současně vypnout starý GET postback přímo do NewsBreak**
   (jinak by šla konverze dvakrát).
7. První skutečnou konverzi zkontrolovat v D1 (`SELECT … FROM postbacks ORDER BY updated_at DESC LIMIT 5`), v CPV One
   a v NewsBreak; `postback_review` musí být prázdné.
8. Rollback kódu: `npx wrangler rollback`. Rotace secretu: nový `secret put` + úprava URL v CPV One.
   Secret je součástí URL – výstup `wrangler tail` nesdílet.

### Obsah
Texty záměrně neuvádějí konkrétní požadavky jednotlivých států (liší se a mění) a web všude uvádí, že nejde o právní radu.

### Kvíz
1. **Stát bydliště** – s geolokací „Do you live in Texas?“ (potvrdit / vybrat jiný), jinak výběr ze 50 států + DC, případně „I don't live in the U.S.“.
2.–7. **Šest základních podmínek tréninkového programu** (ověřeno 2026-12-15 na `countrywideconcealed.com/{stát}/registration`, viz tabulka níže): věk 21+, soudní prohlášení
   duševní nezpůsobilosti, ochranné/omezující soudní opatření, odsouzení za felony, užívání/distribuce nelegálních drog, dishonorable discharge.
   Otázky jen přeformulovávají podmínky, bez vlastní právní interpretace. Aktuální znění:
   - věk: „How old are you?“ → „21 or older“ / „Under 21“ (hranice 21 je požadavek programu, ne univerzální zákonná hranice; web jako celek je pro 18+, viz About a Privacy);
   - „Has a court ever ruled that you are mentally incompetent?“ (s úvodní větou „A few quick background questions. Your answers stay private in your browser.“);
   - „Are you currently under a court-issued protective or restraining order?“;
   - „Have you ever been convicted of a felony?“;
   - „Do you use or distribute illegal drugs?“;
   - „Were you ever dishonorably discharged from the U.S. Armed Forces?“ (odpověď „No, or I never served“).
   Odpovědi Yes / No / I'm not sure; u věku „21 or older“ / „Under 21“ (interně stále `yes` / `no`).

**Kritéria poskytovatele vs. náš kvíz** (ověřeno v prohlížeči 2026-12-15, `countrywideconcealed.com/texas/registration`):
poskytovatel vyžaduje „To Begin, Please Certify the Following“ – 6 prohlášení No/Yes; „No“ otevře okno „Are you sure? … may not qualify
for a concealed carry permit“ a návštěvník zůstane u otázky (pokračovat lze jen odpovědí Yes). Pak registrace (jméno, e-mail, telefon, ZIP)
pro „FREE access to the Certification Video“; certifikace je placená.

| # | Poskytovatel | Náš kvíz | Stav |
| --- | --- | --- | --- |
| 1 | of legal age to hold a permit from the state of {stát} | 21 or older / Under 21 | **naše volba** – poskytovatel: věk podle státu (FAQ: 18–25) |
| 2 | not deemed mentally insane by a court of law | court ruled mentally incompetent | odpovídá |
| 3 | no restraining order or protective order issued against me | currently under a court-issued protective or restraining order | odpovídá |
| 4 | never convicted of a felony | ever convicted of a felony | shodné |
| 5 | not an unlawful user or distributor of any illegal drugs | use or distribute illegal drugs | shodné |
| 6 | not dishonorably discharged from any branch of the US Armed forces | ever dishonorably discharged | shodné |

Jen naše: otázka na stát + výsledek outside, odpověď „I'm not sure“ + výsledek check, neutrálnější modální okno.
**Věková hranice – rozhodnutí 2026-12-15: varianta A, jednotná hranice 21 let.** Je to naše konzervativní volba, ne požadavek
poskytovatele (ten chce „legal age“ podle státu) ani univerzální zákonná hranice (část států vydává povolení od 18/19 let, mění se
i soudně – např. Florida, *Eubanks v. State*, 17. 6. 2026). **Otevřený bod pro budoucí revizi:** hranice podle zvoleného státu –
B) tabulka 18/19/21 ověřená z oficiálních zdrojů (vyžaduje údržbu), C) otázka „old enough … in {stát}?“ jako u poskytovatele,
D) věková pásma Under 18 / 18–20 / 21+. Každá varianta mění kvalifikační logiku a vyžaduje schválení.

Odpověď s `eligibilityCheck: true` (věk „Under 21“, ostatní „Yes“) nejdřív otevře modální okno „Just to confirm“ („This answer may affect
your eligibility. Requirements vary by state.“) – „Go back“ / křížek / Esc / klik mimo vrátí k otázce s původní odpovědí, „Keep my answer“
ji uloží. Okno nenapovídá, jakou odpověď zvolit.

Výsledek (`src/lib/personalize.ts`): **fit** (vše splněno) a **check** (aspoň jedno „I'm not sure“) ukazují popis kurzu + affiliate CTA;
**notfit** (aspoň jedna potvrzená vylučující odpověď) a **outside** (mimo USA) CTA nezobrazují. Výsledek nikdy nezaručuje nárok na povolení.
**notfit** zobrazuje jen neutrální text „Additional Information Needed“ / „Concealed carry requirements vary by state and individual
circumstances. Some of your answers may require additional clarification.“ – bez CTA, bez odkazů a bez právní poznámky (ta je jen u fit/check).
Box s nabídkou („Your next step“) rozlišuje bezplatné instruktážní video, certifikát o výcviku a povolení (to vydává stát). CTA varianta `a`
= „See How It Works“ (výchozí), `b` = „Get Started“ (zatím nepoužitá, pro A/B test); u CTA zůstává affiliate disclosure.

### Citlivá data
- Odpovědi na otázky 2–7 jsou jen v paměti stránky (`src/lib/quiz-state.ts`) – nikdy v `sessionStorage`, cookies ani URL; po reloadu zmizí
  (výsledková stránka pak vrátí návštěvníka na otázku 2, stát zůstane).
- Do analytiky / reklamních pixelů nejde u otázek 2–7 nic (`analyticsAnswers`, `isSensitiveQuestion` – vynechány pro všechny návštěvníky,
  takže ani chybějící hodnota nic neprozradí). Výsledek (fit/check/notfit/outside) se neposílá. `QuizCompleted` / `ResultsViewed` nesou jen stát.
- Affiliate URL žádné odpovědi neobsahuje.

### Geolokace
`GET /api/geo` ve Workeru vrací `{country, region, regionCode, city}` z `request.cf` (Cloudflare). Bez externích služeb, bez GPS, IP se nečte
ani neukládá, odpověď má `Cache-Control: private, no-store` a `CDN-Cache-Control: no-store`. Klient (`src/lib/geo.ts`) čeká max. 1,5 s;
při chybě, pomalé odpovědi, mimo USA nebo neznámém státu se zobrazí běžný výběr státu. Město se zatím nikde nepoužívá.
Lokálně (`next dev`) endpoint neexistuje → vždy výběr státu. `wrangler dev` vyžaduje `--compatibility-date 2026-10-19`
(lokální workerd nepodporuje datum z `wrangler.jsonc`).

### Analytika
Události: `PageView`, `QuizStart`, `QuizStepViewed`, `QuizAnswered`, `QuizCompleted`, `ResultsViewed`, `OutboundAffiliateClick`.
Každá nese zachycené UTM / `campaign_id` / `ad_id` / `click_id` / Revcontent `boost_id`, `widget_id`, `content_id`, `rc_uuid` z první návštěvy v session.
`OutboundAffiliateClick` nese navíc `destination` (`cpvone` / `direct` / `preview`), nikdy SubID.

### Zdroje provozu: NewsBreak + Revcontent (native)
Pixely obou sítí se vkládají jako tagy v **Google Tag Manageru** (`gtmId` v `src/config/tracking.ts`), spouštěné událostmi z `dataLayer`
(`PageView`, `QuizCompleted`, `OutboundAffiliateClick` = konverze na webu). Samotné prodeje se do sítí posílají postbackem z affiliate sítě.

Příklad cílové URL v Revcontent:
`https://ccwpermitpro.com/?utm_source=revcontent&utm_campaign={boost_id}&boost_id={boost_id}&widget_id={widget_id}&content_id={content_id}&rc_uuid={uuid}`

U NewsBreak se jako cílová URL reklamy používá **Campaign URL z CPV One** (kampaň 40, viz sekce CPV One) – makra NewsBreak
(`__CALLBACK_PARAM__` apod.) zpracovává CPV One, ne web. Konverze jdou do NewsBreak S2S postbackem přes CPV One.

## Vývoj

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # statický export do out/
npx wrangler dev   # lokálně servíruje out/ stejně jako Cloudflare
```

## Nasazení (Cloudflare Workers)

**Git integrace (Workers Builds) zatím není v Cloudflare připojená** – push do `main` web sám nenasadí.
Všechna dosavadní nasazení proběhla ručně z čistého, commitnutého stavu `main`:

```bash
npx wrangler deploy   # podle wrangler.jsonc spustí npm run build a nahraje out/
```

Ověření: `curl -s "https://www.ccwpermitpro.com/?nocache=$(date +%s)"` a `npx wrangler deployments list`.
Rollback: `npx wrangler rollback`.

Po připojení repozitáře ve Workers Builds bude každý push do `main` = nasazení na živý web (build command v dashboardu může zůstat prázdný).

## Stav projektu (2026-12-19)

- **NewsBreak postback (2026-12-19)**: `worker/newsbreak-postback.js`, `worker/postback-ledger.js` (D1, schváleno 2026-12-19),
  `migrations/0001_postbacks.sql`, binding `POSTBACK_DB` ve `wrangler.jsonc`, routing ve `worker/index.js`, `.dev.vars*` v `.gitignore`.
  Vzdálená D1 `ccwpermitpro-postbacks` vytvořena a migrovaná (2026-12-19), Worker nasazen; secret **nenastaven** → endpoint `503`,
  žádný skutečný ani testovací postback do NewsBreak. Privacy Policy („Last updated“ December 19, 2026) doplněna o předávání
  konverze přes náš server a evidenci v Cloudflare databázi (SubID CPV One, provize, stav doručení, čas; bez click reference NewsBreak
  a bez dat z kvízu). **Otevřené**: doba uchovávání záznamů v D1 není stanovena. Úspěch = HTTP 2xx (NewsBreak vrací 200 s prázdným tělem).
  Testy: 55/55 unit (mock NewsBreak: payload, `text/plain`, `+`, validace, makra, 401/405/503, duplicity, 4xx → retry,
  5xx/408/timeout/síť → `unknown` + review a žádné nové odeslání, logy bez secretu/callbacku/těla odpovědi);
  workerd + lokální D1 + mock NewsBreak: duplicita, 20 souběžných požadavků se stejným SubID → 1× 200 + 19× 409 a 1 volání
  NewsBreak, 10 různých SubID paralelně → 10 volání, 400 → retry → sent, 500 a timeout → `unknown`/`needs_review` bez dalšího
  odeslání, restart nad stejnou DB → stavy trvají, `pending` starší 120 s → `unknown` + `stale_pending`, čerstvý `pending` → 409;
  callback v DB nikde. Projektový Worker lokálně s D1: stránky a `/api/geo` 200, 404 beze změny, `sent` → duplicate,
  `unknown` → needs_review, 401/400/405. Frontend E2E 54/54. Čistý build, `tsc`, lint OK, 0 iCloud duplikátů.
- **Produkce (2026-12-19)**: commit `59eea25` (NewsBreak postback + D1 + Privacy), Cloudflare version
  `894812ad-6e54-4405-b4eb-caed9d50bc16` (binding `POSTBACK_DB` → `ccwpermitpro-postbacks`), nasazeno ručně přes `npx wrangler deploy`
  (předchozí `e6aa4523`). Secret `NEWSBREAK_POSTBACK_SECRET` **nenastaven** (`wrangler secret list` = `[]`). Ověřeno: stránky 200, 404
  beze změny, apex 301 se zachovaným query, `/api/newsbreak-postback` → `503 not_configured` (i s parametry, i se lomítkem), POST → 405,
  hlavičky `no-store` + `noindex`, D1 prázdná (0/0), nová věta v Privacy živá; prohlížeč na produkci – CPV One / přímý odkaz / notfit /
  GPC beze změny. Žádný skutečný ani testovací postback.
  **Zjištěno 2026-12-19**: Cloudflare edge vkládá do HTML (jen pro prohlížeče) **Cloudflare Web Analytics** beacon
  `static.cloudflareinsights.com/beacon.min.js` – není v kódu ani v `out/`, jde o nastavení zóny/účtu v dashboardu; 2026-12-18 tam ještě
  nebyl. Načítá se všem včetně GPC a Privacy/Cookie Policy ho nezmiňují → **čeká na rozhodnutí** (vypnout v dashboardu, nebo zdokumentovat).
- **Předchozí produkce**: commity `ad9e4d0` (CPV One) + `4f48a14` (Privacy podle Data Options), Cloudflare version
  `e6aa4523-8172-47c4-bd98-c2fc0a05c156`, nasazeno ručně přes `npx wrangler deploy` 2026-12-18 (předchozí verze `1e845486`, commit `bfdd84e`).
  Ověřeno na https://www.ccwpermitpro.com/: `/`, `/quiz/`, `/results/`, `/privacy/`, `/cookies/`, `/affiliate-disclosure/`, `/about/`,
  `/api/geo` → 200; apex `?engsec=5&clcsr=1` → 301 na www se zachovaným query; nové texty Privacy/Cookie živé. Prohlížeč (Playwright,
  produkční stránky a skutečný `landing.js`, pixely CPV One a `base2.php` zachycené lokálně, `/api/geo` simulováno jako TX) 54/54:
  bez cookie / s UTM newsbreak → přímý MaxBounty odkaz byte po bytu, žádný požadavek na `go.`; s cookie fit/check → oficiální
  `clpconfig` + `landing.js`, CTA `base2.php`; notfit bez CTA; cookie + GPC → přímý odkaz bez skriptu; žádná data kvízu, žádné JS chyby.
  Žádná testovací konverze, reklamní kampaně nespuštěny. **S2S postbacky stále neotestované.**
  Pozor: první `wrangler deploy` spadl na iCloud kopiích v `.next/cache/turbopack` („Failed to open database … invalid digit“) –
  řešení `rm -rf .next out` těsně před deployem. 3 kopie, které iCloud vytvořil v `out/` až po nahrání, na produkci nejsou (404).
- **CPV One (2026-12-18)**: integrace podle sekce CPV One. Změněno `src/config/tracking.ts`,
  `src/lib/analytics.ts`, `src/lib/outbound.ts`, `src/components/AffiliateCta.tsx`, `src/components/AnalyticsProvider.tsx`; nové
  `src/lib/cpvone.ts`, `src/lib/privacy.ts`. Privacy + Cookie Policy (schváleno 2026-12-18, „Last updated“ December 18, 2026):
  nová sekce „Ad click tracking (CPV One)“ – záznam reklamního kliku (IP, prohlížeč/zařízení, reklama a kampaň, click reference sítě),
  cookies, data ze skriptu (rozlišení, engagement, čas), S2S předání dokončeného nákupu a hodnoty provize do NewsBreak, odpovědi
  na kvalifikační otázky ani výsledek se nepředávají (do CPV One žádná odpověď), GPC blokuje skript i průchod CTA přes CPV One, ale ne
  záznam prvotního kliku. Popis dat odpovídá nastavení kampaně 40 v CPV One (ověřil uživatel 2026-12-18): **Data Options: All
  Capture Options**, **Capture IP Addresses: OFF** → Privacy uvádí geografické údaje, zařízení a prohlížeč, ISP, rozlišení
  displeje, zdroj návštěvy a jazyk prohlížeče; IP adresa se technicky zpracuje při každém požadavku, ale v kampani se neukládá.
  Při změně Data Options v CPV One je nutné upravit Privacy Policy. Texty kvízu/výsledků,
  design a kvalifikační logika beze změny.
  Testy: čistý build, `tsc`, lint OK, 0 iCloud duplikátů; E2E (Playwright, lokální `out/`, síť zachycená) 54/54 – bez cookie /
  s UTM newsbreak bez cookie → přímý odkaz, žádný požadavek na `go.`; s cookie fit/check → `landing.js` + CTA `base2.php`; notfit bez CTA;
  cookie + GPC → přímý odkaz, bez skriptu; žádná data kvízu v požadavcích, žádné JS chyby.

- **Předchozí produkce**: commit `bfdd84e` (nová presell textace výsledků + zkrácená disclosure pod CTA), Cloudflare version
  `1e845486-2433-41bc-8c62-d1bd933050bb`, nasazeno ručně přes `npx wrangler deploy` 2026-12-17 (předchozí verze `1cd3afb1`, commit `651e4d0`).
  Před nasazením: `main` = `origin/main`, čistý build (`rm -rf .next out`), tsc + lint bez chyb, 0 iCloud duplikátů v `out/`.
  Ověřeno na https://www.ccwpermitpro.com/ (desktop 1280 px + mobil 375 px):
  - `/`, `/quiz/`, `/results/`, `/affiliate-disclosure/`, `/about/`, `/privacy/` a `/api/geo` → 200;
  - fit / check: sekce „Discover Your Next Step“, CTA „See How It Works“ = MaxBounty odkaz byte po bytu, `rel="sponsored noopener"`,
    `target="_blank"`, klik otevře přesně tento odkaz (v testu zablokováno, aby nevznikl falešný klik); „Learn more.“ vede na `/affiliate-disclosure/`;
  - notfit („Additional Information Needed“) bez CTA a bez odkazů;
  - tracking beze změny: žádné požadavky mimo `www.ccwpermitpro.com`, `dataLayer` nevzniká (gtmId prázdné), žádné JS chyby.
- **Výsledky – presell (2026-12-17, commit `bfdd84e`)**: sekce „Your next step“ nahrazena textem „Discover Your Next Step“ (příprava
  na podání žádosti o permit, „It all starts with a free video.“), hlavní text 18 px; věta „certificate isn't a carry permit“ odstraněna.
  Pod CTA (odstup 16 px, 11 px, na střed, neutrální šedá `#b8bec8` na navy, bez tučného písma/rámečků/ikon): „We may earn a commission
  at no extra cost to you. Learn more.“ + „You'll continue to Countrywide Concealed's website.“ CTA na desktopu vycentrované (schváleno).
  Disclosure přesunuta z `AffiliateCta` do `Results` (komponenta se používá jen tam; prop `tone` odstraněn). Kvízová logika, výsledkové
  stavy, affiliate URL, sestavování odkazu, tracking a consent beze změny.
- **Kvíz** (commit `6433a97`): stát + 6 kvalifikačních otázek partnera, výsledky fit/check/notfit/outside, citlivé odpovědi jen v paměti
  a mimo analytiku; texty landing page, About, Privacy a Cookie Policy aktualizované (Privacy + Cookie „Last updated“ December 15, 2026).
- **Affiliate**: `liveUrl` = MaxBounty odkaz (offer `o=24547`, parametry beze změny, sub-ID vypnuté), `provider: "maxbounty"`.
  Přesměrování: MaxBounty → clckme.com → Countrywide Concealed `/{stát}/registration` (registrační formulář).
  `skip=y` vlastní dotazník poskytovatele **nepřeskakuje** (ověřeno 2026-12-15) – jen se propisuje do jeho upsell odkazu
  `concealedcoalition.com/ccu?skip=y`. Každý návštěvník u poskytovatele znovu potvrzuje jeho 6 prohlášení.
- **Tracking**: `gtmId` prázdné → GTM, pixely NewsBreak/Revcontent ani CPV One se nenačítají (zatím záměrně neimplementováno).
- **Redesign** (commit `62f7bc7`): pouze vizuální změny – obsah, logika kvízu, affiliate odkazy, tracking a consent beze změny.
- **Next.js 16.4.5** (commit `e91fea3`, z 16.4.1): oprava advisories pro 16.0.0–16.4.4 (GHSA-7qx7-33qx-rqx2, GHSA-f3mh-rxg3-f5g2,
  GHSA-pc58-hwjq-p385, GHSA-rhh4-g77r-r9qj, GHSA-vc7v-qv4w-wrv8, GHSA-mfr8-8qww-v76h, GHSA-vvgp-ww4w-46vf), kvůli kterým build končil
  `SecurityFatalError`. Jen patch, ostatní závislosti beze změny; build už neskončí bezpečnostním stopem. `npm audit --omit=dev`: 0 zranitelností.
- **Zbývající audit (jen dev nástroje, ne produkční kód)**: wrangler/miniflare/undici/ws, cross-spawn, minimatch, typescript-eslint – neřešeno.
- **Revize textů (2026-12-15, commit `ce4edea`, NASAZENO – verze `1035c30a`)**: jazyková revize landing page, kvízu, modálního okna, výsledků, About, Contact
  a OG obrázku; odstraněno „18+ only“ z mikrotextu (landing + OG), 18+ zůstává v About a Privacy, věková otázka kvízu 21+ (požadavek programu).
  Logika, kritéria, tracking a affiliate odkazy beze změny (ověřeno porovnáním všech 1 458 kombinací odpovědí s předchozí verzí a průchodem
  fit / check / notfit / outside v prohlížeči na desktopu i mobilu).
- **iCloud duplikáty**: `~/Desktop` je synchronizovaný přes iCloud, který vytváří konfliktní kopie „… 2“, „… 3“ (i v `.git`, `.next`, `out/`).
  Před `wrangler deploy` vždy ověřit `find out -name "* [0-9]*"` (musí být prázdné – `out/` se nahrává celé), případně `rm -rf .next out`
  a nový build. 2026-12-15 odstraněny `.git/index 2` a neplatný ref `refs/remotes/origin/main 2` (blokoval `git fetch`); `git fsck` čistý.
- **notfit bez CTA (2026-12-15)**: neutrální text „Additional Information Needed“, žádné affiliate ani jiné
  odkazy, právní poznámka jen u fit/check. Logika, kritéria, modální okno, tracking a affiliate odkazy beze změny.
- **Nasazování** (znovu ověřeno 2026-12-15: žádné GitHub Actions, webhooky ani check runs): Git integrace v Cloudflare stále nepřipojená → po pushi do `main` je nutné `npx wrangler deploy`.

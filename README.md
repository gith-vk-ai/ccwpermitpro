# CCWPermitPro

Pre-sell web pro ccwpermitpro.com: landing page → 7krokový kvíz (stát + 6 základních podmínek tréninkového programu) → výsledek → affiliate odkaz (online kurz Countrywide Concealed).
Next.js 16 (App Router, TypeScript, Tailwind 4) exportovaný staticky do `out/` a servírovaný přes Cloudflare Workers static assets.
Stejná kostra jako [languagesup](https://github.com/gith-vk-ai/languagesup).

## Kde co upravit

| Co | Soubor |
| --- | --- |
| Affiliate odkaz, sub-ID | `src/config/affiliate.ts` |
| GTM / GA4 ID, sledované URL parametry, consent banner | `src/config/tracking.ts` |
| Otázky a odpovědi kvízu, příznak `eligibilityCheck` | `src/config/quiz.ts` |
| Logika výsledku (fit / check / notfit / outside) | `src/lib/personalize.ts` |
| Texty výsledkové stránky | `src/components/Results.tsx` (`copy`) |
| Kde se ukládají odpovědi (citlivé jen v paměti) | `src/lib/quiz-state.ts` |
| Modální okno „Are you sure?“ | `src/components/ConfirmAnswerDialog.tsx` |
| Geolokace: endpoint `/api/geo` | `worker/index.js` |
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

### Obsah
Texty záměrně neuvádějí konkrétní požadavky jednotlivých států (liší se a mění) a web všude uvádí, že nejde o právní radu.

### Kvíz
1. **Stát bydliště** – s geolokací „Do you live in Texas?“ (potvrdit / vybrat jiný), jinak výběr ze 50 států + DC, případně „I don't live in the U.S.“.
2.–7. **Šest základních podmínek tréninkového programu** (podle partnera; na jeho veřejné homepage je nevypisuje): věk 21+, soudní prohlášení
   duševní nezpůsobilosti, ochranné/omezující soudní opatření, odsouzení za felony, užívání/distribuce nelegálních drog, dishonorable discharge.
   Otázky jen přeformulovávají podmínky, bez vlastní právní interpretace. Odpovědi Yes / No / I'm not sure (věk Yes / No).

Odpověď s `eligibilityCheck: true` (věk „No“, ostatní „Yes“) nejdřív otevře modální okno „Are you sure?“ – Review / křížek / Esc / klik mimo
vrátí k otázce s původní odpovědí, Confirm ji uloží. Okno nenapovídá, jakou odpověď zvolit.

Výsledek (`src/lib/personalize.ts`): **fit** (vše splněno) a **check** (aspoň jedno „I'm not sure“) ukazují popis kurzu + affiliate CTA;
**notfit** (aspoň jedna potvrzená vylučující odpověď) a **outside** (mimo USA) CTA nezobrazují. Výsledek nikdy nezaručuje nárok na povolení.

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

### Zdroje provozu: NewsBreak + Revcontent (native)
Pixely obou sítí se vkládají jako tagy v **Google Tag Manageru** (`gtmId` v `src/config/tracking.ts`), spouštěné událostmi z `dataLayer`
(`PageView`, `QuizCompleted`, `OutboundAffiliateClick` = konverze na webu). Samotné prodeje se do sítí posílají postbackem z affiliate sítě.

Příklad cílové URL v Revcontent:
`https://ccwpermitpro.com/?utm_source=revcontent&utm_campaign={boost_id}&boost_id={boost_id}&widget_id={widget_id}&content_id={content_id}&rc_uuid={uuid}`

U NewsBreak použij `utm_source=newsbreak` a makra z NewsBreak Ad Manageru namapuj na `campaign_id`, `ad_id`, `click_id`.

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

## Stav projektu (2026-12-15)

- **Produkce**: commit `6433a97`, Cloudflare version `b054a1b3-dfcc-4e2f-b8fe-3cdead6e9c4e`, nasazeno ručně přes `npx wrangler deploy`.
  Ověřeno na https://www.ccwpermitpro.com/:
  - všechny stránky 200, 404 funguje, apex/http → 301 na `https://www.ccwpermitpro.com/`;
  - `/api/geo` vrací country/state/city z Cloudflare s `Cache-Control: private, no-store` a `CDN-Cache-Control: no-store`, POST → 405;
  - kvíz v prohlížeči: stát předvyplněný z geolokace, varianty fit / notfit / outside, modální okno (Review vrátí k otázce, Confirm uloží),
    `sessionStorage` obsahuje jen stát, CTA (fit/check) vede přesně na MaxBounty odkaz, notfit/outside CTA nemají.
- **Kvíz** (commit `6433a97`): stát + 6 kvalifikačních otázek partnera, výsledky fit/check/notfit/outside, citlivé odpovědi jen v paměti
  a mimo analytiku; texty landing page, About, Privacy a Cookie Policy aktualizované (Privacy + Cookie „Last updated“ December 15, 2026).
- **Affiliate**: `liveUrl` = MaxBounty odkaz (offer `o=24547`, parametry beze změny, sub-ID vypnuté), `provider: "maxbounty"`.
  Přesměrování: MaxBounty → clckme.com → Countrywide Concealed `/{stát}/registration` (registrační formulář; `skip=y` přeskakuje
  jejich vlastní dotazník – kvalifikační kontrola je tak jen v našem kvízu).
- **Tracking**: `gtmId` prázdné → GTM, pixely NewsBreak/Revcontent ani CPV One se nenačítají (zatím záměrně neimplementováno).
- **Redesign** (commit `62f7bc7`): pouze vizuální změny – obsah, logika kvízu, affiliate odkazy, tracking a consent beze změny.
- **Next.js 16.4.5** (commit `e91fea3`, z 16.4.1): oprava advisories pro 16.0.0–16.4.4 (GHSA-7qx7-33qx-rqx2, GHSA-f3mh-rxg3-f5g2,
  GHSA-pc58-hwjq-p385, GHSA-rhh4-g77r-r9qj, GHSA-vc7v-qv4w-wrv8, GHSA-mfr8-8qww-v76h, GHSA-vvgp-ww4w-46vf), kvůli kterým build končil
  `SecurityFatalError`. Jen patch, ostatní závislosti beze změny; build už neskončí bezpečnostním stopem. `npm audit --omit=dev`: 0 zranitelností.
- **Zbývající audit (jen dev nástroje, ne produkční kód)**: wrangler/miniflare/undici/ws, cross-spawn, minimatch, typescript-eslint – neřešeno.
- **Nasazování**: Git integrace v Cloudflare stále nepřipojená → po pushi do `main` je nutné `npx wrangler deploy`.

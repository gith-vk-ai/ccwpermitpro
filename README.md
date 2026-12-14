# CCWPermitPro

Pre-sell web pro ccwpermitpro.com: landing page → 6krokový kvíz → personalizované výsledky → affiliate odkaz (kurz concealed carry).
Next.js 16 (App Router, TypeScript, Tailwind 4) exportovaný staticky do `out/` a servírovaný přes Cloudflare Workers static assets.
Stejná kostra jako [languagesup](https://github.com/gith-vk-ai/languagesup).

## Kde co upravit

| Co | Soubor |
| --- | --- |
| Affiliate odkaz, sub-ID | `src/config/affiliate.ts` |
| GTM / GA4 ID, sledované URL parametry, consent banner | `src/config/tracking.ts` |
| Otázky a odpovědi kvízu | `src/config/quiz.ts` |
| Texty výsledků (personalizace) | `src/lib/personalize.ts` |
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

## Stav projektu (2026-12-14)

- **Redesign** (commit `62f7bc7`) schválen, v `main`. Jde jen o vizuální změny: obsah, logika kvízu, affiliate odkazy, tracking a consent se nezměnily.
- **Produkce** zatím běží na verzi z 2026-11-03 (commit `cae5500`); redesign čeká na `npx wrangler deploy`.
- **Affiliate partner** nevybrán: `liveUrl` prázdné, CTA vede na `previewUrl`.
- **Tracking**: `gtmId` v `src/config/tracking.ts` je prázdné → GTM/pixely NewsBreak a Revcontent se zatím nenačítají; `requireConsent: false`.
- **Bezpečnost**: Next.js 16.4.1 hlásí při buildu známou zranitelnost (build pokračuje po upozornění). Upgrade se řeší samostatně, zatím neproveden.
- **Doména**: `www.ccwpermitpro.com` je kanonická, apex a http přesměrovávají 301.

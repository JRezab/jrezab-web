# jrezab.cz

Osobní stránka: kdo jsem, co jsem naprogramoval a kontaktní formulář. Nuxt 4 + Nuxt UI 4.

Běží na VPS, nasazení popisuje [deploy/README.md](deploy/README.md).

```bash
pnpm install
pnpm dev --port 3100    # http://127.0.0.1:3100
pnpm typecheck
pnpm build              # .output, spouští se přes node .output/server/index.mjs
```

## Nápad

Celá stránka je jeden bodový displej. Všechno, co je na ní vidět, stojí na mřížce: pixely ve hře, obkladačky,
dot-matrix v appce pro telefon, QR kód. Při scrollování se body jednoho projektu přeskládají do dalšího a stránka převezme jeho barvy.
Háčky ve jméně jsou netopýři ze hry o upírovi: v `jrezab.cz` na ně není místo, tak přiletí až sem. Najetím myší se vyplaší.

## Kde co je

| Kde | Co |
|---|---|
| `i18n/locales/cs.json`, `en.json` | všechny texty, čeština je na `/`, angličtina na `/en` |
| `app/pages/index.vue` | pořadí sekcí, tlačítka, z čeho projekty jsou |
| `app/assets/css/main.css` | barvy jednotlivých scén (`data-scene`), písma, tlačítka, formulář |
| `app/stage/engine.ts` | displej: mřížka, vykreslení, přelet bodů mezi scénami |
| `app/stage/scenes/*.ts` | co displej u které sekce kreslí |
| `app/stage/sprites.json` | postavy a písmo ze hry, generuje `pnpm sprites` z vedlejší složky `pixel-roguelite` |
| `server/api/kontakt.post.ts` | formulář → e-mail přes Resend |
| `shared/utils/` | kontrola formuláře (prohlížeč i server) |

Nová sekce = soubor v `scenes/`, zápis v `scenes/index.ts`, barvy v `main.css`, texty v obou jazycích a `<ProjectSection>` v `pages/index.vue`.
Při omezeném pohybu v systému (`prefers-reduced-motion`) se nic neanimuje a scény mají jediný klidový snímek.

## Formulář

Nastavení je v `.env` podle `.env.example`. Bez klíče běží při vývoji zkušební režim (zpráva jde jen do logu a stránka to napíše),
v produkci formulář ohlásí chybu, aby se žádná zpráva tiše neztratila. Proti robotům: skryté pole, odeslání nejdřív po 3 s,
3 zprávy za hodinu z jedné IP, 40 denně celkem. Limity jsou v paměti, restart je vynuluje.

Písma: Handjet (Rosetta, Brno) a Atkinson Hyperlegible Next, obojí OFL, servírují se z webu.

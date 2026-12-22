# Deutsch mit Anita

Faqet publike të Deutsch mit Anita përdorin Nuxt dhe Vue. Instalimi përdor npm dhe `package-lock.json`.

## Zhvillimi lokal

Përdor Node.js 22.22.3+, 24.15.0+ ose 26+ dhe versionin npm nga `package.json`.

```sh
npm ci
npm run dev
```

Faqja hapet në `http://localhost:3000`. Në PowerShell ku ekzekutimi i skripteve është i çaktivizuar, përdor `npm.cmd`.

## Supabase

Landing Page dhe health check punojnë edhe pa një skedar `.env`. Për të ngarkuar modulin Supabase, kopjo `.env.example` te `.env` dhe plotëso të dyja vlerat para nisjes ose build-it.

| Variabla | Vlera |
| --- | --- |
| `NUXT_PUBLIC_SUPABASE_URL` | URL-ja e projektit nga Supabase Dashboard |
| `NUXT_PUBLIC_SUPABASE_KEY` | Çelësi publik `sb_publishable_…` nga Supabase Dashboard |

Katalogu, regjistrimi, kontakti dhe dashboard-i përdorin API-të Nitro të lidhura me Supabase. Aksesi në `/admin` kërkon sesionin dhe rolin e administratorit. Për formularët, konfiguro lidhjen e kufizuar SQL dhe variablat e serverit nga `.env.example`. [Konfigurimi i Supabase](docs/supabase-deployment.md)

## Verifikimi

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
```

Për testet Playwright që krijojnë kurse, regjistrime dhe mesazhe, përdor stack-un e izoluar në portet 58321 dhe 58322. Nis build-in në `http://127.0.0.1:55330` me konfigurimin e testit të integrimit. Përgatit katalogun fiktiv lokal në `tests/fixtures/courses.ts` me eksportin `demoCourses`. Ky skedar përjashtohet nga Git. `tests/integration/prepare-ui.mjs` përgatit katalogun dhe një administrator fiktiv vetëm në stack-un lokal dhe shkruan kredencialet e testit te `.verification/phase4/ui.env`. Ngarko konfigurimin lokal dhe `ui.env` para `npm run test:e2e`. Vendos `PLAYWRIGHT_USE_RUNNING_APP=1` kur Nitro është nisur tashmë.

Për publikim, plotëso të dhënat ligjore të Impressum-it dhe të njoftimit të privatësisë. Cakto `NUXT_PUBLIC_PRIVACY_NOTICE_VERSION` për versionin e publikuar, aktivizo administratorin e parë dhe publiko kurset e miratuara nga dashboard-i.

- [Arkitektura](docs/architecture.md)
- [API Nitro](docs/api.md)
- [Supabase, migrimet dhe konfigurimi](docs/supabase-deployment.md)
- [Autentikimi dhe administratori fillestar](docs/authentication.md)

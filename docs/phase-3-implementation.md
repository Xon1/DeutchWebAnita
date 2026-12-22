# Faza 3 · Plani i implementimit

1. Krahaso referencën Lovable me kontratën e katalogut Nuxt dhe modelin e miratuar. Verifiko emrin dhe referencën e projektit, skemën dhe Auth-in para ndryshimeve në distancë.
2. Ndërto migrimet për tabelat, integritetin, funksionet, RLS dhe Storage. Ruaj vendet nga statuset e konfirmuara dhe serializo ndryshimet sipas kursit dhe grupit. Përdor tabelën e përkohshme të kufizimit për formularët në instanca të shumëfishta.
3. Implemento Nitro për katalogun, formularët, administrimin dhe median. Përdor projeksion publik me RPC, sesionin e administratorit për operacionet private dhe një lidhje SQL të kufizuar për dërgesat anonime. Ruaj kontratën e frontend-it publik dhe ekrane vetëm për autentikimin.
4. Verifiko migrimet, RLS, tranzicionet, garën për vendin e fundit, Auth dhe Storage në Supabase lokal. Ekzekuto lint, typecheck, testet, build dhe Playwright.
5. Pas verifikimit të projektit real, apliko migrimet, kontrollo Advisors dhe dokumento konfigurimin e Auth-it, administratorit fillestar dhe privilegjet e formularëve.

## Verifikimi lokal

Të dyja migrimet u aplikuan nga fillimi në Supabase lokal. Supabase CLI kontrolloi funksionet në skemat `api` dhe `app_private` pa gabime. Kaluan testet e integrimit për Auth, autorizimin, katalogun, oraret, konfirmimin paralel të vendit të fundit, listën e pritjes, anonimizimin, formularët dhe Storage. Kaluan edhe ESLint, Type Checking, 8 teste Vitest, 13 teste Playwright për Landing Page dhe faqet publike, si dhe build-i i prodhimit.

## Publikimi

Në DeutchMitAnita u aplikuan migrimet e skemës dhe API-së, si edhe optimizimi i politikës së anëtarësisë së administratorit. U verifikuan tetë tabela me RLS, lidhjet me çelësa të huaj dhe katër politikat e bucket-it `teacher-media`. Prova SQL verifikoi katalogun anonim, refuzimin e një llogarie pa anëtarësi dhe qasjen administrative me anëtarësi.

Llogaria e parë u krijua në Supabase Auth dhe mori anëtarësinë në `admin_users`. Gjatë zhvillimit përdoren `localhost` dhe SMTP standard. U verifikuan login, sesioni, autorizimi dhe logout kundrejt projektit real me një llogari të përkohshme që u fshi pas provës. Procedura lokale e operatorit mbulon aktivizimin e llogarisë së parë nëse shërbimi standard nuk dërgon email. [Hapat e publikimit](supabase-deployment.md) · [Authentication dhe autorizimi](authentication.md)

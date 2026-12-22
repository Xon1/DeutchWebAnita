# Supabase · Migrimet dhe konfigurimi

Migrimet në `supabase/migrations/` krijojnë shtatë tabelat e projektimit, plus `form_limits` për kufizimin e përbashkët të dërgesave. Arkivimi në API ruan edhe ofertat pa histori. Për kërkesat që mbajnë PII, komanda e anonimizimit heq emrat, kontaktet, mesazhet, njoftimin e pranuar dhe çelësin e dërgesës. Ajo ruan marrëdhëniet me ofertën, që politika e arkivimit të vazhdojë të zbatohet. `waitlisted_at` identifikon kërkesat e pranuara kur grupi ishte plot. Kufiri i kapacitetit zbatohet me kyçje dhe trigger në PostgreSQL.

## Provë në izolim

Përdor Supabase CLI me Docker. `supabase start` përdor konfigurimin e këtij repozitori dhe portet 58321, 58322 dhe 58324. Verifiko që `supabase status` i referohet mjedisit lokal para se të vendosësh vlerat e testit. Përdor vetëm të dhëna fiktive. Rigjenero [tipat TypeScript](../shared/database.types.ts) pas ndryshimeve të skemës me `supabase gen types typescript --schema api,app_private`. SQL është burimi i migrimeve.

Për provën end-to-end të backend-it, krijo login lokal me anëtarësi në `anita_forms` dhe vendos URL-në e tij te `NUXT_FORMS_DATABASE_URL`. Ruaj konfigurimin në një skedar lokal të përjashtuar nga Git. Përveç variablave të aplikacionit, testi përdor `LOCAL_TEST_DATABASE_URL` dhe `LOCAL_TEST_SUPABASE_ADMIN_KEY` nga stack-u lokal për përgatitjen dhe pastrimin e përdoruesve fiktivë. Këto dy variabla i përkasin procesit të testit.

Nis build-in Nitro në `http://127.0.0.1:55330`, përdor të njëjtën origjinë në `NUXT_APP_ORIGIN` dhe vendos një version lokal te `NUXT_PUBLIC_PRIVACY_NOTICE_VERSION`. Me konfigurimin lokal të ngarkuar, ekzekuto `node --test tests/integration/platform.mjs`. Testi kërkon Chromium të Playwright dhe një dritare të re kufizimi për formularët. Për ta riprovuar menjëherë në stack-un e dedikuar, cakto një sekret të ri **lokal** për formularët dhe rinis Nitro.

## Projekti real

Verifiko projektin **DeutchMitAnita** dhe krahaso referencën me URL-në e konfiguruar në Nuxt. Kontrollo skemat, historikun e migrimeve dhe konfigurimin Auth përpara aplikimit. Migrimet përgatiten për një skemë të re aplikative. Nëse emrat e skemave ose bucket-i ekzistojnë, zgjidh përplasjen përmes një migrimi të veçantë për ruajtjen e të dhënave.

1. Apliko migrimet e verifikuara. Në **Data API → Exposed schemas** ekspozo `api`. Ruaj skemat e tjera vetëm nëse janë të nevojshme për shërbime ekzistuese. `app_private` qëndron jashtë skemave të ekspozuara.
2. Ndiq [udhëzimet e Auth-it](authentication.md) dhe cakto administratorin e parë pas ftesës.
3. Login-i `anita_forms_runtime` i DeutchMitAnita ka anëtarësi në `anita_forms` dhe lidhje TLS të verifikuar me pooler-in. Për zhvillim, `.env` përmban `NUXT_FORMS_DATABASE_URL` dhe `NUXT_FORM_RATE_SECRET`. Kur publikohet Nitro, vendosi vlerat si variabla private të hostit dhe sigurohu që `sslrootcert` tregon te certifikata [Supabase CA](../supabase/certs/supabase-prod-ca-2021.crt) e disponueshme për procesin. Përdor `sslmode=verify-full`. [Lidhja PostgreSQL me Supabase](https://supabase.com/docs/guides/database/connecting-to-postgres)
4. Cakto `NUXT_PUBLIC_PRIVACY_NOTICE_VERSION` pasi versioni përkatës i njoftimit të jetë publikuar. Aktivizo `NUXT_TRUST_FORM_PROXY` vetëm kur proxy i besuar rishkruan header-in e IP-së dhe backend-i nuk pranon trafik që e anashkalon. Cakto `NUXT_APP_ORIGIN` për hostin HTTPS.
5. Kontrollo Advisors, thirrjen publike të katalogut, hyrjen, anonimizimin dhe Storage. Publiko kurset e miratuara nga administrimi. Seed-et personale të testimit i përkasin vetëm mjedisit të izoluar.

`form_limits` pastron çelësat e përkohshëm të limiteve gjatë trafikut të formularit. Afatet e ruajtjes për kërkesat dhe kontaktet përcaktohen nga operatori. Fotot publikohen vetëm në `teacher-media/portraits`. Zëvendësimi përdor emër të ri dhe një version të profilit, ndërsa `cleanupPending` sinjalizon që një objekt i vjetër kërkon pastrim.

[SQL migrations](https://supabase.com/docs/guides/deployment/database-migrations) · [Skemat e Data API](https://supabase.com/docs/guides/api/securing-your-api) · [TypeScript types](https://supabase.com/docs/guides/api/rest/generating-types)

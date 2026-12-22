# Arkitektura e Deutsch mit Anita

Nuxt përdor një build të vetëm për Vue SSR dhe Nitro. Faqet publike lexojnë katalogun e lejuar dhe profilin nga `/api/v1/catalog`. Detajet dhe regjistrimi lexojnë `/api/v1/courses/:slug`. SSR ngarkon përmbajtjen publike përpara hydration. Landing Page rendit kurset sipas datës së ardhshme të fillimit, në zonën e Vjenës. Prezantimi, adresa publike e kontaktit dhe portreti vijnë nga profili, ndërsa FAQ dhe përmbajtja editoriale mbeten në kod.

| Vendndodhja | Përgjegjësia |
| --- | --- |
| `app/pages/admin/`, `app/layouts/admin.vue` | Dashboard-i, navigimi dhe rrjedhat administrative |
| `app/components/admin/` | Editorët, tabelat, gjendjet e ngarkimit dhe dialogët |
| `app/composables/useAdminApi.ts` | Thirrjet administrative vetëm nga klienti, faqosja, trajtimi i sesionit dhe rifreskimi pas shkrimeve |
| `app/composables/usePublicCatalog.ts` | Katalogu dhe profili i përbashkët në SSR dhe gjatë navigimit |
| `shared/` | Tipat e përgjigjeve, skemat Zod dhe formatimi i katalogut |
| `server/api/v1/` | Endpoint-et publike dhe private, autentikimi dhe media |
| `tests/fixtures/` | Katalogu fiktiv për testim lokal |

Faqet administrative dhe API-të private kontrollojnë sesionin e Supabase dhe `admin_users`. Endpoint-et ruajnë `Cache-Control: private, no-store`. Faqet e administrimit ngarkojnë të dhënat private pas hydration dhe i pastrojnë kur përfundon sesioni. Katalogu kërkon vetëm projeksionin anonim të databazës. Formularët kalojnë nga Nitro përmes rolit SQL të kufizuar dhe përdorin çelës të qëndrueshëm për riprovimin e së njëjtës dërgesë. [Kontrata API](api.md) · [Autentikimi](authentication.md)

Kurset dhe grupet arkivohen. Heqja e të dhënave të një regjistrimi e anonimizon kërkesën dhe ruan historikun e ofertës. Pjesëmarrësit janë kërkesa të konfirmuara, ndërsa lista e pritjes shfaq kërkesat e pranuara kur grupi ishte plot. Komandat e databazës kontrollojnë kapacitetin dhe versionin e rreshtit edhe gjatë shkrimeve paralele.

Ndryshimet e dashboard-it dalin në leximin vijues të katalogut. Brenda të njëjtit aplikacion, ruajtja rifreskon katalogun dhe numrat e dashboard-it. Numrat e njoftimeve rifreskohen periodikisht kur faqja administrative është aktive.

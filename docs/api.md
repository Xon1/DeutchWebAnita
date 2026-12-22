# Nitro API

Rrugët JSON fillojnë me `/api/v1`. Gabimet paraqiten me kod HTTP dhe një mesazh të përgjithshëm. `422` mbulon validimin dhe rregullat e biznesit, `409` konfliktet dhe ndryshimet e njëkohshme, `401` sesionin që mungon dhe `403` aksesin e pamjaftueshëm. Shkrimet kërkojnë të njëjtën origjinë.

| Metoda dhe rruga | Sjellja |
| --- | --- |
| GET `/health` | Kontrolli i procesit Nitro |
| GET `/catalog`, `/courses/:slug`, `/teacher` | Kurset, grupet e pranueshme, oraret, projeksioni i disponueshmërisë dhe profili publik |
| POST `/contact` | `name`, `email`, `subject` opsional, `message`, `submissionKey` UUID |
| POST `/registration` | `courseSlug`, `groupId` kur kërkohet, `firstName`, `lastName`, `email`, `phone`, `message` opsional, `privacyAccepted: true`, `privacyNoticeVersion`, `submissionKey` UUID |
| POST `/auth/login`, `/auth/logout` | Hyrje me email dhe fjalëkalim, dalje nga sesioni aktual |
| POST `/auth/forgot`, `/auth/reset` | Rikuperim me email dhe ruajtje e fjalëkalimit të ri me sesion administratori |
| GET `/auth/session` | Verifikon sesionin dhe statusin e administratorit |
| GET `/admin/overview` | Statistikat, kërkesat e fundit dhe grupet e ardhshme |
| GET `/admin/schedule?week=YYYY-MM-DD` | Kalendari javor me paralajmërime për përplasje dhe filtra `course`, `scope` |
| GET `/admin/courses`, `/admin/courses/:id` | Katalogu administrativ |
| POST `/admin/courses`, PUT ose DELETE `/admin/courses/:id` | Krijim, redaktim, status publikimi dhe arkivim |
| GET ose POST `/admin/courses/:id/groups` | Listë e grupeve dhe krijim me oraret |
| GET, PUT ose DELETE `/admin/courses/:id/groups/:groupId` | Lexim, zëvendësim atomik i orarit dhe arkivim |
| GET `/admin/groups`, `/admin/groups/:id` | Grupet me oraret dhe numrin e konfirmuar |
| GET `/admin/groups/:id/participants`, `/admin/groups/:id/waitlist` | Pjesëmarrësit e konfirmuar dhe lista e pritjes në rend kronologjik |
| GET `/admin/requests`, `/admin/requests/:id` | Lexim i kërkesave të regjistrimit |
| PATCH `/admin/requests/:id` | `status` dhe/ose `internalNote`, me `expectedUpdatedAt` |
| POST `/admin/requests/:id/anonymize` | Anulon dhe heq të dhënat personale, duke ruajtur historikun e ofertës |
| GET `/admin/contacts`, GET ose DELETE `/admin/contacts/:id` | Kërkim, lexim dhe fshirje e mesazheve |
| GET ose PUT `/admin/teacher` | Profili administrativ dhe cilësimet e faqes |
| PUT ose DELETE `/admin/teacher/photo` | Ngarkon JPEG, PNG ose WebP në `photo` me multipart dhe `expectedUpdatedAt`. Fshirja merr versionin në JSON. |

Listat kthejnë `{ items, total }` dhe pranojnë `limit` deri në 100, `offset`, `search` dhe filtrat përkatës `status`, `course`, `group`, `waitlist`. Përditësimet kërkojnë `expectedUpdatedAt` pikërisht siç u kthye nga leximi. Payload-et e kursit, grupit dhe profilit përcaktohen nga skemat në `server/utils/platform-schema.ts`.

Formularët kthejnë `202 { accepted: true }`. Ruaje UUID-në e dërgesës në riprovimin e të njëjtit formular dhe krijo UUID të re kur ndryshon përmbajtja. Fusha bosh `website` mund të përdoret si honeypot. Kufizimi zbatohet për IP dhe email me çelësa HMAC në dritare 15-minutëshe, me `Retry-After` kur kapet limiti. Përgjigjja e pranimit nuk është konfirmim vendi.

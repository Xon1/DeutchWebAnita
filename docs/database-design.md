# Deutsch mit Anita · Faza 3.1 · Projektimi i databazës

**Statusi i dokumentit** Propozim për miratim, bazuar në kodin e dy projekteve dhe në dokumentacionin zyrtar të verifikuar më 15 dhjetor 2026.

## Vendimet e implementimit në Fazën 3

Migrimet zbatojnë tabelat e modelit dhe shtojnë `form_limits` për numëruesit e përkohshëm me identifikues HMAC. `registration_requests.waitlisted_at` ruan momentin e pranimit kur grupi është plot. Fushat identifikuese lejojnë nul vetëm pas anonimizimit dhe anulimit, ndërsa historia e ofertës mbahet. API arkivon çdo ofertë të hequr dhe kursi kthehet në draft kur arkivohet grupi i fundit i hapur. Portreti ruhet në Storage me shteg të versionuar. [Migrimet dhe konfigurimi](supabase-deployment.md)

## Çfarë mbulon modeli

Propozimi përdor shtatë tabela aplikative në PostgreSQL. Kurset, grupet dhe oraret javore lidhen me çelësa të huaj. Kërkesa e regjistrimit ruan një kopje historike të ofertës dhe zë vend vetëm me statusin `bestaetigt`. Mesazhet e kontaktit kanë rrjedhë më vete. Profili publik përmban cilësimet që sheh vizitori. Anëtarësia në një listë të vetme administratorësh autorizon hyrjen në dashboard.

### Çfarë bën referenca Lovable

| Funksionaliteti | Sjellja e gjetur në kod | Burimi i propozuar |
| --- | --- | --- |
| Përmbledhja e dashboard-it | Kurset e publikuara dhe draftet, grupet e ardhshme, kërkesat e reja, pjesëmarrësit e konfirmuar, kërkesat e fundit dhe raporti konfirmime ndaj kërkesave për kurs | Pyetje mbi `courses`, `course_groups` dhe `registration_requests` |
| Menaxhimi i kurseve | Kërkim sipas titullit, krijim, redaktim, pamje paraprake, publikim, tërheqje nga publikimi dhe fshirje. Redaktori mban nivelin, llojin, përshkrimet, kohëzgjatjen, njësitë, çmimin tekstual dhe shënimin për mësimin individual. | `courses`, me grupet dhe oraret si rreshta të lidhur |
| Grupet dhe orari | Kalendari javor ka navigim, filtrim sipas kursit dhe grupit të ardhshëm, në zhvillim apo të mbyllur. Përplasjet ndërmjet grupeve shfaqen si paralajmërim. Lista e pjesëmarrësve tregon kërkesat e grupit me statuset dhe numrin e konfirmuar. | `course_groups`, `group_sessions` dhe `registration_requests` |
| Regjistrimi publik | Kursi është i publikuar. Për kurs në grup, vizitori zgjedh një grup të ardhshëm. Emri, mbiemri, email-i, telefoni dhe pranimi i njoftimit kërkohen. Mesazhi është opsional. Dërgimi regjistron kërkesën pa konfirmuar vendin. | `registration_requests` |
| Menaxhimi i kërkesave | Kërkim sipas personit, email-it, telefonit ose grupit, filtra sipas kursit e statusit, detaje, ndryshim statusi, shënim i brendshëm dhe fshirje. Kontakti hap klientin e email-it ose telefonit. | `registration_requests`, me kopje historike të kursit dhe grupit |
| Kontakti | Formular me emër, email, subjekt dhe mesazh. Dashboard-i liston, kërkon, hap dhe fshin mesazhet. Përgjigjja hap klientin e email-it. | `contact_messages`, pa entitet bisede |
| Cilësimet | Redaktohen emri i mësueses, marka, email-i publik, prezantimi, fotografia dhe dy kontrolle për shfaqjen e çmimeve dhe vendeve të lira. Fotografia në referencë ruhet si data URL te profili. | `teacher_profile` dhe një bucket për portretin |
| Hyrja në administrim | Referenca përfshin email dhe fjalëkalim, rikuperim, regjistrim të llogarisë dhe hyrje Google dhe Lovable. Qasja në dashboard kontrollohet veçmas nga hyrja. | `auth.users` e menaxhuar nga Supabase dhe `admin_users` për qasjen |

Referenca ruan kurset me grupet e oraret brenda `courses.data` në JSONB. `reservations` mban statusin dhe kohën edhe në kolona, edhe në dokument. Trigger-i ndërton kopjen historike nga katalogu dhe kontrollon kapacitetin kur një kërkesë konfirmohet. Megjithatë, ulja e kapacitetit në redaktimin e kursit ndjek një rrugë tjetër shkrimi dhe skema origjinale nuk lidh kërkesat me kursin dhe grupin përmes FK-ve. `site_settings` mban profilin e vetëm, `contact_messages` mban mesazhet dhe `user_roles` përmban rolin `admin`. `group_counts` jep agregate publike, ndërsa dosja demo përmban edhe kërkesa fiktive. Ky është inventar i kodit dhe migrimeve të referencës.

Gjurmët kryesore në referencë janë `src/routes/admin.*.tsx`, `src/components/admin/CourseEditor.tsx`, `src/routes/anmeldung.$courseId.tsx`, `src/components/registration/RegistrationForm.tsx`, `src/lib/data/{types,repository,seed,public.functions}.ts`, `src/lib/schedule.ts` dhe `drizzle/migrations/0000–0003`.

### Çfarë kalon nga Nuxt në databazë

Nuxt furnizon katalogun demo përmes `app/composables/usePublicCatalog.ts` dhe tipave në `shared/catalog.ts`. Katalogu ka A1, A2, gramatikë dhe mësim individual, me katër grupe demo gjithsej. `app/data/landing.ts` mban profilin dhe përmbajtjen statike. Formulari i kontaktit validon në klient përmes `shared/contact.ts`. Butonat e kursit dhe grupit hapin kontaktin me subjektin e plotësuar derisa të ndërtohet regjistrimi.

| Ruhet në databazë | Mbetet në kod ose llogaritet |
| --- | --- |
| Kurset e redaktueshme, grupet, oraret javore, kapaciteti, kërkesat dhe shënimet private, mesazhet, profili dhe cilësimet publike, anëtarësia e administratorëve | Navigimi, seksionet e Landing Page dhe “Über mich”, FAQ, tekstet ligjore të versionuara, metadata statike, asetet e dizajnit, etiketat dhe formatimi gjerman |
| Versioni i njoftimit të pranuar dhe koha e pranimit në kërkesë | Teksti i atij versioni mbahet në historikun e kontrolluar të përmbajtjes. Përmbajtja ligjore e paraqitur për publikim kërkon miratim. |
| Statusi i kërkesës dhe kapaciteti aktual i grupit | Vendet e lira, etiketa “Warteliste”, aktiviteti nëse grupi është në zhvillim, kalendari javor, mbivendosjet e grupeve dhe statistikat e dashboard-it |

Pjesëmarrësi i grupit është një kërkesë e konfirmuar. Aktiviteti i dashboard-it, zileja e kërkesave të reja dhe mesazhet përmes `mailto:` përdorin të dhënat burimore. Bisedat, pagesat, kalendari me evente individuale dhe preferencat e ndërfaqes nuk kanë entitete përkatëse në rrjedhën aktuale. Fixture-t me persona demo përdoren për testim lokal.

## Tabelat, kolonat dhe integriteti

Të gjitha tabelat e aplikacionit vendosen në skemën e brendshme `app_private`. **Po** në kolonën *Kërkohet* nënkupton `NOT NULL`. Shenja **—** te *Default* do të thotë se fusha merr vlerën nga shkruesi ose mbetet `NULL` kur është opsionale. UUID-të e rreshtave të rinj gjenerohen në DB, përveç çelësave të lidhur me Auth dhe çelësave të përsëritjes së formularit. Kohët e ngjarjeve janë `timestamptz`. Datat dhe orët e mësimit interpretohen në `Europe/Vienna`, me ditë ISO 1–7.

### `courses` · Oferta e kursit

| Kolona | Tipi | Kërkohet | Default | Rregulli |
| --- | --- | --- | --- | --- |
| `id` | `uuid` | Po | `gen_random_uuid()` | PK |
| `slug` | `text` | Po | — | Unik, 1–60 shenja, me shkronja ASCII të vogla, shifra dhe viza ndërmjet segmenteve |
| `title` | `text` | Po | — | 1–160 shenja të dobishme pas trim-it |
| `level` | `text` | Po | `A1` | A1, A2, B1, B2, C1, Grammatik, Sonstiges |
| `type` | `text` | Po | `gruppe` | `gruppe` ose `einzel` |
| `status` | `text` | Po | `entwurf` | `entwurf`, `veroeffentlicht`, `archiviert` |
| `short_description` | `text` | Po | `''` | Deri 600 shenja, plotësohet për publikim |
| `description` | `text` | Po | `''` | Deri 12 000 shenja, paragrafë me tekst të thjeshtë |
| `duration_label` | `text` | Jo | — | Deri 80 shenja, p.sh. një interval javësh |
| `lessons_per_week` | `smallint` | Jo | — | Numër pozitiv, vlerë e deklaruar e ofertës |
| `lesson_minutes` | `smallint` | Jo | — | Numër pozitiv, kohëzgjatja e deklaruar për njësi |
| `default_group_capacity` | `integer` | Jo | — | Pozitiv, përdoret si parazgjedhje për grupet e reja të kursit |
| `price_label` | `text` | Jo | — | Deri 120 shenja, ruan formatin e fushës ekzistuese |
| `flex_note` | `text` | Jo | — | Deri 1 000 shenja, përdoret për `einzel` |
| `created_at`, `updated_at` | `timestamptz` | Po | `now()` secila | DB mirëmban `updated_at` në ndryshim |

Indeks unik për `slug`. Në fillim ky dhe PK-ja mjaftojnë për katalogun e vogël. Publikimi i kursit në grup kërkon të paktën një grup të plotë me status `offen`. Kursi individual ruhet pa grupe. Ndryshimi i llojit kërkon mungesën e grupeve dhe kërkesave ekzistuese. Gjatë importit, ruaj slug-et publike ekzistuese dhe zgjidh përplasjet përpara publikimit. Pas publikimit, ndryshimi i slug-ut kërkon trajtimin e adresës së vjetër.

### `course_groups` · Një grup me afat dhe kapacitet

| Kolona | Tipi | Kërkohet | Default | Rregulli |
| --- | --- | --- | --- | --- |
| `id` | `uuid` | Po | `gen_random_uuid()` | PK |
| `course_id` | `uuid` | Po | — | FK `courses.id`, `ON DELETE CASCADE`, i pandryshueshëm pas krijimit |
| `name` | `text` | Po | — | 1–160 shenja pas trim-it |
| `status` | `text` | Po | `entwurf` | `entwurf`, `offen`, `archiviert` |
| `starts_on` | `date` | Jo | — | Plotësohet për grup të hapur |
| `ends_on` | `date` | Jo | — | Nul ose jo më herët se `starts_on`. Një datë mbarimi kërkon datë fillimi. |
| `capacity` | `integer` | Jo | — | Pozitiv kur jepet. Kërkohet për grup të hapur. Komanda e krijimit mund të kopjojë parazgjedhjen e kursit. |
| `created_at`, `updated_at` | `timestamptz` | Po | `now()` secila | DB mirëmban `updated_at` |

Vetëm kurset `gruppe` pranojnë grupe. Hapja kërkon një datë fillimi, kapacitet dhe të paktën një orar. `UNIQUE (id, course_id)` shërben si objektiv i FK-së së përbërë nga regjistrimet. Indeks `(course_id, starts_on)` për grupet sipas kursit dhe FK-në. Indeks i pjesshëm `(starts_on, course_id)` për grupet `offen`, për katalogun dhe nisjet e ardhshme. Ndryshimi i parazgjedhjes në kurs zbatohet në grupet e reja. Kapaciteti i grupit ekzistues redaktohet nga komanda e grupit.

### `group_sessions` · Rregulli i përsëritjes javore

| Kolona | Tipi | Kërkohet | Default | Rregulli |
| --- | --- | --- | --- | --- |
| `id` | `uuid` | Po | `gen_random_uuid()` | PK |
| `group_id` | `uuid` | Po | — | FK `course_groups.id`, `ON DELETE CASCADE` |
| `weekday` | `smallint` | Po | — | 1–7 |
| `starts_at` | `time without time zone` | Po | — | Ora lokale, precizion minutash |
| `ends_at` | `time without time zone` | Jo | — | Ora lokale, pas fillimit nëse është plotësuar |

`UNIQUE (group_id, weekday, starts_at)` mbulon FK-në, renditjen dhe nisjet identike. Ndryshimet e orarit kryhen nën kyçin e grupit dhe DB refuzon intervalet që mbivendosen brenda të njëjtit grup dhe të njëjtës ditë. Intervalet ngjitur lejohen. Kur ora e mbarimit mungon, hyrja trajtohet si pikë për kontrollin e përplasjeve brenda një intervali. Përplasje në orare të grupeve të ndryshme mbetet paralajmërim në dashboard. Kalendari gjenerohet për javën e kërkuar, duke përdorur kufijtë përfshirës të datave dhe ditën javore. Një grup pa datë mbarimi vazhdon në kalendar sipas sjelljes së referencës.

### `registration_requests` · Kërkesa dhe vendi i konfirmuar

| Kolona | Tipi | Kërkohet | Default | Rregulli |
| --- | --- | --- | --- | --- |
| `id` | `uuid` | Po | `gen_random_uuid()` | PK, identifikues i brendshëm |
| `course_id` | `uuid` | Po | — | FK `courses.id`, `ON DELETE RESTRICT` |
| `group_id` | `uuid` | Varet | — | Kërkohet për `gruppe`, nul për `einzel` |
| `first_name`, `last_name` | `text` | Po | — | 1–100 shenja secila pas trim-it |
| `email` | `text` | Po | — | Email i vlefshëm, deri 254 shenja, pa hapësira skajore |
| `phone` | `text` | Po | — | 6–40 shenja dhe të paktën gjashtë shifra, me mundësi formati ndërkombëtar |
| `message` | `text` | Jo | — | Deri 4 000 shenja, vlera bosh bëhet nul |
| `status` | `text` | Po | `neu` | `neu`, `in_bearbeitung`, `kontaktiert`, `bestaetigt`, `abgesagt` |
| `internal_note` | `text` | Jo | — | Deri 4 000 shenja, vetëm për administrim |
| `offer_snapshot` | `jsonb` | Po | — | Objekt me titullin, nivelin dhe llojin e kursit, si dhe emrin, datat e oraret e grupit kur ka grup. Gjenerohet vetëm nga DB në pranim. |
| `privacy_notice_version` | `text` | Po | — | Identifikues i versionit të tekstit të pranuar, verifikohet nga serveri |
| `privacy_acknowledged_at` | `timestamptz` | Po | `now()` | Kohë e serverit për pranimin e njoftimit |
| `submission_key` | `uuid` | Po | — | Unik për riprovimin e së njëjtës dërgesë |
| `created_at`, `updated_at` | `timestamptz` | Po | `now()` secila | DB mirëmban `updated_at`, i cili përdoret edhe për të zbuluar redaktime të njëkohshme |
| `status_changed_at` | `timestamptz` | Po | `now()` | DB e ndryshon vetëm kur ndryshon statusi |

FK e përbërë `(group_id, course_id)` drejt `course_groups(id, course_id)`, me `MATCH SIMPLE` dhe `ON DELETE RESTRICT`. Kështu grupi i një kursi tjetër refuzohet dhe mësimi individual lejon `group_id` nul. Komanda e pranimit verifikon llojin nga kursi. ID-të, kopja e ofertës, të dhënat origjinale të dërguesit dhe pranimi janë të pandryshueshme në veprimet e dashboard-it. Kopja historike është e qëllimshme dhe përjashton PII të dyfishtë, statusin dhe shënimet. Leximi i kapacitetit përdor lidhjen me grupin aktual.

Indekse `(created_at DESC, id)`, `(status, created_at DESC, id)`, `(course_id, created_at DESC, id)`, `(group_id, course_id)` për listat, filtrat dhe FK-të. Indeks i pjesshëm `(group_id)` për `status = 'bestaetigt'` dhe grup jo nul për numërimin e vendeve. Kërkimi me tekst aplikohet mbi rreshtat e autorizuar, përpara faqosjes, me indeks trigram vetëm kur e justifikon matja.

### `contact_messages` · Kutia e mesazheve të kontaktit

| Kolona | Tipi | Kërkohet | Default | Rregulli |
| --- | --- | --- | --- | --- |
| `id` | `uuid` | Po | `gen_random_uuid()` | PK |
| `name` | `text` | Po | — | 1–200 shenja pas trim-it |
| `email` | `text` | Po | — | Email i vlefshëm, deri 254 shenja, pa hapësira skajore |
| `subject` | `text` | Po | `Allgemeine Anfrage` | Deri 300 shenja. Input bosh merr parazgjedhjen. |
| `message` | `text` | Po | — | 1–10 000 shenja pas trim-it |
| `submission_key` | `uuid` | Po | — | Unik për riprovimin e së njëjtës dërgesë |
| `created_at` | `timestamptz` | Po | `now()` | Kohë e serverit |

Indeks `(created_at DESC, id)` për listën, krahas indekseve të PK-së dhe çelësit unik. Mesazhet janë të pavarura nga kursi. Subjekti i plotësuar nga një kurs në formularin e tanishëm mbetet tekst. Veprimet e referencës kërkojnë listim, kërkim, lexim dhe fshirje, pa status leximi të ruajtur ose ruajtje të përgjigjeve të dërguara me email.

### `teacher_profile` · Profili dhe cilësimet e faqes publike

| Kolona | Tipi | Kërkohet | Default | Rregulli |
| --- | --- | --- | --- | --- |
| `id` | `smallint` | Po | `1` | PK dhe vlera e vetme `1` |
| `teacher_name`, `brand_name` | `text` | Po | — | 1–160 shenja secila pas trim-it |
| `public_email` | `text` | Po | — | Email publik kontakti, deri 254 shenja |
| `intro` | `text` | Po | `''` | Deri 2 000 shenja |
| `photo_path` | `text` | Jo | — | Shtegu relativ te bucket-i i portretit, me prefiks të kontrolluar |
| `show_prices`, `show_availability` | `boolean` | Po | `true` secila | Kontrollojnë fushat në përgjigjen publike |
| `updated_at` | `timestamptz` | Po | `now()` | DB mirëmban kohën e ndryshimit |

Pa FK. Mjafton PK-ja. Rreshti fillestar vendoset nga konfigurimi i miratuar i faqes. Identiteti publik i mësueses dhe llogaria e hyrjes në administrim kanë qëllime të ndryshme.

### `admin_users` · Lista e aksesit në administrim

| Kolona | Tipi | Kërkohet | Default | Rregulli |
| --- | --- | --- | --- | --- |
| `user_id` | `uuid` | Po | — | PK dhe FK `auth.users.id`, `ON DELETE CASCADE` |
| `granted_at` | `timestamptz` | Po | `now()` | Koha e dhënies së aksesit |

PK-ja mjafton për kontrollin e anëtarësisë. Aksesi jepet ose hiqet nga një operator i autorizuar i projektit. Supabase Auth menaxhon identitetet, fjalëkalimet, sesionet dhe rikuperimin.

### Diagrami i relacioneve

```mermaid
erDiagram
    COURSES ||--o{ COURSE_GROUPS : "ka"
    COURSE_GROUPS ||--o{ GROUP_SESSIONS : "përsërit"
    COURSES ||--o{ REGISTRATION_REQUESTS : "merr"
    COURSE_GROUPS |o--o{ REGISTRATION_REQUESTS : "përzgjidhet"
    AUTH_USERS ||--o| ADMIN_USERS : "mund të ketë akses"

    COURSES {
        uuid id PK
        text slug UK
        text type
        text status
    }
    COURSE_GROUPS {
        uuid id PK
        uuid course_id FK
        date starts_on
        date ends_on
        integer capacity
    }
    GROUP_SESSIONS {
        uuid id PK
        uuid group_id FK
        smallint weekday
        time starts_at
        time ends_at
    }
    REGISTRATION_REQUESTS {
        uuid id PK
        uuid course_id FK
        uuid group_id FK
        text status
        jsonb offer_snapshot
    }
    CONTACT_MESSAGES {
        uuid id PK
        timestamptz created_at
    }
    TEACHER_PROFILE {
        smallint id PK
        text photo_path
    }
    AUTH_USERS {
        uuid id PK
    }
    ADMIN_USERS {
        uuid user_id PK,FK
    }
```

FK-ja e grupit te kërkesa përfshin edhe `course_id`. Kontakti dhe profili janë entitete të pavarura. Një kurs ose grup me kërkesa ruhet për historik dhe hiqet nga katalogu me arkivim. Fshirja fizike e ofertave pa kërkesa mund të përdorë lidhjet kaskadë të dokumentuara më sipër. [Dokumentacioni i Mermaid për ER](https://mermaid.js.org/syntax/entityRelationshipDiagram.html)

## Rrjedhat funksionale

| Skenari | Rrjedha e propozuar |
| --- | --- |
| Krijimi dhe publikimi i kursit | Administratori ruan një draft me titull dhe slug. Komanda e publikimit verifikon përshkrimin e shkurtër, llojin dhe, për kurs në grup, të paktën një grup të plotë të hapur. Ruajtja e ndryshimeve që prekin kursin dhe grupet bëhet në një transaksion. Nëse grupi i fundit i hapur arkivohet, komanda kërkon tërheqjen e publikimit në të njëjtin transaksion. |
| Krijimi i grupit dhe orarit | Administratori zgjedh kurs në grup, datat, kapacitetin dhe seancat javore. Grupi mund të përgatitet si draft brenda një kursi të publikuar. Hapja validon plotësinë. Ndryshimet e orarit brenda grupit dhe kontrolli i mbivendosjes përdorin të njëjtin kyç të grupit. Kalendari zgjeron rregullat për javën e kërkuar dhe tregon përplasjet ndërmjet grupeve si paralajmërim. |
| Vizitori shikon katalogun | Katalogu merr kurset e publikuara dhe grupet e hapura me fillim sot ose më vonë, llogaritur në Vjenë. Kur një kurs nuk ka grup të ardhshëm, detajet e kursit mbeten të dukshme dhe tregojnë mungesën e grupeve të disponueshme. Përgjigjja publike jep çmim tekstual dhe vende të mbetura vetëm sipas cilësimeve. Për grupet me kapacitet të plotë mund të paraqitet “Warteliste”. Kjo etiketë tregon gjendjen e grupit dhe nuk kërkon status apo tabelë më vete. |
| Dërgohet kërkesa | Për kurs grupor vizitori zgjedh një grup të atij kursi. Për mësim individual formulari nuk përfshin grup. Nitro validon formularin dhe kufijtë e përdorimit. Funksioni i DB-së lexon ofertën e vlefshme me një pamje konsistente, krijon kopjen historike dhe fut kërkesën me status `neu`. Data e fillimit kontrollohet në DB. Përgjigjja publike konfirmon marrjen e kërkesës. |
| Menaxhohen kërkesat | Administratori filtron, lexon, ndryshon statusin, ruan shënim ose fshin. Ndryshimi kërkon versionin e parë nga administratori, për shembull `updated_at`, që një shënim ose status i vjetruar të mos mbishkruajë një ndryshim të ri. Konfirmimi për grup kalon kontrollin e kapacitetit. Heqja e konfirmimit ose fshirja liron vendin. Mësimi individual ka konfirmim administrativ me orare të dakordësuara jashtë kalendarit grupor, si në referencë. |
| Dërgohet mesazhi i kontaktit | Nitro validon dhe pranon emrin, email-in, subjektin dhe mesazhin. Mesazhi shfaqet në kutinë private të administratorit, i cili mund ta lexojë, përgjigjet nga klienti i email-it ose ta fshijë. |
| Ndryshohet profili | Administratori ruan vlerat publike. Ndërrimi i portretit ngarkon skedarin e ri, përditëson shtegun e profilit dhe pastaj pastron skedarin e vjetër. Përditësimi i profilit dhe veprimet e publikimit freskojnë katalogun e cache-uar. |

Faqja e regjistrimit në referencë përdor vetëm grupe të ardhshme, edhe kur detajet e kursit shfaqin grupet e kaluara si rezervë vizuale. Propozimi kufizon edhe katalogun te grupet e ardhshme. Pranimi në listë pritjeje për grup të plotë është vendim i veçantë nga shfaqja e etiketës. Rekomandohet të pranohet si kërkesë `neu`, me tekst të qartë për mungesën e vendit.

### Kapaciteti gjatë veprimeve të njëkohshme

Burimi i vetëm i kapacitetit është `course_groups.capacity`. Burimi i vetëm i zënies është numri i `registration_requests` me status `bestaetigt` për grupin. Kërkesat e reja, të kontaktuara dhe të anuluara kanë zero efekt mbi vendet. Edhe kur shfaqja publike e vendeve është e fikur, rregulli i konfirmimit zbatohet.

1. Komandat e konfirmimit, rikthimit të statusit, fshirjes, ndryshimit të kapacitetit dhe arkivimit përdorin një transaksion të shkurtër. Kur preken disa entitete, radha e kyçeve është kursi kur duhet, pastaj grupet sipas ID-së, pastaj kërkesat sipas ID-së. Ndryshimet administrative të orarit dhe statusit të grupit përdorin po atë rresht grupi.
2. Përpara se një kërkesë të kalojë në `bestaetigt`, komanda kyç rreshtin e grupit me `FOR UPDATE`, kyç e rilexon kërkesën dhe numëron konfirmimet në një lexim të veçantë **pas** marrjes së kyçit, në `READ COMMITTED`. Refuzon ndryshimin nëse grupi është arkivuar ose është plot. Një ruajtje e përsëritur e kërkesës tashmë të konfirmuar trajtohet si e tillë, pa e numëruar dy herë.
3. Ulja e kapacitetit të grupit përdor të njëjtën radhë kyçesh dhe refuzohet kur kapaciteti i ri është më i ulët se konfirmimet ekzistuese. Komandat e fshirjes ose anulimit që prekin konfirmimet përdorin po të njëjtin kyç. Referencat e kërkesës mbeten të pandryshueshme. Një transferim i ardhshëm do të kërkonte një rrjedhë të dedikuar me kyçje të të dy grupeve.
4. Qasja e aplikacionit ekspozon vetëm këto komanda për ndryshime që prekin kapacitetin. Kontrolli mbrojtës në DB verifikon edhe shkrimet direkte që kalojnë një kërkesë në `bestaetigt` ose ndryshojnë kapacitetin. Ai merr të njëjtin kyç dhe përdor një rilexim të freskët të konfirmimeve, duke përjashtuar vetë kërkesën nga numërimi. Komandat e aplikacionit marrin kyçin e grupit para se të ndryshojnë kërkesën, kështu kontrolli mbrojtës e gjen kyçin tashmë të marrë. Të dyja rrugët kërkojnë `READ COMMITTED` dhe ndajnë kyçjen nga rileximi. Importet dhe mirëmbajtja u nënshtrohen të njëjtave rregulla. Kërkesat e reja mund të hyjnë njëkohësisht pa zënë vend. Nëse pranimi përplaset me mbylljen e ofertës, vlefshmëria e kërkesës së re përcaktohet nga snapshot-i i pranimit.

Me një vend të lirë dhe dy konfirmime paralele, konfirmimi i dytë pret kyçin. Pas commit-it të të parit, i dyti rilexon numrin dhe merr përgjigje “grupi plot”. I njëjti test bëhet me një konfirmim paralel me uljen e kapacitetit. Konflikti i biznesit kthehet si `409`. Një gabim i përkohshëm transaksioni mund të riprovohet duke rilexuar gjendjen. [Kyçja në PostgreSQL](https://www.postgresql.org/docs/current/explicit-locking.html) · [Izolimi i transaksioneve](https://www.postgresql.org/docs/current/transaction-iso.html)

## Authentication, autorizimi dhe privatësia

### Aksesi i administratorit

Propozohet që llogaria e administratorit të krijohet ose ftohet nga operatori. Supabase Auth i administron identitetet, hyrjen me email dhe fjalëkalim, rikuperimin dhe sesionin SSR. Serveri verifikon sesionin dhe DB kontrollon anëtarësinë sipas `auth.uid()` te `admin_users`. Heqja e anëtarësisë heq të drejtat në DB edhe kur sesioni i Auth-it është ende aktiv. Regjistrimi publik i llogarive administrative që ekziston në referencë zëvendësohet me ftesë. Mbështetja për Google dhe kërkesa për MFA vendosen pas miratimit. [Supabase Auth dhe përdoruesit](https://supabase.com/docs/guides/auth/managing-user-data) · [Supabase Auth për SSR](https://supabase.com/docs/guides/auth/server-side/creating-a-client)

Në skemën e brendshme, `is_admin()` merr identitetin nga JWT përmes `auth.uid()` dhe kthen një boolean për përdoruesin e sesionit. Kontrolli nuk mbështetet te email-et e koduara në migrime ose te metadata që përdoruesi mund ta ndryshojë. Çelësi publik i Supabase lejon thirrjet e deklaruara publike. Sekretet dhe lidhjet SQL të Nitro-s ruhen vetëm në server.

### Sipërfaqja e API-së dhe politikat RLS

Ekspozohet vetëm skema e dedikuar `api`. Tabelat bazë, ndihmësit e autorizimit dhe funksionet `SECURITY DEFINER` qëndrojnë në `app_private`. Katalogu publik përdor një RPC të deklaruar, me një wrapper `SECURITY INVOKER` që thërret projeksionin e brendshëm me fushat e lejuara. Funksioni i brendshëm lexohet me një rol teknik me privilegje të kufizuara dhe pa `BYPASSRLS`. Funksionet e administrimit përdorin sesionin e administratorit dhe RLS, duke kufizuar komandat dhe kolonat e lejuara. Për funksionet `SECURITY DEFINER` përdoren `search_path` bosh, emra plotësisht të kualifikuar dhe grante të shprehura të `EXECUTE`. RLS dhe grantet testohen bashkë. [Siguria e Data API](https://supabase.com/docs/guides/api/securing-your-api) · [Politikat RLS](https://supabase.com/docs/guides/database/postgres/row-level-security) · [Privilegjet e funksioneve](https://supabase.com/docs/guides/database/functions)

| Tabela | Qasja për katalogun ose formularët | Qasja me sesion administratori |
| --- | --- | --- |
| `courses` | Roli teknik lexon rreshtat `veroeffentlicht` dhe kolonat e nevojshme. Projeksioni maskon `price_label` kur shfaqja e çmimit është e fikur. | Lexim i të gjitha gjendjeve, krijim, ndryshim dhe fshirje të kushtëzuar, me `is_admin()`. |
| `course_groups` | Lexim i grupeve `offen` të një kursi të publikuar që nisin sot ose më vonë. Përgjigjja publike maskon shifrat e kapacitetit dhe disponueshmërisë kur shfaqja e tyre është e fikur. | Lexim, krijim, ndryshim dhe fshirje të kushtëzuar, me `is_admin()`. |
| `group_sessions` | Lexim i orareve vetëm për grupet që plotësojnë rregullin e katalogut. | Lexim dhe shkrim për oraret e kurseve, me `is_admin()`. |
| `registration_requests` | Roli teknik i katalogut ka vetëm kolonat e numërimit dhe rreshtat e konfirmuar të grupeve publike. Përgjigjja jep vetëm agregatin kur lejohet. Roli i formularit ka vetëm shtim me status `neu`, ofertë të verifikuar, pranim të plotësuar dhe shënim të brendshëm nul. | Lexim, ndryshim i statusit dhe shënimit, dhe fshirje me `is_admin()`, përmes komandave të përcaktuara. |
| `contact_messages` | Roli i formularit ka vetëm shtim të formës së validuar. | Lexim dhe fshirje me `is_admin()`. |
| `teacher_profile` | Vetëm leximi i rreshtit `id = 1` për projeksionin publik dhe maskimin e fushave. | Lexim dhe përditësim i rreshtit `id = 1` me `is_admin()`. |
| `admin_users` | Asnjë akses nga vizitori. Roli teknik i kontrollit të anëtarësisë lexon vetëm atë që i duhet për `is_admin()`. | Kontrolli kthen anëtarësinë e vet si boolean. Dhënia dhe heqja e anëtarësisë bëhen nga operatori i autorizuar, jashtë dashboard-it. |

RLS zbatohet për çdo tabelë aplikative. Politikat e leximit dhe fshirjes përdorin `USING`, ndërsa shtimet dhe përditësimet përdorin `WITH CHECK` për gjendjen e re dhe `USING` për përditësimin e rreshtit ekzistues. Llogaritë e autentikuara pa anëtarësi marrin vetëm sipërfaqen publike. Rolet `anon` dhe `authenticated` nuk marrin qasje direkte në tabelat bazë përmes Data API. Politikat e grupit, orarit dhe agregatit varen nga dukshmëria e prindit në një drejtim. Politika e kursit nuk lexon grupet ose kërkesat, që të shmanget rekursioni. Kapaciteti mbetet i mbrojtur nga komandat transaksionale edhe kur shifrat maskohen.

Formularët publikë kalojnë vetëm nga endpoint-et Nitro. Nitro përdor një identitet teknik SQL të kufizuar, me të drejtë ekzekutimi vetëm të dy komandave të brendshme të pranimit, pa lexim të tabelave të dërguesve. Funksionet e pranimit kanë një pronar me privilegjet minimale për validim dhe shtim. Rolet teknike të katalogut, pranimit dhe kontrollit të anëtarësisë ndajnë këto privilegje, duke ruajtur vetëm një lloj aksesuesi njerëzor në dashboard. Kujdes i veçantë për cache-in e SSR-së dhe të API-së. Përgjigjet private dhe pjesëmarrësit nuk hyjnë në payload-in publik ose në një cache të përbashkët. Nuk kërkohet stream publik Realtime për kërkesat dhe mesazhet.

### Validimi, abuzimi me formularët dhe PII

- Nitro validon me skemë strikte Zod. Normalizon hapësirat, kontrollon gjatësitë, email-in, telefonin, identifikuesit, pranimin dhe versionin e njoftimit. Kontrolli i publikimit, llojit të kursit, lidhjes së grupit dhe kapacitetit përsëritet aty ku DB garanton konsistencën. Shfletuesi merr gabime të kuptueshme pa detaje private.
- Vendosen kufij për madhësinë e kërkesës dhe frekuencën sipas endpoint-it, IP-së dhe një identifikuesi të derivuar nga email-i, me skadim të shkurtër në një limiter që ndahet ndërmjet instancave. CAPTCHA e konfigurueshme në Supabase mbron endpoint-et e Auth-it. Për kontaktin dhe regjistrimin, Nitro verifikon tokenin e ofruesit nëse aktivizohet CAPTCHA. Çelësi i rastësishëm i dërgesës ruhet gjatë riprovimit të të njëjtit formular. Indeksi unik heq dublikatat teknike. Përgjigjja publike mbetet e përgjithshme dhe formulari i redaktuar merr çelës të ri. [Supabase Auth dhe mbrojtja CAPTCHA](https://supabase.com/docs/guides/auth/auth-captcha)
- Email-i, telefoni, mesazhet, shënimet dhe kopjet historike që lidhen me një person trajtohen si private. Payload-et e formularëve dhe tokenët përjashtohen nga log-et e zakonshme, analitika dhe cache-i publik. Afati i ruajtjes për kërkesat e mbyllura dhe mesazhet, kriteret për fshirje ose anonimizim dhe trajtimi i kopjeve rezervë miratohen përpara kalimit live. Veprimi i fshirjes për një kërkesë të konfirmuar zbaton rregullin e lirimit të vendit. Statistikat pas fshirjes llogariten nga rreshtat që mbeten.

### Supabase Storage

Një bucket i dedikuar publik `teacher-media` mban vetëm asete të destinuara për publikim. Leximi i skedarit bëhet me URL publike dhe nuk jep qasje në listim ose ndryshim objektesh. Për `storage.objects`, politikat e listimit, ngarkimit dhe fshirjes kufizohen te administratori, te bucket-i dhe te prefiksi `portraits/`. Përdor emra të versionuar dhe ngarkim nga serveri, me tip të lejuar, verifikim të përmbajtjes së skedarit dhe kufi fillestar 1,5 MB, si në referencë. Profili ruan vetëm shtegun. Një dështim në ruajtjen e shtegut pastrohet me fshirjen e skedarit të sapongarkuar, ndërsa dështimet në fshirjen e portretit të vjetër mund të riprovohen. Për parashikime private ose dokumente personale kërkohet ruajtje e veçantë private. [Kontrolli i aksesit në Storage](https://supabase.com/docs/guides/storage/security/access-control) · [Llojet e buckets](https://supabase.com/docs/guides/storage/buckets/fundamentals)

## Renditja e rekomanduar e implementimit

1. Mirato vendimet më poshtë. Rishiko emrat e skemave dhe kontrollo versionin e PostgreSQL të projektit përpara se të caktohet DDL-ja përfundimtare.
2. Në mjedis lokal, përgatit SQL migrations të versionuara me Supabase CLI për skemat, tabelat, FK-të, CHECK-et, indekset, RLS dhe grantet. Tabelat dhe lejet dorëzohen në të njëjtën migration përkatëse. Gjenero tipat `Database` nga skema lokale pas migrimeve dhe harto DTO të veçanta për katalogun dhe administrimin. Procesi mbështetet në SQL dhe Supabase CLI. [Migrimet e databazës](https://supabase.com/docs/guides/deployment/database-migrations) · [Gjenerimi i tipeve TypeScript](https://supabase.com/docs/guides/api/rest/generating-types)
3. Shto komandat e katalogut, kursit dhe grupit, funksionet e pranimit dhe kontrollin e kapacitetit. Testo me klient anonim, llogari pa rol, administrator dhe identitetin teknik të formularëve. Verifiko që një çmim i fshehur, numër i fshehur, grup draft, kontakt privat apo funksion i brendshëm nuk del nga sipërfaqja publike.
4. Testo FK-në e grupit nga kurs tjetër, grup të kaluar, llojin individual, planin e javës rreth ndryshimit të orës, oraret që mbivendosen, rihapjen e një kërkese të anuluar, dy konfirmime për vendin e fundit, konfirmim paralel me ulje kapaciteti dhe përsëritje dërgese. Seed-et testuese përdorin vetëm të dhëna fiktive.
5. Pas verifikimit lokal, përgatit importin e ofertave dhe profilit të miratuar me mapim të ID-ve tekstuale të referencës në UUID dhe ruajtje të slug-eve. Nëse miratohet import historik, trajto veçmas kërkesat reale dhe grupet e fshira më herët në referencë. Ato kërkojnë pajtim me FK-të para importit dhe heqje të çdo fixture-i demo.
6. Lidh katalogun real duke ruajtur kontratën për komponentët Nuxt, pastaj formularët, hyrjen administrative dhe dashboard-in. Kryej provë në staging me publikim, listë pritjeje, fshirje dhe rikuperim. Aplikimi në projektin live bëhet vetëm pas miratimit të veçantë për implementimin.

## Vendimet për miratim

| Vendimi | Rekomandimi |
| --- | --- |
| Modeli dhe historia | Tabela të normalizuara, kopje e pandryshueshme e ofertës për çdo kërkesë dhe arkivim për kurset e grupet me kërkesa. Mirato edhe ruajtjen e kohës dhe versionit të njoftimit të privatësisë. |
| Rregullat e grupit | Kapacitet pozitiv për grup të hapur, parazgjedhje nga kursi vetëm për grupet e reja, kërkesa vetëm për grupe që nisin sot ose më vonë. Zgjidh nëse një grup plot mund të marrë kërkesa në pritje. |
| Aksesi i administratorit | Ftesë dhe një listë administratorësh sipas ID-së së Auth-it. Konfirmo llogarinë fillestare, rikuperimin me email dhe nëse kërkohet Google apo MFA. |
| Profili dhe të dhënat personale | Mirato portretin si aset publik në Storage, email-in publik të kontaktit, tekstin ligjor, afatet e ruajtjes dhe procedurën e fshirjes ose anonimizimit. |
| Të dhënat fillestare | Zgjidh cilat kurse dhe grupe do të publikohen dhe nëse ekziston histori reale për import. Seed-et demo mbeten të dhëna testimi. |

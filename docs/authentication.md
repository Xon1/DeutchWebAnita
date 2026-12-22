# Authentication dhe autorizimi

Faqet administrative janë `/admin/login` dhe `/admin/passwort`, me një faqe minimale të sesionit në `/admin`. Nitro përdor `@supabase/ssr` me cookies HTTP-only, SameSite Lax dhe Secure në HTTPS. Middleware kontrollon kërkesat SSR dhe navigimi në klient kontrollon të njëjtin autorizim në API. Kërkesat administrative përdorin përdoruesin e verifikuar nga Supabase dhe anëtarësinë aktuale në `app_private.admin_users`. Katalogu përdor klient anonim të veçantë.

## Konfigurimi në Supabase Dashboard

DeutchMitAnita përdor `http://localhost:3000` deri në publikimin e faqes. Adresa përfundimtare e planifikuar është `https://deutschmitanita.com`. Data API ekspozon `api` krahas skemave ekzistuese. Regjistrimi publik është çaktivizuar dhe minimumi i fjalëkalimit është 12 karaktere.

1. Vendos origjinën përfundimtare HTTPS te **Authentication → URL Configuration → Site URL** dhe te `NUXT_APP_ORIGIN`. Shto URL-në e saktë të callback-ut `https://<domeni>/admin/callback` në **Redirect URLs**.
2. Aktivizo hyrjen me email. Çaktivizo regjistrimet publike dhe mbaj verifikimin me email. Vendos minimum 12 karaktere te politika e fjalëkalimit.
3. Nga sesioni i operatorit, jepi akses llogarisë së miratuar sipas UUID-së së saj në Supabase Auth.

```sql
insert into app_private.admin_users (user_id)
values ('<uuid-i-llogarise-se-miratuar>')
on conflict do nothing;
```

## SMTP standard dhe rikuperimi

Projekti përdor shërbimin standard të Supabase. Shërbimi dërgon vetëm te adresat e anëtarëve të ekipit të organizatës dhe lejon deri në dy email-e në orë për gjithë projektin kur konfirmimi me email është aktiv. Dorëzimi bëhet sipas disponueshmërisë së shërbimit. Kur llogaria ka të drejtë të marrë email, nis rikuperimin te **Passwort vergessen?** në aplikacion dhe hape linkun në të njëjtin shfletues që nisi kërkesën, sepse callback-u PKCE përdor cookie-n e atij shfletuesi. Mos përsërit shumë herë kërkesën në rast vonese. [Supabase dhe testimi i email-eve Auth](https://supabase.com/docs/guides/auth/testing-auth-flows)

Nëse SMTP nuk arrin ta dërgojë email-in, operatori i autorizuar mund të aktivizojë një llogari të re ende të pakonfirmuar që ka tashmë rresht në `admin_users`. Operatori verifikon identitetin dhe kontrollin e adresës me një kanal të besuar para se ta konfirmojë adresën në Auth. Nise aplikacionin në `http://localhost:3000`, kopjo UUID-në nga **Authentication → Users** dhe ekzekuto skriptin nga rrënja e projektit.

```powershell
.\scripts\Set-AdministratorPassword.ps1 -ProjectRef '<referenca-e-projektit>' -UserId '<uuid-i-administratorit>'
```

Skripti verifikon lidhjen e CLI-së dhe anëtarësinë e llogarisë, merr çelësin administrativ vetëm në memorien e procesit dhe kërkon fjalëkalimin dy herë me shkrim të fshehur. Për administratorin e parë, përdoruesi mund ta shkruajë vetë fjalëkalimin në kompjuterin e operatorit. Skripti përdor API-në e Supabase Auth dhe kontrollon login, sesionin, autorizimin, logout dhe refuzimin pas daljes. Mos dërgo fjalëkalime, çelësa ose linke rikuperimi në chat. [Supabase Admin Auth](https://supabase.com/docs/reference/javascript/auth-admin-updateuserbyid)

Në një konfigurim të ardhshëm me modele email-i të redaktueshme, mund të përdoren linket e mëposhtme. Në planin Free, projektet e reja mund të mos lejojnë redaktimin e modeleve me SMTP standard. Përdor origjinën e publikuar dhe tipin që i përket email-it.

```html
<a href="{{ .SiteURL }}/admin/callback?token_hash={{ .TokenHash }}&amp;type=recovery">Passwort ändern</a>
<a href="{{ .SiteURL }}/admin/callback?token_hash={{ .TokenHash }}&amp;type=invite">Einladung annehmen</a>
```

Heqja e rreshtit nga `admin_users` revokon qasjen edhe gjatë një sesioni aktiv. RLS merr identitetin nga JWT dhe e kontrollon anëtarësinë në çdo komandë private. Ftesat dhe ndryshimet e anëtarësisë bëhen nga operatori. Përgjigjet administrative dhe të autentikimit kanë `Cache-Control: private, no-store`. Thirrjet që ndryshojnë gjendje kërkojnë `Origin` të njëjtë me `NUXT_APP_ORIGIN`.

[SSR me Supabase Auth](https://supabase.com/docs/guides/auth/server-side/creating-a-client) · [Redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls) · [Modelet e email-it](https://supabase.com/docs/guides/auth/auth-email-templates)

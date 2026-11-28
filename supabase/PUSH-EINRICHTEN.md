# Push-Benachrichtigungen einrichten

**Erledigt am 28.11.2026.** Datenbank (push.sql, Vault-Secret), Edge Function `push` (Version 1) und Secrets sind eingerichtet,
der öffentliche VAPID-Schlüssel steht in `src/template.html`. Bei dieser Gelegenheit wurden auch `chat.sql` und
`bewertung-nach-termin.sql` nachgeholt (waren nie gelaufen). Getestet: Datenbank → Edge Function → Apple-Push-Server.

Falls die Schlüssel je neu erzeugt werden müssen, gelten die Schritte unten.

## Was du (Anas) machst
1. Auf **https://supabase.com/dashboard/account/tokens** → **Generate new token** → Name `Claude` → Token (`sbp_…`) kopieren.
2. In der Claude-App: oben im Titel der Sitzung auf das **Umgebungs-Menü** tippen → Umgebung **anas-cutz** → **Edit** →
   **Network secrets** (heißt evtl. „API credentials“) → neuen Eintrag:
   - Host: `api.supabase.com`
   - Wert: der kopierte Token (als „Bearer“ / Authorization)
3. Eine **neue Sitzung** starten, mit Umgebung **anas-cutz** und dem Repository **anascutz/anas-cutz**, und schreiben:
   > Richte die Push-Benachrichtigungen ein (supabase/PUSH-EINRICHTEN.md).
4. Wenn alles fertig ist: den Token auf derselben Supabase-Seite wieder **löschen (Revoke)**.

## Was Claude macht (technisch)
Projekt: `grnpodeijxjksjqhpjcj` → `https://grnpodeijxjksjqhpjcj.supabase.co`, öffentlicher Key steht in `src/template.html`.

1. Lokal erzeugen (nie committen): VAPID-Schlüsselpaar P-256 (privat als JWK `{kty,crv,x,y,d}`, öffentlich als 65-Byte-Raw base64url) und ein zufälliges Hook-Secret (32 Byte base64url).
2. SQL über die Management API ausführen: `POST https://api.supabase.com/v1/projects/{ref}/database/query` mit `{"query": "…"}`
   - `supabase/push.sql` mit `__PROJECT_URL__` → Projekt-URL ersetzt.
   - Vault: `select vault.create_secret('<hook>', 'push_hook_secret');` (falls vorhanden: `vault.update_secret`).
   - Dabei gleich prüfen, ob `supabase/mitglieder-profilbild.sql` gelaufen ist (Bucket `avatars`, Spalte `profiles.avatar_v`). Anas hatte Probleme beim Profilbild-Upload; ggf. nachholen.
3. Secrets der Edge Function: `POST /v1/projects/{ref}/secrets` mit
   `PUSH_HOOK_SECRET`, `VAPID_PRIVATE_JWK`, `VAPID_PUBLIC`, `VAPID_CONTACT` (= E-Mail aus dem Impressum), `PROJECT_URL`, `PUBLIC_API_KEY` (= publishable key).
4. Edge Function deployen: `POST /v1/projects/{ref}/functions/deploy?slug=push` (multipart: `metadata` = `{"entrypoint_path":"index.ts","name":"push","verify_jwt":false}`, Datei `supabase/functions/push/index.ts`).
5. In `src/template.html` `VAPID_PUBLIC = 'HIER_VAPID_PUBLIC'` durch den öffentlichen Schlüssel ersetzen → `cd src && npm install && python3 build.py` → committen und pushen.
6. Testen: `select push_send(...)` bzw. in der App unter Konto → „TEST SENDEN“. Antworten des Versanddienstes stehen in `net._http_response`.

## Was getestet wurde
- `supabase/push.sql` in PGlite mit Stubs für `net.http_post` und `vault`: Auslöser für Chat, Buchung, Stornierung (Kunde/Anas), Test, Aufräumen, Rechte.
- `functions/push/index.ts`: Verschlüsselung (aes128gcm) mit `http_ece` gegengeprüft, VAPID-Signatur verifiziert, Secret-Prüfung, 410 → Aufräumen.
- App (`src/test/mock.js`): Aktivieren, Test, Ausschalten, Abmelden, iPhone-Hinweis; Service Worker: Anzeige + Klick.

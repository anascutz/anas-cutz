# Anas Cutz

Website von Anas Cutz – Barber in Düsseldorf: **https://anascutz.de** (früher anascutz.github.io/anas-cutz – leitet automatisch weiter)

- `index.html` – die fertige Website (wird aus `src/` gebaut, nicht direkt bearbeiten)
- `src/i18n.js` – englische Übersetzung (Wörterliste EN + Regeln für Sätze mit Namen/Daten); neue deutsche Texte dort ergänzen
- `src/` – Vorlage, Bilder, Bau-Skript (`cd src && npm install && python3 build.py`), Test-Nachbau von Supabase
- `supabase/` – Datenbank-Code (in dieser Reihenfolge eingerichtet: setup, chat, bewertung-nach-termin, mitglieder-profilbild, mitgliederzahl, push, erinnerung, push-englisch, standort, mitgliederzahl-privat, termin-zuweisen-und-freie-slots, betrag-anpassen, slot-freigabe-reparatur, paket-verwaltung) und der Push-Versanddienst
- `sw.js`, `manifest.webmanifest`, `icons/` – Web-App (installierbar, Offline, Push)

Push-Benachrichtigungen: eingerichtet, siehe `supabase/PUSH-EINRICHTEN.md`

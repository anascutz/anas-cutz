/* ---------------- Sprache (Deutsch / English) ----------------
   Deutsch ist die Grundsprache. Für Englisch werden alle Texte der Seite
   automatisch übersetzt: feste Texte über die Liste EN, Sätze mit Namen,
   Daten oder Preisen über die Regeln RULES. Inhalte von Nutzern
   (Chat-Nachrichten, Bewertungstexte) werden nie übersetzt. */
var LANG=(function(){var l=null;try{l=localStorage.getItem('ac_lang')}catch(e){}
 return l==='en'?'en':'de'})(); // immer zuerst Deutsch, Englisch nur nach Auswahl im Menü
var LOC=LANG==='en'?'en-GB':'de-DE';
document.documentElement.lang=LANG;
function setLang(l){try{localStorage.setItem('ac_lang',l)}catch(e){}location.reload()}

var EN={
// Navigation & allgemein
'Start':'Home','Buchen':'Book','Chat':'Chat','Konto':'Account','Verwaltung':'Admin','Navigation':'Navigation',
'Lädt …':'Loading …','LÄDT …':'LOADING …','Schließen':'Close','SCHLIESSEN':'CLOSE','Abbrechen':'Cancel','Hinweis schließen':'Close notice',
'Meine Haarschnitte':'My haircuts','18 Jahre':'18 years old','3 Jahre Erfahrung':'3 years of experience','★ Best Barber in Town':'★ Best Barber in Town',
'Hi, ich bin Anas – Barber aus Düsseldorf mit 3 Jahren Erfahrung. Bei mir bekommst du die cleansten Fades der Stadt, ehrliche Beratung zu deinem Style und einen Service, bei dem du dich rundum wohlfühlst. 💈':'Hi, I’m Anas – a barber from Düsseldorf with 3 years of experience. With me you get the cleanest fades in town, honest advice on your style and service that makes you feel right at home. 💈',
'Bewertung':'review','NEU':'NEW','E-MAIL BESTÄTIGEN':'CONFIRM EMAIL','BESTÄTIGEN':'CONFIRM','Code aus der E-Mail':'Code from the email','Code nochmal senden':'Resend code','Wir haben dir einen Code an':'We sent a code to','geschickt. Gib ihn hier ein – oder tippe auf den Link in der E-Mail (auch im Spam-Ordner schauen).':'– enter it here or tap the link in the email (also check your spam folder).',
'Bitte gib den Code aus der E-Mail ein.':'Please enter the code from the email.','Der Code stimmt nicht oder ist abgelaufen. Tippe auf „Code nochmal senden“.':'The code is wrong or expired. Tap “Resend code”.','E-Mail bestätigt ✅ Willkommen bei Anas Cutz!':'Email confirmed ✅ Welcome to Anas Cutz!',
'Bitte warte kurz (ca. 1 Minute), dann kannst du einen neuen Code anfordern.':'Please wait about a minute, then you can request a new code.','Neuer Code gesendet ✅ Schau in dein Postfach.':'New code sent ✅ Check your inbox.','Deine E-Mail ist noch nicht bestätigt. Wir haben dir einen Code an':'Your email isn’t confirmed yet. We sent a code to','Merk dir dein Passwort gut!':'Remember your password!','Lass es am besten von deinem Handy speichern (das iPhone fragt dich danach) oder schreib es dir auf.':'Best let your phone save it (your iPhone will ask) or write it down.',
'⭐ Bewertungen':'⭐ Reviews','Neue Bewertungen erscheinen sofort auf der Startseite – du bekommst dazu eine Push-Nachricht. Unpassende kannst du ausblenden oder löschen.':'New reviews appear on the start page right away – you get a push notification. You can hide or delete unsuitable ones.',
'Noch keine Bewertungen.':'No reviews yet.','Ausgeblendet':'Hidden','AUSBLENDEN':'HIDE','EINBLENDEN':'SHOW','Ist auf der Startseite sichtbar. Danke!':'It’s visible on the start page. Thanks!','Wird gerade nicht angezeigt.':'Currently not shown.','Danke für deine Bewertung! ⭐':'Thanks for your review! ⭐','melde dich damit auf':'log in with it at','an und wähle danach ein eigenes Passwort.':'and then choose your own password.','Falls ein Konto existiert, bekommst du gleich eine E-Mail mit einem Link (auch im Spam-Ordner schauen). Keine Mail bekommen? Schreib mir:':'If an account exists, you’ll get an email with a link shortly (also check spam). No email? Message me:','Gib oben deine E-Mail ein, dann schicken wir dir einen Link.':'Enter your email above and we’ll send you a link.','Bitte bestätige zuerst deine E-Mail (Link im Postfach, auch im Spam-Ordner schauen).':'Please confirm your email first (link in your inbox, also check spam).','E-Mail nochmal senden':'Resend email','Gesendet ✅ Schau in dein Postfach.':'Sent ✅ Check your inbox.','Fast geschafft! Wir haben dir eine E-Mail geschickt. Klick auf den Link darin, dann bist du angemeldet. (Auch im Spam-Ordner schauen.)':'Almost done! We sent you an email. Click the link in it to log in. (Also check your spam folder.)','Meintest du':'Did you mean','Ja, korrigieren':'Yes, fix it','Wegwerf-E-Mail-Adressen gehen leider nicht. Bitte nimm deine richtige E-Mail.':'Disposable email addresses don’t work. Please use your real email.',
'Bitte gib eine echte Telefonnummer ein, z. B. 0151 2345678 oder +49 151 2345678.':'Please enter a real phone number, e.g. 0151 2345678 or +49 151 2345678.','Diese Telefonnummer ist schon registriert. Melde dich mit deinem Konto an – oder schreib mir, falls du dein Passwort vergessen hast.':'This phone number is already registered. Log in with your account – or message me if you forgot your password.',
'Registrierung nicht möglich – bitte prüfe Telefonnummer und E-Mail. Jede Telefonnummer kann nur einmal registriert werden.':'Registration not possible – please check phone number and email. Each phone number can only be registered once.','🌙 Nach Feierabend · nur auf Anfrage':'🌙 After hours · on request only','Anfrage gesendet ✅':'Request sent ✅','Ich melde mich im Chat bei dir, um die Uhrzeit abzusprechen.':'I’ll get back to you in the chat to agree on a time.','ZUM CHAT':'TO CHAT','NEUE ANFRAGE':'NEW REQUEST',
'🌙 Nach Feierabend – nur auf Anfrage':'🌙 After hours – on request only','Dieser Cut findet nach meiner Arbeitszeit statt. Wähl deinen Wunschtag – ich melde mich bei dir und wir machen die Uhrzeit aus.':'This cut happens after my working hours. Pick your preferred day – I’ll get back to you and we’ll agree on a time.',
'Wunschtag':'Preferred day','Nachricht (optional)':'Message (optional)','z. B. „ab 21 Uhr“':'e.g. “after 9 pm”','ANFRAGE SENDEN':'SEND REQUEST','Bitte wähle deinen Wunschtag.':'Please pick your preferred day.','Der Wunschtag liegt in der Vergangenheit.':'That day is in the past.',
'Nur auf Anfrage (keine Online-Buchung, Kunde schickt Wunschtag)':'On request only (no online booking, customer sends preferred day)','„Nur auf Anfrage“ fehlt noch in Supabase. Bitte führe zuerst den SQL-Code aus.':'“On request only” is missing in Supabase. Please run the SQL code first.','Ausgebucht':'Fully booked','Niemand auf der Warteliste.':'Nobody on the waitlist.','🔔 Du stehst auf der Warteliste':'🔔 You’re on the waitlist','Dieser Tag ist ausgebucht':'This day is fully booked',
'Sobald an diesem Tag etwas frei wird, bekommst du sofort eine Push-Nachricht.':'As soon as a slot opens up that day, you’ll get a push notification.','Trag dich auf die Warteliste ein – wird etwas frei, sag ich dir sofort Bescheid.':'Join the waitlist – if a slot opens up, I’ll let you know right away.',
'AUSTRAGEN':'LEAVE','🔔 AUF DIE WARTELISTE':'🔔 JOIN WAITLIST','Eingetragen ✅ Aktiviere noch die Benachrichtigungen (☰ → Benachrichtigungen), damit du es sofort erfährst.':'You’re in ✅ Turn on notifications (☰ → Notifications) so you hear about it right away.',
'Die Warteliste fehlt noch in Supabase. Bitte führe zuerst den SQL-Code aus.':'The waitlist is missing in Supabase. Please run the SQL code first.','Gerade steht niemand auf der Warteliste.':'Nobody is on the waitlist right now.',
'⏳ Warteliste':'⏳ Waitlist','Kunden, die sich für einen ausgebuchten Tag eingetragen haben. Wird ein Termin frei, bekommen sie automatisch eine Push-Nachricht.':'Customers who signed up for a fully booked day. If a slot opens up, they automatically get a push notification.',
'🤖 Automatische Nachrichten':'🤖 Automatic messages','Wiederbuchen-Erinnerung nach … Tagen (0 = aus)':'Rebooking reminder after … days (0 = off)','Kunden, die so lange nicht da waren und keinen Termin haben, bekommen eine Push-Nachricht mit dem nächsten freien Termin.':'Customers who haven’t been in that long and have no appointment get a push with the next free slot.',
'Tagesübersicht für mich jeden Morgen um 8 Uhr':'Daily overview for me every morning at 8','SPEICHERN':'SAVE','Bitte eine Zahl zwischen 0 und 120 eingeben.':'Please enter a number between 0 and 120.','Die automatischen Nachrichten fehlen noch in Supabase. Bitte führe zuerst den SQL-Code aus.':'Automatic messages are missing in Supabase. Please run the SQL code first.',
'📅 Termine im iPhone-Kalender':'📅 Appointments in your iPhone calendar','Einmal abonnieren – danach erscheinen alle Buchungen automatisch in deinem Kalender (mit Name, Telefon und Preis). Das iPhone aktualisiert den Kalender selbst, meist innerhalb von 15–60 Minuten.':'Subscribe once – then every booking shows up in your calendar automatically (with name, phone and price). The iPhone refreshes it by itself, usually within 15–60 minutes.',
'KALENDER ABONNIEREN':'SUBSCRIBE CALENDAR','LINK KOPIEREN':'COPY LINK','Neuen Link erstellen (alter funktioniert dann nicht mehr)':'Create new link (the old one stops working)','Link kopieren:':'Copy link:','Das Kalender-Abo fehlt noch in Supabase. Bitte führe zuerst den SQL-Code aus.':'The calendar subscription is missing in Supabase. Please run the SQL code first.',
'Neuen Kalender-Link erstellen? Der alte Link funktioniert danach nicht mehr – du musst den Kalender neu abonnieren.':'Create a new calendar link? The old link will stop working – you’ll need to subscribe again.',
'📊 Statistik':'📊 Statistics','Noch keine Daten – sobald Termine gebucht werden, siehst du hier deine Statistik.':'No data yet – once appointments are booked, your statistics show up here.','Kunden':'Customers','Stammkunden':'Regulars','Tage':'days','Ø zwischen Besuchen':'Avg. between visits','Beliebteste Tage':'Most popular days','Beliebteste Uhrzeiten':'Most popular times','Top-Stammkunden':'Top regulars','💸 PREIS':'💸 PRICE','💸 Sonderpreis':'💸 Special price','Sonderpreis für diesen Termin':'Special price for this appointment','Normal:':'Regular:','Wähle einen Rabatt oder tippe den Preis ein – er zählt so in deinen Einnahmen.':'Pick a discount or type the price – it counts like that in your earnings.','Gratis':'Free','Preis in €':'Price in €','Grund (nur für dich)':'Reason (only for you)','z. B. Kollege':'e.g. colleague','Kollege':'Colleague','NORMALER PREIS':'REGULAR PRICE','statt':'instead of','(statt':'(instead of',
'Die Rabatt-Funktion fehlt noch in Supabase. Bitte führe zuerst den SQL-Code aus.':'The discount function is missing in Supabase. Please run the SQL code first.','Bitte einen Grund eingeben (z. B. Kollege), sonst zählt 0 € als „nicht erschienen“.':'Please enter a reason (e.g. colleague), otherwise 0 € counts as “no-show”.','📱 TikTok-Zahlen im Titelbild':'📱 TikTok numbers in the header','Tipp: Du kannst als Admin auch direkt auf die Zahl im Titelbild tippen.':'Tip: as admin you can also tap the number in the header directly.','ZAHLEN SPEICHERN':'SAVE NUMBERS','Neue Follower-Zahl:':'New follower count:','Neue Likes-Zahl:':'New likes count:','Bitte nur Zahlen eingeben, z. B. 3100.':'Please enter numbers only, e.g. 3100.','Die TikTok-Zahlen fehlen noch in Supabase. Bitte führe zuerst den SQL-Code aus.':'The TikTok numbers are missing in Supabase. Please run the SQL code first.','Passwort vergessen?':'Forgot your password?','Kein Problem!':'No problem!','Schreib mir kurz – ich setze dein Passwort zurück und schicke dir ein neues.':'Send me a quick message – I’ll reset your password and send you a new one.','WHATSAPP':'WHATSAPP',
'Hi Anas, ich habe mein Passwort für die Anas-Cutz-App vergessen.':'Hi Anas, I forgot my password for the Anas Cutz app.','Meine E-Mail:':'My email:',
'🔑 NEUES PASSWORT':'🔑 NEW PASSWORD','Neues Passwort für':'New password for','erstellen? Das alte Passwort funktioniert danach nicht mehr.':'? The old password will stop working.',
'Schick es dem Kunden. Beim nächsten Anmelden wird er gebeten, ein eigenes Passwort zu wählen.':'Send it to the customer. Next time they log in, they’ll be asked to choose their own password.',
'PER WHATSAPP SENDEN':'SEND VIA WHATSAPP','KOPIEREN':'COPY','KOPIERT ✓':'COPIED ✓',
'🔑 Du hast dich mit einem vorläufigen Passwort angemeldet. Wähle jetzt bitte dein eigenes.':'🔑 You logged in with a temporary password. Please choose your own now.','Vorher / Nachher':'Before / After','Vorher/Nachher':'Before/After','VORHER':'BEFORE','NACHHER':'AFTER','Vorher/Nachher-Vergleich':'Before/after comparison',
'Zieh den Regler nach links und rechts 👆':'Drag the slider left and right 👆','Vorheriges Paar':'Previous pair','Nächstes Paar':'Next pair','🔁 Vorher / Nachher':'🔁 Before / After',
'Lade ein Foto von vorher und eins von nachher hoch (am besten gleicher Winkel). Kunden sehen sie auf der Startseite mit einem Schieberegler.':'Upload one photo from before and one from after (ideally the same angle). Customers see them on the start page with a slider.',
'1. VORHER-FOTO':'1. BEFORE PHOTO','2. NACHHER-FOTO':'2. AFTER PHOTO','VORHER ✓':'BEFORE ✓','NACHHER ✓':'AFTER ✓','PAAR SPEICHERN':'SAVE PAIR','🗑 Löschen':'🗑 Delete',
'Dieses Vorher/Nachher-Paar löschen?':'Delete this before/after pair?','Vorher/Nachher gespeichert ✅':'Before/after saved ✅','Morgen':'Tomorrow','Nächster freier Termin':'Next free appointment','Gerade alles ausgebucht':'Fully booked right now','Schreib mir – ich sag dir, wann wieder frei ist':'Message me – I’ll tell you when there’s a free slot',
'📌 Vorgemerkt:':'📌 Reserved:','Wähle oben noch deinen Service – dann kannst du buchen.':'Now choose your service above – then you can book.',
'Mehr lesen':'Read more','Weniger':'Less','voll':'full','keine Termine':'no appointments','📅 Nur mit Termin':'📅 Appointments only','Schnellzugriff':'Quick access',
'✂️ Professioneller Barber & Fade-Spezialist':'✂️ Professional barber & fade specialist','Termine':'Appointments','Cuts':'Cuts','Standort':'Location','Mitglieder · nur für dich sichtbar':'members · only visible to you','Bewertungen':'Reviews','Mitglieder':'Members','Mitglied':'Member','TERMIN BUCHEN':'BOOK NOW','Preise':'Prices',
'Hol dir die App':'Get the app','Anas Cutz direkt auf deinem Homescreen':'Anas Cutz right on your home screen','APP INSTALLIEREN':'INSTALL APP',
// Standort
'📍 Standort':'📍 Location','📍 STANDORT':'📍 LOCATION','🍎 Apple Karten':'🍎 Apple Maps','🗺️ Google Maps':'🗺️ Google Maps','📋 Adresse kopieren':'📋 Copy address','✅ Kopiert':'✅ Copied',
'Adresse markieren und kopieren':'Select and copy the address','📍 Standort deines Ladens':'📍 Your shop’s location',
'Erscheint auf der Startseite als Button „Standort“ – mit Links zu Apple Karten und Google Maps.':'Shown on the home page as a “Location” button – with links to Apple Maps and Google Maps.',
'Adresse (Straße, Hausnummer, PLZ, Ort)':'Address (street, number, postcode, city)','Hinweis (optional)':'Note (optional)',
'z. B. Musterstraße 1, 40210 Düsseldorf':'e.g. Musterstraße 1, 40210 Düsseldorf','z. B. Hinterhof, 1. Etage, bitte klingeln':'e.g. back courtyard, 1st floor, please ring',
'STANDORT SPEICHERN':'SAVE LOCATION','VORSCHAU':'PREVIEW','Bitte gib zuerst eine Adresse ein.':'Please enter an address first.','Bitte gib die vollständige Adresse ein.':'Please enter the full address.',
'Der Standort-Speicher fehlt noch in Supabase. Bitte führe zuerst den SQL-Code aus.':'The location storage is still missing in Supabase. Please run the SQL code first.',
'Gespeichert ✅ Der Button „Standort“ ist jetzt auf deiner Startseite.':'Saved ✅ The “Location” button is now on your home page.','Gespeichert ✅ Der Standort-Button ist ausgeblendet.':'Saved ✅ The location button is hidden.',
// Termin eintragen & freie Slots
'📅 Termin für Mitglied eintragen':'📅 Book for a member','Mitglied':'Member','Service':'Service','Uhrzeit':'Time','TERMIN EINTRAGEN':'BOOK APPOINTMENT',
'– Mitglied wählen –':'– Choose member –','Noch keine Mitglieder':'No members yet','Bitte wähle ein Mitglied.':'Please choose a member.','Bitte Tag und Uhrzeit wählen.':'Please choose a day and time.',
'Diese Funktion fehlt noch in Supabase. Bitte führe zuerst den SQL-Code aus.':'This feature is still missing in Supabase. Please run the SQL code first.',
'Bei freien Terminen benachrichtigen':'Notify me about free slots','Wenn neue Slots frei werden oder jemand absagt':'When new slots open up or someone cancels',
// Einnahmen
'💰 Einnahmen':'💰 Earnings','Nur für dich sichtbar · abgeschlossene Termine':'Only visible to you · completed appointments','Heute':'Today','Diese Woche':'This week','Dieser Monat':'This month','Dieses Jahr':'This year',
'Letzte 8 Wochen':'Last 8 weeks','Letzte 12 Monate':'Last 12 months','Wochen':'Weeks','Monate':'Months','Zeitraum':'Period','Als Tabelle anzeigen':'Show as table','Einnahmen':'Earnings',
'Nach Service':'By service','Ø pro Termin':'Avg. per appointment','Geplant':'Booked ahead','noch keine Termine':'no appointments yet','Noch keine abgeschlossenen Termine.':'No completed appointments yet.',
'1 Termin':'1 appointment','aus 1 Termin':'from 1 appointment','1 kommender Termin':'1 upcoming appointment',
// Betrag anpassen
'Abgeschlossene Termine':'Completed appointments','Antippen, um den tatsächlichen Betrag einzutragen – z. B. Trinkgeld, Extras oder „nicht erschienen“.':'Tap to enter the actual amount – e.g. tips, extras or “no-show”.',
'Tatsächlicher Betrag (€)':'Actual amount (€)','Nicht erschienen':'No-show','nicht erschienen':'no-show','ZURÜCKSETZEN':'RESET','MEHR ANZEIGEN':'SHOW MORE',
'Bitte einen Betrag zwischen 0 und 1000 € eingeben.':'Please enter an amount between 0 and 1000 €.','gebucht ':'booked ',
// Paket: Wochenplan, Services, Fotos, Einstellungen, Export, Stempelkarte, Kalender
'🗓️ Wochenplan':'🗓️ Weekly schedule','Lege deine festen Arbeitszeiten fest – die App erstellt daraus die Slots für die nächsten Wochen. Bestehende Slots und Buchungen bleiben unverändert.':'Set your regular working hours – the app creates the slots for the coming weeks. Existing slots and bookings stay untouched.',
'Arbeitstage':'Working days','Mo':'Mon','Di':'Tue','Mi':'Wed','Do':'Thu','Fr':'Fri','Sa':'Sat','So':'Sun','Von':'From','Bis':'To','Abstand (Min.)':'Interval (min)','Wochen im Voraus':'Weeks ahead','SLOTS ERSTELLEN':'CREATE SLOTS',
'Bitte mindestens einen Arbeitstag wählen.':'Please choose at least one working day.','Bitte gültige Zeiten wählen („Bis“ nach „Von“).':'Please choose valid times (“To” after “From”).','Bitte einen Abstand zwischen 10 und 240 Minuten wählen.':'Please choose an interval between 10 and 240 minutes.',
'Alle Slots für diesen Zeitraum gibt es schon ✅':'All slots for this period already exist ✅',
'✂️ Services & Preise':'✂️ Services & prices','+ SERVICE HINZUFÜGEN':'+ ADD SERVICE','Preis €':'Price €','Minuten':'Minutes','SPEICHERN':'SAVE','Gespeichert ✅':'Saved ✅',
'Bitte Name, Preis (0–1000 €) und Dauer (5–480 Min.) prüfen.':'Please check name, price (0–1000 €) and duration (5–480 min).','Name des neuen Services:':'Name of the new service:',
'Service angelegt – jetzt Preis und Dauer anpassen und speichern.':'Service created – now adjust price and duration and save.','Service „':'Delete service “','“ löschen? Bestehende Buchungen bleiben erhalten.':'”? Existing bookings are kept.',
'🖼️ Fotos auf der Startseite':'🖼️ Photos on the home page','+ FOTO HINZUFÜGEN':'+ ADD PHOTO','AKTUELLE FOTOS ÜBERNEHMEN':'IMPORT CURRENT PHOTOS',
'Diese Fotos siehst du oben auf der Startseite. Mit ◀ ▶ änderst du die Reihenfolge.':'These photos are shown at the top of the home page. Use ◀ ▶ to change the order.',
'Noch zeigt die Startseite die eingebauten Fotos. Übernimm sie, um sie hier zu verwalten, oder füge neue hinzu – dann zeigt die Startseite nur noch deine Fotos von hier.':'The home page still shows the built-in photos. Import them to manage them here, or add new ones – then the home page only shows your photos from here.',
'Nach vorne':'Move forward','Nach hinten':'Move back','Foto löschen':'Delete photo','Foto löschen?':'Delete photo?','Fotos übernommen ✅':'Photos imported ✅',
'Das ist dein letztes Foto. Danach zeigt die Startseite wieder die eingebauten Fotos. Löschen?':'This is your last photo. Afterwards the home page shows the built-in photos again. Delete?',
'Die Foto-Verwaltung fehlt noch in Supabase. Bitte führe zuerst den SQL-Code aus.':'Photo management is still missing in Supabase. Please run the SQL code first.',
'⚙️ Einstellungen':'⚙️ Settings','Stornieren durch Kunden bis … Stunden vorher':'Customers can cancel up to … hours before','Stempelkarte: Termine bis zur Belohnung':'Stamp card: appointments until reward','Belohnung':'Reward',
'EINSTELLUNGEN SPEICHERN':'SAVE SETTINGS','Bitte Frist (0–168 Std.), Stempel (2–50) und Belohnung prüfen.':'Please check the deadline (0–168 h), stamps (2–50) and reward.',
'Die Einstellungen fehlen noch in Supabase. Bitte führe zuerst den SQL-Code aus.':'The settings are still missing in Supabase. Please run the SQL code first.',
'📥 Export & Sicherung':'📥 Export & backup','Alle Buchungen der letzten 12 Monate als Tabelle (CSV) – z. B. für deinen Steuerberater oder als Sicherung.':'All bookings of the last 12 months as a spreadsheet (CSV) – e.g. for your accountant or as a backup.','BUCHUNGEN HERUNTERLADEN':'DOWNLOAD BOOKINGS',
'🎁 Stempelkarte':'🎁 Stamp card','🎁 Kostenlos (Stempelkarte)':'🎁 Free (stamp card)','Düsseldorf Barber • Anas 💈💫':'Düsseldorf barber • Anas 💈💫','★ Bewertung':'★ Rating','Follower':'Followers',
'✂️ Professioneller Barber & Fade-Spezialist':'✂️ Professional barber & fade specialist','📅 Nur mit Termin':'📅 Appointments only','Meine Cuts':'My cuts','🎁 Stempelkarte':'🎁 Stamp card','🎁 Dein Termin am':'🎁 Your appointment on','ist kostenlos!':'is free!',
'Dein nächster Termin ist kostenlos:':'Your next appointment is free:','🎁 Dieser Termin ist kostenlos – dein Stempelkarten-Bonus!':'🎁 This appointment is free – your stamp card bonus!',
'Belohnung (dieser Termin zählt automatisch mit 0 €)':'Reward (this appointment automatically counts as 0 €)','Dein nächster Termin:':'Your next appointment:','🎁 Stempelkarte voll:':'🎁 Stamp card full:',
'📅 IN KALENDER':'📅 ADD TO CALENDAR','📅 KALENDER':'📅 CALENDAR','CHAT':'CHAT','Termin bei Anas Cutz':'Appointment at Anas Cutz',
'Dieser Termin ist zu kurzfristig zum Stornieren. Schreib mir bitte im Chat.':'It’s too late to cancel this appointment. Please message me in the chat.',
'Passwort vergessen?':'Forgot your password?','Gib oben deine E-Mail ein, dann schicken wir dir einen Link.':'Enter your email above and we’ll send you a link.','Falls ein Konto existiert, bekommst du gleich eine E-Mail mit einem Link.':'If an account exists, you’ll get an email with a link shortly.',
// Buchen
'Termin buchen':'Book an appointment','Wähle deinen Service und einen freien Slot.':'Choose your service and a free slot.',
'1. Service':'1. Service','2. Slot':'2. Time slot','3. Bestätigen':'3. Confirm','Wähle zuerst einen Service.':'Choose a service first.',
'Aktuell sind keine Slots frei. Schreib mir auf Instagram oder schau bald wieder vorbei.':'No free slots right now. Message me on Instagram or check back soon.',
'ausgebucht':'booked','Keine Services gefunden.':'No services found.','Buchung noch nicht verfügbar.':'Booking not available yet.',
'Du findest deine Termine jederzeit unter „Konto“. Fragen? Schreib mir auf Instagram.':'You can always find your appointments under “Account”. Questions? Message me on Instagram.',
'MEINE TERMINE':'MY APPOINTMENTS','INSTAGRAM':'INSTAGRAM','Haircut + Bart':'Haircut + Beard',
// Bewertungen
'Bewerte mich':'Rate me','Deine Bewertung (optional)':'Your review (optional)','BEWERTUNG ABSCHICKEN':'SUBMIT REVIEW','Noch keine Bewertungen.':'No reviews yet.',
'Bewerten können nur Kunden, die schon einen Termin bei mir hatten. Melde dich an, um deine Bewertung abzugeben.':'Only customers who have already had an appointment with me can leave a review. Log in to write yours.',
'Sobald dein erster Termin bei mir vorbei ist, kannst du hier eine Bewertung abgeben.':'Once your first appointment with me is done, you can leave a review here.',
'Ist freigeschaltet. Danke!':'Published. Thank you!','Wartet noch auf Freischaltung. Danke!':'Waiting for approval. Thank you!',
'Bewertung wirklich löschen?':'Really delete this review?',
// Chat
'Chat mit Anas':'Chat with Anas','Chats':'Chats','‹ Alle Chats':'‹ All chats','Ich antworte so schnell ich kann.':'I’ll reply as soon as I can.',
'Melde dich an, um mir zu schreiben – z. B. bei Fragen zu deinem Termin.':'Log in to message me – e.g. if you have questions about your appointment.',
'Nachricht schreiben …':'Write a message …','Nachricht':'Message','SENDEN':'SEND','Heute':'Today','Gestern':'Yesterday',
'Noch keine Nachrichten. Schreib mir, wenn du Fragen hast – z. B. zu deinem Termin.':'No messages yet. Write to me if you have any questions – e.g. about your appointment.',
'Noch keine Nachrichten. Schreib die erste!':'No messages yet. Write the first one!',
'Noch keine Nachrichten. Wenn dir ein Kunde schreibt, erscheint er hier.':'No messages yet. When a customer writes to you, they’ll show up here.',
'Kunde':'Customer',
// Konto
'Mein Konto':'My account','Meine Termine':'My appointments','Keine offenen Termine.':'No upcoming appointments.','STORNIEREN':'CANCEL',
'Termin wirklich stornieren?':'Really cancel this appointment?','ABMELDEN':'LOG OUT','KONTO LÖSCHEN':'DELETE ACCOUNT',
'Verbinde … Du bleibst angemeldet, sobald die Internetverbindung steht.':'Connecting … You’ll stay logged in as soon as the internet connection is back.',
'Melde dich an, um Termine zu buchen, deine Termine zu sehen oder eine Bewertung abzugeben.':'Log in to book appointments, see your appointments or leave a review.',
'ANMELDEN':'LOG IN','REGISTRIEREN':'SIGN UP','PROFILBILD HINZUFÜGEN':'ADD PROFILE PICTURE','BILD ÄNDERN':'CHANGE PICTURE','ENTFERNEN':'REMOVE',
'Profilbild entfernen?':'Remove profile picture?','Benachrichtigungen':'Notifications',
'Konto wirklich löschen? Deine Termine und Bewertung werden auch gelöscht. Das kann man nicht rückgängig machen.':'Really delete your account? Your appointments and review will be deleted too. This cannot be undone.',
// Anmelden
'Melde dich an, um einen Termin zu buchen oder eine Bewertung abzugeben.':'Log in to book an appointment or leave a review.',
'Registrieren':'Sign up','Anmelden':'Log in','Name':'Name','Telefonnummer':'Phone number','E-Mail':'Email','Passwort':'Password',
'Passwort (mind. 8 Zeichen)':'Password (at least 8 characters)','Ich habe die':'I have read the','Datenschutzerklärung':'privacy policy',
'gelesen und bin einverstanden, dass meine Daten für die Terminbuchung gespeichert werden.':'and agree that my data is stored for booking appointments.',
'Passwort vergessen? Schreib mir auf Instagram':'Forgot your password? Message me on Instagram',
'NEUES PASSWORT':'NEW PASSWORD','Neues Passwort (mind. 8 Zeichen)':'New password (at least 8 characters)','SPEICHERN':'SAVE',
// Menü
'Einstellungen':'Settings','‹ Einstellungen':'‹ Settings','Einstellungen öffnen':'Open settings','App-Sprache':'App language','Feedback geben':'Give feedback',
'Problem melden':'Report a problem','Sicherheit':'Security','Rechtliches':'Legal','Abmelden':'Log out','Anmelden / Registrieren':'Log in / Sign up',
'Impressum':'Legal notice','Datenschutz':'Privacy','IMPRESSUM':'LEGAL NOTICE','DATENSCHUTZ':'PRIVACY POLICY',
'Was gefällt dir, was kann ich besser machen?':'What do you like, what can I do better?','FEEDBACK SENDEN':'SEND FEEDBACK',
'Was funktioniert nicht? Beschreib kurz, was du gemacht hast und was passiert ist.':'What isn’t working? Briefly describe what you did and what happened.','PROBLEM MELDEN':'REPORT PROBLEM',
'Danke! Deine Nachricht ist bei mir angekommen. Meine Antwort findest du im Chat.':'Thanks! Your message has reached me. You’ll find my reply in the chat.',
'Feedback und Problem-Meldungen deiner Kunden landen bei dir im Chat – markiert mit 💡 bzw. ⚠️.':'Feedback and problem reports from your customers arrive in your chat – marked with 💡 or ⚠️.',
'Melde dich an, damit ich dir antworten kann.':'Log in so I can reply to you.','Bitte schreib kurz etwas.':'Please write something first.',
'Passwort ändern':'Change password','Neues Passwort wiederholen':'Repeat new password','PASSWORT SPEICHERN':'SAVE PASSWORD','Passwort geändert ✅':'Password changed ✅',
'Die beiden Passwörter sind nicht gleich.':'The two passwords don’t match.','Angemeldete Geräte':'Signed-in devices',
'Meldet dich auf allen Handys und Computern ab, z. B. wenn du ein Gerät verloren hast.':'Logs you out on all phones and computers, e.g. if you lost a device.',
'ÜBERALL ABMELDEN':'LOG OUT EVERYWHERE','Auf allen Geräten abmelden?':'Log out on all devices?','Konto löschen':'Delete account',
'Löscht dein Konto mit allen Terminen, Nachrichten, deiner Bewertung und deinem Profilbild. Das kann man nicht rückgängig machen.':'Deletes your account with all appointments, messages, your review and your profile picture. This cannot be undone.',
'Melde dich an, um dein Passwort und dein Konto zu verwalten.':'Log in to manage your password and account.',
'Deutsch':'Deutsch','English':'English','Wähle die Sprache der App.':'Choose the app language.',
'Die rechtlichen Texte (Impressum, Datenschutz) sind auf Deutsch verbindlich.':'The legal texts (legal notice, privacy policy) are binding in German.',
// Benachrichtigungen
'Melde dich an, um Benachrichtigungen zu aktivieren.':'Log in to turn on notifications.','AKTIVIEREN':'TURN ON','AUSSCHALTEN':'TURN OFF','TEST SENDEN':'SEND TEST',
'Test gesendet – die Benachrichtigung sollte gleich kommen.':'Test sent – the notification should arrive shortly.',
'Du hast Benachrichtigungen blockiert. Erlaube sie in den Einstellungen deines Handys für Anas Cutz.':'You have blocked notifications. Allow them for Anas Cutz in your phone settings.',
'Auf dem iPhone gehen Benachrichtigungen nur in der installierten App: Auf Teilen → „Zum Home-Bildschirm“ tippen und die App dann über das AC-Icon öffnen.':'On iPhone, notifications only work in the installed app: tap Share → “Add to Home Screen”, then open the app via the AC icon.',
'Dein Browser unterstützt leider keine Benachrichtigungen. Probier es in Chrome, Safari, Firefox oder Samsung Internet.':'Unfortunately your browser doesn’t support notifications. Try Chrome, Safari, Firefox or Samsung Internet.',
'Benachrichtigungen sind an ✅ Du bekommst eine Nachricht, bei neuen Buchungen, Stornierungen und Chat-Nachrichten.':'Notifications are on ✅ You’ll be notified about new bookings, cancellations and chat messages.',
'Benachrichtigungen sind an ✅ Du bekommst eine Nachricht, wenn ich dir im Chat antworte, einen Tag vor deinem Termin oder wenn sich etwas an deinem Termin ändert.':'Notifications are on ✅ You’ll be notified when I reply in the chat, one day before your appointment, or if anything changes about your appointment.',
'Bekomme eine Benachrichtigung aufs Handy, bei neuen Buchungen, Stornierungen und Chat-Nachrichten.':'Get a notification on your phone for new bookings, cancellations and chat messages.',
'Bekomme eine Benachrichtigung aufs Handy, wenn ich dir im Chat antworte, einen Tag vor deinem Termin oder wenn sich etwas an deinem Termin ändert.':'Get a notification on your phone when I reply in the chat, one day before your appointment, or if anything changes about your appointment.',
// Installieren (HTML)
'Du bist gerade im Browser von Instagram/TikTok. Tippe oben rechts auf <b>⋯</b> und dann auf <b>„Im Browser öffnen“</b> (bzw. „In Safari/Chrome öffnen“). Dort kannst du die App installieren und Benachrichtigungen bekommen.':'You’re in the Instagram/TikTok browser. Tap <b>⋯</b> in the top right and then <b>“Open in browser”</b> (or “Open in Safari/Chrome”). There you can install the app and get notifications.',
'Tippe unten auf das <b>Menü ☰</b>, dann auf <b>„Seite hinzufügen zu“</b> → <b>„Startbildschirm“</b>.':'Tap the <b>menu ☰</b> at the bottom, then <b>“Add page to”</b> → <b>“Home screen”</b>.',
'Tippe auf das <b>Menü ⋮</b> und dann auf <b>„Installieren“</b> bzw. <b>„Zum Startbildschirm hinzufügen“</b>.':'Tap the <b>menu ⋮</b> and then <b>“Install”</b> or <b>“Add to Home screen”</b>.',
'Tippe oben rechts auf das <b>Menü ⋮</b> und dann auf <b>„App installieren“</b> bzw. <b>„Zum Startbildschirm hinzufügen“</b>.':'Tap the <b>menu ⋮</b> in the top right and then <b>“Install app”</b> or <b>“Add to Home screen”</b>.',
// Verwaltung
'Gebuchte Termine':'Booked appointments','Neue Slots':'New slots','Tag':'Day','Uhrzeiten, mit Komma getrennt (z. B. 14:00, 15:00, 16:15)':'Times, separated by commas (e.g. 14:00, 15:00, 16:15)',
'SLOTS HINZUFÜGEN':'ADD SLOTS','Alle kommenden Slots':'All upcoming slots','Bewertungen freischalten':'Approve reviews','Noch keine Buchungen.':'No bookings yet.',
'Keine Slots. Füge oben welche hinzu.':'No slots. Add some above.','Keine neuen Bewertungen.':'No new reviews.','FREISCHALTEN':'APPROVE','LÖSCHEN':'DELETE','NACHRICHT':'MESSAGE',
'Name suchen …':'Search name …','Mitglied suchen':'Search member','Niemand gefunden.':'Nobody found.','Noch keine Mitglieder.':'No members yet.',
'Bitte einen Tag wählen.':'Please pick a day.','Bitte Uhrzeiten wie 14:00 eingeben.':'Please enter times like 14:00.',
// Fehler
'Bitte melde dich zuerst an.':'Please log in first.','Dieser Slot wurde gerade schon gebucht. Bitte wähle einen anderen.':'This slot was just booked. Please pick another one.',
'Dieser Slot liegt in der Vergangenheit.':'This slot is in the past.','Du hast schon 2 offene Termine. Storniere einen unter „Mein Konto“, um neu zu buchen.':'You already have 2 upcoming appointments. Cancel one under “Account” to book again.',
'Diesen Service gibt es nicht mehr. Bitte lade die Seite neu.':'This service no longer exists. Please reload the page.','Das darfst du nicht.':'You’re not allowed to do that.',
'Nicht gefunden – bitte Seite neu laden.':'Not found – please reload the page.','Du kannst erst bewerten, wenn dein Termin bei mir vorbei ist.':'You can only leave a review once your appointment is over.',
'Du schreibst zu schnell. Warte kurz und versuch es nochmal.':'You’re writing too fast. Wait a moment and try again.',
'Diese E-Mail ist schon registriert. Bitte melde dich an.':'This email is already registered. Please log in.','E-Mail oder Passwort ist falsch.':'Wrong email or password.',
'Bitte bestätige zuerst deine E-Mail (Link im Postfach).':'Please confirm your email first (link in your inbox).','Das Passwort ist zu schwach. Nimm mindestens 8 Zeichen.':'The password is too weak. Use at least 8 characters.',
'Zu viele Versuche. Bitte warte kurz.':'Too many attempts. Please wait a moment.',
'Die Registrierung ist gerade nicht möglich. Bitte versuch es später nochmal oder schreib mir auf Instagram.':'Sign-up isn’t possible right now. Please try again later or message me on Instagram.',
'Diese E-Mail-Adresse wird nicht akzeptiert. Bitte nimm eine andere.':'This email address isn’t accepted. Please use a different one.','Keine Verbindung. Prüfe dein Internet.':'No connection. Check your internet.',
'Du hast schon eine Bewertung abgegeben.':'You have already left a review.','Etwas ist schiefgelaufen. Bitte versuch es nochmal.':'Something went wrong. Please try again.',
'Daten konnten nicht geladen werden. Bitte Seite neu laden.':'Data could not be loaded. Please reload the page.',
'Bitte wähle einen Service und einen Slot.':'Please choose a service and a slot.','Bitte wähle zuerst die Sterne.':'Please choose the stars first.',
'Bitte gib eine gültige E-Mail-Adresse ein.':'Please enter a valid email address.','Bitte gib deinen Namen ein.':'Please enter your name.',
'Bitte gib eine gültige Telefonnummer ein, z. B. +49 151 2345678.':'Please enter a valid phone number, e.g. +49 151 2345678.','Das Passwort braucht mindestens 8 Zeichen.':'The password needs at least 8 characters.',
'Bitte bestätige die Datenschutzerklärung.':'Please accept the privacy policy.','Bitte gib dein Passwort ein.':'Please enter your password.',
'Fast geschafft! Wir haben dir eine E-Mail geschickt. Klick auf den Link darin, dann bist du angemeldet.':'Almost done! We sent you an email. Click the link in it and you’re logged in.',
'Das Bild konnte nicht gelesen werden. Versuch ein anderes Foto (JPG oder PNG).':'The picture couldn’t be read. Try another photo (JPG or PNG).','Das Bild ist zu groß.':'The picture is too large.'
};
var RULES=[
 [/^gebucht (.+)$/,'booked $1'],[/^(\d+) auf der Warteliste$/,'$1 on the waitlist'],[/^Neues Passwort für (.+)$/,'New password for $1'],[/^(\d+) frei$/,'$1 free'],[/^Stornieren nur bis (\d+) Std\. vorher – schreib mir im Chat$/,'Cancellation only up to $1 h before – message me in the chat'],[/^⚠️ (\d+)× nicht erschienen$/,'⚠️ $1× no-show'],
 [/^Noch (\d+) Termine bis:$/,function(m,n){return n+(n==='1'?' more appointment until:':' more appointments until:')}],[/^(\d+) neue Slots erstellt ✅$/,'$1 new slots created ✅'],[/^aus (\d+) Terminen$/,'from $1 appointments'],[/^(\d+) kommende Termine$/,'$1 upcoming appointments'],[/^KW (\d+)$/,'Wk $1'],
 [/^(.+): (.+) · (\d+) Termine?$/,function(m,a,b,n){return a.replace(/^KW /,'Wk ')+': '+b+' · '+n+(n==='1'?' appointment':' appointments')}],
 [/^Termin eingetragen ✅ (.*) · (\d\d:\d\d) Uhr$/,'Appointment booked ✅ $1 · $2'],
 [/^Hallo (.+?)( \(Admin\))? 👋$/,function(m,n,a){return 'Hi '+n+(a||'')+' 👋'}],
 [/^Termin gebucht! (.+) am (.+) um (\d\d:\d\d) Uhr\. Bis dann!$/,'Booked! $1 on $2 at $3. See you then!'],
 [/^(.+) am (.+) um (\d\d:\d\d) Uhr – für (.+)\.$/,'$1 on $2 at $3 – for $4.'],
 [/^(.+) am (.+) um (\d\d:\d\d) Uhr\. Zum Buchen musst du angemeldet sein\.$/,'$1 on $2 at $3. You need to log in to book.'],
 [/^ca\. (\d+) Std (\d+) Min$/,'approx. $1 h $2 min'],[/^ca\. (\d+) Std$/,'approx. $1 h'],[/^ca\. (\d+) Min$/,'approx. $1 min'],
 [/^bis (\d\d:\d\d)$/,'until $1'],
 [/^(.+ · \d\d:\d\d) Uhr$/,'$1'],[/^(.+ · \d\d:\d\d) – gebucht$/,'$1 – booked'],
 [/^(\d+),(\d) von 5 · (\d+) Bewertungen?$/,function(m,a,b,n){return a+'.'+b+' of 5 · '+n+(n==='1'?' review':' reviews')}],
 [/^(\d+) von 5 · (\d+) Bewertungen?$/,function(m,a,n){return a+' of 5 · '+n+(n==='1'?' review':' reviews')}],
 [/^(\d),(\d)$/,'$1.$2'],
 [/^Mitglied seit (.+) · (\d+) Termine?$/,function(m,d,n){return 'Member since '+d+' · '+n+(n==='1'?' appointment':' appointments')}],
 [/^(\d+) Termine?$/,function(m,n){return n+(n==='1'?' appointment':' appointments')}],
 [/^Deine Bewertung: /,'Your review: '],
 [/^Du: /,'You: '],
 [/^(\d\d:\d\d) · gelesen$/,'$1 · read'],
 [/^Chat, (\d+) ungelesen$/,'Chat, $1 unread'],
 [/^Haarschnitt (\d+)$/,'Haircut $1'],[/^Bild (\d+)$/,'Image $1'],[/^(\d) Sterne$/,'$1 stars'],
 [/^Termin von (.+) stornieren\? Sag dem Kunden am besten vorher Bescheid\.$/,'Cancel the appointment of $1? Best let the customer know first.'],
 [/^Benachrichtigungen konnten nicht aktiviert werden\. /,'Notifications could not be turned on. '],
 [/^Das Bild konnte nicht hochgeladen werden\. /,'The picture could not be uploaded. '],
 [/^Tippe auf <b>Teilen<\/b> (.*) \(in Safari unten, in Chrome oben\) und dann auf <b>„Zum Home-Bildschirm“<\/b>\.$/,'Tap <b>Share</b> $1 (at the bottom in Safari, at the top in Chrome) and then <b>“Add to Home Screen”</b>.']
];
function T(s){
 if(LANG!=='en'||typeof s!=='string')return s;
 var m=/^(\s*)([\s\S]*?)(\s*)$/.exec(s),core=m[2];if(!core)return s;
 var r=EN[core];
 if(r===undefined){for(var i=0;i<RULES.length;i++){if(RULES[i][0].test(core)){r=core.replace(RULES[i][0],RULES[i][1]);break}}}
 if(r!==undefined)r=r.replace(/Haircut \+ Bart/g,'Haircut + Beard');
 return r===undefined?s:m[1]+r+m[3];
}
(function(){
 if(LANG!=='en')return;
 var ATTR=['placeholder','aria-label','alt','title'];
 function skip(node){var p=node.parentElement;if(!p)return true;
  if(p.closest('script,style,textarea,[data-notr]'))return true;
  if(p.closest('.bub')&&p.tagName!=='TIME')return true;
  if(p.closest('.rev')&&p.tagName==='P')return true;
  if(p.closest('#legbody'))return true;
  return false}
 function tText(n){if(skip(n))return;var v=n.nodeValue,t=T(v);if(t!==v)n.nodeValue=t}
 function tEl(e){for(var i=0;i<ATTR.length;i++){var a=e.getAttribute&&e.getAttribute(ATTR[i]);if(a){var t=T(a);if(t!==a)e.setAttribute(ATTR[i],t)}}}
 function walk(root){
  if(root.nodeType===3)return tText(root);
  if(root.nodeType!==1)return;
  tEl(root);
  var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT),n;
  while((n=w.nextNode())){if(n.nodeType===3)tText(n);else tEl(n)}
 }
 function start(){
  walk(document.body);
  new MutationObserver(function(ms){ms.forEach(function(m){
   if(m.type==='characterData')tText(m.target);
   else if(m.type==='attributes')tEl(m.target);
   else m.addedNodes.forEach(walk);
  })}).observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTR});
 }
 if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();

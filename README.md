# Mijn Radio

Eenvoudige persoonlijke internetradio voor senioren. Speelt alleen L.O.V.E. Radio (Volendam) af.
Het geluid gaat via Bluetooth naar de Logitech Bluetooth Audio Adapter, de versterker en de luidsprekers.

Versie: 1.4.0

## Uitgangspunten

- Alleen persoonlijk gebruik. Geen commerciele verspreiding.
- Geen reclame, geen account, geen database, geen Firebase, geen eigen server.
- Statische site op Vercel (gratis Hobby-plan). Geen build-stap.
- De stream komt rechtstreeks van de officiele server van L.O.V.E.: `https://webstream.rtvlove.nl/live`
  (bron: https://www.rtvlove.nl/livestream/).
- Afspelen met het standaard `<audio>`-element. Geen Web Audio API (werkt slecht in iOS 26 webapps).
- iOS bepaalt de audio-uitgang. De app kan niet zien of het geluid via Bluetooth gaat en meldt dat dus ook niet.

## Structuur

```
index.html        Het enige scherm
css/style.css     Opmaak (grote tekst, hoog contrast)
js/stations.js    Zenderlijst (naam, stream, icoon)
js/radio.js       Afspelen, status, opnieuw verbinden, vergrendelscherm, debugpaneel
icons/            Logo (eigen ontwerp), beginschermicoon (180) en vergrendelschermafbeelding (512)
docs/changelog.md Wijzigingsgeschiedenis
```

## Werking

- START: maakt een nieuwe audiospeler en start de stream.
- STOP: stopt en verbreekt de verbinding met de stream.
- Bij een storing: maximaal 3 automatische pogingen (elke 3 seconden). Lukt het niet: "Geen verbinding - druk op START".
- Geen internet: "Geen internet - druk op START".
- Pauze door het systeem (vergrendelscherm, wegvallen Bluetooth): de radio stopt en toont "Gestopt - druk op START".
- BLUETOOTH: opent de iOS-keuzelijst voor de geluidsuitgang; anders een uitleg via het Bedieningspaneel.
- Debugpaneel: tik 5 keer snel op het logo.

## Installeren op de iPhone

1. Open de Vercel-URL in Safari.
2. Deelknop -> "Zet op beginscherm".
3. Zet de schakelaar "Open als webapp" UIT. De app opent dan in Safari, wat betrouwbaarder is voor achtergrondgeluid.
   (In de test vergelijken we ook de stand AAN.)
4. Koppel de iPhone eenmalig met de Logitech: koppelknop op de adapter, daarna Instellingen -> Bluetooth.
5. Tip: iOS onthoudt het volume per uitgang. Zet het volume van de iPhone-speaker laag en het Bluetooth-volume hoog.

## Testplan (iPhone 13 Pro Max)

1. App openen
2. START indrukken
3. Geluid via Logitech
4. Geluid via versterker en luidsprekers
5. App naar achtergrond
6. Scherm vergrendelen
7. Andere app openen
8. Bluetooth-verbinding verbreken
9. Bluetooth opnieuw verbinden
10. Internetverbinding verbreken
11. Internet herstellen
12. App opnieuw openen
13. iPhone opnieuw starten
14. Volume en geluidskwaliteit controleren
15. Voeding Logitech los tijdens afspelen: speelt de iPhone-speaker verder of stopt de radio?
16. Bediening via het vergrendelscherm (afspelen/pauzeren)
17. Stand "Open als webapp" AAN versus UIT vergelijken
18. BLUETOOTH-knop: verschijnt de keuzelijst en staat de Logitech erin?

Noteer bij elke fout wat het debugpaneel toont.

## Open punten

- Streamadressen van NPO Radio 5, NPO Sterren NL en NH Radio komen uit openbare radiogidsen: bevestigen met de iPhone-test.
- Zender toevoegen: een regel in js/stations.js plus een eigen icoon in icons/. Geen officiele logo's zonder toestemming.

- Formaat van de stream `/live` bevestigen in de test.
- Toestemming van L.O.V.E. voor gebruik van de stream in een eigen privé-app.

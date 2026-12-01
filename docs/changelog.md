# Changelog

## 1.4.0 - 2026-12-01

- Vier zenders: L.O.V.E. Radio, NPO Radio 5, NPO Sterren NL en NH Radio (js/stations.js).
- Knop "Andere zender" onder het logo opent een lijst met grote zenderknoppen; gekozen zender heeft groene rand en vinkje.
- Keuze wordt onthouden (localStorage). Speelt de radio bij het wisselen, dan start de nieuwe zender meteen.
- Eigen iconen voor Radio 5, Sterren NL en NH Radio in de stijl van het Love-logo; geen officiele logo's.
- Vergrendelscherm toont naam en icoon van de gekozen zender.

## 1.3.0 - 2026-12-01

- Zachter groen en blauw met dunne lichte rand om de knoppen.
- Compactere START-knop; logo iets kleiner zodat alles op een scherm past.
- Bluetooth-icoon in de BLUETOOTH-knop, ondertitel in normale letters.

## 1.2.0 - 2026-12-01

- Eigen Love Radio-logo groot bovenaan; titel MIJN RADIO verwijderd (blijft onzichtbaar voor VoiceOver).
- Altijd zwarte uitvoering, ook als de iPhone in de lichte stand staat.
- START-knop vult de ruimte tussen logo en BLUETOOTH-knop.
- Logo ook als beginschermicoon en afbeelding op het vergrendelscherm.
- Debugpaneel opent nu met 5 tikken op het logo.

## 1.1.1 - 2026-12-01

- Debugpaneel opent nu met 5 keer snel tikken op de titel (lang indrukken werkte niet betrouwbaar op iOS).

## 1.1.0 - 2026-12-01

- Scherm verticaal gecentreerd.
- Nieuwe BLUETOOTH-knop: opent de iOS-keuzelijst voor de geluidsuitgang (AirPlay/Bluetooth).
- Is die keuzelijst niet beschikbaar, dan verschijnt een korte uitleg via het Bedieningspaneel.

## 1.0.0 - 2026-12-01

- Eerste versie: een scherm met MIJN RADIO, L.O.V.E. Radio, status en een grote START/STOP-knop.
- Afspelen van de officiele stream met het standaard audio-element.
- Maximaal 3 automatische pogingen bij een storing, meldingen bij geen internet of geen verbinding.
- Titel en afbeelding op het vergrendelscherm via de Media Session API.
- Verborgen debugpaneel (titel lang indrukken).
- Statische site voor Vercel, zonder build-stap, database of account.

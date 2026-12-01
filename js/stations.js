"use strict";

// Zenderlijst van Mijn Radio.
// Volgorde = volgorde in de lijst. De eerste zender is de standaardzender.
// Streamadressen: L.O.V.E. van de officiele livestreampagina (rtvlove.nl/livestream);
// NPO en NH uit openbare radiogidsen - bevestigd door de test op de iPhone.
// Iconen: eigen ontwerpen, geen officiele logo's.
window.MIJN_RADIO_STATIONS = Object.freeze([
  Object.freeze({
    id: "love",
    name: "L.O.V.E. Radio",
    streamUrl: "https://webstream.rtvlove.nl/live",
    icon: "icons/station-love.png"
  }),
  Object.freeze({
    id: "radio5",
    name: "NPO Radio 5",
    streamUrl: "https://icecast.omroep.nl/radio5-bb-mp3",
    icon: "icons/station-radio5.png"
  }),
  Object.freeze({
    id: "sterren",
    name: "NPO Sterren NL",
    streamUrl: "https://icecast.omroep.nl/radio2-sterrennl-mp3",
    icon: "icons/station-sterren.png"
  }),
  Object.freeze({
    id: "nh",
    name: "NH Radio",
    streamUrl: "https://ice.cr6.streamzilla.xlcdn.com:8000/sz=nhnieuws=NHRadio_mp3",
    icon: "icons/station-nh.png"
  })
]);

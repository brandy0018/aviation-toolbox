# Bestätigte Anforderungen

Eigenständige englische Offline-PWA für W, X und V auf iPad, iPhone und Desktop. Rein visuell ohne Alarme. Planning erfasst UTC-Flugdaten, Pausen und Offsets. Nur gültige Pläne sind aktivierbar. Live zeigt UTC, Countdown, Phase, Folgepilot, Zeitplan und proportionale Timeline. ETA-Änderungen schützen begonnene Pausen. Die bestätigte Rundungsänderung ist in [CALCULATIONS.md](CALCULATIONS.md) festgehalten.

# Technische Entscheidungen

Die App zeigt nur UTC-Uhrzeiten. In Live folgt der Zeitplan direkt auf die Timeline. Die ETA-Zeile steht auf schmalen Bildschirmen darunter, auf breiten unter dem Countdown. Update ETA wird bei einer gültigen, geänderten Uhrzeit aktiv. Aktive Pläne werden aus gesperrten Eingaben und der chronologischen Liste der ETA-Änderungen mit ihren UTC-Zeitpunkten rekonstruiert. Planning zeigt die ursprüngliche Berechnung. Reset und Apply Full Plan wirken sofort ohne Rückfrage. Antippen markiert den gesamten Eingabewert. Wake-up-Zeiten sind amberfarben. Die Oberfläche ist durchgehend dunkel.

Lokaler Schlüssel `aviation-toolbox:rest-calculator:state:v1`. Manifest-ID, Start und Worker-Scope sind relativ zum App-Verzeichnis. Der Worker lädt die lokale Ressourcenliste bei der Installation atomar in einen Cache mit Präfix `aviation-toolbox-rest-calculator-` und Versionsnummer. Er liefert die gespeicherte Fassung bevorzugt aus und entfernt nur ältere eigene Caches. Keine externen Laufzeitressourcen.

Einzelpausen tragen nur den Pilotbuchstaben. Bei mehreren Pausen desselben Piloten bleibt die Nummerierung erhalten. Update ETA erhält die Scrollposition.

Optionale Pilotennamen ersetzen die Positionskürzel in der Anzeige. Bei mehreren Pausen folgt die Nummer nach einem Leerzeichen. Die Zuordnung W, X, V bleibt intern bestehen. Umbenennen im gesperrten Plan verändert keine Zeiten. Ältere Pläne ohne Namen verwenden weiterhin die Kürzel.

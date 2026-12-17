# Bestätigte Anforderungen

Eigenständige englische Offline-PWA für W, X und V auf iPad, iPhone und Desktop. Rein visuell ohne Alarme. Planning erfasst UTC-Flugdaten, Pausen und Offsets. Nur gültige Pläne sind aktivierbar. Live zeigt UTC, Countdown, Phase, Folgepilot, Zeitplan und proportionale Timeline. ETA-Änderungen schützen begonnene Pausen. Die bestätigte Rundungsänderung ist in [CALCULATIONS.md](CALCULATIONS.md) festgehalten.

# Technische Entscheidungen

Die App startet mit dem heutigen UTC-Datum und leeren Uhrzeiten. Datum bei einem Start am Vortag anpassen. Hochgestellte Tagesdifferenzen beziehen sich auf ATO. Aktive Pläne werden aus gesperrten Eingaben und der chronologischen Liste der ETA-Änderungen mit ihren UTC-Zeitpunkten rekonstruiert. Planning zeigt die ursprüngliche Berechnung. Reset erfordert Bestätigung und behält den Darstellungsmodus.

Lokaler Schlüssel `aviation-toolbox:rest-calculator:state:v1`. Manifest-ID, Start und Worker-Scope sind relativ zum App-Verzeichnis. Der Worker lädt die lokale Ressourcenliste bei der Installation atomar in einen Cache mit Präfix `aviation-toolbox-rest-calculator-` und Versionsnummer. Er liefert die gespeicherte Fassung bevorzugt aus und entfernt nur ältere eigene Caches. Keine externen Laufzeitressourcen. Die Bildschirmsperre lässt sich bei Browserunterstützung temporär verhindern.

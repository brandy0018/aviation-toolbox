# Regression und Abnahme

Aus dem App-Verzeichnis die Befehle in README ausführen. Ausschliesslich synthetische Daten.

- core.test.mjs prüft die fünf Bonusfälle, Teilungen, manuelle Anpassung, alle 27 Kombinationen, lückenlose Übergänge, Offsets, Mitternacht und Fehler. Referenz 10:00–22:30, zweimal je Pilot, Dauern 200/140/140/90/90/90 Minuten mit vollständigen Weck- und Endzeiten. Um 15:00 auf 22:00 ändern, erwartet 200/140/129/84/84/83. Weitere Fälle prüfen Folgeänderung, Verlängerung, Konflikte, festes Ende und simulierte Zeitsprünge.
- browser.py prüft Worker-Scope, Manifest, Icons, fremden Cache und Speicher, HTTP 503, Offline-Neustart in neuem Tab, Berechnung, Aktivierung, ETA, Wiederherstellung, Layout, gespeicherte Entwürfe, vollständige Neuberechnung ohne Rückfrage nach ETA-Update und defekten Speicher.
- mobile.py prüft Touch-Eingaben bei 320, 375, 390 und 430 CSS-Pixeln sowie gedreht, drei Pausen pro Pilot, manuelle Dauer, Aktivierung, sichtbaren Countdown, ETA, Bearbeiten, Abbrechen, gesperrte Planung, identische Feldhöhen und Timeline unter dem Countdown.

## Manuell auf Apple-Geräten

Über HTTPS zum Home-Bildschirm hinzufügen. Offline ready abwarten, Flugmodus aktivieren und kalt starten. ATO am Vortag und ETA nach Mitternacht prüfen. Kleine Bildschirmbreite, Drehung, Tastatur, dunkle Darstellung testen. Während einer Pause sperren, nach dem Übergang öffnen und UTC mit dem Plan vergleichen. Einmal tippen und den Wert überschreiben. Reset ausführen und Standardwerte kontrollieren.

Der mobile Test prüft zusätzlich zehnstellige Namen, Nummerierung, Wiederherstellung nach Neuladen, Umbenennen nach Aktivierung und Zurücksetzen.

Fuel Calculator v1.36.0 — Last update: 17.12.2026

Neu in 1.33.0 zeigt OVERVIEW unter Total die Differenz zu MIN BLOCK vor Weight Correction und APU.

Neu in 1.32.9 zeigen BLOCK und OVERVIEW bei aktivem Override den berechneten Vergleichswert und die Differenz zum manuellen Block. Der manuelle Block bleibt für Gewichte und Grenzprüfungen massgebend.

Neu in 1.32.8 bleiben die zuletzt bearbeitete Seite der Zeit-/Fuel-Paare und die genaue HOLD-Zeit nach einem Neustart erhalten. Bei alten Wertepaaren mit unbekannter Quelle nach einem Flusswechsel Zeit oder Fuel erneut eingeben.

Neu in 1.32.7 wird der OFP-Entwurf vor der gemeinsamen Übernahme vollständig geprüft. Antippen eines Altwerts kopiert ihn nach Neu. Leere Felder löschen nach Bestätigung den bisherigen Wert.

Neu in 1.32.6 erscheint «—» bei fehlenden Berechnungsgrundlagen. Explizite 0 kg bei ALTN bleiben gültig.

Neu in 1.32.5 sind die Speicherung ab Erststart und die Berücksichtigung von Taxi Fuel beim LZFW.

Seit 1.32.4: OFP-Screenshots direkt aus der Zwischenablage importieren (Button 📋 Einfügen oder Paste-Ereignis). Die vorhandene Bildauswahl bleibt erhalten. Die Clipboard API benötigt HTTPS und Browserfreigabe; iOS-Unterstützung hängt von Safari-Version und Zwischenablageformat ab.

## Installation ab 1.36.0

Nach Veröffentlichung [Fuel Calculator](https://brandy0018.github.io/aviation-toolbox/fuel-calculator/) in Safari öffnen und neu zum Homescreen hinzufügen. Alte Fenster vorher schliessen und bisheriges Homescreen-Icon entfernen. Eingaben aus der alten Installation werden nicht übernommen.

Beim Start unter dem Zielpfad meldet die App die alte Registrierung mit Scope /fuel-calculator/ und Skript /fuel-calculator/sw.js im selben Browser-Speicherbereich ab. Der alte Cache wird nicht benötigt. Fremde Caches bleiben erhalten. Getrennte Installationen separat entfernen.

Einmal online vollständig laden, anschliessend im Flugmodus neu starten und OCR mit einem synthetischen Bild prüfen. Das FC-Icon ist vorläufig.

## Entwicklung

Im Verzeichnis _tests mit npm ci und npm test prüfen. Chromium muss unter /usr/bin/chromium, über CHROMIUM_PATH oder als Playwright-Browser verfügbar sein.

LocalStorage verwendet aviation-toolbox:fuel-calculator:state:v1. Der Sprachdaten-Cache von Tesseract verwendet aviation-toolbox:fuel-calculator:ocr:v1 als Schlüsselpräfix. Bei jeder App-Version den Service-Worker-Cache mitversionieren. Alle lokalen OCR-Dateien müssen im Precache bleiben.

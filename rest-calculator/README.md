# Rest Calculator 1.2.0

Eigenständige Offline-PWA für drei Piloten. Nur visuelle Planung, keine Alarme und keine flugbetriebliche oder regulatorische Bewertung.

Im Repository-Stamm `python3 -m http.server 8000 --bind 127.0.0.1` starten und [lokal öffnen](http://127.0.0.1:8000/rest-calculator/). Für die geplante [Installationsadresse](https://brandy0018.github.io/aviation-toolbox/rest-calculator/) ist eine separate Veröffentlichung erforderlich. In Safari über Teilen zum Home-Bildschirm hinzufügen. In der installierten App einmal online starten, „Offline ready“ abwarten und Offline-Start prüfen.

UTC als HHMM oder HH:MM eingeben, Pausenanzahl und Offsets einstellen. Bei drei Pausen sind die zweite und dritte frei wählbar. Änderungen der Anzahl setzen die Aufteilung dieses Piloten zurück. Activate Rest Plan öffnet Live. Planning zeigt danach den ursprünglichen Plan schreibgeschützt. Update ETA verwendet die erste passende UTC-Zeit nach ATO. Reset löscht sofort die Flugplanung im aktuellen Browserprofil.

Im App-Verzeichnis mit aktuellem Node und Python mit Playwright und Chromium im PATH testen:

```sh
node --test _tests/core.test.mjs
python3 _tests/browser.py
```

Siehe [Anforderungen](docs/REQUIREMENTS.md), [Berechnung](docs/CALCULATIONS.md), [Tests](docs/TEST-CASES.md) und [Grenzen](docs/KNOWN-ISSUES.md).

Für die mobile Touch-Prüfung zusätzlich `python3 _tests/mobile.py` ausführen.

Edit Plan öffnet einen separat gespeicherten Entwurf mit aktueller ETA. Live zeigt weiterhin den aktiven Plan. Resume Edit setzt die Bearbeitung fort. Cancel Edit verwirft den Entwurf. Apply Full Plan ersetzt sofort den gesamten Plan ab ATO. Bei geänderter Flugzeit gelten zunächst die Standardaufteilungen. Update ETA in Live schützt weiterhin begonnene Pausen.

In Planning die farbige Pilotenposition antippen, bis zu zehn Zeichen eingeben und Save wählen. Clear und Save stellen das Kürzel wieder her. Namen bleiben lokal beim Plan gespeichert und werden mit Reset gelöscht.

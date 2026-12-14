# OFP-Import und lokale OCR

## Bestätigte Entscheidungsregeln O01–O04

1. Bei zwei Fuelberechnungen MIN BLOCK vergleichen. Links 80’000 und rechts 85’000 bedeutet rechts. Bei Gleichstand gewinnt links. Taxi, Trip Fuel, Trip Time, ALTN, FINAL RES und MIN BLOCK müssen aus derselben gewählten Berechnung stammen. Keine fehlenden Werte aus der anderen Spalte ergänzen.
2. ALTN EDDF 2500 ergibt 2’500 kg. NOALTN 1579 und NO ALTN 1579 ergeben jeweils **0 kg Alternate Fuel**. Das gilt unabhängig von der Kompensationsmenge. Der Anwender deckt sie über seine eigene Planung ab. Keine automatische Addition zu irgendeiner Fuelposition. Der gegenteilige Quellcodekommentar ist überholt (R05).
3. EZFW anhand TOW − TOF gegenprüfen und Abweichungen zur Prüfung markieren. RTOW bleibt manuell. TOW aus dem OFP ist kein Ersatz für RTOW.
4. Bildimport aus Mediathek, Kamera, Datei und Zwischenablage, Zoom, Feldsprünge, Diagnose und manuelle Prüfung mit Bestätigung erhalten. OCR muss vollständig lokal und offline funktionieren. Keine Übertragung der Daten an externe Dienste.

## RLS seit 1.33.2

Fehlt die RLS nach beiden bisherigen Durchläufen, sucht die App im oberen Bildbereich nach einer schmalen, eingerahmten Textzeile. Sie liest deren Mitte vergrössert als einzelne Zeile. Nur das Feld RLS kann daraus ergänzt werden. Die bestehende Prüfung auf RLS mit ein bis drei Ziffern bleibt erhalten. Der zusätzliche Rohtext steht unter FRAMED HEADER in der lokalen Diagnose.

Seit 1.33.4 sucht die App bei weiterhin fehlender RLS zusätzlich nach einer Textzeile ohne durchgehenden Rahmen. Die Diagnose enthält die App-Version und zeigt unter FRAMED HEADER und TEXT HEADER für jeden versuchten Schritt den erkannten Text oder den Grund für ein leeres Ergebnis.

## Ist – Verarbeitung in 1.32.4

[Parser](https://github.com/brandy0018/fuel-calculator/blob/5d83f830d4b7098aba4babdd3d81aef04418f077/index.html#L1275-L1385) und [Prüfung und Import](https://github.com/brandy0018/fuel-calculator/blob/5d83f830d4b7098aba4babdd3d81aef04418f077/index.html#L1444-L1675). Statische Analyse ohne unabhängige Messung der Erkennungsqualität.

- Bilddateiauswahl einschliesslich geräteabhängiger Kameraoption, Clipboard-Button oder Paste im geöffneten Dialog. Direktes Lesen hängt von HTTPS, Browserfreigabe und Bildformat ab.
- Tesseract.js lädt bei Bedarf lokale Worker-, Core- und englische Sprachdateien aus ocr/. Vollbild zuerst. Bei fehlender RLS die oberen 22 % dreifach vergrössern. Bei fehlender EZFW oder fehlender rechnerischer Gegenprobe links oben 55 % Breite und 58 % Höhe dreifach vergrössern. Gewichtstext mit dem Vollbildtext zusammen auswerten. Worker anschliessend beenden.
- Grossschreibung, Bereinigung von Apostrophen und Leerraum, zeilenweise reguläre Ausdrücke. Einzelplan überwiegend aus BASIC bis FUEL COST, OPTIONAL DEST ALTN, NEXT LEG oder CMD. Doppelplansuche ab TAXI mit MIN BLOCK innerhalb der folgenden elf Zeilen.
- Zwei MIN-BLOCK-Treffer in derselben OCR-Zeile aktivieren die Doppelplanlogik. Pro Feld zählt die Trefferreihenfolge in der ersten passenden Zeile. **Referenzverhalten v1.32.4** · Werden bei zwei erkannten Fuelberechnungen für ein Feld weniger als zwei Treffer gefunden, bleibt das betreffende Importfeld leer. Geometrische Spalten werden nicht verifiziert. ALTN NIL, NONE oder 0 kann im Einzelplan als null erkannt werden. NIL neben einer Zahl ist im Doppelplan problematisch (R04).
- ZFW-Label toleriert z. B. EZFW, ZEW, 2FW und Zwischenräume. Bei Gewichten werden O zu 0, I/L zu 1, S zu 5 und B zu 8. Bei plausibler Differenz und abweichendem direktem ZFW wird TOW − TOF mit Warnung vorgeschlagen. Ohne direktes ZFW bleibt das Feld grundsätzlich leer. Ohne Gegenprobe erhält ein vorhandener Wert ein Fragezeichen.

## Ist – Plausibilität und Übernahme in 1.32.4

Die Grenzen sind implementierte Heuristiken ohne unabhängige fachliche Validierung. Bereiche einschliesslich beider Endpunkte.

| Feld | Bereich oder Bedingung |
|---|---|
| RLS | 1–3 Ziffern, auch 0 |
| EZFW | 100’000–239’950 kg und Übereinstimmung mit TOW − TOF |
| TOW / TOF für Gegenprobe | 200’000–400’000 kg / 10’000–180’000 kg |
| Taxi / Final Reserve | je 100–10’000 kg |
| Trip Fuel / MIN BLOCK | je 1’000–154’229 kg, MIN BLOCK mindestens Trip Fuel |
| ALTN | 0–30’000 kg |
| Trip Time | Stunden 0–24, Minuten 0–59, damit auch 24:59 |

Die Tabelle zeigt Altwert, Differenz, editierbaren Neuwert, Zoom und Status. ✓ bedeutet erkannt, ? prüfbedürftig, ✕ fehlt. Manuelle Änderungen und alle gefüllten Felder bei gerundeter Vollbildkonfidenz unter 80 % erhalten ?. Diagnose mit Rohtext, Ausschnitten, Spaltenwahl und Gewichtsprüfung ist kopierbar.

Erst Bestätigung schreibt Werte. Formatprüfungen sperren einzelne Eingaben, die Plausibilitätsmarkierungen allein verhindern eine Übernahme nicht. Leere Felder behalten alte Werte. Ein späterer Formatfehler kann frühere Felder bereits verändert haben. [R02, R03, R09 und offene Umsetzungsdetails](KNOWN-ISSUES.md) beachten.

## Q03 · Atomare Übernahme ab 1.32.7

1. Importentwurf und bestehende Referenzwerte getrennt halten. Alt, Delta, Neu, Status, Bildzoom, feldbezogener Zoom und Diagnose bleiben erhalten.
2. Fehlende Treffer bleiben im Entwurf leer. Altwerte sind in Alt sichtbar und dürfen nur durch bewusste manuelle Auswahl übernommen werden. Keine automatische Ergänzung. NOALTN und NO ALTN liefern ausdrücklich 0 kg.
3. Problematische Werte überprüfen oder korrigieren. Ungewöhnliche, fachlich gültige Werte erfordern ausdrückliche Bestätigung. Zwingend ungültige Werte blockieren die gesamte Übernahme.
4. Nach vollständiger Prüfung und Bestätigung alle Importfelder atomar übernehmen. Bei Abbruch oder ungültigem Import bleibt die gesamte bisherige REFERENCE unverändert. Bei erfolgreicher Übernahme bleiben zulässige Lücken ohne bewusste Auswahl fehlend (Q02). RTOW wird in keinem Fall überschrieben.

### Freigegebene Prüfregeln

- Alle acht Felder sind optional. Ein vollständig leerer Entwurf ist gesperrt. Antippen eines Altwerts kopiert ihn sichtbar nach Neu. Bestätigte Lücken löschen frühere Werte, auch RLS.
- **✕ Sperre** bei negativen Werten, ungültigem Format (RLS 1–3 Ziffern, kg 1–6 Ziffern, Zeit H:MM oder HH:MM mit Minuten 00–59), TRIP TIME 00:00, TRIP FUEL oder FINAL RESERVE 0 kg, EZFW über 239’950 kg, TRIP FUEL oder MIN BLOCK über 154’229 kg sowie MIN BLOCK unter einem vorhandenen TRIP FUEL.
- **? Sammelbestätigung** für Lücken, sonstige Abweichungen von der obigen Bereichstabelle, fehlende oder abweichende EZFW-Gegenprobe und gerundete Vollbildkonfidenz unter 80 %. Jede Änderung einschliesslich Altwertwahl setzt die Bestätigung zurück.
- **✓ Plausibel** auch nach manueller Korrektur, sofern keine Warnung verbleibt. Vor dem Schreiben wird der gesamte aktuelle Entwurf erneut geprüft.

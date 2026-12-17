# Weg zur Aviation Toolbox

**Bestätigte Reihenfolge** · Der Fuel Calculator wird das erste Fachmodul. Die Migration auf ein eigenes Pages-Unterverzeichnis mit Neuinstallation ist für 1.36.0 freigegeben. Die interne Modularisierung bleibt zurückgestellt. Keine sofortige Neuentwicklung. Die Phasen beschreiben spätere Aufträge. Die fachlichen Anforderungen einschliesslich Q01–Q05 sind verbindlich abzudecken. Die Nachweise, konkreten Prüffälle und synthetischen Testdaten sind Vorschläge.

| Phase | Ziel | Vorgeschlagener Nachweis |
|---|---|---|
| 1 · Referenz sichern | [1.32.4](BASELINE-v1.32.4.md), Bedienabläufe, Berechnungen und OFP-Regeln festhalten | Projektinhaber prüft Dokumentation und rechnerische Beispiele. Abweichungen zwischen Ist und Soll bleiben identifizierbar. |
| 2 · Regressionstests | Bestehende Oberfläche und window.OFPParser.parse vor Umbauten absichern | Reproduzierbare Läufe über Codex und GitHub, getrennte Ergebnisse für bestehendes Verhalten und bestätigte Anforderungen |
| 3 · Fehler gezielt beheben | [Risiken](KNOWN-ISSUES.md) reproduzieren, offene Umsetzungsdetails abstimmen und beschlossene Korrekturen sowie neue Funktionen separat bearbeiten | Pro Korrektur nachvollziehbarer Vorher-Nachher-Vergleich und Versionspflege gemäss [AGENTS.md](../AGENTS.md) |
| 4 · Modularisieren | Erst nach ausreichender Abdeckung Berechnung, Oberfläche, OFP und Speicherung schrittweise trennen | Gleiche freigegebene Ergebnisse und Bedienabläufe nach jedem Schritt, Daten und Offline-Betrieb bleiben erhalten |
| 5 · Erweitern | Weitere Aviation Tools als eigenständige Module ergänzen | Gemeinsame Dienste nur bei konkretem Bedarf einführen und Auswirkungen auf das erste Modul prüfen |

## Regeln für Testfälle und Daten

Fachlich gleichwertige und ergänzende Testfälle sind zulässig. Die verbindliche Testabdeckung darf dadurch nicht reduziert werden. Keine vertraulichen OFP-Dokumente oder realen Flugdaten als öffentlich zugängliche Testdaten verwenden. Die [Regressionstestpflichten](../AGENTS.md) gelten für alle Anwendungsänderungen.

## Vorschlag zur Beurteilung der Testabdeckung

- **F01–F05** · Referenzbeispiel, Grenzwerte, Rundungen, ALTN-Wechsel, Override, Eingabeformate, Warnungen, Briefing und Reset abdecken.
- **O01–O04** · Synthetische Rohtexte und datenschutzkonforme, vollständig synthetische Bildbeispiele getrennt prüfen. Beide Spaltenrichtungen, Gleichstand, NOALTN, ICAO, NIL, fehlende Werte, EZFW-Konflikt, RTOW-Erhalt und Bestätigung einbeziehen.
- **P02–P04** · Erststart, Speicherung, Reload, Update mit Altbestand und Start ohne Netz einschliesslich erstmaliger OCR nach vollständiger Installation prüfen. Safari auf iPad und iPhone, Chrome, Edge und installierte PWA einbeziehen. Geräteprüfungen separat von simulierten Browserläufen ausweisen.
- Vor Phase 4 die Abdeckung mit den bestätigten Anforderungen abgleichen. Bekannte Abweichungen ausdrücklich kennzeichnen. Ein bisheriges Fehlverhalten allein definiert keinen fachlichen Sollwert.

## Anforderungen an spätere Regressionstests

Q01–Q05 sind fachlich entschieden. In Phase 2 das Verhalten der Referenz separat erfassen und bekannte Abweichungen vom Soll explizit ausweisen. In Phase 3 nach jeder Umsetzung die zugehörigen Sollfälle und die unveränderten Funktionen prüfen. Keine dieser Prüfungen ist hier implementiert.

| Verbindliche Anforderung und Risikobezug | Vorgeschlagenes Szenario mit abgeleitetem Ergebnis |
|---|---|
| Q01 / R12 | Synthetisches Beispiel in kg mit RTOW 330’000, Block 100’000, Taxi 1’000. Ist-LZFW 230’000, Soll 231’000. Bei EZFW 231’000 ist ETOW 330’000. Zusätzlich MZFW als bindende Grenze, Taxi 0, RTOW über MTOW und fehlendes RTOW prüfen. |
| Q02 / R07, R10 | Jeden Eingang der [Abhängigkeitstabelle](CALCULATIONS.md) einzeln aus einem vollständigen Datensatz entfernen und wieder einsetzen. «—» bis zum letzten abhängigen Wert, keine alten Resultate, unabhängige Werte weiterhin verfügbar. RTOW-Ausnahme, fehlendes ALTN gegenüber expliziten 0 kg und NOALTN sowie zulässige Nullwerte separat prüfen. |
| Q03 / R02, R03, R09 | Bestehende REFERENCE vor und nach Abbruch sowie ungültigem letzten Feld vollständig vergleichen. Keine Teiländerung. Erfolgreicher Import mit zulässiger Lücke einmal ohne und einmal mit bewusster Altwertwahl. Problemwert korrigieren, gültige Ausnahme ausdrücklich bestätigen, ungültigen Datensatz sperren. RTOW, NOALTN, Delta, Status und Zoom prüfen. Konkrete Fälle gemäss abgestimmten Regeln festlegen. |
| Q04 / R06, R14 | Abweichende Normal- und Override-Werte einsetzen. RF, Additions, WC, OVERVIEW, Gewichte und beide Blockgrenzen gegen aktive Quellen prüfen. Bei Vergleichsblock 80’000 und manuellen 81’000, 80’000, 79’000 kg ergeben sich +1’000, 0, −1’000 kg. Manueller Block bleibt unverändert. Fehlende Komponenten, Rückwechsel und Reload einbeziehen. |
| Q05 A / R13, R26 | Bei q von 100 auf 120 kg/min bleiben führende 5 min konstant und ergeben 600 kg. Führende 600 kg bleiben dagegen konstant und ergeben statt 6 nun 5 min. Beide Richtungen für OVRD Additions und RT/RF mit jeweils passendem Fluss prüfen, auch nach Reload und mit Altbestand. |
| Q05 B / R17 | Nicht ganzzahlige HOLD-Zeiten wiederholt zwischen A und B wechseln. Ungerundete Ergebnisse bei gleichem Modus vergleichen, keine Drift. Ganze kg und Minuten nur für die Anzeige, manuelle Änderung als neue Grundlage. Automatik einschliesslich Gleichstand und manuelle B-Auswahl prüfen. |

## Vorschläge für später

Native JavaScript-Module, getrennte Flugzeugprofile, gemeinsam nutzbarer OFP-Import und eindeutig der Toolbox zugeordnete Caches sind mögliche Bausteine. Auswahl weiterer Tools und technische Umsetzung sind offen. Jede produktive Veröffentlichung erfordert eine ausdrückliche Freigabe.

**Aktueller Umfang** · Dokumentation zur Prüfung. Tests, Korrekturen und Umbauten stehen aus.

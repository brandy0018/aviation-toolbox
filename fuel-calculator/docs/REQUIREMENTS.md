# Bestätigte Anforderungen der Aviation Toolbox

Der Projektinhaber hat die folgenden Vorgaben bestätigt. Die IDs dienen der Zuordnung späterer Prüfungen. Die Anforderungen allein belegen weder vollständige Umsetzung noch flugbetriebliche Zulassung.

| Kennzeichnung | Bedeutung |
|---|---|
| Bestätigt | Verbindliche Vorgabe des Projektinhabers |
| Ist | Verhalten im Quellcode von 1.32.4 |
| Verdacht | Mögliches Fehlverhalten oder Risiko, dessen Auswirkung zu prüfen ist |
| Bestätigter Fehler | Abweichung vom Projektinhaber ausdrücklich als Fehler bestätigt |
| Soll | Verbindlich für die spätere Umsetzung |
| Neue Funktion | Zusätzlich geforderte Funktion ohne Entsprechung in der Referenz |
| Offen | Detail vor Umsetzung abzustimmen |
| Vorschlag | Möglichkeit für später, ohne Implementierungsauftrag |
| Annahme | Explizit gesetzte Voraussetzung ohne unabhängigen Nachweis |

## Betrieb und Projektführung

- **P01** Der Fuel Calculator unterstützt die Planung. Zugelassene flugbetriebliche Planungssysteme und die eigenständige Überprüfung der Ergebnisse bleiben erforderlich.
- **P02** Ohne Serverlogik, externe Laufzeit-CDNs oder Übertragung von OFP-Bildern und Flugdaten an externe Dienste arbeiten. Nach vollständiger Installation müssen Start, Eingabe, Berechnung, Import und OCR auch ohne Netz funktionieren.
- **P03** Safari auf iPad und iPhone, Chrome, Edge und die installierte PWA unterstützen. Bestehende LocalStorage-Daten möglichst über Updates hinweg erhalten.
- **P04** GitHub Pages unter `/aviation-toolbox/fuel-calculator/`. Einmalige Neuinstallation ohne Datenübernahme für 1.36.0. Entwicklung über Codex und GitHub ohne lokalen Computer ermöglichen. Framework und Backend bedürfen vorheriger Zustimmung.
- **P05** [Arbeits- und Versionsregeln](../AGENTS.md) einhalten. Für den Fuel Calculator gilt die dort dokumentierte Dauerfreigabe des Projektinhabers nach bestandenen Prüfungen.
- **P06** Fuel Calculator als erstes Fachmodul erhalten. Weitere Tools später modular ergänzen. Keine sofortige Neuentwicklung. [Phasenfolge](ROADMAP.md) beachten.

## Fuel Calculator

- **F01** Sämtliche bestehenden Funktionen sowie [Formeln, Flugzeugkonstanten, Grenzwerte und Annahmen](CALCULATIONS.md) erhalten, soweit Q01–Q05 keine gezielte Änderung vorgeben.
- **F02** Beide Remaining-Fuel-Optionen mit gegenseitig ausschliessenden Checkboxen, Zeit- und Fuelumrechnung, Additions, Block, Override, Overview und Mass & Performance erhalten.
- **F03** Vier einzeln aufklappbare Hauptbereiche. FUEL COMPONENTS bündelt REMAINING FUEL, TRIP & ADDITIONS und BLOCK. Beide RF-Optionen stehen nebeneinander. Selected öffnet die Details. Briefing öffnet nur Overview und Mass & Performance.
- **F04** Reset setzt Eingaben sichtbar zurück, schliesst alle Hauptbereiche und lässt das geschlossene REFERENCE-Fenster einmal aufleuchten. Den entfernten TEST-Button nicht in die produktive Oberfläche zurückbringen.
- **F05** Schweizer Zahlenformat, bestehendes Eingabekonzept für kg, dezimale Tonnen und Zeiten sowie Release-Steuerung bewahren.

## OFP-Import

- **O01** Bei zwei Fuelberechnungen die vollständige Spalte mit höherem MIN BLOCK übernehmen. Bei Gleichstand links wählen. Nie Werte beider Spalten mischen.
- **O02** ALTN mit ICAO-Code liefert den zugehörigen Zahlenwert. NOALTN und NO ALTN ergeben stets 0 kg Alternate Fuel. Der Anwender deckt Kompensationsfuel selbst ab. Keine automatische Zuordnung zu anderen Positionen.
- **O03** EZFW mit TOW minus TOF gegenprüfen. Abweichungen als überprüfungsbedürftig kennzeichnen. RTOW bleibt manuell und wird beim Import nie überschrieben.
- **O04** Mediathek, Kamera, Datei und Zwischenablage erhalten. Bildzoom, feldbezogenen Zoom, OCR-Diagnose, manuelle Kontrolle, Korrektur und ausdrückliche Bestätigung vor Übernahme ermöglichen.

[Ist-Verhalten des Imports](OFP-OCR.md) und [offene Umsetzungsdetails](KNOWN-ISSUES.md) getrennt nachführen.

## Q01–Q05 · Fachlich entschieden

- **Q01 · R12 behoben in 1.32.5.** LZFW = min(MZFW, RTOW_effective − BlockFuel + TaxiFuel). MTOW-Begrenzung und ETOW bleiben erhalten.
- **Q02 · Umgesetzt in 1.32.6.** Fehlend, explizit null und berechenbar unterscheiden. Abhängigkeiten bis zum Endergebnis berücksichtigen, fehlende Ergebnisse mit «—» darstellen. Die [Abhängigkeitsregeln](CALCULATIONS.md) sind verbindlich.
- **Q03 · Umgesetzt in 1.32.7.** [Atomarer OCR-Import](OFP-OCR.md) mit bewusster Altwertübernahme, Prüfung und Bestätigung. RTOW bleibt unangetastet.
- **Q04 · Umgesetzt in 1.32.9.** Manueller Block und manuelle Komponenten führen im OVRD-Modus. Nur aktive Werte anzeigen. **Neue Funktion** ist die reine Differenzanzeige OVRD Block − Calculated Block ohne Rückwirkung.
- **Q05 · Umgesetzt in 1.32.8.** Letzte manuelle Eingabe je Wertepaar erhalten und lokal speichern. Bei Optionswechseln volle interne Genauigkeit wahren. [Details zu Berechnung und Anzeige](CALCULATIONS.md).

Die Entscheidungen stammen vom Projektinhaber. Sie sind keine unabhängige flugbetriebliche Validierung. Für die Umsetzung gelten die [offenen Details](KNOWN-ISSUES.md) und die [Regressionsanforderungen](ROADMAP.md).

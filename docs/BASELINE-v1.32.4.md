# Fuel Calculator 1.32.4 – unveränderlicher Referenzstand

**Bestätigt** · Praktisch erprobter Ausgangspunkt für das erste Fachmodul der Aviation Toolbox. Die Referenz dokumentiert auch bekannte Schwächen. Sie ist keine unabhängige Prüfung anhand von Boeing- oder Operator-Unterlagen.

| Merkmal | Stand am 14.11.2026 |
|---|---|
| Repository | brandy0018/fuel-calculator, main |
| Referenz | [5d83f830d4b7098aba4babdd3d81aef04418f077](https://github.com/brandy0018/fuel-calculator/tree/5d83f830d4b7098aba4babdd3d81aef04418f077) |
| Anzeige, APP_VERSION, README | 1.32.4 |
| Cache | fuelcalc-v1.32.4 |
| LocalStorage | fuelcalc-state-v1.31.5, bewusst versionsübergreifend |
| GitHub Pages | [Build und Deployment erfolgreich](https://github.com/brandy0018/fuel-calculator/actions/runs/43575767460) |
| Erwartete Adresse | https://brandy0018.github.io/fuel-calculator/ nach Pages-Schema, Live-Inhalt nicht separat geprüft |

## Ist – Aufbau und Bedienablauf

- README.md beschreibt das Update. index.html enthält HTML, responsive CSS-Regeln, Vanilla JavaScript, DOM-gebundene Berechnungen, Speicherung und OFP-Import. Kein eigener Build, kein Backend und keine automatisierten Tests im Referenzbaum.
- manifest.webmanifest startet relativ mit Scope und Start-URL ./ im Standalone-Modus. sw.js verwaltet die Offline-Kopie. ocr/ enthält 18 Dateien mit rund 40 MB, darunter Worker, englische Sprachdaten und WebAssembly-Varianten.
- Start mit geschlossenen Bereichen. RLS über Pfeile ab 1 ändern. Manuelle Eingaben oder [OFP-Import](OFP-OCR.md) liefern REFERENCE. REMAINING FUEL, TRIP & ADDITIONS und BLOCK aktualisieren die [Berechnung](CALCULATIONS.md). OVERVIEW und MASS & PERFORMANCE bilden die Briefing-Ansicht. Alle Bereiche lassen sich einzeln oder gemeinsam umschalten.
- Reset entfernt den gespeicherten Zustand, leert Eingaben, setzt RLS 1 und Automatik, beendet Override, signalisiert den Reset visuell und öffnet nur REFERENCE. Die interne Funktion loadTestValues hat keinen produktiven Button.
- LocalStorage speichert Referenzwerte, RLS, Zeiten, Additions, Block, Override-Werte, Modi und führende Eingabefelder als JSON. Beim Laden werden Werte wiederhergestellt und neu berechnet. Bild und OCR-Rohtext gehören nicht zu diesem Datensatz. Speicherfehler können unbemerkt bleiben (R01).

## Ist – Offline-Lebenszyklus

Installation über cache.addAll für Startpfad, index.html, Manifest und alle OCR-Dateien. skipWaiting und clients.claim beschleunigen die Übernahme. Aktivierung löscht alle abweichenden Cache-Namen desselben Origins. Navigation versucht zuerst das Netz und greift bei Netzwerkfehler auf index.html zurück. Andere GET-Anfragen bevorzugen den Cache und aktualisieren im Hintergrund.

## Abgrenzung zu den späteren Entscheidungen

**Ist 1.32.4** · LZFW zieht den gesamten Block ohne Taxi-Gutschrift ab (bestätigter Fehler R12). Leere Zahlenfelder werden häufig als 0 verarbeitet. Der Import schreibt zeilenweise und lässt leere Felder auf dem alten Stand. Override verwendet den manuellen Block, die Übersicht enthält teils Normalwerte und eine Blockdifferenz fehlt. Bei normalem Extra wird die führende Seite nicht gespeichert. OVRD speichert Quellen im Zustandsmodell. Beim HOLD-Wechsel können gerundete Minuten wieder in die Rechnung eingehen.

[Q01–Q05](REQUIREMENTS.md) beschreiben das spätere Soll. Sie ändern diesen historischen Stand nicht.

## Aussagegrenzen

Statische Bestandsaufnahme vom 13.12.2026. Kein Nachweis durch reale OFPs, Geräte-, Offline- oder Browserläufe. [Risiken](KNOWN-ISSUES.md) sind separat bewertet. Künftige Änderungen im [Changelog](../CHANGELOG.md) nachführen und diese Referenz als historischen Vergleich erhalten.

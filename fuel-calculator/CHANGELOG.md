# Änderungsprotokoll

## Unveröffentlicht

### 1.36.0 · 17.12.2026

- Eigenständige Toolbox-PWA mit neuem Installationspfad und vorläufigen FC-Icons. Neuinstallation ohne Übernahme alter Eingaben.
- Alte Fuel-Registrierung gezielt abmelden, Speicher und Caches trennen, Offline-Kopie bei HTTP-Fehlern schützen.
- Regressionstests auf den neuen Pfad umgestellt und um Update-, Isolations- und Offline-Prüfungen erweitert. Rechenregeln unverändert.

### 1.35.3 · 14.12.2026

- OFP-Prüfung auf schmalen Displays pro Feld gruppiert. Altwert, Differenz, Eingabe, Zoom und Status bleiben zusammen sichtbar.

### 1.35.2 · 14.12.2026

- Expand All / Collapse All entfernt und die Höhe der Kopfzeilenbuttons und des RLS-Felds vereinheitlicht.

### 1.35.1 · 14.12.2026

- Reset schliesst alle Fenster. REFERENCE leuchtet zur Bestätigung einmal blau auf.

### 1.35.0 · 14.12.2026

- FUEL COMPONENTS fasst REMAINING FUEL, TRIP & ADDITIONS und BLOCK zusammen. Beide RF-Optionen stehen auch auf dem iPhone nebeneinander. Die Zeile Selected zeigt auf Wunsch die beiden Vergleichsrechnungen.

### 1.34.0 · 14.12.2026

- DeIce in BLOCK und OVERVIEW nach APU ergänzt. Der Zuschlag erhöht den berechneten Block ohne Einfluss auf Weight Correction oder Taxi Fuel.

### 1.33.5 · 14.12.2026

- OVERVIEW unterstreicht nur den Block-Fuel-Zahlenwert doppelt und zeigt die High-Speed-Zeitersparnis mit Minuszeichen. LZFW und RTOW erscheinen in MASS & PERFORMANCE kleiner und ohne Fettschrift.

### 1.33.4 · 14.12.2026

- Zusätzliche lokale RLS-Erkennung bei schwachen Rahmenlinien. Die OCR-Diagnose zeigt die Version und die Ergebnisse der einzelnen Kopfzeilenversuche.

### 1.33.3 · 14.12.2026

- OVERVIEW und Briefing heben die Block-Fuel-Zeile mit Fettschrift und doppelter Unterstreichung hervor.

### 1.33.2 · 14.12.2026

- Bleibt RLS nach Vollbild- und Header-OCR leer, liest die lokale OCR eine erkannte eingerahmte Kopfzeile separat.

### 1.33.1 · 14.12.2026

- OVERVIEW zeigt bei ALTN = 0 kg neben der Klammer «No ALTN planned» anstelle der Minutenangabe.

### 1.33.0 · 14.12.2026

- Dezente Anzeige von Total − MIN BLOCK in OVERVIEW und Briefing, auch im Override. Die Berechnungen bleiben unverändert.

### 1.32.9 · 14.12.2026

- Q04 · OVERVIEW und Briefing verwenden im Override manuelles RF und Additions. BLOCK und OVERVIEW zeigen Calculated Block einschliesslich APU sowie Δ Block. Eingabesperren gelten auch nach einem Neustart.

### 1.32.8 · 14.12.2026

- Q05 A · Extra, OVRD Additions und OVRD RT/RF behalten die letzte manuelle Eingabe bei Flusswechsel und Neustart. Alte Wertepaare ohne eindeutige Quelle bleiben bei geändertem oder fehlendem Fluss bis zur Bearbeitung aus der Rechnung ausgeschlossen.
- Q05 B · HOLD-Zeiten bleiben beim Optionswechsel und nach einem Neustart intern ungerundet.

### 1.32.7 · 13.12.2026

- Q03 · OFP-Entwurf vor der Übernahme vollständig prüfen. Fehler sperren den gesamten Import. Warnungen und Lücken erfordern eine Sammelbestätigung. Altwerte lassen sich einzeln übernehmen. RTOW bleibt unverändert.

### 1.32.6 · 13.12.2026

- Q02 · Fehlende Referenzwerte sperren abhängige Ergebnisse und Prüfungen. Unabhängige Werte, zulässige Nullwerte und die MTOW-Ersatzregel bleiben erhalten.
- Ohne ALTN erfordert Option A eine bewusste Auswahl. Fehlende Override-Komponenten und Extra-Altdaten ohne eindeutige Quelle bei fehlendem Trip-Fluss liefern keine abhängigen Summen.

### 1.32.5 · 13.12.2026

- R01 · Override-Quelle beim Start initialisiert. Speichern, Wiederherstellen und erster Override-Zugriff funktionieren ohne Reset. Speicherschlüssel und JSON-Format bleiben gleich.
- R12/Q01 · LZFW berücksichtigt Taxi Fuel bei berechnetem und manuellem Block. RTOW-Begrenzung und MTOW-Ersatz bleiben unverändert.

### Dokumentation · 13.12.2026

Arbeitsregeln, Anforderungen, Referenzstand, Berechnungen, OFP-Import, Risikoregister und Entwicklungsplan für die Aviation Toolbox dokumentiert. Keine Änderung der Anwendung oder ihrer Versionsnummer.

Q01–Q05 als fachlich entschieden erfasst. LZFW-Fehler R12, Regeln für fehlende Eingaben, atomaren OFP-Import, Override einschliesslich neuer Differenzanzeige sowie Synchronisierung und Rundung dokumentiert. Spätere Regressionen spezifiziert. Keine dieser Änderungen ist implementiert.

Redaktionelle Überarbeitung QA-01 bis QA-09. Testpflichten, Baseline-Schutz und Pflege der Risiko-IDs festgehalten. Referenzverhalten bei Nullwerten, APU-Zeiten und Doppelplänen präzisiert. Geltungsbereich von Q05, offene Zusammensetzung des OVRD-Vergleichsblocks und Umgang mit Testdaten klargestellt. Q01–Q05 bleiben fachlich unverändert.

## [1.32.4](https://github.com/brandy0018/fuel-calculator/commit/5d83f830d4b7098aba4babdd3d81aef04418f077) · 14.11.2026

### Hinzugefügt

OFP-Screenshots über „Einfügen“ oder ein Paste-Ereignis importieren. Bildauswahl bleibt verfügbar. Direktes Lesen der Zwischenablage erfordert HTTPS und Browserfreigabe. Auf iOS hängen die Möglichkeiten von Safari-Version und Bildformat ab.

Historischer Eintrag aus dem README des [Referenzstands](docs/BASELINE-v1.32.4.md) rekonstruiert. Frühere Versionen sind hier nicht aufgearbeitet.

# Risikoregister und fachliche Entscheidungen

Stand 13.12.2026 für [1.32.4](BASELINE-v1.32.4.md). IDs aus der Bestandsaufnahme bleiben stabil. **Ist** bezeichnet statisch erkennbare Eigenschaften. **Verdacht** bezeichnet eine mögliche Auswirkung oder einen vermuteten Fehler. Kein Eintrag belegt einen Vorfall im Flugbetrieb oder erteilt eine Änderungsfreigabe.

## Pflege des Registers

Bestehende Risiko-IDs niemals wiederverwenden oder nachträglich umdeuten. Neue Risiken erhalten fortlaufende IDs ab R27. Behobene Probleme mit ihrer ursprünglichen Beschreibung historisch nachvollziehbar halten. Bei jeder Behebung Status und Anwendungsversion im Eintrag dokumentieren.

## Berechnung und Datenintegrität

| ID | Ist | Verdacht oder Prüfbedarf |
|---|---|---|
| R01 | **Behoben in 1.32.5** · 1.32.4: ovrdAddSource fehlt in der initialen Deklaration. saveState fängt Fehler still ab. | Bei leerem Speicher können Speichern und erster Override-Zugriff scheitern. Erststart vor Reset prüfen. |
| R02 | Leere Importfelder erhalten frühere Werte. | Neuer OFP kann Werte eines früheren Fluges enthalten (Q03). |
| R03 | OCR-Markierung und formale Übernahmekontrolle sind verschieden. | Unplausible Zahlen können trotz Warnung übernommen werden (Q03). |
| R04 | Doppelplanerkennung verlangt zwei MIN BLOCK in einer Zeile und numerische Treffer pro Feld. | Getrennte Zeilen, NIL neben Zahl oder fehlende Treffer können die Zuordnung verhindern. Bei Gleichstand zeigt die Diagnose fälschlich > an. |
| R05 | Kommentar zu positivem NOALTN widerspricht Code und Diagnose. | Gefahr einer späteren Fehlinterpretation. O02 ist geklärt und verbindlich. |
| R06 | Manueller Block bleibt unabhängig von Override-Bestandteilen. | Q04 fordert neu eine Differenzanzeige ohne Eingriff in den manuellen Block. |
| R07 | **Behoben in 1.32.6** · 1.32.4: Fehlendes MIN BLOCK zählt als 0 für WC, Status bleibt neutral und Delta zeigt 0. | Bei Total 80’000 kg entstehen 22’400 kg WC trotz fehlender Referenz (Q02). |
| R08 | Keine automatisierten Regressionstests im Referenzstand. | Änderungen können etablierte Ergebnisse unbemerkt verändern. |
| R09 | Import prüft und schreibt zeilenweise. | Fehler in später Zeile kann Teilübernahme ohne Neuberechnung hinterlassen. |
| R10 | **Leere Referenzwerte seit 1.32.6 getrennt behandelt.** Zahlenparser akzeptiert teils negative Werte, Zahlenpräfixe oder Ersatzwert 0. | Unvollständige Eingaben erzeugen scheinbar vollständige Ergebnisse (Q02). |
| R12 | **Behoben in 1.32.5** · 1.32.4: LZFW zieht Block ab, ETOW berücksichtigt Taxi. | Bei RTOW als bindender Grenze Differenz in Höhe des Taxi Fuel (Q01). |
| R13 | Extra-Zeit und Fuel synchronisieren bei direkter Bearbeitung. | Nach geändertem Trip-Fluss können beide auseinanderlaufen (Q05). |
| R14 | Overview nutzt teils Normalwerte. Override-WC wird vor Synchronisierung der Additions berechnet. Sperren hängen vom Aktivierungspfad ab. | Nach Moduswechsel, Reload, Reset oder Trip-Änderung Werte und tatsächliche Editierbarkeit vergleichen (Q04). |
| R17 | HOLD-Zeiten werden teils nur angezeigt gerundet, teils gerundet weiterverwendet. | Moduswechsel kann RF bei gleichen sichtbaren Minuten verändern (Q05). |
| R21 | Persistierter Zustand enthält keine eindeutige Flugzuordnung. | Wiederhergestellte Werte können veraltet sein (Q03). |
| R23 | Kartenmarkierung folgt dem Modus, Ergebnis folgt der RF-Auswahl. | Bei automatischer Auswahl B kann Karte A hervorgehoben bleiben. |

## Betrieb und Wartung

| ID | Ist | Verdacht oder Prüfbedarf |
|---|---|---|
| R11 | Aktivierung löscht alle anders benannten Caches desselben Origins. | Andere Pages-Projekte können Offline-Daten verlieren. |
| R15 | Keine explizite Anzeige vollständiger Offline-Bereitschaft. | Nutzer können vor abgeschlossener Installation offline gehen. |
| R16 | Navigation speichert Antworten ohne Prüfung von response.ok. | HTTP-Fehlerseite könnte die Offline-Kopie ersetzen. |
| R18 | Rund 40 MB OCR-Ressourcen und dreifach vergrösserte Bildausschnitte. | Speicherbedarf bei grossen Screenshots auf mobilen Geräten prüfen. |
| R19 | Keine eindeutig dokumentierte Paketversion der OCR-Bibliotheken im README oder Paketmanifest. | Austausch und Reproduktion der Bibliotheken erschwert. |
| R20 | DOM, Darstellung und Berechnung sind in index.html gekoppelt. | Unbeabsichtigte Nebenwirkungen bei Umbauten. |
| R22 | Manifest ohne Icons. | Installierbarkeit und Darstellung je Plattform prüfen. |
| R24 | Gemeinsames cache.addAll für App und OCR je Cache-Version. | Einzelner fehlender Download kann Installation verhindern. Auch kleine Updates verarbeiten alle Ressourcen erneut. |
| R25 | Sofortige Worker-Übernahme, unterschiedliche Ladestrategien und Hintergrundschreiben ohne durchgehendes waitUntil. | Gemischte Versionen oder unterbrochene Cache-Schreibvorgänge möglich. |
| R26 | Stabiler Speicherschlüssel ohne explizite Schemamigration. | Künftige Änderungen oder Browserbereinigung können gespeicherte Eingaben gefährden. |

## Entscheidungsstand · Q01–Q05 fachlich entschieden

Die IDs bleiben für den Vergleich mit 1.32.4 erhalten. Fachlich entschieden bedeutet weder implementiert noch verifiziert. Die übrigen technischen Verdachtsfälle sind damit nicht pauschal bestätigt.

| Entscheidung | Bezug | Verbindliches Ziel |
|---|---|---|
| Q01 | R12 | Taxi-Ausgleich seit 1.32.5 im Normal- und Override-Modus umgesetzt. |
| Q02 | R07, R10 | Seit 1.32.6 werden fehlende Referenzwerte und zulässige Nullwerte unterschieden. |
| Q03 | R02–R05, R09, R21 | Atomare Übernahme ohne automatische Altwerte. NOALTN bleibt geklärt. |
| Q04 | R06, R14 | Manueller Block führt. Modusreine Übersicht und neue Differenzanzeige. |
| Q05 | R01, R13, R17, R26 | Führende Eingaben speichern und ohne kumulative Rundung umschalten. |

## Offene Implementierungsdetails

- **Q03** · Vor Umsetzung mit dem Projektinhaber konkrete Plausibilitätsgrenzen, Pflichtfelder und Bestätigungsmechanismen abstimmen. Dabei Warnung, bestätigungspflichtige Ausnahme und zwingende Sperre zuordnen. Keine eigenmächtige Grenzwertänderung.
- **Q04** · Genaue Zusammensetzung des Calculated Block (insbesondere Behandlung des APU Fuel) und Gestaltung der Differenzanzeige vor Umsetzung mit dem Projektinhaber abstimmen. Vorzeichenrichtung und rein informierende Wirkung sind bereits festgelegt.
- **Q05 A** · Technisch offen sind Speicherformat und kompatibles Laden alter Datensätze ohne Angabe der führenden Seite. Keine frühere Eingabereihenfolge unterstellen. Falls eine fachliche Ersatzregel benötigt wird, diese vor Umsetzung abstimmen.

[Verbindliche Anforderungen](REQUIREMENTS.md) · [Spätere Regressionen](ROADMAP.md)

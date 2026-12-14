# Aviation Toolbox – Arbeitsregeln für das gesamte Repository

## Vor jeder Änderung

1. Auftrag und betroffene Dateien eingrenzen. [Anforderungen](docs/REQUIREMENTS.md), [Referenzstand](docs/BASELINE-v1.32.4.md) und relevante [Risiken](docs/KNOWN-ISSUES.md) lesen.
2. Bestätigte Vorgaben, Referenzverhalten, bestätigte Fehler, neue Funktionen, Fehlerverdacht und Vorschläge getrennt behandeln. Bei fachlicher Unklarheit die betroffene Entscheidung vor der Implementierung mit dem Projektinhaber klären und dokumentieren.
3. Keine eigenmächtige Änderung flugbetrieblicher Formeln, Konstanten, Grenzen, Rundungen oder Annahmen. [Berechnungen](docs/CALCULATIONS.md) und [OFP-Regeln](docs/OFP-OCR.md) beachten.
4. Bestehende Funktionen bewahren. Änderungen klein, nachvollziehbar, separat prüfbar und auf den Auftrag beschränkt halten. Keine beiläufigen Reparaturen oder grossen Umbauten.

Q01–Q05 sind fachlich entschieden. Die Sollregeln in REQUIREMENTS.md gelten für künftige Änderungen. Referenzwerte von 1.32.4 getrennt prüfen, insbesondere R12 nicht als Sollwert festschreiben. Offene Details in KNOWN-ISSUES.md vor Umsetzung abstimmen. Eine dokumentierte Entscheidung allein ist kein Implementierungsauftrag.

## Technische Leitplanken

- Vollständig clientseitig und nach Installation vollständig offline einschliesslich OCR. Keine Laufzeit-CDNs. Keine OFP-Bilder oder Flugdaten an externe Dienste übermitteln.
- GitHub Pages, bisherige Adresse und installierte PWAs vorerst erhalten. Bestehende LocalStorage-Daten möglichst erhalten. Safari auf iPad und iPhone sowie Chrome und Edge berücksichtigen.
- Framework oder Backend nur mit vorheriger Zustimmung des Projektinhabers. Entwicklung vollständig über Codex und GitHub ermöglichen, ohne lokalen Rechner.
- [Reihenfolge](docs/ROADMAP.md) einhalten. Referenz sichern, Regressionstests erstellen, bestätigte Fehler gezielt beheben, erst mit ausreichender Abdeckung modularisieren. Kein produktiver TEST-Button.

## Verbindliche Regressionstests

- Den Testumfang nach dem Risiko der Änderung wählen. Bei mehreren betroffenen Bereichen gilt der grössere Umfang.
  - Bei reinen Farb-, Schrift- oder Abstandsänderungen genügt eine kurze Sichtprüfung.
  - Zusätzliche Informationsanzeigen gezielt auf korrekte Darstellung und Werte prüfen.
  - Bei Änderungen an Bedienung oder Eingabefeldern die betroffenen Regressionstests ausführen.
  - Bei Änderungen an Berechnungen, Formeln, OCR, Speicherung oder Offline-Funktion sowie bei grösseren strukturellen Änderungen die vollständige Regressionstestsuite ausführen. Eine reine Aktualisierung der Cache-Version zählt zur Versionspflege.
- Bei Fehlerkorrekturen und neuen Funktionen geeignete Regressionstests ergänzen.
- Fehlgeschlagene, übersprungene oder nicht ausführbare Tests ausdrücklich dokumentieren und begründen. Nie einen nicht durchgeführten Test als erfolgreich ausweisen.
- Fachliche Testerwartungen nie eigenmächtig ändern. Tests weder entfernen noch abschwächen oder deaktivieren, um eine fehlerhafte Implementierung als erfolgreich darzustellen. Bekannte Fehler nie als dauerhaft verbindliches Sollverhalten festschreiben.
- Automatisierte Tests ersetzen keine erforderlichen praktischen Prüfungen auf den vorgesehenen Endgeräten.
- Die fachliche Testabdeckung ist verbindlich. Gleichwertige und ergänzende Fälle sind gemäss [Roadmap](docs/ROADMAP.md) zulässig. Keine vertraulichen OFP-Dokumente oder realen Flugdaten als öffentlich zugängliche Testdaten verwenden.

## Historische Baselines

- Versionsnummer, Datum, Referenzcommit und damaliges Anwendungsverhalten jeder Baseline erhalten. Historische Versionsangaben sind von der allgemeinen Versionssynchronisierung ausgenommen.
- Sachliche Dokumentationsfehler in Baselines ausschliesslich als nachvollziehbar gekennzeichnete Berichtigungen korrigieren. Bei Bedarf für neue Referenzstände eigene Baseline-Dateien anlegen.
- Spätere Anwendungsänderungen in der aktuellen Fachdokumentation und im [Changelog](CHANGELOG.md) nachführen.

## Abschluss und Freigabe

- Bei **jeder Anwendungsänderung** Version nach Semantic Versioning erhöhen. PATCH für kompatible Korrekturen, MINOR für kompatible Erweiterungen, MAJOR für inkompatible Änderungen.
- Sichtbare Version, APP_VERSION, README und Cache-Version in sw.js synchronisieren. Sichtbares „Last update“ aktualisieren und Datum im README abgleichen. Jede Anwendungsänderung im [Changelog](CHANGELOG.md) dokumentieren. Speicherformat und Speicherschlüssel separat beurteilen.
- Reine Dokumentationsänderungen benötigen keine neue Anwendungsversion.
- Diff und betroffene Funktionen prüfen. Durchgeführte Prüfungen, ungetestete Fälle und offene Fragen benennen.
- Der Projektinhaber hat am 14.12.2026 die Veröffentlichung beauftragter Fuel-Calculator-Versionen nach bestandenen risikobasierten Prüfungen dauerhaft freigegeben. Ohne erneute Rückfrage committen, Arbeitsbranch pushen, Pull Request gegen main erstellen, mergen und GitHub-Pages-Deployment prüfen. Bei fehlgeschlagenen oder ausstehenden erforderlichen Prüfungen nicht veröffentlichen. Abweichende Einzelanweisungen und ein Widerruf haben Vorrang.

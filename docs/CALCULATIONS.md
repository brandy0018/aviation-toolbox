# Berechnungen der Boeing-777-Anwendung

**Ist · 1.32.4** · [Quellcode](https://github.com/brandy0018/fuel-calculator/blob/5d83f830d4b7098aba4babdd3d81aef04418f077/index.html#L861-L1130). Bis zum Ende des Referenzbeispiels ist ausschliesslich der Ist-Stand beschrieben. Alle Formeln, Verbrauchsannahmen und Grenzen sind Implementierungswerte ohne unabhängige flugbetriebliche Validierung. Das Werkzeug ersetzt weder zugelassene Planungssysteme noch die eigene Kontrolle.

## Eingaben und Konstanten

Massen in kg, Zeiten in Minuten, Flüsse in kg/min. Trip Time hh:mm wird zu 60 × Stunden + Minuten. Ganze Gewichtswerte gelten als kg, eine oder zwei Nachkommastellen als Tonnen. 80,5 ergibt 80’500 kg, 80.000 ergibt 80’000 kg. Die Ausgabe verwendet de-CH, meist mit Math.round auf ganze kg. Intern bleiben Zwischenwerte teils ungerundet.

| Grösse | Wert |
|---|---:|
| Final Reserve (FR) als Zeit | 30 min |
| High Speed | 110 kg/min |
| APU | 4 kg/min |
| Weight Correction | 280 kg je 1’000 kg Mehrmenge |
| Tankkapazität | 154’229 kg |
| MZFW | 239’950 kg |
| MTOW | 351’534 kg |

Beim Verlassen der manuellen Felder werden MIN BLOCK, EZFW und RTOW auf Tankkapazität, MZFW bzw. MTOW begrenzt. Für [OCR](OFP-OCR.md) gelten eigene Prüfungen.

## Remaining Fuel

FR bezeichnet die eingegebene Reserve in kg, ALT das Alternate Fuel. g, a und b sind G/A- bzw. HOLD-Minuten. r = FR / 30. G/A-Fuel = g × r. Alternate-Zeit t = ALT / r. Bei fehlendem Fluss ergibt die geschützte Zeitumrechnung 0.

| Pfad | Fuel | Zeit |
|---|---|---|
| A ohne ALTN | A = FR + g × r + a × r | 30 + g + a |
| B mit ALTN | B = FR + ALT + HOLD_B | 30 + t + b |

- Automatik führt A. HOLD_B = max(0, A − FR − ALT), b = HOLD_B / r bei vorhandenem Fluss. Die Anzeige rundet b. Nur wenn B > A, wird B verwendet. Bei Gleichheit gilt A.
- Manuelle Option mit ALTN führt B immer. HOLD_B = b × r. G/A bleibt editierbar. Bei positivem r wird a = round(max(0, B − FR − g × r) / r), sonst 0. A wird mit diesen ganzen Minuten neu gerechnet.
- Das gewählte Ergebnis heisst RF. Äquivalente HOLD-Zeiten bei positivem r sind max(0, (RF − FR − g × r) / r) und max(0, (RF − FR − ALT) / r). Die Anzeige rundet auf Minuten. Diese Auswahl ist unabhängig von der OFP-Spaltenwahl.

## Trip, Additions und Block

| Grösse | Ist-Formel |
|---|---|
| Trip-Fluss q | Trip Fuel / Trip-Minuten, bei fehlender Zeit 0 |
| Burnoff | Taxi + Trip Fuel, angezeigte Dauer nur Trip Time |
| Contingency-Zeit | round(CONT / q), bei q = 0 Anzeige 0 |
| High-Speed-Zeit | round(HS / 110) |
| Extra | Bei Zeiteingabe round(Minuten × q), bei Fueleingabe round(kg / q). Ohne nutzbaren Fluss bleibt das Gegenfeld leer |
| Total | RF + Taxi + Trip Fuel + CONT + HS + Extra |
| Weight Correction WC | max(0, (Total − MIN BLOCK) × 0,28), einmalig vor APU |
| APU-Zeit | APU Fuel / 4 |
| Block | Total + WC + APU Fuel |
| RF bei Start | RF + CONT + HS + Extra |
| RF am Ziel | RF |

Über der Tankkapazität erscheint vorrangig eine Warnung. Bei vorhandenem MIN BLOCK wird eine Unterschreitung gemeldet, ohne Block automatisch anzuheben. Bei fehlendem Minimum bleibt der Status neutral, obwohl WC mit Minimum 0 rechnet (R07).

## Override

Block wird mit dem berechneten Wert vorbelegt und manuell editierbar. Normale HOLD-, G/A-, Additions- und APU-Eingaben werden beim Einschalten gesperrt. Die zuletzt bearbeitete Seite führt die jeweilige Umrechnung.

- Manuelles RF = RT × r. Additions = Additionsminuten × q. Rückrichtung durch Division bei vorhandenem Fluss. Fuel auf ganze kg, rückgerechnete Minuten auf eine Dezimalstelle.
- Bei gefülltem manuellem RF und Additions-Fuel gilt WC = max(0, (Taxi + Trip Fuel + manuelles RF + manuelle Additions − MIN BLOCK) × 0,28). RF bei Start ist die Summe aus manuellem RF und manuellen Additions, RF am Ziel das manuelle RF.
- Bis dahin gelten normale RF- und WC-Werte mit visueller Kennzeichnung. Die manuelle Blockvorgabe bleibt eigenständig. Abweichungen in der Übersicht siehe R06 und R14.

## Anzeige und Sonderfälle in v1.32.4

- **Explizite Null** · Selbst bei verfügbarem Fluss leert die Eingabe von 0 kg Extra Fuel das Feld Extra Time. Die Eingabe von 0 min Extra Time leert Extra Fuel. Ebenso leert eine manuelle Null bei OVRD Additions (Zeit oder Fuel) sowie OVRD RT/RF jeweils das Gegenfeld. Die Umrechnung prüft den Zahlenwert auf ungleich null. Dadurch kann bei OVRD das benötigte Fuel-Feld leer bleiben. Für das spätere Soll gilt Q02. Eine fachlich zulässige Null bleibt dort von einer fehlenden Eingabe unterscheidbar.
- **APU-Zeit** · BLOCK rundet auf ganze Minuten und zeigt hh:mm. OVERVIEW rundet auf eine Dezimalstelle und zeigt Minuten ohne erzwungene Nachkommastelle. Bei 101 kg ergeben 25,25 Minuten in BLOCK 00:25 und in OVERVIEW 25.3 min (Dezimalpunkt der Oberfläche). Berechnung und Darstellung bleiben unverändert.

## Mass & Performance

Wirksames RTOW = min(positives RTOW, MTOW), bei fehlendem oder nicht positivem Wert MTOW. Block ist der aktive normale oder manuelle Wert.

- LZFW = min(RTOW wirksam − Block, MZFW).
- ETOW = EZFW + Block − Taxi.
- ZFW-Reserve = LZFW − EZFW. TOW-Reserve = RTOW wirksam − ETOW. Negative Differenzen führen zu Überlastanzeigen. Der fehlende Taxi-Ausgleich im LZFW ist der bestätigte Fehler R12 (Q01).

## Rechnerisches Referenzbeispiel

[loadTestValues](https://github.com/brandy0018/fuel-calculator/blob/5d83f830d4b7098aba4babdd3d81aef04418f077/index.html#L1131-L1162) in Automatik. **Annahme** APU = 0 kg, da die Funktion APU nicht setzt. Rechnerisch abgeleitete Anzeigewerte, kein ausgeführter Test.

| Eingaben | Werte in genannter Reihenfolge |
|---|---|
| MIN BLOCK, FR, ALT | 80’000, 3’050, 1’850 kg |
| EZFW, RTOW | 222’222, 340’000 kg |
| Taxi, Trip, Trip Time | 500 kg, 75’500 kg, 11:10 |
| G/A, HOLD A, Extra | 20, 30, 5 min |
| CONT, HS | 1’200, 500 kg |

RF A und B je 8’133 kg, Extra 563 kg, Total 86’396 kg, WC 1’791 kg, **Block 88’187 kg**. RF bei Start 10’396 kg, ETOW 309’909 kg, LZFW 239’950 kg. ZFW-Reserve 17’728 kg, TOW-Reserve 30’091 kg.

## Verbindliches Soll nach 1.32.4 · Q01 seit 1.32.5 umgesetzt, Q02 seit 1.32.6 umgesetzt, Q03 seit 1.32.7 umgesetzt, Q05 seit 1.32.8 umgesetzt, Q04 seit 1.32.9 umgesetzt

### Q01 · LZFW im Normal- und Override-Modus

**LZFW = min(MZFW, RTOW_effective − BlockFuel + TaxiFuel)**

RTOW_effective bleibt auf MTOW begrenzt. Bei fehlendem RTOW gilt MTOW. Die RTOW-Bedingung ETOW = EZFW + BlockFuel − TaxiFuel ≤ RTOW_effective ergibt genau die zweite Grenze für EZFW. Ist diese Grenze bindend und EZFW = LZFW, gilt ETOW = RTOW_effective. MZFW kann früher begrenzen.

### Q02 · Verfügbarkeit der Ergebnisse

| Fehlender Eingang | Verbindliche Folge |
|---|---|
| MIN BLOCK | Keine WC. Damit auch kein vollständiger daraus berechneter Block. |
| Final Reserve | Keine davon abhängige Remaining-Fuel-Berechnung oder Umrechnung. |
| Trip Time | Kein Trip-Fluss und keine davon abhängige Zeit-/Fuel-Umrechnung. |
| Trip Fuel | Kein vollständiger berechneter Block und kein Trip-Fluss. |
| EZFW | Kein ETOW und keine davon abhängigen Gewichtsdifferenzen. LZFW bleibt bei vollständigen eigenen Eingängen möglich. |
| RTOW | MTOW als Obergrenze verwenden. |
| Taxi Fuel | Kein vollständiger berechneter Block, kein ETOW und kein LZFW nach Q01. |
| Alternate Fuel | Unbekannt lassen. Für die ALTN-Rechnung fehlt ein Eingang. Explizite 0 kg, auch aus NOALTN, sind ein bekannter Wert. |

Fachlich zulässige explizite Nullwerte bleiben gültig. Nicht berechenbare Ergebnisse mit «—» ausgeben. Weder Ersatznullen noch frühere Resultate in Folgewerte, Summen oder Prüfungen einrechnen. Jede unabhängige Rechnung bleibt verfügbar. Ein eingegebener OVRD Block bleibt als Eingabe erhalten, auch wenn der Vergleichsblock nicht berechenbar ist.

Bei fehlendem Trip-Fluss bleibt direkt eingegebenes Extra Fuel in kg verwendbar. Ist nur eine Zeit vorgegeben, fehlen die daraus abzuleitenden kg auch in den Summen. Entsprechend bleiben manuelle OVRD-Fuelwerte unabhängig von der Rückrechnung in Minuten verfügbar. Leere optionale Zuschläge behalten ihr bisheriges Verhalten.

- Ohne ALTN bleibt Option A bei vollständigen eigenen Eingängen verfügbar. Die Automatik benötigt beide Optionen zum Vergleich. Bis dahin bleiben RF und berechneter Block offen. Eine bewusste Auswahl von «OPTION no ALTN» erlaubt die Verwendung von A. Sobald ALTN wieder vorliegt, gilt wieder der automatische Vergleich.
- Im Override bleiben der manuelle Block und die daraus berechenbaren Massen unabhängig von RF und Additions. RF am Ziel benötigt manuelles RF, RF beim Start und WC benötigen zusätzlich manuelle Additions. Explizite 0 kg sind gültig.
- Enthalten Altdaten beide Extra-Werte ohne bekannte Quelle, bleiben beide gespeichert. Ohne Trip-Fluss sind sie von der Berechnung ausgeschlossen. Für Flusswechsel gilt Q05 A.

### Q04 · Aktiver Override

Der manuelle Block führt in MASS & PERFORMANCE, Minimum-Block- und Tankkapazitätsprüfung. RF und Additions stammen aus den jeweiligen manuellen OVRD-Feldern. WC folgt den oben beschriebenen Override-Komponenten. OVERVIEW zeigt ausschliesslich Werte des aktiven Modus. Fehlende Komponenten unterliegen Q02, ohne Rückgriff auf Normalwerte.

Seit 1.32.9 zeigen OVERVIEW und Briefing bei aktivem Override Remaining Fuel und Additions mit ihren OVRD-Zeiten und kg ohne Aufteilung in normale Einzelpositionen.

- Total = Taxi + Trip Fuel + OVRD RF + OVRD Additions.
- WC = max(0, (Total − MIN BLOCK) × 0,28).
- Calculated Block = Total + WC + APU Fuel + DeIce. APU und DeIce bleiben gesperrt, leer gilt jeweils als 0 kg.
- Δ Block = OVRD Block − Calculated Block in angezeigten ganzen kg. BLOCK und OVERVIEW zeigen positive Werte mit Plus und Null neutral, negative Werte mit Minus in Orange. Fehlende Grundlagen ergeben «—». Der Vergleich verändert weder den manuellen Block noch die Warnungen.

### Q05 A · Führende Eingabe

Bei geändertem Trip-Fluss q bleibt die zuletzt manuell bearbeitete Grösse konstant. Führt Extra Time, folgt Extra Fuel aus Zeit × q. Führt Extra Fuel, folgt Extra Time aus Fuel / q bei nutzbarem q. Automatische Neuberechnung wechselt die Führung nicht. Dasselbe gilt paarweise für OVRD Additions mit q und OVRD RT/RF mit FR / 30 bei Änderung der jeweiligen Grundlage. Führung je Paar in LocalStorage speichern und bestehende Daten möglichst kompatibel laden.

Seit 1.32.8 speichert die App die Quelle je Paar unter dem bisherigen LocalStorage-Schlüssel. Bei Altdaten führt ein einzelner Wert, auch eine explizite Null. Bei zwei leeren Feldern gibt es keine Führung. Liegen beide Werte ohne Quelle vor, bleiben sie bei unverändertem nutzbarem Fluss gültig. Ändert sich dieser oder fehlt er, bleiben die Werte sichtbar und gespeichert, aber die abhängigen Ergebnisse bis zur nächsten manuellen Eingabe gesperrt. Das gilt auch nach Rückkehr zum ursprünglichen Fluss und nach einem Neustart.

### Q05 B · Remaining-Fuel-Wechsel

Q05 A regelt die Synchronisierung und die führende Eingabe je Wertepaar. Q05 B betrifft ausschliesslich Rechengenauigkeit und Rundung beim Wechsel der Remaining-Fuel-Optionen. Die Rundungsregeln aller anderen Berechnungen bleiben unverändert. Weitergehende Änderungen erfordern eine ausdrückliche fachliche Entscheidung des Projektinhabers.

Die App speichert die ungerundeten HOLD-Minuten beider Optionen zusammen mit Modus und Referenzwerten für den Neustart. Beim Optionswechsel intern mit voller Rechengenauigkeit arbeiten. Fuel auf ganze kg und Zeiten auf ganze Minuten gerundet anzeigen. Nur eine manuelle Änderung darf einen gerundeten Anzeigewert zur neuen Eingabe machen. Wiederholte Wechsel dürfen keine Rundungsfehler anhäufen. Die Auswahl bleibt unverändert (manuell B, automatisch B nur bei B > A, sonst A).

### DeIce ab 1.34.0

Im Normalbetrieb gilt Block Fuel = Total + WC + APU Fuel + DeIce. Der optionale Zuschlag in kg nach APU hat keine Zeitumrechnung und verändert weder Total noch WC oder Taxi Fuel. Für ETOW und LZFW bleibt DeIce im Block enthalten, da die Enteisung entfallen kann. Bei festem OVRD Block reduziert DeIce die Differenz Δ Block um den eingegebenen Betrag.

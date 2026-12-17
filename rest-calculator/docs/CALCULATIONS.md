# Bestätigte Regeln

Zeitpunkte sind ganze Minuten seit Unix-Epoche in UTC. Bei Aktivierung gilt die zuletzt erreichte ATO-Uhrzeit. Der UTC-Tag bleibt danach gespeichert. ETA ist auch bei Updates die erste passende Uhrzeit nach ATO. Gleiche Uhrzeiten sind mehrdeutig und blockieren die Aktivierung. T = ETA − ATO ohne Abzug oder Übergabe. X = V = round((T − 60) / 3), W = T − 2X. W erhält dadurch 59 bis 61 Minuten zusätzlich.

Je Pilot eine bis drei positive ganze Pausen. Jede weitere erhält zunächst 90 Minuten, die erste den Rest. Falls dieser nicht positiv ist, gleichmässig teilen. Technische Entscheidung bei unteilbarem Rest: erste Teilpausen erhalten je eine zusätzliche Minute. Weniger Minuten als Pausen sind unzulässig. Manuelle Eingaben verändern bei zwei Pausen die jeweils andere, bei drei Pausen die erste als Differenz zur Gesamtsumme.

V benötigt mindestens so viele Pausen wie W und X. Pro Runde W, X, V ohne fehlende Einträge. Start bei ATO, Ende = Start + Dauer, nächster Start = Ende. Wake-up = Ende minus individueller Offset, beim letzten V ausschliesslich ETA minus finaler Offset. Standard 15 bzw. 30 Minuten. Null ist zulässig. Negative Offsets und Weckzeiten vor Beginn blockieren die Planung.

## ETA-Änderung

Begonnene Pausen (Start ≤ jetzt) bleiben fest. Ab dem letzten festen Ende bzw. ATO verbleiben A Minuten bis zur neuen ETA. S ist die bisherige Summe zukünftiger Dauern. Jede neue Dauer ist zunächst floor(bisherige Dauer × A / S). Die verbleibenden Minuten gehen einzeln an die bisher kürzesten Pausen, bei Gleichstand chronologisch. Diese ausdrücklich bestätigte Regel ersetzt Largest Remainder für beide Änderungsrichtungen. Beispiel 410 auf 380: 140/90/90/90 ergibt 129/83/83/83 plus je eine Minute für W2 und X2. Jede weitere Änderung nutzt die aktuellen Dauern. Bei Konflikten bleibt der gesamte bisherige Plan erhalten.

Ohne zukünftige Pausen bleiben alle Grenzen fest. Nur ETA und finales Wake-up ändern sich. Abweichung vom festen Ende erzeugt eine Warnung. Bei späterer ETA zeigt Live nach festem Ende die verbleibende Zeit bis ETA ohne zusätzliche Pause. Ab ETA gilt Flight Complete.

Countdown = auf volle Sekunden aufgerundete, mindestens null Sekunden lange Differenz zwischen Ziel und Systemzeit. Ab Wake-up ist das Ziel das Pausenende. Am Ende beginnt sofort die nächste Pause.

## Edit Plan

Der Entwurf startet mit der aktuellen ETA und den ursprünglichen Einstellungen. Bei gegenüber der ursprünglichen Planung geänderter ETA werden die Teilpausen mit den Standardwerten neu aufgeteilt. Die Vorschau berechnet alles ab ATO neu. Erst nach Bestätigung ersetzt sie den aktiven Plan einschliesslich aller begonnenen und abgeschlossenen Pausen. Frühere ETA-Updates werden dann nicht mehr angewendet.

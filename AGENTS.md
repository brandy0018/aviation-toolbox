# Aviation Toolbox

- Nur beauftragte Tools ändern. Vor Änderungen deren AGENTS.md und Fachdokumentation lesen. Gemeinsame Komponenten erst bei bestätigtem Bedarf.
- Jedes Tool bleibt eine eigenständige lokale Offline-PWA mit eigenem Manifest, Icons und Service Worker im Tool-Verzeichnis. Kein übergeordneter Worker.
- Nur eigene Caches (aviation-toolbox-<tool>-) und Speicherschlüssel (aviation-toolbox:<tool>:) lesen, schreiben und bereinigen. Keine globale Löschung.
- Pro Tool eigene Regressionstests, SemVer, README, CHANGELOG.md und Tags <tool>-v<version>. Bei Struktur- oder Offline-Änderungen vollständige betroffene Tests einschliesslich Isolation ausführen. Nur synthetische Testdaten.
- Veröffentlichung nur mit Freigabe für das jeweilige Tool. Die Dauerfreigabe für Fuel gilt ausschliesslich dort. Für diese Migration ist Phase 5 separat freizugeben.

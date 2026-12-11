# CSG Tools (`csg-tools`)

Interne, browserbasierte Web-Werkzeug-Suite für **CSG GmbH — Security & Facility Management**, konzipiert für das Hosting über **GitHub Pages**.

Alle personenbezogenen Daten und Mitarbeiterfotos werden **ausschließlich lokal im Browser** verarbeitet und niemals an einen Server übertragen.

---

## Enthaltene Werkzeuge

### 1. Dienstausweis-Generator (`/#/dienstausweise`)
- **1 oder 2 Karten gleichzeitig** (inkl. Slot-Auswahl Oben/Unten bei Einzelkarten)
- **Vorderseite**:
  - `Wach- und Objektschutz` (Standard, bei Bedarf anpassbar) + `Funktion`
  - `Mitarbeiterfoto` mit interaktivem **3:4 Passbild-Zuschnitt** (`30 × 40 mm`: Verschieben, Zoomen, 90° Drehen)
  - `Dienstausweis-Nr.` (direkt neben dem Label)
  - Optionale `Bewacher-ID` per Checkbox (wenn deaktiviert, werden Label und Wert vollständig ausgeblendet)
- **Rückseite**:
  - `Vor- und Nachname`
  - Separate `Ausweis-Nr.` (unterhalb des Labels `Ausweis-Nr.:`)
  - Unterschriftszeilen, CSG-Schild-Wasserzeichen und Unternehmensfußzeile
- **Druckfertiger PDF-Export (`120 × 120 mm`, 600 DPI)**:
  - Getrennter Export für **nur Vorderseite** oder **nur Rückseite**
  - Millimetergenaue Ausrichtung entsprechend `Card_Layout.jpg`:
    - Karte 1 (Oben): `x = 17,46 mm`, `y = 3,79 mm` (`85,6 × 54,0 mm`)
    - Karte 2 (Unten): `x = 17,46 mm`, `y = 63,85 mm` (`85,6 × 54,0 mm`)
  - Optionale **Druck-Kalibrierung** (X/Y-Versatz in mm, lokal im Browser gespeichert) + Ausrichtungs-Testbogen als PDF

### 2. Bereichslogo-Generator (`/#/bereichslogos`)
- **Arbeitsbereich-Eingabe**: Textfeld zur Eingabe des gewünschten Arbeitsbereichs (automatisch in CSG-Versalien und passender Serifenschrift)
- **Automatischer Zeilenumbruch**: Lange Bezeichnungen (z. B. *Facility Management*) werden automatisch ausgewogen auf zwei Zeilen umgebrochen; manuelle Umbrüche per `Enter` sind ebenfalls möglich
- **CSG-Schild (`csg_logo_shield.png`)**: Exakte Ausrichtung und Corporate-Design-Farbgebung (`#06551D`)
- **PNG-Download**: Hochauflösender, verlustfreier Export mit transparentem Hintergrund

---

## Entwicklung & Build

```bash
npm install
npm run dev      # Lokaler Entwicklungsserver (http://localhost:5173)
npm run build    # TypeScript-Prüfung + Produktions-Build nach ./dist
npm run preview  # Vorschau des Produktions-Builds
```

## Deployment auf GitHub Pages

Ein fertiger GitHub-Actions-Workflow liegt unter `.github/workflows/deploy.yml`:

1. Repository auf GitHub anlegen und diesen Ordner auf den Branch `main` pushen.
2. In den Repository-Einstellungen unter **Settings → Pages → Build and deployment** als **Source** **`GitHub Actions`** auswählen.
3. Nach jedem Push auf `main` wird `dist/` automatisch gebaut und unter `https://<username>.github.io/<repo>/` veröffentlicht.

## Neues Werkzeug hinzufügen

1. Neuen Ordner unter `src/tools/<tool-name>/` mit einer React-Komponente anlegen.
2. Das Werkzeug in `src/tools/registry.ts` mit `status: 'active'` registrieren — Navigation und Übersichtsseite aktualisieren sich automatisch.

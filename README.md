# Nicolas Kocher — Interactive Portfolio

Persönliche Portfolio-Website von Nicolas Kocher, Full-Stack-Entwickler und Medieninformatik-Student aus Nürnberg. Die Website verbindet eine editorial gestaltete Präsentation mit einer scrollgesteuerten 3D-MacBook-Sequenz.

## Highlights

- Interaktives 3D-MacBook Pro mit Tastatur, Touchpad, Lautsprechern, Kamera, schwarzem Displayrahmen und hochauflösendem Display.
- Scrollgesteuerte Dramaturgie: Das MacBook öffnet sich, die Kamera zoomt in das Display und drei berufliche Schwerpunkte laufen vertikal durch den Bildschirm.
- Sanfte, reversible Scroll-Animation mit stabilen Lesepausen und anschließendem Herauszoomen.
- Ausführliche Stationen mit Aufgaben, Projekten, Verantwortlichkeiten und Technologien aus dem Lebenslauf.
- Responsive Layout für Desktop, Tablet und Smartphone sowie Unterstützung für `prefers-reduced-motion`.
- Arbeitsproben zu KI-Agenten, MCP-Servern, Playwright-Testautomatisierung und Full-Stack-Produktentwicklung.

## Tech-Stack

- React 19 und TypeScript
- Vinext / Vite
- Three.js für das 3D-Modell und die Kameraanimation
- Tailwind CSS und eigene CSS-Animationen
- Lucide React für Interface-Icons
- Cloudflare-kompatibler Sites-Build

## Lokal starten

Voraussetzungen: Node.js `>=22.13.0` und npm.

```bash
npm install
npm run dev
```

Die lokale Vorschau ist anschließend unter [http://localhost:3000](http://localhost:3000) erreichbar. Falls der Port bereits belegt ist, verwendet Vite automatisch den nächsten freien Port.

## Qualität prüfen

```bash
npm run build
npx tsc --noEmit
npm run lint
```

Der Produktionsbuild erzeugt die Cloudflare-kompatiblen Dateien in `dist/`.

## Projektstruktur

```text
app/
├── page.tsx             # Portfolio-Inhalte, Navigation und Stationen
├── globals.css          # Designsystem, responsive Layouts und Animationen
├── macbook.tsx          # React-Wrapper für die 3D-Szene
├── macbook-scene.ts     # Three.js-Modell, Materialien, Licht und Kamera
└── macbook-timeline.ts  # Reversible Scroll-Timeline für Öffnen, Zoom und Kapitel
public/
└── favicon.svg
```

## Inhaltliche Schwerpunkte

Die Website stellt Nicolas' Erfahrung in folgenden Bereichen vor:

- Angular, React, Svelte und TypeScript
- Java Spring Boot, Node.js, Python und REST-APIs
- MCP-Server, LLM-Agenten und Prompt-basierte Automatisierung
- Playwright, Azure DevOps, CI/CD und automatisierte Regressionstests
- Agile Entwicklung, Code Reviews und direkte Kundenkommunikation

## Kontakt

- E-Mail: [nicokocher1999@gmail.com](mailto:nicokocher1999@gmail.com)
- GitHub: [NicolasKocher](https://github.com/NicolasKocher)
- LinkedIn: [nicolaskocher](https://www.linkedin.com/in/nicolaskocher/)

# WorldWar

**Alpha 0.1 — World map territory strategy prototype**

> Deployment workflow updated: Node setup no longer requires an npm lockfile cache.

WorldWar is a browser-based strategy game prototype. Players create a custom nation, choose a starting land tile, and expand into adjacent unclaimed territory.

## Current Alpha 0.1 scope

- Responsive desktop and mobile layout
- Interactive world map (World Atlas / Natural Earth-derived data)
- Pan and zoom controls
- Custom nation name and color
- Start from a single land tile
- Expand to adjacent unclaimed tiles
- Basic treasury and population growth
- Simple AI nation placement
- Korean, English, Spanish, French, and Simplified Chinese UI

## Run locally

Requirements: Node.js 20+

```bash
npm install
npm run dev
```

Create a production build:

```bash
npm run build
npm run preview
```

## Deployment

The repository includes a GitHub Actions workflow for GitHub Pages. In **Settings → Pages**, set **Build and deployment → Source** to **GitHub Actions**. Every push to `main` will then build and publish the site.

After the first successful deployment, the site should be available at:

https://yjh31415.github.io/WorldWar/

## Current prototype limitations

- Game state is local to the browser session; there is no authoritative multiplayer server yet.
- Map tiles are a prototype hex grid generated over land polygons.
- Country map data is fetched from the World Atlas CDN at runtime.
- AI placement is a lightweight placeholder, not a full strategic AI.
- Historical eras, regional maps, diplomacy, trade, military units, missiles, and nuclear systems are planned for later phases.

## Technology

- React + TypeScript + Vite
- D3 Geo for geographic projection and land hit-testing
- TopoJSON client
- GitHub Actions + GitHub Pages

## Project roadmap

See [docs/PHASE_1_PLAN.md](docs/PHASE_1_PLAN.md).

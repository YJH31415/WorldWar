# WorldWar Alpha 0.1 — Phase 1 Development Plan

## Objective

Deliver a playable, responsive, single-browser prototype that proves the core loop: create a nation at a chosen land location, claim adjacent territory, and grow basic resources over time.

## 1. Product requirements

### Main menu and session
- Start a new local game session.
- Show game title, version, language selector, and map.
- Reset the current session.

### Map
- World map based on geographic country polygons.
- Land/ocean distinction and country borders.
- Pan, zoom in/out, reset view.
- Generate a lightweight hex-like land tile grid.
- Select tiles by pointer or touch.
- Highlight unclaimed tiles adjacent to the player's territory.

### Nation creation
- Custom nation name (1–28 characters).
- Select a nation color.
- Choose a starting land tile directly on the map.
- Prevent founding on an already claimed tile.
- Initial treasury: 500; population: 1,000; territory: 1 tile.

### Expansion
- Only adjacent, unclaimed land tiles can be claimed.
- Expansion cost: 100 treasury.
- Passive income and population growth scale with territory count.
- Server-authoritative validation is required before multiplayer release.

### Basic AI
- Add a simple AI nation for map population and competition.
- Phase 1 AI is intentionally lightweight and does not represent full strategic decision-making.

### Localization
- Korean, English, Spanish, French, Simplified Chinese.
- Keep UI strings in locale dictionaries, not scattered throughout components.

### Responsive design
- Desktop: map with side information panels.
- Mobile: stacked panels, touch-friendly controls, compact header.
- Support pointer and touch input.

## 2. Technical architecture

- Frontend: React + TypeScript + Vite.
- Map projection and geographic calculations: D3 Geo.
- Geographic source format: TopoJSON converted to GeoJSON.
- Rendering: SVG for the first prototype; move high-volume tile rendering to PixiJS or Canvas after profiling.
- Shared game model: nation IDs, tile IDs, ownership, resources.
- Future multiplayer: authoritative Node.js simulation server + WebSocket/Colyseus; clients submit commands, server validates and broadcasts state.

## 3. Data model

- Nation: id, name, color, owned tile IDs, treasury, population, AI flag.
- Tile: stable axial/grid coordinates, projected center, polygon.
- Ownership: tile ID → nation ID.
- Future expansion: map ID, era ID, province ID, terrain, resources, structures, adjacency list.

## 4. Acceptance criteria

- App loads on desktop and mobile viewport sizes.
- World map loads and displays country outlines.
- Player can enter a nation name and choose a color.
- Player can click/tap an unclaimed land tile to found a nation.
- Player can claim an adjacent unclaimed tile when treasury is sufficient.
- Non-adjacent and already-owned tile claims are rejected.
- Treasury and population increase over time.
- UI language can be changed among five supported languages.
- Production build completes without TypeScript errors.

## 5. Deliberately deferred

- Account system and cloud save.
- Real-time online multiplayer.
- Era selection (1940s, 1980s, modern).
- Region-specific and administrative-division maps.
- Full economy, trade, construction, and technology trees.
- Army/navy/air force, missiles, nuclear weapons, interception, cooldowns.
- Full diplomacy, alliances, war declarations, and peace treaties.
- Full strategic AI and anti-cheat.

## 6. Milestones

1. Repository and frontend scaffold.
2. World map loading and tile generation.
3. Nation creation and territory ownership.
4. Expansion and passive economy.
5. AI placeholder and ranking panel.
6. Localization and responsive polish.
7. Build and GitHub Pages deployment.

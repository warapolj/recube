# Recube

**Open-source speedcubing study, multi-puzzle algorithm library, interactive trainer, and 3D solve reconstruction platform.**

🌐 **Live App:** [recube.warapolj-dev.workers.dev](https://recube.warapolj-dev.workers.dev)

[![License: MIT](https://img.shields.io/badge/License-MIT-emerald.svg)](./LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](./CONTRIBUTING.md)

---

## Features

- **Multi-Puzzle Algorithm Library (1,500+ Cases across 7 WCA Puzzles)**
  - **3x3x3:** 2-Look OLL/PLL, Full OLL (57), Full PLL (21), F2L (41), COLL (40), CMLL (42), Winter Variation (27), Summer Variation (27), ELL (25), ZBLS (303), ZBLL (472)
  - **2x2x2:** Ortega OLL/PBL, CLL, EG-1, EG-2
  - **4x4x4:** OLL Parity, PLL Parity
  - **Pyraminx:** L3E, L4E
  - **Skewb:** Sarah's Advanced
  - **Megaminx:** EO, CO, EP, CP
  - **Square-1:** CO, EO, CP, EP, Parity
  - **From Recons (Pro Usage):** Real competition algorithms automatically extracted from solve reconstructions and mapped to WCA cubers.
  - **Public Community Algorithms:** Add algorithms directly to the shared database so everyone can learn and drill them.

- **Interactive Algorithm Trainer & Recognition Quiz**
  - Visual case selector with 2D/isometric/multi-puzzle colored previews
  - Randomized setup scrambles with optional pre-AUF (`U / U' / U2`)
  - Spacebar & touch hold-to-start timer with `Best`, `Mean`, `Ao5`, `+2/DNF`, and slowest-case tracking
  - **Recognition Quiz** with random U-angle rotation, keyboard shortcuts (`1–4`), accuracy, streak, and reaction speed
  - **My Alg Sheet** with pinning, editing, JSON Export/Import, and 1-click drill mode

- **3D Solve Reconstructions**
  - Interactive 3D & 2D playback with speed control, step-by-step scrubbing, and split statistics (STM / ETM / TPS)
  - Official WCA competition podiums, scramble comparisons, solver profiles, and YouTube replay embeds
  - Community **Reconstruction Studio** (`/new`) with WCA person/competition autocomplete and video link support

- **Interactive 3D Notation Guide**
  - Clickable 3D move & rotation demos across 8 WCA puzzles (`3x3x3`, `2x2x2`, `4x4x4`, `5x5x5`, `Pyraminx`, `Skewb`, `Megaminx`, `Square-1`)

---

## Local Development

### Prerequisites
- Node.js 20+
- `pnpm`

### Setup

```bash
git clone https://github.com/warapolj/recube.git
cd recube
pnpm install

# Apply local D1 database migrations
pnpm db:migrate:local

# Start local dev server (http://127.0.0.1:5173)
pnpm dev
```

### Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start Vite + local Workers dev server |
| `pnpm test` | Run Vitest unit & component tests |
| `pnpm typecheck` | Run TypeScript type check (`tsc --noEmit`) |
| `pnpm build` | Build production client & worker bundles |
| `pnpm deploy` | Build and deploy to Cloudflare Workers |

---

## Contributing & Feedback

Contributions, bug reports, algorithm improvements, and feature requests are warmly welcome!

- **Found a bug or have an idea?** [Open an Issue](https://github.com/warapolj/recube/issues/new/choose)
- **Want to contribute code?** Read [CONTRIBUTING.md](./CONTRIBUTING.md) and open a Pull Request.

---

## Data Credits & Attribution

- Historical solve reconstructions are credited to [reco.nz](https://reco.nz) and individual speedcubing community reconstructors.
- Official competition, podium, and person metadata is retrieved via the public [WCA API](https://www.worldcubeassociation.org).
- Standard algorithm references draw from community resources including [SpeedCubeDB](https://speedcubedb.com), [SpeedSolving Wiki](https://www.speedsolving.com/wiki/), [SpeedCubingTips](https://www.speedcubingtips.eu/), and [cfop.gg](https://cfop.gg).
- 3D/2D puzzle rendering powered by [cubing.js](https://js.cubing.net/cubing/) and [@cubing/icons](https://github.com/cubing/icons).

For data attribution or removal requests, please email `warapolj.dev@gmail.com`.

## License

[MIT](./LICENSE)

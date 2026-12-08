# Kalibr8 (K8)

An offline-first web app prototype for disaster-relief drone pilots: plan a UAV damage survey, review AI-flagged damage and queue reports, all with no internet after a hurricane.

[![CI](https://github.com/createdbyjerry/kalibr8/actions/workflows/ci.yml/badge.svg)](https://github.com/createdbyjerry/kalibr8/actions/workflows/ci.yml)
[![Pages](https://github.com/createdbyjerry/kalibr8/actions/workflows/pages.yml/badge.svg)](https://createdbyjerry.github.io/kalibr8/)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

![Kalibr8 (K8) screenshot](docs/screenshot.png)

**Live demo:** https://createdbyjerry.github.io/kalibr8/
**Design system:** https://createdbyjerry.github.io/kalibr8/design-system/

## Features
- **Works with no connection.** A service worker caches the app on the first visit. Install it to the home screen (Safari: Share → Add to Home Screen; Chrome: Install app) and it runs in airplane mode. Data stays on the device in `localStorage`. You can also double-click `index.html` and it runs straight from disk.
- **The whole survey journey.** Connect the drone over a direct link (controller USB-C, drone Wi-Fi or Bluetooth LE), then plan with a 3-step wizard: draw the survey polygon, set altitude, speed and overlap with live estimates for area, time, photos and battery swaps, and finish the pre-flight checklist.
- **Simulated autonomous flight.** Live telemetry, flown path, camera footprint, a picture-in-picture feed, Hold and Return home, battery-swap-and-resume, and Annotate to drop notes on the map. Onboard "AI" flags structures as they are imaged.
- **Damage review by FEMA PDA category.** Counts and estimated loss for Destroyed, Major, Minor and Affected. Verify or re-categorise each structure, add notes, override cost, attach a ground photo, or bulk-accept detections at 90% confidence or more.
- **Reports that wait for a signal.** Generate a FEMA PDA summary, a State EOC sitrep or a County IDA. Preview, print to PDF, export CSV or GeoJSON, share over AirDrop or Quick Share, or Send: offline sends queue in an outbox and deliver when the device is back online.
- **Try it in a minute.** Settings → **Load sample survey** jumps to steps 4 and 5. Settings → **Network mode** forces offline or online to demo the outbox without touching Wi-Fi.

The drone link, the basemap (Miami street names on a generated grid), the imagery, the AI detections and the damage costs are all simulated. `assets/js/sim.js` is the only file a real hardware link would replace; the UI uses its small API (`scan`, `connect`, `start`, `pause`, `resume`, `stop`, `onTick`).

## Quick start
    git clone https://github.com/createdbyjerry/kalibr8.git
    cd kalibr8
    npm start        # http://localhost:8080

Open `/` for the prototype and `/design-system/` for the design system. The prototype also runs from `file://`; the design system needs the server because it fetches `tokens/tokens.json`.

The source is ES modules in `assets/js/`. `index.html` loads one bundled file, `assets/js/app.bundle.js`, so the app still opens straight from disk, where browsers block ES modules. After changing anything in `assets/js/`, run `npm install` once, then `npm run build`, and commit the bundle with your change. Bump `CACHE` in `sw.js` too, so installed copies pick up the update.

**Why the bundle is committed.** GitHub Pages serves the repo exactly as it is, so the deploy workflow stays identical to every other repo and needs no `npm install`. The bundle is checked instead: CI runs `npm ci` and `npm run build` and fails if `assets/js/app.bundle.js` differs from what's committed, the same way `tokens:check` guards `tokens.css`. esbuild 0.24.2 is pinned exactly, so the output is byte-identical on every machine.

## Design tokens
Edit `tokens/tokens.json`, run `npm run tokens:build`, commit both files.
CI fails if `tokens.css` is stale. `npm run tokens:watch` rebuilds on every save.

294 tokens in ten groups: palette (`c-`), semantic colours (`color-`), map scene (`scene-`), typography (`font-`, `fs-`, `lh-`, `ls-`), spacing (`space-`), radius (`radius-`), shadow (`shadow-`), layout (`z-`, `bp-`, `size-`), motion (`motion-`) and Android reference sizes (`size-android-`) for the native app. `fs-N`, `lh-N`, `ls-N`, `space-N` and `size-N` are N pixels, so the values match the Figma file exactly. Two media blocks give phones a full-width drawer below 600px and set every motion token to `0s` for `prefers-reduced-motion`.

The map, the severity colours and the printed report can't use CSS variables directly, so `assets/js/tokens.js` reads tokens at runtime with `token(name, fallback)`. The report's `color-doc-*` values are written into the standalone HTML export, so it stays self-contained.

## Project structure
```
kalibr8/
├── .github/
│   └── workflows/
│       ├── ci.yml                CI: tokens:check, then rebuilds the bundle and fails if it is stale
│       └── pages.yml             Deploys main to GitHub Pages
├── assets/
│   ├── css/
│   │   ├── tokens.css            Generated from tokens/tokens.json. Don't edit
│   │   ├── base.css              Reset, page defaults, utilities, focus and reduced motion
│   │   ├── components.css        Component library, shared by the prototype and the design system
│   │   ├── app.css               Prototype layout: rail, drawer, map, HUD, review, reports
│   │   └── design-system.css     Design system page layout
│   ├── images/
│   │   ├── icon-192.png          Install icon
│   │   ├── icon-512.png          Install icon
│   │   ├── k8-icon.svg           App icon and favicon
│   │   └── k8-mark.svg           K8 monogram for the rail
│   └── js/
│       ├── main.js               Prototype entry: boot, navigation, map layers, network and outbox status
│       ├── app.bundle.js         Built from main.js by npm run build. Committed, checked by CI
│       ├── store.js              State and persistence, sample data, cost totals
│       ├── geo.js                Offline basemap generator, survey-grid math, coordinates
│       ├── map.js                SVG map with pan, pinch and zoom, markers, polygon editing
│       ├── feed.js               Procedural aerial imagery (live feed and thumbnails)
│       ├── sim.js                Drone link and mission simulator: replace for real hardware
│       ├── tokens.js             Reads design tokens at runtime for SVG, canvas and the report
│       ├── ui.js                 DOM helpers, icons, chips, modal, toast
│       ├── design-system.js      Design system entry: renders tokens from tokens/tokens.json
│       └── views/
│           ├── annotate.js       Map annotations
│           ├── drones.js         Step 1: connect a drone
│           ├── flight-hud.js     Live flight HUD and camera feed
│           ├── flights.js        Step 2: flight log and the new-flight wizard
│           ├── reports.js        Step 5: reports, exports and the outbox
│           ├── review.js         Step 4: damage review
│           └── settings.js       Settings dialog
├── design-system/
│   └── index.html                The design system
├── docs/
│   ├── og-image.png              Link preview, 1200×630
│   └── screenshot.png            README screenshot, 1600×900
├── scripts/
│   └── build-tokens.mjs          Token compiler (--check, --watch), zero dependencies
├── tokens/
│   └── tokens.json               Design tokens: the single source of truth
├── .editorconfig
├── .gitignore
├── .nojekyll
├── .nvmrc
├── CHANGELOG.md
├── LICENSE
├── README.md
├── index.html                    The prototype
├── manifest.webmanifest          Install-to-home-screen metadata
├── package-lock.json             Pins esbuild for npm ci
├── package.json
└── sw.js                         Service worker: caches the app for offline use
```

## Deploy
Pushing to `main` deploys to GitHub Pages through `.github/workflows/pages.yml`.

## Tech stack
Plain HTML, CSS and JavaScript (ES modules, no framework). [esbuild](https://esbuild.github.io/) 0.24.2, the only dev dependency, bundles the modules into one file. A service worker and a web app manifest make it installable and offline-first. The map is inline SVG; the camera feed and thumbnails are drawn on canvas. Node 24 (see `.nvmrc`) only to build tokens and the bundle and to run the local server. Nothing loads from the network at runtime: the type is Inter when installed and the system UI font otherwise.

A production build would wrap the app in a native shell (for example Capacitor with the vendor SDK or MAVLink) or talk to a bridge on the controller over a local WebSocket, because mobile Safari has no Web Bluetooth, WebUSB or WebSerial. Swap the generated basemap for offline vector tiles (for example PMTiles with MapLibre) for real areas.

## Credits
- Visual design starts from the Slingshot Edge Figma file (2020 MVP companion app for FEMA damage reports): dark Material theme, 64px app rail, 514px side drawer.
- [esbuild](https://esbuild.github.io/) (MIT) for bundling.
- Icon geometry follows [Material Symbols](https://fonts.google.com/icons) (Apache 2.0).
- Street names, structures, imagery, detections and costs are simulated.

## License
Code: [MIT](LICENSE). Art, 3D models and images: © Jerry Borunda, all rights reserved.

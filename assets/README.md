# Cℓum website — v4.0

## Folder structure
- `index.html` — root entry point (redirects to `home/index.html`, suitable for GitHub Pages)
- `home/` — homepage HTML, CSS and JS
- `game-profiles/` — game selection page HTML, CSS and JS
- `valorant/` — VALORANT page HTML, CSS and JS
- `mobile-legends/` — Mobile Legends page HTML, CSS and JS
- `dota-2/` — Dota 2 page HTML, CSS and JS
- `dead-by-daylight/` — Dead by Daylight page HTML, CSS and JS
- `social-media/` — Social Media page HTML, CSS and JS
- `assets/` — shared images and animations

Each page folder contains exactly its own `index.html`, page-specific CSS and page-specific JS.
The only shared folder is `assets/`, because the same artwork may be used on multiple pages.

## Updating one page
Replace only that page's folder when its HTML/CSS/JS changes. Keep the shared `assets/` folder untouched unless a new or changed image is explicitly supplied. All page-to-page links are relative and point to the other page folders.

## Important
The uploaded source archive does not contain `assets/dota-arc-warden.png`, although `dota-2/index.html` references it. Add that image to `assets/` when available.

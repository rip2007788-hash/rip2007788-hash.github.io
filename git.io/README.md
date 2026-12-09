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


## Current additions
- First-visit Cℓum.exe startup/loading animation on the home page (Skip button; runs once per browser using localStorage).
- Shared Energy Orb cursor on all pages: glowing orb, energy trail, hover enlargement, click wave. Disabled on touch devices and when reduced motion is requested.
- The home menu contact button is labeled `WRITE TO ME` and opens https://t.me/Zet_and_Selfs.
- No page-transition animations are included.


## Digital Glitch page transitions
Internal navigation between site pages uses a short (~500 ms) Digital Glitch effect: horizontal digital bands, cyan/magenta RGB accents, flicker, and a matching reveal on the destination page. External links, downloads, modifier-clicks, and same-page anchors are left alone. Reduced-motion preferences disable the transition.


## Energy Portal contact animation
Clicking `WRITE TO ME` dissolves the main menu into glowing particles, forms a cyan energy sphere and expanding portal rings, displays `OPENING DIRECT MESSAGES`, then navigates to the linked Telegram profile in the same tab (without opening an about:blank tab). The animation is responsive and respects reduced-motion preferences.


## Energy Portal navigation fix
The contact animation now runs in the current tab and then navigates directly to Telegram. It no longer creates an `about:blank` popup.

# Ranika Design — Brand Experience

An immersive, scroll-driven brand experience for **Ranika Design** — a design-led manufacturer of apparel, fashion accessories and home décor, crafting traditional Indian artistry for global brands since 1983.

## Run locally
It's a static site. Either open `index.html` directly, or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

(Serving is recommended so the fonts and `text/babel` Tweaks panel load cleanly.)

## Deploy on GitHub Pages
1. Push this folder to the repo root.
2. Repo **Settings → Pages → Build and deployment → Source: Deploy from a branch**.
3. Branch: `main`, folder: `/ (root)`. Save.
4. Your site goes live at `https://<user>.github.io/ranika/`.

## Files
- `index.html` — the live site (markup + styles; uses `assets/brand/` photography from the brand portfolio PDF)
- `index.bundled.html` — original single-file offline bundle (backup)
- `scripts/build-index.js` — rebuilds `index.html` image paths from `index.bundled.html` + brand assets
- `css/ranika.css` — design system reference (styles are inlined in `index.html`)
- `js/ranika.js` — scroll engine (parallax, reveals, heritage journey, counters, constellation)
- `js/tweaks-mount.jsx` + `tweaks-panel.jsx` — in-page Tweaks panel (headline font, motion, hero copy, tones)
- `assets/` — logos + photography
- `standalone.html` — a single self-contained file (everything inlined; works fully offline)

## Notes
- Fonts (Inknut Antiqua + Metropolis) load from CDNs; an internet connection is needed for the exact brand fonts. They fall back gracefully otherwise.
- Global-reach figures (40+ years, 25+ countries) are illustrative placeholders — update them in `index.html`.

© 2026 Ranika Design.

# DANIG: project context

Sound from Earth-data video. Plain HTML, CSS and JS, no build step. Run `python3 server.py`.

## Layout
- `index.html`: landing, mode picker, carousel, Location player
- `js/config.js`: paths (`DANIG.dirs`), `DANIG.keys`, `CONFIG` switches, globe, intro, stars
- `js/core/`: `keys.js` (helpers, button badges), `keyboard.js` (the one dispatcher)
- `js/ui/`: `sheets.js`, `loader.js`, `fit.js`, `intro.js`, `space.js` (stars, globe), `sfx.js`
- `js/main/` (index.html only): `navigation.js`, `coverflow.js`, `sweep-bridge.js`
- `css/`: `base.css` (tokens, glass, components), `shell.css`, `screens.css`, `responsive.css` (last)
- `locationmode/`, `sweepmode/`, `assets/`, `tools/`: unchanged apart from `sweepmode/sweep.html` paths

## Load order (matters)
config, sfx, mode config and presets, keys, sheets, loader, sweep-bridge, keyboard, navigation, coverflow, fit,
Location scripts, intro. Capture-phase key listeners run in this order: loader, sweep-bridge, keyboard.

## Shared interfaces
- `DANIG.tell / say / is / keyOf / keyText / label / decorate`, `DANIG.sheets`, `DANIG.nav`, `DANIG.coverflow`
- `window.spot*`: hooks provided by the Location engine
- A button gets a shortcut from `data-act="name"` plus an entry in `DANIG.keys`

## Intro
Tap or Space, grey globe, ring with notes, burst, page. The ring starts within 1.2 s even if the globe is slow.
`CONFIG.intro.reducedMotion`: `"calm"` (default) or `"skip"`. `.intro-title` has `opacity:0` (the DANIG word is hidden).

## Motion
`CONFIG.motion` in `js/config.js`: `"full"` (current) ignores the device's reduced-motion setting, `"system"` follows it.
JS asks `DANIG.reducedMotion()`; CSS uses `html.calm`.

## Responsive behaviour
- Stars: two cached 384px tiles animated by CSS (`space.js`, `shell.css`), sized against the zoom level at page load.
- Carousel: horizontal everywhere, one card each side (`near: 1`); the portrait mode picker is stacked.
- Any portrait screen (type and controls scale with width): one-column players (end of `css/responsive.css`).

## Conventions
ES5 style IIFEs, no modules. 8px spacing tokens. Small-screen overrides go in `css/responsive.css`.

## Still to do
- Split the Location engine and `sweep.js`; move them into `js/` (needs `tools/make-plugins.py` paths)
- Merge duplicate selectors across `shell.css` and `screens.css` (`.landing`, `.slot`, `.sheet`)
- `README.md` still names the old files

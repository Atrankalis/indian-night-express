# The Indian Night Express

Invitation site for a private dinner on 18 December 2026, themed as a 1930s
Indian railway dining service. Plain HTML, CSS and JavaScript: no build step,
no dependencies. Deployed on Netlify.

## Files

| Path | What it holds |
|---|---|
| `index.html` | All page content and markup |
| `css/site.css` | Styles. The colour palette is defined once at the top as CSS variables (`--cream`, `--gold`, `--red` …) |
| `js/main.js` | Status board, countdown, route picker, menus, telegram form, background video playback |
| `assets/img/` | Photos, posters and ticket scans |
| `assets/video/` | Short background loops. Each sits on top of a still image that shows while it loads or if it fails |

## Preview locally

Open `index.html` directly, or serve the folder (recommended, so paths behave
as they will online):

```sh
npx serve .
```

To test the telegram form end to end, use `npx netlify dev` instead. The form
is handled by Netlify Forms (the hidden `<form name="telegram">` at the bottom
of `index.html` registers it at deploy time), so it does nothing on other hosts.

## Event phases

The banner and departures board change with the time:

| Phase | When |
|---|---|
| `before` | Until 18 Dec 17:30 (Oslo time) |
| `boarding` | 18 Dec 17:30 until 19 Dec 04:00 |
| `after` | From 19 Dec 04:00 |

Force a phase with a URL parameter: `?phase=before`, `?phase=boarding` or
`?phase=after`. Times are set at the top of `js/main.js` (`DEPART`, `ARRIVED`,
in UTC).

## Editing content

- **Route stations**: the `STOPS` array in `js/main.js` holds the text. The
  station buttons and background images are in the `#route` section of
  `index.html`, in the same order.
- **Departures board and banner**: `ROWS` and `BANNER` in `js/main.js`.
- **Everything else**: directly in `index.html`.

## Styling

`css/site.css` is in three parts: the colour palette (`:root`), page-level
rules (hero, bands, menus, animations), then reusable classes grouped by
section. The classes used most:

| Class | Used for |
|---|---|
| `.eyebrow` | Small spaced-out gold label above a heading |
| `.section-title` | Large uppercase section heading |
| `.label`, `.info-label` | Small uppercase labels |
| `.card-title` | Heading inside a card (fares, connections) |
| `.band-title`, `.band-note` | Text on the full-width image bands |
| `.wrap` | Centred 1200px content column with section padding |

The two tables are styled from the stylesheet: `.board` (departures, rows built
in `js/main.js`) and `.network` (connecting services; cell classes `time`,
`train`, `remark`, and `tonight` for the highlighted row).

Inline `style="..."` attributes remain only for one-off layout details. When
adding a new section, copy an existing one and reuse its classes.

## Performance notes

- Background videos below the hero use `preload="none"` and are started and
  paused by `js/main.js` as they come near the screen.
- All `<img>` tags use `loading="lazy"`. Keep that on new images below the hero.

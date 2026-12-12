# The Indian Night Express

Invitation site for a private dinner on 18 December 2026, themed as a 1930s
Indian railway dining service. Plain HTML, CSS and JavaScript: no build step,
no dependencies. Deployed on Netlify.

Only `public/` is served. The guest list sits outside it, so it stays private.

## Files

| Path | What it holds |
|---|---|
| `public/index.html` | All page content and markup, including the check-in window |
| `public/css/site.css` | Styles. The colour palette is defined once at the top as CSS variables (`--cream`, `--gold`, `--red` …) |
| `public/css/checkin.css` | Styles for the hero buttons and the check-in window |
| `public/js/main.js` | Status board, countdown, route picker, menus, telegram form, background video playback |
| `public/js/checkin.js` | Passenger check-in |
| `public/assets/img/` | Photos, posters and ticket scans |
| `public/assets/video/` | Short background loops. Each sits on top of a still image that shows while it loads or if it fails |
| `netlify/functions/reservation.mjs` | Looks up one ticket number |
| `netlify/functions/data/guests.json` | The guest list (private) |
| `netlify.toml` | Publish and functions folders |

Other paths in this README are relative to `public/`.

## Preview locally

```sh
npx netlify dev
```

This serves `public/` and runs the ticket lookup. `npx serve public` is enough
for the page alone, but check-in does not work there.

The telegram and check-in forms are handled by Netlify Forms (the hidden forms
at the bottom of `index.html` register them at deploy time). Netlify Forms does
not run locally: under `netlify dev` a check-in ends with the "NOT sent" error.
To test sending for real, use a Netlify deploy preview.

## Passenger check-in

1. **Ticket**: `js/checkin.js` posts the number to the `reservation` function,
   which returns title, name, coach and seat for that ticket only, or a 404.
   Spaces, letter case and leading zeros do not matter.
2. **Particulars**: the passenger's answers.
3. **Boarding**: the stamp and summary, shown only once Netlify has accepted
   the form. Entries are under Forms > `checkin` in Netlify. A passenger who
   checks in twice has two entries: use the latest.

- **Change a guest or seat**: edit `guests.json` and deploy.
- **Special greetings**: `SPECIAL` in `js/checkin.js`, matched on first name so
  that no real ticket number appears in public code. The number on the site's
  ticket image (048200) is not a real ticket either.
- **Add a field**: add it to the window, to `send()` in `js/checkin.js` and to
  the hidden `<form name="checkin">`. The names must match.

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
- **Check-in**: fixed text in `index.html`, changing text in `TEXT` in
  `js/checkin.js`.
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

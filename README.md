# The Indian Night Express

Invitation site for a private dinner on 18 December 2026, themed as a 1930s
Indian railway dining service. Plain HTML, CSS and JavaScript: no build step,
no dependencies. Deployed on Netlify.

Only `public/` is served, so the site never sends out the guest list. The list
is still readable by anyone who can read this repository. Phone numbers must
never be added here: they belong in a Netlify environment variable.

## Files

| Path | What it holds |
|---|---|
| `public/index.html` | All page content and markup, including the check-in window |
| `public/css/site.css` | Styles. The colour palette is defined once at the top as CSS variables (`--cream`, `--gold`, `--red` …) |
| `public/css/checkin.css` | Styles for the hero button and the check-in window |
| `public/js/main.js` | Status board, countdown, route picker, menus, background video playback |
| `public/js/crew.js` | The railway staff: names, titles, texts and photos, plus the swipe hint and dots shown on phones |
| `public/js/checkin.js` | Passenger check-in |
| `public/assets/img/` | Photos, posters and ticket scans. `ticket-title.webp` is cut from `ticket-front.webp` for the punched ticket at the end of check-in |
| `public/assets/img/crew/` | Staff photos |
| `public/assets/video/` | Short background loops. Each sits on top of a still image that shows while it loads or if it fails |
| `netlify/functions/reservation.mjs` | Looks up one ticket number |
| `netlify/functions/data/guests.json` | The guest list |
| `netlify.toml` | Publish and functions folders |

Other paths in this README are relative to `public/`.

## Preview locally

```sh
npx netlify dev
```

This serves `public/` and runs the ticket lookup. `npx serve public` is enough
for the page alone, but check-in does not work there.

The check-in form is handled by Netlify Forms (the hidden form at the bottom of
`index.html` registers it at deploy time). Netlify Forms does
not run locally: under `netlify dev` a check-in ends with the "NOT sent" error.
To test sending for real, use a Netlify deploy preview.

## Passenger check-in

Any button with the `data-checkin` attribute opens the window.

1. **Ticket**: `js/checkin.js` posts the number to the `reservation` function,
   which returns title, name, coach and seat for that ticket only, or a 404.
   Spaces, letter case and leading zeros do not matter. The board turns from
   WL 7 to RAC, and to CNF only when the ticket is found.
2. **Particulars**: allergies, spice, a four-legged companion and, except for
   Ida, a telegram. The four spice names are also printed on the dinner menu.
3. **Boarding**: the punched ticket, stamp and summary, shown only once Netlify has accepted
   the form. Entries are under Forms > `checkin` in Netlify. A passenger who
   checks in twice has two entries: use the latest.

- **Change a guest or seat**: edit `guests.json` and deploy.
- **Special greetings**: `SPECIAL` in `js/checkin.js`, matched on first name so
  that no real ticket number appears in public code. The number on the site's
  ticket image (048200) is not a real ticket either.
- **Add a field**: add it to the window, to `send()` in `js/checkin.js` and to
  the hidden `<form name="checkin">`. The names must match.

## Event phases

The departures board changes with the time:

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
- **Railway staff**: `CREW` and `TEAMS` in `js/crew.js`. The dots under the
  cards follow `CREW`, so they need no separate change. Photos are in
  `assets/img/crew/` (portraits 800 x 1000, group photos 1200 x 800), except
  Fivel's (`assets/img/fivel.jpg`). Each portrait's `position` keeps the face
  in view where a card crops the photo.
- **Departures board**: `ROWS` in `js/main.js`. On phones each row is shown as
  a small block (time, service, destination, status), without the platform.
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
| `.card-title` | Heading inside a card (fares) |
| `.band-title`, `.band-note` | Text on the full-width image bands |
| `.wrap` | Centred 1200px content column with section padding |

The departures table is `.board`, with rows built in `js/main.js`.

Inline `style="..."` attributes remain only for one-off layout details. When
adding a new section, copy an existing one and reuse its classes.

## Performance notes

- Background videos below the hero use `preload="none"` and are started and
  paused by `js/main.js` as they come near the screen.
- All `<img>` tags use `loading="lazy"`. Keep that on new images below the hero.

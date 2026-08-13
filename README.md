# Nigerian Railway Corporation — home page

A redesign of the NRC home page as a modern civic transport site. Static
HTML, CSS and JavaScript with no build step, no framework and no
dependencies — open `index.html` and it runs.

## Running it

```bash
node server.js
```

Serves the site at `http://localhost:5173`. Set `PORT` to use a different
port. `server.js` is about 60 lines of Node standard library; there is
nothing to install.

You can also just open `index.html` directly in a browser. Everything
works except the Google Fonts request, which needs a connection.

## Layout

```
index.html            the whole page
css/styles.css        one stylesheet, organised by section
js/main.js            all behaviour, plain DOM APIs
assets/               photography and the logo — see assets/README.md
server.js             the dev server
fleet-section.html    the fleet section, lifted off the page (see below)
```

## Sections, in order

| Section | Surface | What it does |
|---|---|---|
| Hero | photo | Rotating stage of six views, each with its own place caption, over the booking widget and feedback card |
| Stats strip | light | Four credibility figures |
| Departures | **dark** | Live board with a Lagos-time clock |
| The network | light | Bookable routes and the construction programme sharing one map, switched by tabs |
| Simple by design | light | How booking works, in four steps |
| On board | **dark** | The three travel classes |
| Find a station | light | Twelve stations, filterable by line and searchable |
| Service updates | light | Three notices, image-led |
| Common questions | light | Accordion, one panel open at a time |
| NRC Mobile | **dark** | App promotion with a boarding pass fed from a dispenser |
| Footer | light | Joined to the section above, over a photographic landscape |

The dark surfaces fall at roughly every fourth section, which is what
keeps the light runs from flattening out. Worth preserving if you add
sections.

## Design system

Three type families do all the work: **Archivo** for display, **Instrument
Serif** italic for the accent word in headings (`<em>` inside an `h2`), and
**Inter** for body, with **IBM Plex Mono** for labels, codes and timetable
figures.

Corner radii come from three tokens in `:root` — `--radius` (containers and
cards), `--radius-lg` (large surfaces) and `--btn-r` (buttons). Text inputs
sit at 16px. Corners are smoothed with `corner-shape: squircle` behind an
`@supports` guard, so browsers without it fall back to a normal arc. If you
add a rounded component, add its selector to that block too or it will look
subtly different from everything around it.

Two patterns tie the page together. Reuse them rather than inventing a third:

- **`.rail-rule`** — a length of running track. Heads most sections and
  animates in on scroll.
- **The warm card** — `linear-gradient(168deg, #FCFAF3, #F4EFE3)` with an
  inset top highlight and a 4px dashed rail across the head. Used by the
  station, update, pricing and stat cards.

## Behaviour

Everything in `js/main.js`, no libraries:

- Hero stage rotates on a timer, pauses when the tab is hidden, and the
  caption cross-fades at the midpoint of the picture change
- Custom dropdowns and a month calendar replace the native `select` and
  `date` controls; the native elements stay in the DOM, hidden, so the form
  keeps its semantics and its values
- Network tabs re-light the map to match the visible set of lines
- Station filtering by line and free text, with an empty state
- Nav dropdowns, mobile menu accordion, FAQ accordion — all keyboard
  reachable, all closing on `Escape`
- Counters, scroll reveals and the drawn rails all respect
  `prefers-reduced-motion`

## Known gaps

**The figures are placeholders.** Passenger numbers, kilometres open and
under construction, completion percentages and the on-time rate were all
written to make the design work. They need checking against real NRC data
before this goes public.

**Navigation is institutional, the page is task-led.** The nav is Districts,
Departments, Our services and About us — an org chart. The page below is
booking, departures, routes, stations and updates. There is no permanent
route to *Book a ticket* or *Schedules* in the navigation; those tasks live
only on this page. Worth resolving when the other pages are built.

**Nothing routes yet.** Every link points at an anchor on this page.

**`fleet-section.html`** holds the fleet gallery, taken off the home page.
It is ready to drop into an About us → Gallery page.

**Districts versus lines.** The nav promises seven operating districts;
the station finder filters by the four intercity lines. Those are different
taxonomies and will need reconciling.

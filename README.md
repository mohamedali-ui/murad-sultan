# مراد سلطان — Murad Sultan Graphic Design

Static site. No build step: open `index.html` or serve the folder.

## Files
- `index.html` — all markup and content.
- `assets/style.css` — design system, layout, components.
- `assets/main.js` — intro, hero, scroll deconstruction, filters, lightbox.
- `assets/gsap.min.js`, `assets/ScrollTrigger.min.js` — GSAP 3.12.5, vendored.
- `assets/syne-latin.woff2` — display face. `assets/cairo-arabic.woff2` — Arabic UI face.
  `assets/space-grotesk-latin.woff2` — Latin UI face (declared under the Cairo family with a Latin unicode-range).
- `assets/murad-portrait.jpg` — his photo, cleaned (top-left text removed).
- `assets/murad-portrait-original.jpg` — his original file, untouched.
- `assets/murad-portrait-720.jpg` — 720px copy for phones.
- `assets/preview.png` — 1200x630 link preview.

## Hero camera clip
`assets/teardown.mp4` — 1080x1352, 30 fps, 12.5 s, 1,871,304 bytes, no audio, H.264 (faststart).
Full exploded view of the camera: the lens barrel opens along its axis into its real rings and
elements, the body panels, top plate, hot shoe, viewfinder, grip, dials and rear panel separate
outward with a stagger, then one reassembly and a flash at the lens mouth. The hero plays it muted
and looped behind the copy at 92% opacity (0.9 on phones), with `.hero-scrim` darkening only the
band behind the headline, tagline and button so the camera stays visible.
`assets/teardown-poster.jpg` — 47,853 bytes, the poster frame at the same 1080x1352 resolution, so
nothing downloads until the clip plays.

The model is "Sony A7iii" by **me_blender** on Sketchfab
(https://sketchfab.com/3d-models/sony-a7iii-8a7dc5f6ee384d1a9975000992c29b01), licence
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.en). It was adapted and animated for
this site: the mesh was split into its real parts and re-animated as the hero teardown clip.
Attribution is in the site footer, linking the model and the licence, and must stay there while the
clip is on the page.

## Adding the real work
Every tile in `#workGrid` is a placeholder. To place a piece:

1. Put the image in `assets/` (e.g. `assets/work-logo-01.jpg`).
2. In `index.html`, inside that card's `<span class="work-media">`, add
   `<img src="assets/work-logo-01.jpg" alt="..." loading="lazy">` and delete the
   `work-ghost` and `ph-tag` spans in that card.
3. In `assets/main.js`, give the card's button `data-img="assets/work-logo-01.jpg"` and set
   `.lightbox-media` to that image on open, so the piece opens full size.

## Contact
The WhatsApp number lives in `assets/main.js`: `WA_NUMBER = '201120687756'`.
The prefilled message is `WA_TEXT` just below it.

## Motion
GSAP + ScrollTrigger only. The deconstruction section (`#morph`) is a pinned, scrubbed
timeline; every reveal respects `prefers-reduced-motion`, in which case the page renders
statically with no pinning.

## Testimonials

The four client reviews in `index.html` are **placeholder copy, not real clients**.
They sit inside one marked block:

```
<!-- SAMPLE TESTIMONIALS — placeholder copy, not real clients. -->
<section class="testi" id="words"> ... </section>
```

To swap in real ones, edit that block only: each `<blockquote>` is one review and
each `<figcaption>` carries the first name and the role. The Arabic text lives in
the HTML; the English translation lives in `assets/main.js` under `I18N.en`
(`testi.q1`…`testi.q4`, `testi.n1`…`testi.n4`, `testi.r1`…`testi.r4`).
Nothing on the page labels them as samples — that is deliberate, so replace them
before the site is used to win work.

## Sample work images

`assets/works/w00.jpg` … `w13.jpg` are **original compositions made for this site as stand-ins**,
not Murad's portfolio and not anyone else's work. They exist so the grid reads as a designed
exhibit before his files arrive.

To swap in his real pieces: drop the new images into `assets/works/` using the same file names
(`w00.jpg` … `w13.jpg`), and nothing else needs to change. The order maps to the grid:
`w00`–`w01` logos, `w02`–`w03` YouTube thumbnails, `w04`–`w05` posters, `w06`–`w07` social,
`w08`–`w09` book covers, `w10`–`w11` stories, `w12`–`w13` video. Square or 4:5 crops work best.

# J. Joseph Salon

A modern, high end marketing site for J. Joseph Salon, an award winning collection of upscale hair salons across Tampa Bay. Built as a fast, self contained static site with rich motion.

## Highlights

- **Cinematic hero** with a background video and a real photo poster. The hero is exactly one viewport tall and never scrolls inside itself.
- **GSAP motion**: preloader, hero text reveal, scroll reveals, parallax, animated counters, an infinite marquee, a custom cursor, and magnetic buttons.
- **Lenis smooth scrolling** wired into the GSAP ticker and ScrollTrigger.
- **Fully responsive** from large desktops down to small phones, with a fullscreen mobile menu.
- **Accessible motion**: everything respects `prefers-reduced-motion` and the custom cursor is disabled on touch devices.
- Real brand content: owner Roy Naccour, elite Redken positioning, Tampa A List awards, five Tampa Bay locations, and real hours and phone number.

## Run it

It is a plain static site, so any static server works:

```bash
python3 -m http.server 8123
# then open http://localhost:8123
```

No build step and no install required. GSAP, ScrollTrigger, ScrollToPlugin, and Lenis are bundled under `js/vendor/`, so it also runs offline.

## Structure

```
index.html              Markup and copy
css/style.css           All styles and responsive rules
js/main.js              GSAP + Lenis interactions
js/vendor/              Bundled libraries (no CDN needed)
assets/img/             Salon photography
assets/video/           Drop hero.mp4 here to use your own footage
assets/favicon.svg
```

## Swapping in your own media

- **Photos**: replace the files in `assets/img/`. Several lookbook tiles also pull from Unsplash; replace those `src` values in `index.html` with your own images whenever you like.
- **Hero video**: drop a file at `assets/video/hero.mp4`. The hero `<video>` already lists that path as its first source, so your footage is used automatically. The poster image is shown until the video can play, so the hero always looks complete.

## Booking form (wire up the backend later)

The booking form in the `#book` section is front end only for now and confirms locally. To connect it to a real backend or booking API, set a `data-endpoint` URL on the form:

```html
<form class="book__form" id="bookForm" data-endpoint="https://api.yoursite.com/booking">
```

When `data-endpoint` is present, `js/main.js` POSTs the form fields as JSON to that URL and reports success or failure. That is the single integration point for the API work.

## Notes on imagery

The bundled interior photos are premium placeholders chosen to match the brand. For the live site, swap in the salon's own photography of the team, the space, and real client transformations for the strongest result.

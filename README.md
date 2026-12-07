# Ahmed Badr - Portfolio

A one-page personal portfolio for Ahmed Badr, a front-end developer working in Angular. Plain HTML, CSS and JavaScript, no build step.

## What it does

A single scrolling page with nine sections: hero, selected impact, about, skills, architecture, experience, projects, education and contact. The project section is a set of case studies, each with a problem / built / impact breakdown and a technology tag row, and the whole grid can be filtered by category (SaaS, LMS/SMS, ERP, UI & performance).

The contact form posts to a Google Sheet through a Google Apps Script web app, so messages land in a spreadsheet without a server. If no endpoint is configured, the form falls back to opening the visitor's mail client. The CV is served as a PDF from the same folder, for viewing or download.

## Stack

| Layer | Used |
| --- | --- |
| Markup / styling | HTML5, CSS3 (custom properties, grid, flexbox), no framework |
| Behaviour | Vanilla JavaScript (ES6+), a single `script.js` |
| Scroll animation | [AOS](https://michalsnik.github.io/aos/) 2.3.4 |
| Motion | [GSAP](https://gsap.com/) 3.12.5 + ScrollTrigger |
| Typing effect | [Typed.js](https://mattboldt.com/demos/typed-js/) 2.1.0 |
| Card tilt | [Vanilla-tilt.js](https://micku7zu.github.io/vanilla-tilt.js/) 1.8.1 |
| Fonts | Google Fonts: Outfit, Fira Code |
| Form backend | Google Apps Script, writing to Google Sheets |

All third-party libraries load from CDNs (unpkg, cdnjs, jsDelivr), so the page needs a network connection for animation and fonts. Fonts and animation degrade to plain content without it.

## Features

- Animated particle canvas background, gradient orbs, and a scroll progress bar
- Custom cursor and follower, disabled on touch devices
- Scroll-reveal on sections and cards (AOS), plus GSAP ScrollTrigger timelines
- Typed rotating role text in the hero, and counters that animate when scrolled into view
- Tilt effect on project cards, magnetic hover on social buttons
- Category filter for the project case studies
- Responsive layout with a hamburger menu below 900px, plus a skip-to-content link
- Accessible details: focus states, ARIA labels on the menu button, reduced-motion fallback in CSS
- SEO and social metadata: description, theme colour, Open Graph and Twitter card tags
- Contact form with client-side validation and inline status messages

## Run locally

There is no build step and no dependencies to install. Open `index.html` in a browser, or serve the folder so relative paths and the PDF behave the same as on a host:

```sh
# from this folder
python3 -m http.server 8000
# then open http://localhost:8000
```

## Contact form setup

`script.js` holds the Apps Script endpoint in `GOOGLE_SHEETS_ENDPOINT`. To point it at your own sheet, follow `GOOGLE_SHEETS_SETUP.md`, which covers creating the Apps Script project, deploying it as a web app, and pasting the URL back into `script.js`. `google-apps-script.js` is the script that appends each submission as a row.

## Structure

```
index.html                 the whole page: nav, nine sections, footer
style.css                  design tokens, layout, responsive and motion styles
script.js                  cursor, particles, counters, filters, form submit
google-apps-script.js      Apps Script that appends form rows to the sheet
GOOGLE_SHEETS_SETUP.md     step-by-step form backend setup
Ahmed-Badr-CV.pdf          CV served from the site
```

## Deploying

The site is fully static. Any static host works: GitHub Pages, Netlify, Vercel, or plain file hosting. Upload the folder as-is; `index.html` must stay at the root.

## Notes

- No live deployment URL is recorded in this repository.
- No screenshots are included in the repository; the page itself is the demo.
- The impact figures on the page are the owner's own project metrics, not benchmarked data.

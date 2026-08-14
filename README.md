# Julian Galperin - Portfolio

Personal website and resume, built with plain HTML, CSS, and JavaScript.

Live site: https://jgalpy.github.io/website/

## What's in this repo

- `index.html`: page structure and content
- `styles.css`: styling and responsive layout
- `script.js`: navigation behavior, visitor map animation, and analytics events
- `assets/earth-satellite.jpg`: map texture used in the hero visitor card

## Features

- Resume-focused personal site (About, Resume, Contact)
- Animated visitor map card in the hero section
- Google Analytics 4 integration
- Custom `contact_click` event tracking for email and LinkedIn links
- No frameworks or build tooling

## Run locally

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Analytics

This site uses Google Analytics 4.

- Measurement ID is configured in `script.js`.
- `contact_click` fires when visitors click email or LinkedIn links.
- Localhost runs with GA debug mode enabled.

### View analytics

- Realtime: active visitors and current traffic
- DebugView: local testing and event validation
- Engagement > Events: `contact_click` counts
- User attributes > Demographic details: country/region breakdown

## Privacy note

- The site uses GA4 for aggregate usage metrics.
- The visitor map card uses an IP geolocation API (`ipwho.is`) to show approximate location in the hero animation.
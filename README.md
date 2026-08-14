# Personal Portfolio Website

A personal website showcasing resume and contact information, built with plain HTML, CSS, and JavaScript with no build tools or frameworks required.

## Structure

```
index.html   – Main page (hero, about, resume, contact)
styles.css   – All styles (responsive, dark-mode)
script.js    – Active nav highlighting + analytics tracking
```

## Running locally

Open `index.html` directly in a browser, or serve with any static file server:

```bash
npx serve .
# or
python3 -m http.server
```

## Google Analytics

The site is prepared for Google Analytics 4, but tracking is disabled until you add your Measurement ID.

1. Create a GA4 property in Google Analytics.
2. Go to Admin > Data Streams > Web.
3. Copy your Measurement ID, which looks like `G-XXXXXXXXXX`.
4. Replace `G-XXXXXXXXXX` at the top of `script.js` with your real ID.
5. Push the change to GitHub Pages.

### Where to view metrics

1. Realtime: confirm current visitors and local test traffic.
2. Reports snapshot: high-level traffic overview.
3. Reports > User attributes > Demographic details: geography by country and region.
4. Reports > Engagement > Events: custom `contact_click` event counts for email and LinkedIn clicks.

### Testing on localhost

When the site runs on `localhost` or `127.0.0.1`, GA4 is configured with debug mode enabled automatically.

1. Start the site locally.
2. Open the site in your browser.
3. Open Google Analytics and go to Admin > DebugView or Reports > Realtime.
4. Click the email or LinkedIn links.
5. Confirm that `contact_click` events appear with `contact_method` set to `email` or `linkedin`.
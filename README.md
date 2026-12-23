# Julian Galperin

Personal website, built with plain HTML, CSS, and JavaScript. No build step.

Live site: https://jgalpy.github.io/website/

## Run locally

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`. Local visits are not counted in analytics.

## Contact form

Messages are sent through [Web3Forms](https://web3forms.com). Set `WEB3FORMS_KEY` in `script.js` to turn the form on. While it is empty, the page shows only the email address.

## Analytics

The site uses Google Analytics 4. The measurement ID is in `index.html`.

| Event | When it fires |
| --- | --- |
| `contact_form_sent` | A message was accepted for delivery |
| `contact_click` | Someone clicked the email or LinkedIn link |

Mark both as key events under Admin > Data display > Events.

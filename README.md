# 7 Steps to Success Agent Launchpad

A premium static onboarding microsite built with HTML, CSS, and lightweight JavaScript.

## Project Structure

- `index.html` — main onboarding microsite
- `css/tokens.css` — design tokens
- `css/components.css` — shared component rules
- `css/styles.css` — layout and page styling
- `js/main.js` — data loading, rendering, link generator, copy actions
- `data/site.json` — site config and link templates
- `data/steps.json` — ordered onboarding step content
- `assets/logo-dac.svg` — local logo file
- `vercel.json` — optional Vercel config

## Local Run

Because the site loads local JSON with `fetch`, serve it through a local web server instead of opening `index.html` directly.

### Option 1 — Python
```bash
python -m http.server 8000

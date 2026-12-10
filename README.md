# SLAIC Systems

Public website for SLAIC Systems (St. Lawrence AI Connections), built and run locally in Potsdam, NY.

- Email: slaic.hq@gmail.com
- Phone: (315) 244-4155
- Service area: St. Lawrence County and the North Country, NY
- Focus: custom dashboards, trackers, and automations for small and local businesses

## Structure

- `index.html`: homepage (hero HUD, outcomes, demos, flows, process, contact)
- `css/style.css`: North Country command HUD styles
- `js/main.js`: boot sequence, HUD rails, reveals, contact form
- `js/orb.js`: hero orb (Three.js with a 2D canvas fallback)
- `js/demos.js`: interactive demo trackers (demo data only)
- `js/flows.js`: animated flow diagrams and network graph
- `404.html`: HUD style not-found page
- `blog/`: starter posts
- `assets/`: favicon, logo, and social sharing image

Changes pushed to the main branch publish through GitHub Pages. When a custom domain is registered, update the canonical URL, Open Graph URLs, `robots.txt`, and `sitemap.xml` to the new domain, then add the domain in the repository Pages settings.

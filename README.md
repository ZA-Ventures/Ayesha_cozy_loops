# Cozy Loops

Responsive, four-page handmade crochet catalogue and enquiry demonstration.
Built with HTML5, CSS3, JavaScript, real product photographs and JSON; no backend or framework.

## Run locally

Open this folder in VS Code and use Live Server to open index.html, or run:
```
python -m http.server 8000
```
Visit http://localhost:8000 in the browser. A local server is needed for JSON fetch.
The form only validates and shows a confirmation; it does not send or save enquiries.

## Files
- index.html: home and three-step ordering guide
- gallery.html: product catalogue with live search and category filter
- about.html: brand introduction and product-care table
- contact.html: client-side enquiry form
- css/style.css: responsive layout and dark/light themes
- js/app.js: navigation, localStorage, dynamic year, gallery and form
- data/items.json: eight products
- images/: original real product photographs and brand mark

Google Fonts are optional: fallback fonts are included in the stylesheet.

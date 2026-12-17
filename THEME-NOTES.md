# The Reading Room — "Obsidian & Gold" theme

Copy `templates/` and `static/` over your project (merge). Then delete the old,
now-unused files:  static/css/library-theme.css, static/css/atelier.css,
static/css/landing.css, static/js/atelier.js

New files
- static/css/luxe.css   one stylesheet: tokens, dark + light, all components
- static/js/luxe.js     theme toggle, mobile drawer, reveal, hover glow
- static/js/landing.js  book-wall + cursor lamp (landing page)
- templates/_messages.html  flash messages partial

Dark mode
- Default = dark luxe. Toggle (sun/moon button in header) switches to warm-ivory light.
- Choice is saved in localStorage ("rr-theme"); an inline script in <head> applies it
  before first paint (no flash). Sets html[data-theme] + data-bs-theme.
- To change colours: edit the tokens at the top of luxe.css (:root dark / [data-theme=light]).

Notes
- No external requests (fonts are your local .woff files) — safe for Iran.
- templates/home.html is an extra full home page. The site root currently serves
  landing.html (config/urls.py). To use home.html instead, point the "" route at it.
- Table pages stack into cards on phones (td[data-label]).
- All existing Django logic, URL names and test-asserted strings are unchanged.

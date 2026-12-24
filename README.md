# Two hearts, one journey

A scroll-driven wedding invitation website. Plain HTML, CSS and JavaScript, no build step.

- Change names, dates, places, functions and photos in `config.js`.
- Open it locally with `python -m http.server 4174` in this folder, then visit http://localhost:4174
- All illustrations were drawn in code. To repaint one, edit `tools/paint.js` and run `python tools/make.py <name>` (needs Chrome and Pillow).
- `guests.html` makes a personal link for each guest. A link ending in `#for=Sharma family` shows that name on the invitation.
- After changing names or dates, run `python tools/make_preview.py` and update the `og:` lines and title in `index.html`. The site is live at https://two-hearts-invitation.vercel.app. If that address changes, update the og: lines too.

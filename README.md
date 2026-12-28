# KINETIC // SUPPLY — E-Commerce Storefront & Browser DevTools Sandbox

A vanilla **HTML5, CSS3 (Grid, Flexbox & Custom Properties), and ES6+ JavaScript** e-commerce storefront built specifically for hands-on **Browser DevTools** learning.

## Quick Start

```bash
python3 server.py 8080
```

Then open **`http://127.0.0.1:8080`** in your browser and press **`F12`** (`Ctrl+Shift+I` / `Cmd+Option+I`).

## Project Structure

- `index.html` — Semantic HTML5 storefront, Quick-View `<dialog>`, slide-over Cart, and interactive **8-Mission DevTools Lab** drawer.
- `styles.css` — CSS Custom Properties (`:root` & `[data-theme="dark"]`), CSS Grid catalog, Flexbox controls, Box-Model X-Ray toggle, and responsive breakpoints.
- `app.js` — Product filtering/sorting, `fetch()` API calls, cart math, promo codes, `localStorage` / `sessionStorage` / `document.cookie` persistence, `window.kineticDebug` Console helpers, and toggleable **Bug Mode** for practicing breakpoints.
- `data/products.json` & `data/promos.json` — JSON endpoints fetched over HTTP.
- `server.py` — Lightweight Python HTTP server with `GET 200`, `POST 201`, custom response headers, and `GET 404` test endpoints.
- `DEVTOOLS_GUIDE.md` — **Full Step-by-Step Browser DevTools Guide (ADHD-Friendly Edition)** in easy English.

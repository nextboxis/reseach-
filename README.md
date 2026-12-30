# KINETIC // SUPPLY — E-Commerce Storefront & Browser DevTools Sandbox

A vanilla **HTML5, CSS3 (Grid, Flexbox & Custom Properties), and ES6+ JavaScript** e-commerce storefront built specifically for hands-on **Browser DevTools** learning—paired with a **[Complete Inch-by-Inch ADHD-Friendly DevTools Guide](./DEVTOOLS_GUIDE.md)** featuring **11 real-time open Chrome DevTools screenshots**.

## Quick Start

```bash
python3 server.py 8080
```

Open **`http://127.0.0.1:8080`** in Chrome/Chromium and press **`F12`** (`Ctrl+Shift+I` / `Cmd+Option+I`).

![KINETIC // SUPPLY with Live Chrome DevTools Open](./screenshots/01-storefront-overview.png)

---

## Start Learning: [DEVTOOLS_GUIDE.md](./DEVTOOLS_GUIDE.md) (11 Real-Time Open-DevTools Visuals)

Every chapter in **[DEVTOOLS_GUIDE.md](./DEVTOOLS_GUIDE.md)** breaks down Chrome DevTools inch by inch in easy English with `- [ ]` ADHD-friendly checklists and real-time screenshots of Chrome DevTools docked open beside the live store:

| `Elements` (Live DOM & `<dialog>` `top-layer`) | `Styles` (`display: none` Override & Dark Mode) |
| :---: | :---: |
| ![Elements Quick View](./screenshots/09-elements-quick-view-modal.png) | ![Styles Override](./screenshots/02-secret-banner-dark-mode.png) |

| `Layout` & `Computed` (CSS Grid Flags + 4-Color Box Model) | `Event Listeners` (`click` -> `app.js` Line Jump) |
| :---: | :---: |
| ![CSS Grid & Box Model](./screenshots/03-box-model-and-grid-xray.png) | ![Event Listeners](./screenshots/10-event-listeners-and-computed.png) |

| `Device Mode` (`Ctrl+Shift+M` Mobile Simulator) | `Console` (`console.table()` & `$0` Freebie Hack) |
| :---: | :---: |
| ![Mobile Simulator](./screenshots/08-mobile-responsive-view.png) | ![Live Console](./screenshots/04-console-table-and-freebie.png) |

| `Network` (`Fetch/XHR`, Secret Headers & Red `404`) | `Sources` (Paused on Breakpoint `app.js:534` + `Scope`) |
| :---: | :---: |
| ![Network 404](./screenshots/05-devtools-lab-and-404.png) | ![Sources Breakpoint](./screenshots/07-sources-price-bug-mode.png) |

| `Application` (`Local Storage` `kinetic_cart` JSON) | `Performance` & `Rendering` (Live Green `Paint Flashing`) |
| :---: | :---: |
| ![Application Storage](./screenshots/06-cart-promo-and-checkout.png) | ![Performance & Paint Flashing](./screenshots/11-performance-and-rendering.png) |

---

## Project Files

- **[DEVTOOLS_GUIDE.md](./DEVTOOLS_GUIDE.md)** — Full 12-chapter inch-by-inch Browser DevTools course in simple English for ADHD learners.
- **[index.html](./index.html)** — Semantic HTML5 storefront, Quick-View `<dialog>`, slide-over Cart, hidden comment secrets, and interactive **8-Mission DevTools Lab** drawer.
- **[styles.css](./styles.css)** — CSS Custom Properties (`:root` & `[data-theme="dark"]`), CSS Grid catalog, Flexbox controls, Box-Model X-Ray toggle, and responsive `@media` rules.
- **[app.js](./app.js)** — Live `fetch()` API calls, filtering/sorting, cart math, promo codes, `localStorage` / `sessionStorage` / `document.cookie` persistence, `window.kineticDebug` Console helpers, and toggleable **Bug Mode** (`calculateCartTotals()`).
- **[data/products.json](./data/products.json)** & **[data/promos.json](./data/promos.json)** — JSON endpoints fetched over HTTP.
- **[server.py](./server.py)** — Local Python HTTP server returning `GET 200`, `POST 201`, custom `X-DevTools-Secret-Header` headers, and `GET 404` JSON errors.

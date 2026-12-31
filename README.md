# KINETIC // SUPPLY — E-Commerce Storefront, Browser DevTools & Web Cybersecurity Lab

A vanilla **HTML5, CSS3 (Grid, Flexbox & Custom Properties), ES6+ JavaScript, and Python (`sqlite3` + HMAC JWT)** e-commerce storefront built for hands-on **Browser DevTools** & **OWASP Web/API Cybersecurity** mastery—paired with **two inch-by-inch ADHD-friendly handbooks** and **16 real-time open Chrome DevTools screenshots**:

1. **[DEVTOOLS_GUIDE.md](./DEVTOOLS_GUIDE.md)** — Complete 12-chapter Browser DevTools course (`Elements`, `Styles`, `Computed`, `Layout`, `Console`, `Network`, `Sources` Breakpoints, `Application`, `Performance`).
2. **[CYBER_SECURITY_GUIDE.md](./CYBER_SECURITY_GUIDE.md)** — Complete **8-Topic Red Team vs. Blue Team OWASP Cyber Lab** (`Price Tampering`, `Stored XSS & CSP`, `JWT Forgery & HttpOnly`, `IDOR/BOLA`, `SQL Injection`, `429 Rate Limiting`, `JS Secrets Recon`, and `HTTP Security Headers Grade F -> A+`).

## Quick Start

```bash
python3 server.py 8080
```

Open **`http://127.0.0.1:8080`** in Chrome/Chromium, press **`F12`**, and open either **`DevTools Lab [8]`** or **`Cyber Lab [0/8]`** in the header!

![KINETIC // SUPPLY with Live Chrome DevTools Open](./screenshots/01-storefront-overview.png)

---

## Level 2: [CYBER_SECURITY_GUIDE.md](./CYBER_SECURITY_GUIDE.md) (Red Team Attack vs. Blue Team Shield)

Flip the server live between **`🔴 VULNERABLE`** and **`🟢 HARDENED SHIELD`** to exploit 8 real OWASP flaws in Chrome DevTools, capture all `8/8` CTF flags (`F1`–`F8`), and verify every defense:

| Stored XSS (`Console` Execution & Flag `F2`) | SQL Injection (`' OR 1=1 --` in `Network -> Preview`) |
| :---: | :---: |
| ![Stored XSS in Console](./screenshots/14-cyber-xss-console-executed.png) | ![SQL Injection in Network](./screenshots/12-cyber-lab-sqli-network.png) |

| JWT `alg:none` Forgery (`login` -> `vault` `200 OK`) | Hardened Shield (`HTTP 429` + `CSP` Grade `A+` Headers) |
| :---: | :---: |
| ![JWT Cookies Forgery](./screenshots/13-cyber-jwt-cookies-forged.png) | ![Hardened 429 & CSP Headers](./screenshots/15-cyber-hardened-429-and-headers.png) |

| Hardcoded Client JS Secret Recon (`Sources -> app.js`) |
| :---: |
| ![Sources Secret Recon](./screenshots/16-cyber-sources-secret-recon.png) |

---

## Level 1: [DEVTOOLS_GUIDE.md](./DEVTOOLS_GUIDE.md) (11 Real-Time Open-DevTools Visuals)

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
- **[CYBER_SECURITY_GUIDE.md](./CYBER_SECURITY_GUIDE.md)** — Full 8-topic Red Team vs. Blue Team OWASP Web & API Cybersecurity guide with live Chrome DevTools walkthroughs.
- **[index.html](./index.html)** — Semantic HTML5 storefront, Quick-View `<dialog>`, slide-over Cart, **8-Mission DevTools Lab**, and **8-Flag Web Cybersecurity Lab**.
- **[styles.css](./styles.css)** — CSS Custom Properties (`:root` & `[data-theme="dark"]`), CSS Grid catalog, Flexbox controls, Box-Model X-Ray toggle, CyberSec Shield styling, and responsive `@media` rules.
- **[app.js](./app.js)** — Live `fetch()` API calls, filtering/sorting, cart math, promo codes, storage persistence, `window.kineticDebug` & `window.cyberDebug` Console toolkits, CTF flag scoreboard, and toggleable Bug Mode.
- **[data/products.json](./data/products.json)** & **[data/promos.json](./data/promos.json)** — JSON endpoints fetched over HTTP.
- **[server.py](./server.py)** — Local Python HTTP server (`sqlite3`, HMAC-SHA256 JWTs, `HttpOnly` cookies, BOLA ownership checks, `429` sliding-window rate limiter, and toggleable `CSP`/`X-Frame-Options` security headers).

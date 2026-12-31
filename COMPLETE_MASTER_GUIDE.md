# DevTools + Web Cybersecurity: Complete Visual Master Guide (Simple 2-Line ADHD Edition)

Everything from **[DEVTOOLS_GUIDE.md](./DEVTOOLS_GUIDE.md)** and **[CYBER_SECURITY_GUIDE.md](./CYBER_SECURITY_GUIDE.md)** merged into **ONE single visual handbook** with **all 16 real-time open Chrome DevTools screenshots**!

Every single screenshot below uses the exact same **zero-overload ADHD format**:
1. **What Is It?** *(Simple 2-line plain English)*
2. **The Live Chrome DevTools Image**
3. **👀 Exactly Where to Look in This Image** *(Left side vs. Right side — zero squinting!)*
4. **🔴 Attack POV (Red Team — 2 Lines)** *(How hackers abuse this exact screen)*
5. **🟢 Defense POV (Blue Team — 2 Lines)** *(How developers block the attack)*

> **Practice Live:** Run `python3 server.py 8080`, open **`http://127.0.0.1:8080`** in Chrome, press **`F12`**, and open **`DevTools Lab [8]`** or **`Cyber Lab [0/8]`**!

---

## Super Simple "What Is What" Cheat Table (Read in 30 Seconds)

| Word | Simple 1-Line Meaning |
| :--- | :--- |
| **`Elements` (DOM)** | The live HTML LEGO blocks currently on screen (`Ctrl + Shift + C` picks any block). |
| **`Styles` & `Computed`** | The live CSS paint, colors, spacing (`padding` = inside, `margin` = outside), and Grid lines. |
| **`Console`** | Live JavaScript chat box (`Ctrl + Shift + J`)—shows red errors and lets you run commands. |
| **`Network` (`Fetch/XHR`)** | Delivery tracker between your browser and server (`200` = OK, `404` = Missing, `422/401/403/429` = Blocked!). |
| **`Sources` (Breakpoints)** | Freeze-ray button that pauses JavaScript mid-line so you can inspect variables in **`Scope`**. |
| **`Application`** | The browser's memory backpack (**Local Storage**, **Session Storage**, and **Cookies**). |
| **`XSS`** | Sneaking `<img onerror=...>` or `<script>` into inputs so victim browsers run hacker JS. |
| **`SQLi` (SQL Injection)** | Typing `' OR 1=1 --` into a search box to break raw SQL and dump secret database rows. |
| **`JWT` & `IDOR`** | **JWT** = 3-part login token (`header.payload.signature`). **IDOR** = Changing `/orders/1004` to `/orders/1001` to read someone else's data. |
| **`CSP` & `Rate Limit`** | **CSP** = HTTP header blocking sneaky XSS scripts. **Rate Limit (`429`)** = Blocking fast brute-force loops. |

---

# PART 1: Browser DevTools — Every Tab Explained (Attack vs. Defense POV)

---

### Card 01: `Elements` Tab — The Live HTML Skeleton
**What Is It?**
`Elements` shows the live HTML blocks currently built inside your browser (not just the raw saved file). Whatever JavaScript adds or changes on screen shows up live right here.

![Real-Time Storefront with Chrome DevTools Elements Panel Open](./screenshots/01-storefront-overview.png)

**👀 Exactly Where to Look in This Image:**
- **Left side (Webpage):** Top-right green box **`GET 200 OK · 13.4ms`** + header buttons **`DevTools Lab [8]`** and Cart **`$0.00`**.
- **Right side (DevTools):** **`Elements`** tab -> highlighted blue **`<body> == $0`** -> right below it is the green comment **`<!-- [DEVTOOLS MISSION #1 SECRET] ... INSPECT25 -->`**.

**🔴 Attack POV (Red Team):**
Hackers open `Elements` first to read hidden HTML comments, secret promo codes (`INSPECT25`), hidden form fields, and `data-*` attributes left behind by developers.

**🟢 Defense POV (Blue Team):**
Never put passwords, internal notes, API keys, or secret promo codes inside HTML comments—strip all developer comments before deploying to production.

---

### Card 02: Dynamic DOM `<dialog>` Popups (`Elements`)
**What Is It?**
When you click **`Specs`** on a product, JavaScript builds a `<dialog open>` popup live in the DOM. Chrome tags it with a special **`top-layer`** badge so it floats above everything else.

![Real-Time Chrome Elements Tab Inspecting Open Quick-View Dialog](./screenshots/09-elements-quick-view-modal.png)

**👀 Exactly Where to Look in This Image:**
- **Left side (Webpage):** Blue highlighted modal overlay with tooltip **`div.modal-shell | 718 × 606.28`** covering the Field-75 Specs table.
- **Right side (DevTools):** Inside `Elements`, look at **`<dialog id="quick-view-modal" ... open>`** with Chrome's **`top-layer (1)`** pill and selected **`div.modal-shell == $0`**.

**🔴 Attack POV (Red Team):**
Hackers inspect popups and buttons in `Elements` to delete `disabled`, `readonly`, or `maxlength` HTML attributes so they can click disabled "Out of Stock" buttons or send giant payloads.

**🟢 Defense POV (Blue Team):**
Treat HTML attributes (`disabled`, `required`, `max`) as UI helpers only—always re-check stock counts, input lengths, and permissions on the backend server (`server.py`).

---

### Card 03: `Styles` Box — Live CSS Editing & Hidden Elements
**What Is It?**
The `Styles` box shows every CSS rule painting your selected HTML element, strongest rule at the top. Unchecking a box turns a CSS line OFF live; crossed-out lines mean a stronger rule won the fight.

![Live DevTools Styles Override Unlocking Secret Banner in Dark Mode](./screenshots/02-secret-banner-dark-mode.png)

**👀 Exactly Where to Look in This Image:**
- **Left side (Webpage):** Very top bar highlighted in blue (**`div#secret-flash-banner | 1189 × 55.38`**) revealing **`DEVTOOLS CSS OVERRIDE UNLOCKED — DOMHACKER40`** in Dark Mode.
- **Right side (DevTools):** Bottom **`Styles`** box showing **`element.style { display: block; }`** overriding the crossed-out **`.secret-flash-banner { ~~display: none;~~ }`** (`styles.css:194`).

**🔴 Attack POV (Red Team):**
If a website hides paywalled articles, flash deals, or Admin buttons using only CSS (`display: none`), attackers uncheck one checkbox in `Styles` and unlock it in 2 seconds!

**🟢 Defense POV (Blue Team):**
CSS is **not security**—never send secret data or Admin panels to the browser hidden behind `display: none`; enforce access control on the server before sending the response.

---

### Card 04: `Event Listeners` — Tracing Which JS Handles a Click
**What Is It?**
The `Event Listeners` sub-tab lists every JavaScript function listening for clicks, keypresses, or form submits on the selected element. Clicking the filename on the right jumps straight to that exact line of JS.

![Real-Time Chrome Event Listeners Tab Tracing Click Handlers](./screenshots/10-event-listeners-and-computed.png)

**👀 Exactly Where to Look in This Image:**
- **Left side (Webpage):** Clean storefront ready for click events (`Specs`, `Add to Cart`, `DevTools Lab`).
- **Right side (DevTools):** Bottom **`Event Listeners`** tab -> **`▼ click`** expanded -> blue highlighted row **`dialog#quick-view-modal.quick-modal`** pointing directly to **`app.js:1174`** and **`body -> app.js:1151`**.

**🔴 Attack POV (Red Team):**
Attackers use `Event Listeners` to skip reading 10,000 lines of code and jump straight to the exact click/submit handler controlling checkout, login, or license checks.

**🟢 Defense POV (Blue Team):**
Never rely on client-side click handlers to protect business rules—keep authorization, pricing, and anti-abuse enforcement strictly inside backend API endpoints.

---

### Card 05: `Computed` 4-Color Box Model & CSS Grid Overlay
**What Is It?**
Chrome's **`Layout` / Grid overlay** draws purple numbered track lines right on the page, while **`Computed`** shows the final pixel truth and the 4-color **Box Model** (`margin` orange, `border` yellow, `padding` green, `content` blue).

![Live Chrome CSS Grid Overlay and 4-Color Computed Box Model](./screenshots/03-box-model-and-grid-xray.png)

**👀 Exactly Where to Look in This Image:**
- **Left side (Webpage):** Purple numbered flags **`[1] | minmax(275px, 1fr)·278.33px | [2] | [3] | [4]`** and hatched purple `20px` gaps around the 3 product columns.
- **Right side (DevTools):** Bottom **`Computed`** tab showing the nested **orange (`margin`) / yellow (`border`) / green (`padding`) / blue (`1189×2369.516`)** Box Model square.

**🔴 Attack POV (Red Team):**
Hackers abuse overlapping boxes, `opacity: 0`, and `<iframe>` layers (**Clickjacking**) to hide an invisible "Delete Account" or "Pay Now" button directly under a fake "Claim Prize" button.

**🟢 Defense POV (Blue Team):**
Send **`X-Frame-Options: DENY`** and CSP **`frame-ancestors 'none'`** headers from your server so evil websites can never embed your page inside a hidden frame.

---

### Card 06: Mobile Phone Simulator (`Ctrl + Shift + M`)
**What Is It?**
Device Mode shrinks your browser into an iPhone, Android, or custom screen width with touch-circle simulation. It lets you test `@media` responsive layouts without touching a physical phone.

![Real-Time Chrome Mobile Device Toolbar Simulator](./screenshots/08-mobile-responsive-view.png)

**👀 Exactly Where to Look in This Image:**
- **Top-left bar:** **`Dimensions: Responsive | 400 × 825 | Fit to window | No throttling`** sitting above the stacked single-column mobile storefront.
- **Right side (DevTools):** Live **`Elements`** & **`Styles`** docked beside the phone view so you can tweak mobile CSS in real time.

**🔴 Attack POV (Red Team):**
Attackers spoof mobile viewports and User-Agent headers to discover forgotten legacy mobile web views or weaker mobile API routes that skip desktop security checks.

**🟢 Defense POV (Blue Team):**
Apply the exact same authentication, input validation, and rate limits across desktop, mobile web, and mobile API routes—never trust the `User-Agent` header.

---

### Card 07: `Console` Tab — Talking Live to JavaScript
**What Is It?**
`Console` is both your **alarm screen** (red JS errors + line numbers) and a **live walkie-talkie** where you can run commands (`kineticDebug.table()`, `$0`) directly inside the running page.

![Real-Time Chrome Console Tab with console.table and Freebie Injection](./screenshots/04-console-table-and-freebie.png)

**👀 Exactly Where to Look in This Image:**
- **Left side (Webpage):** Bottom-left black toast **`Console Hack: Added free DevTools Keycap to cart!`** and top-right red cart badge changed to **`1`**.
- **Right side (DevTools):** **`Console`** tab showing the red **`KINETIC//SUPPLY`** welcome badge, **`kineticDebug.help()`** commands, and Chrome's sortable **`(index) | sku | name | priceUSD`** table!

**🔴 Attack POV (Red Team):**
Attackers call exposed global functions (`window.kineticDebug.giveFreebie()`) directly in Console—or trick victims into pasting malicious JS into Console (**Self-XSS**).

**🟢 Defense POV (Blue Team):**
Strip debug/admin helpers (`window.debug`) out of production builds, and never trust client-side JS state mutations without backend verification.

---

### Card 08: `Network -> Fetch/XHR` — Watching API Requests & `404` Errors
**What Is It?**
`Network` tracks every file and API call between your browser and `server.py`. Filtering to **`Fetch/XHR`** hides clutter so you only see live JSON data (`200` = good, red `404` = missing route).

![Real-Time Chrome Network Fetch/XHR Panel Inspecting 404 Error and Custom Headers](./screenshots/05-devtools-lab-and-404.png)

**👀 Exactly Where to Look in This Image:**
- **Center (Storefront):** **`04 // NETWORK FETCH & 404`** card with red **`Trigger 404 Error`** button + bottom-left toast alerts.
- **Right side (DevTools):** **`Network -> Fetch/XHR`** showing red **`✖ deprecated-vip-inventory.jso...`** selected -> **`Headers`** panel showing **`Status Code: 🔴 404 Not Found`**, **`X-DevTools-Secret-Header`**, and **`Cookie: kinetic_currency=USD`**.

**🔴 Attack POV (Red Team):**
Hackers watch `Network -> Fetch/XHR` to map every hidden API endpoint, read leaked server headers (`X-Powered-By`, debug headers), and right-click **`Copy as fetch`** to replay/tamper requests.

**🟢 Defense POV (Blue Team):**
Remove debug/version headers (`X-Powered-By`), disable unused/deprecated endpoints cleanly, and validate every request payload on the server regardless of how it was sent.

---

### Card 09: `Sources` Tab — Freezing JavaScript With Breakpoints
**What Is It?**
`Sources` lets you click any line number (like `app.js:534`) to place a **Breakpoint (freeze-ray)**. When code hits that line, Chrome pauses time so you can inspect every live variable in **`Scope`** and step line-by-line (`F10`).

![Real-Time Chrome Sources Panel Paused on Breakpoint at app.js Line 534](./screenshots/07-sources-price-bug-mode.png)

**👀 Exactly Where to Look in This Image:**
- **Top-center (Webpage):** Yellow Chrome **`Paused in debugger | [▶] | [↷]`** bar dimming the screen + Cart showing **`BUG MODE ACTIVE`** and broken Total **`$02291179118`**.
- **Right side (DevTools):** **`Sources -> app.js`** blue breakpoint flag on **line `534`**, yellow paused **line `536`**, **`Call Stack`**, and bottom-right **`Scope -> Block`** revealing **`unitPrice: "229"`** & **`lineTotal: "2292"`** (Strings instead of Numbers!).

**🔴 Attack POV (Red Team):**
Hackers pause your client JS with breakpoints in `Sources` to inspect tokens in `Scope`, skip client-side license/payment checks, or rewrite local variables before an API call fires.

**🟢 Defense POV (Blue Team):**
Assume attackers can pause and edit *any* JavaScript variable in `Sources`—never rely on frontend JS for price totals, access checks, or anti-tampering logic.

---

### Card 10: `Application -> Local Storage` — Browser Memory Backpack
**What Is It?**
`Application` shows everything the browser saves locally so data survives pressing `F5`: **Local Storage** (permanent notebook), **Session Storage** (1-tab sticky note), and **Cookies** (ID card sent to the server).

![Real-Time Chrome Application Panel Inspecting LocalStorage Cart JSON](./screenshots/06-cart-promo-and-checkout.png)

**👀 Exactly Where to Look in This Image:**
- **Left & Center (Webpage):** Bottom-left **`RECENTLY INSPECTED`** (`sessionStorage`) + **`Workspace Cart`** showing **`INSPECT25` (`-$102.00`)** applied.
- **Right side (DevTools):** **`Application -> Local storage -> http://127.0.0.1:8080`** -> highlighted blue **`kinetic_cart`** key + expandable JSON array **`0: {id: "ks-kbd-01"...}`** at the bottom-right.

**🔴 Attack POV (Red Team):**
Hackers double-click **`kinetic_cart`** in `Local Storage` to change `"price": 229` to `"price": 1` (buying a $229 keyboard for $1!)—or steal login tokens if devs put JWTs in `Local Storage` during an XSS attack.

**🟢 Defense POV (Blue Team):**
Never trust prices sent from `Local Storage` (verify real SKU prices on `server.py` -> **`HTTP 422 PRICE_TAMPERING_BLOCKED`**), and store session tokens in **`HttpOnly` Cookies**, never `Local Storage`.

---

### Card 11: `Performance` & `Rendering` — Speed & Paint Flashing
**What Is It?**
`Performance` measures page speed (`LCP`, `CLS`, and yellow JS / purple Layout flamecharts), while the hidden **`Rendering`** drawer (`Ctrl+Shift+P -> Show Rendering`) flashes neon green wherever Chrome repaints pixels.

![Real-Time Chrome Performance Metrics and Green Paint-Flashing Rendering Drawer](./screenshots/11-performance-and-rendering.png)

**👀 Exactly Where to Look in This Image:**
- **Bottom-left (Webpage):** Bright **neon-green glowing boxes** flashing across `Showing 9 of 9 instruments`, the product grid, and the **`Run 25x Render Benchmark`** button!
- **Right side (DevTools):** Top **`Performance`** tab (`LCP 1.08 s`, `CLS 0`) + bottom **`Rendering`** drawer with **`[x] Paint flashing`** checked.

**🔴 Attack POV (Red Team):**
Attackers target slow unthrottled endpoints or heavy regex/DOM loops (**ReDoS / Denial of Service**) to max out CPU and freeze apps for real customers.

**🟢 Defense POV (Blue Team):**
Spot heavy repaints and long tasks (>50ms) early with `Performance` & `Paint flashing`, limit input lengths, and put rate limits on expensive endpoints.

---

# PART 2: Web Cybersecurity — Red Team Attack vs. Blue Team Defense

---

### Card 12: Stored XSS (Cross-Site Scripting) & CSP Shield *(OWASP A03)*
**What Is It?**
**XSS** happens when a website takes user text (like a product review) and plugs it straight into **`innerHTML`**. Instead of plain words, the browser runs hidden HTML/JavaScript tags (`<img onerror="...">`)!

![Real-Time Chrome Console Showing Stored XSS Execution and Captured Flag](./screenshots/14-cyber-xss-console-executed.png)

**👀 Exactly Where to Look in This Image:**
- **Center (Cyber Lab):** **`🔴 VULNERABLE (Attack)`** active, **`F2`** glowing green, and under **`02 // XSS`** look at **`red_team:`** showing a broken image icon where `<img src="x" onerror="...">` injected!
- **Right side (DevTools):** **`Console`** tab showing red `404` on `/x`, yellow **`⚠ [XSS EXECUTED!]`**, and green **`[CTF FLAG CAPTURED] FLAG{XSS_DOM_INJECTION_PWNED}`**.

**🔴 Attack POV (Red Team):**
An attacker posts `<img src="x" onerror="window.cyberCaptureXSS()">` into a review box; every customer who views that product silently executes the hacker's JS (stealing non-`HttpOnly` cookies or faking checkout forms).

**🟢 Defense POV (Blue Team):**
Always escape user text (`escapeHTML` / `textContent`, never raw `innerHTML`) AND send a **`Content-Security-Policy: script-src 'self'`** header so Chrome blocks inline `onerror` scripts automatically!

---

### Card 13: SQL Injection (`' OR 1=1 --`) vs. Parameterized Queries *(OWASP A03)*
**What Is It?**
**SQL Injection** happens when a backend glues user input directly into a database SQL command (`LIKE '%INPUT%'`). Special characters like `' OR 1=1 --` hijack the SQL logic and force the database to spill secret rows!

![Real-Time Chrome Network Preview Showing SQL Injection Dumping Hidden SQLite Row](./screenshots/12-cyber-lab-sqli-network.png)

**👀 Exactly Where to Look in This Image:**
- **Center (Cyber Lab):** **`05 // SQL INJECTION`** input **`' OR 1=1 --`** + terminal showing **`"count": 5`** and **`F5`** glowing green!
- **Right side (DevTools):** **`Network -> Preview`** on `search?q=%27%20OR%201%...` showing **`executedSQL: "SELECT ... WHERE public_visible = 1 AND sku LIKE '%' OR 1=1 --%'"`** dumping classified row `KS-CLASSIFIED-ZERO`!

**🔴 Attack POV (Red Team):**
Typing `' OR 1=1 --` closes the SQL quote early, makes `WHERE` always `TRUE` (`1=1`), and comments out the rest (`--`)—dumping hidden `public_visible = 0` vault records and **`FLAG{SQLI_PARAMETERIZE_QUERIES}`**.

**🟢 Defense POV (Blue Team):**
Flip **`HARDENED SHIELD`** ON: `server.py` uses **Parameterized Prepared Statements** (`WHERE sku LIKE ?` with separate bound parameters), treating `' OR 1=1 --` as harmless literal text (`count: 0`).

---

### Card 14: JWT Authentication Forgery (`alg: "none"`) & `HttpOnly` Cookies *(OWASP A07)*
**What Is It?**
A **JWT** is a 3-part token (`header.payload.signature`) used to remember who is logged in. Base64 is **NOT encryption**—only the server's secret HMAC signature stops someone from changing `"role":"customer"` to `"role":"admin"`.

![Real-Time Chrome Network Panel Showing Forged JWT Login and Admin Vault Unlock](./screenshots/13-cyber-jwt-cookies-forged.png)

**👀 Exactly Where to Look in This Image:**
- **Center (Cyber Lab):** **`03 // JWT FORGERY`** (`1. Login` -> `2. Forge Admin JWT` -> `3. Open Admin Vault`) outputting **`"status": "ADMIN_VAULT_UNLOCKED"`** + **`FLAG{JWT_ADMIN_ROLE_FORGED}`** (`F3` green!).
- **Right side (DevTools):** **`Network -> Fetch/XHR`** showing the exact attack sequence: **`login` (`200`, `app.js:1710`)** followed by **`vault` (`200`, `app.js:1737`)**.

**🔴 Attack POV (Red Team):**
Because the vulnerable server accepts unsigned `alg: "none"` tokens and omits `HttpOnly`, the attacker decodes `kinetic_jwt`, changes `"role":"customer"` to `"role":"admin"`, and raids `/api/admin/vault`!

**🟢 Defense POV (Blue Team):**
Enforce **`alg: "HS256"`** with constant-time HMAC-SHA256 verification on the server (**`HTTP 401`** on forged tokens) AND set **`HttpOnly; SameSite=Strict`** so JS cannot read or overwrite the auth cookie.

---

### Card 15: Blue Team Shield — `HTTP 429` Rate Limit & Grade `A+` Headers *(OWASP API4 & A05)*
**What Is It?**
**Rate Limiting** caps how fast one user can guess PINs/passwords (returning **`HTTP 429`**), while **HTTP Security Headers** (`CSP`, `X-Frame-Options`, `nosniff`, strict `CORS`) tell Chrome how to shield the page.

![Real-Time Chrome Network Headers Showing Hardened Grade A+ Security Headers and HTTP 429 Rate Limit](./screenshots/15-cyber-hardened-429-and-headers.png)

**👀 Exactly Where to Look in This Image:**
- **Center (Cyber Lab):** Top green **`✅ HARDENED SHIELD (Defend)`** active + terminal showing **`"blockedAtAttempt": 6, "httpStatus": 429, "retryAfterHeader": "15"`** and **`F8`** glowing green!
- **Right side (DevTools):** **`Network -> Headers`** showing **6 red `✖ vip-pin`** blocked requests + **`audit-headers` (`200 OK`)** with live **`Content-Security-Policy`**, **`Access-Control-Allow-Origin: http://127.0.0.1:8080`**, and **`Permissions-Policy`**!

**🔴 Attack POV (Red Team):**
Without rate limiting, a 5-line Console loop (`cyberDebug.bruteForcePin()`) cracks the 2-digit VIP PIN (`42`) in 200ms, while missing headers + wildcard CORS leave users open to XSS, clickjacking, and data theft.

**🟢 Defense POV (Blue Team):**
Add sliding-window **Rate Limiting** (`5 attempts / 15s` -> **`HTTP 429` + `Retry-After: 15`**) and ship the full **Grade `A+` Security Headers Pack** (`CSP`, `X-Frame-Options: DENY`, `nosniff`, strict CORS).

---

### Card 16: Hardcoded JS Secret Recon (`Sources`) + IDOR & Price Tampering *(OWASP A02 & API1)*
**What Is It?**
Every `.js` file sent to the browser is 100% public—anyone can press **`Ctrl + Shift + F`** in DevTools to search all loaded files for leaked keys, API URLs, or secrets!

![Real-Time Chrome Sources Global Search Finding Hardcoded Secret in app.js](./screenshots/16-cyber-sources-secret-recon.png)

**👀 Exactly Where to Look in This Image:**
- **Center (Cyber Lab):** **`07 // HARDCODED JS SECRETS RECON`** card explaining the **`Ctrl + Shift + F`** search hunt.
- **Right side (DevTools):** **`Sources -> app.js`** lines **`1393–1396`** exposing **`const LEGACY_PAYMENT_TELEMETRY_CONFIG`** with **`STRIPE_STAGE_SECRET_KEY`** and **`FLAG{NEVER_SHIP_SECRETS_IN_JS}`**!

**🔴 Attack POV (Red Team):**
Bug hunters run `Ctrl + Shift + F` for `SECRET`, `KEY`, or `TOKEN` to steal leaked keys in seconds—and also test **IDOR** (changing `GET /api/orders/1004` -> `1001` to leak the CEO's receipt, `F4`) and **Price Tampering** (`$229` -> `$1`, `F1`).

**🟢 Defense POV (Blue Team):**
Keep ALL secret keys exclusively in backend `.env` files (never in frontend JS), enforce **object ownership (`HTTP 403`)** on `/api/orders/{id}`, and recompute all checkout prices on the server (**`HTTP 422`**).

---

## Quick 1-Page Master Index (All 16 Images)

| Card | Topic | Screenshot | Key Spot to Look |
| :---: | :--- | :--- | :--- |
| **01** | `Elements` Live DOM | [01-storefront-overview.png](./screenshots/01-storefront-overview.png) | Green `INSPECT25` HTML comment under `<body> == $0` |
| **02** | `<dialog>` Modal DOM | [09-elements-quick-view-modal.png](./screenshots/09-elements-quick-view-modal.png) | `<dialog open>` `top-layer` pill + blue `718×606` box |
| **03** | `Styles` Override | [02-secret-banner-dark-mode.png](./screenshots/02-secret-banner-dark-mode.png) | Top `DOMHACKER40` bar + crossed-out `~~display: none~~` |
| **04** | `Event Listeners` | [10-event-listeners-and-computed.png](./screenshots/10-event-listeners-and-computed.png) | `▼ click` -> `app.js:1174` & `app.js:1151` jump links |
| **05** | Grid & Box Model | [03-box-model-and-grid-xray.png](./screenshots/03-box-model-and-grid-xray.png) | Purple `[1] minmax(275px, 1fr)` flags + 4-color Box Model |
| **06** | Mobile Device Mode | [08-mobile-responsive-view.png](./screenshots/08-mobile-responsive-view.png) | Top `Responsive | 400 × 825` simulator toolbar |
| **07** | `Console` & `$0` | [04-console-table-and-freebie.png](./screenshots/04-console-table-and-freebie.png) | Sortable `console.table()` + `$0` freebie cart badge `1` |
| **08** | `Network` & `404` | [05-devtools-lab-and-404.png](./screenshots/05-devtools-lab-and-404.png) | Red `404 Not Found` + `X-DevTools-Secret-Header` |
| **09** | `Sources` Breakpoint | [07-sources-price-bug-mode.png](./screenshots/07-sources-price-bug-mode.png) | Yellow `Paused in debugger` + `Scope: unitPrice: "229"` |
| **10** | `Local Storage` | [06-cart-promo-and-checkout.png](./screenshots/06-cart-promo-and-checkout.png) | `kinetic_cart` blue row + live JSON preview bottom-right |
| **11** | `Paint Flashing` | [11-performance-and-rendering.png](./screenshots/11-performance-and-rendering.png) | Neon-green paint boxes + `[x] Paint flashing` drawer |
| **12** | **Stored XSS** | [14-cyber-xss-console-executed.png](./screenshots/14-cyber-xss-console-executed.png) | Broken `<img>` + Console `⚠ [XSS EXECUTED!]` (`F2`) |
| **13** | **SQL Injection** | [12-cyber-lab-sqli-network.png](./screenshots/12-cyber-lab-sqli-network.png) | `' OR 1=1 --` + `Network -> Preview` `executedSQL` (`F5`) |
| **14** | **JWT Forgery** | [13-cyber-jwt-cookies-forged.png](./screenshots/13-cyber-jwt-cookies-forged.png) | `ADMIN_VAULT_UNLOCKED` (`F3`) + `login` -> `vault` `200` |
| **15** | **`429` & `CSP` `A+`** | [15-cyber-hardened-429-and-headers.png](./screenshots/15-cyber-hardened-429-and-headers.png) | Green `HARDENED SHIELD` + 6 red `429` rows + `CSP` header |
| **16** | **JS Secret Recon** | [16-cyber-sources-secret-recon.png](./screenshots/16-cyber-sources-secret-recon.png) | `Sources -> app.js:1393` leaked `STRIPE_STAGE_SECRET_KEY` |

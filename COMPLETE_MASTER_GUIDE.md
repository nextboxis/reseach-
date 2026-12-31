# Master Guide: DevTools + Web Security (Super Simple ADHD Edition)

Every single card below follows the **exact same 6-step order**, written in **very easy English**:
1. **Picture** *(Look at the image first!)*
2. **What Is What** *(1–2 simple lines)*
3. **Exact File & Line Number** *(Where this lives in your code)*
4. **How It Works & Why Bugs Happen** *(Simple explanation)*
5. **Attacker View (Detailed Step-by-Step)** *(Exact line/thing attackers change in Chrome DevTools)*
6. **Defender View (Simple & Short)** *(The easy fix to stop the attack)*

> **Start Your Practice Store:** Run `python3 server.py 8080`, open **`http://127.0.0.1:8080`** in Chrome, and press **`F12`**.

---

## Card 01: `Elements` Tab — Hidden HTML Comments

![Elements Tab Open Next to Storefront](./screenshots/01-storefront-overview.png)
*Look right here: **Right side -> `Elements` tab -> green comment text right under `<body> == $0`**.*

### 1. What Is What
- **`Elements` tab** = Shows the live HTML code of the webpage right now.
- Think of it like X-ray glasses that let you see hidden notes inside the webpage.

### 2. Exact Line Number
- **File:** `index.html` — **Lines `14–19`**
```html
<!-- [DEVTOOLS MISSION #1 SECRET]
     Use secret promo code: INSPECT25 in your shopping cart for 25% OFF. -->
```

### 3. Simple Explanation (How Bugs Happen)
Developers often write quick reminder notes (`<!-- note -->`) in HTML while building a site. If they forget to delete those notes, **every visitor can read them**.

### 4. Attacker View (Detailed — Step-by-Step in DevTools)
- **What the attacker looks for / changes:** Secret promo codes, test passwords, or hidden admin URLs left inside HTML comments.
- **Step 1:** Open Chrome DevTools (**`F12`**) and click the **`Elements`** tab.
- **Step 2:** Click the little arrow `▼` next to `<body>` to open it.
- **Step 3:** Read the green comment lines right at the top — the attacker copies **`INSPECT25`**.
- **Step 4:** Open the Cart on the store, paste **`INSPECT25`**, and click **Apply** -> attacker gets **25% OFF** for free!

### 5. Defender View (Simple & Short)
- **Never** write passwords, API keys, or secret codes in HTML comments.
- Delete all dev comments before uploading your site online.

---

## Card 02: Live DOM Popups & Disabled Buttons

![Elements Tab Inspecting Open Modal Dialog](./screenshots/09-elements-quick-view-modal.png)
*Look right here: **Left -> blue glowing popup (`718 × 606.28`)** | **Right -> `<dialog id="quick-view-modal" open>`**.*

### 1. What Is What
- **DOM** = The live HTML boxes JavaScript creates while you click around (like popups and buttons).
- **`disabled`** = An HTML word that turns a button grey so normal users cannot click it.

### 2. Exact Line Number
- **File:** `index.html` — **Line `335`** (`<dialog id="quick-view-modal">`)
- **File:** `app.js` — **Line `505`** (adds `disabled` when stock is 0):
```html
<button data-add-cart="ks-aud-07" disabled>Out of Stock</button>
```

### 3. Simple Explanation (How Bugs Happen)
When a site only puts `disabled` or `maxlength` in HTML, that lock lives on the **user's own computer**. Anyone can erase that word in 2 seconds!

### 4. Attacker View (Detailed — Step-by-Step in DevTools)
- **What the attacker changes:** Deletes the word **`disabled`** from the "Out of Stock" Microphone button!
- **Step 1:** Press **`Ctrl + Shift + C`** in DevTools and click the grey **`Out of Stock`** button on the **VoxCast Microphone** card.
- **Step 2:** In **`Elements`**, find `<button ... disabled>`.
- **Step 3:** Double-click the word **`disabled`**, press **`Backspace`**, and press **`Enter`**.
- **Step 4:** The grey button turns bright red and becomes clickable! Attackers use this trick to bypass disabled forms or pay buttons.

### 5. Defender View (Simple & Short)
- HTML `disabled` is only for looks, **not security**.
- Always check `if (stock > 0)` again on your **backend server** (`server.py`).

---

## Card 03: `Styles` Box — Unhiding `display: none` Elements

![Styles Box Overriding display none in Dark Mode](./screenshots/02-secret-banner-dark-mode.png)
*Look right here: **Left -> top banner `DOMHACKER40` glowing blue** | **Right bottom -> `element.style { display: block; }` crossing out `~~display: none;~~`**.*

### 1. What Is What
- **`Styles` box** = Shows all the CSS rules (color, size, hide/show) for the box you clicked.
- **`display: none;`** = A CSS rule that hides a box from your eyes—but the box is STILL inside the webpage!

### 2. Exact Line Number
- **File:** `styles.css` — **Lines `194–195`** (hides `<div id="secret-flash-banner">` from `index.html` line `24`):
```css
.secret-flash-banner {
  display: none;   /* <-- Changing this unlocks the hidden banner! */
}
```

### 3. Simple Explanation (How Bugs Happen)
If a developer hides a secret offer, paywalled text, or an Admin button using only CSS (`display: none`), the browser still downloads it. Hiding with CSS is like putting a glass sheet over a secret—anyone can lift it!

### 4. Attacker View (Detailed — Step-by-Step in DevTools)
- **What the attacker changes:** Turns OFF **`display: none;`** (or changes it to **`display: block;`**) on `#secret-flash-banner`.
- **Step 1:** Open **`Elements`** and click `<div id="secret-flash-banner">` near the top of `<body>`.
- **Step 2:** Look down at the **`Styles`** box for `.secret-flash-banner` (`styles.css:194`).
- **Step 3:** Hover over `display: none;` and **uncheck the box `[ ]`** (or type `display: block;` inside `element.style { }`).
- **Step 4:** The hidden dark bar drops down at the top of the store revealing **`DOMHACKER40`** (**40% OFF**)!

### 5. Defender View (Simple & Short)
- **Never** hide secret content or Admin buttons with CSS `display: none`.
- Check if the user is allowed **on the server first**, and only send the HTML if they are allowed.

---

## Card 04: `Event Listeners` — Finding Click Code Fast

![Event Listeners Tab Pointing to app.js Click Handlers](./screenshots/10-event-listeners-and-computed.png)
*Look right here: **Right bottom -> `Event Listeners` tab -> `▼ click` -> blue row pointing to `app.js:1174`**.*

### 1. What Is What
- **`Event Listeners`** = A list showing which JavaScript file wakes up when you click a button or submit a form.
- Clicking the blue filename (`app.js:1174`) jumps straight to that exact line of JS!

### 2. Exact Line Number
- **File:** `app.js` — **Line `1174`** (`document.body.addEventListener("click", ...)`) and **Line `1197`** (`modal.addEventListener("click", ...)`)

### 3. Simple Explanation (How Bugs Happen)
Big websites have thousands of lines of JavaScript. If developers put important checks (like promo rules or payment logic) inside browser click listeners, attackers find that exact code in 3 seconds.

### 4. Attacker View (Detailed — Step-by-Step in DevTools)
- **What the attacker finds/changes:** Finds the exact click handler so they can set a breakpoint or skip a check.
- **Step 1:** Press **`Ctrl + Shift + C`** and click any button or popup on the page.
- **Step 2:** On the right side of `Elements`, click the **`Event Listeners`** tab (next to `Styles | Computed | Layout`).
- **Step 3:** Click **`▶ click`** to open it and click the link **`app.js:1174`** on the right.
- **Step 4:** Chrome opens `app.js` right on the click code—now the attacker knows every function that button triggers!

### 5. Defender View (Simple & Short)
- Keep real checks (prices, logins, permissions) on your **backend server**.
- Browser click listeners should only update the screen and call your server API.

---

## Card 05: CSS Grid & Box Model — Layout & Clickjacking

![CSS Grid Overlay and 4-Color Computed Box Model](./screenshots/03-box-model-and-grid-xray.png)
*Look right here: **Left -> purple numbered Grid flags `[1] [2] [3] [4]`** | **Right bottom -> `Computed` 4-color Box Model square**.*

### 1. What Is What
- **Grid Overlay** = Purple laser lines showing how columns and gaps (`20px`) are built.
- **Box Model (`Computed` tab)** = Shows a box's **Orange (`margin` = outside space)**, **Yellow (`border`)**, **Green (`padding` = inside space)**, and **Blue (`content`)**.

### 2. Exact Line Number
- **File:** `styles.css` — **Line `982`** (`.product-grid { display: grid; ... }`)
- **File:** `server.py` — **Line `198`** (`X-Frame-Options: DENY` stops invisible box overlays!)

### 3. Simple Explanation (How Bugs Happen)
If a website allows other sites to load it inside an `<iframe>`, a hacker can lay an invisible box over your "Buy" or "Delete" button. The user thinks they are clicking a game, but they actually click your button (**Clickjacking**)!

### 4. Attacker View (Detailed — Step-by-Step in DevTools)
- **What the attacker checks/changes:** Checks layout coordinates in **`Computed`** and checks **`Network -> Headers`** to see if `X-Frame-Options` is missing.
- **Step 1:** Click **`#product-grid`** in `Elements` and click the little **`grid`** badge (or **`Computed`** tab) to inspect exact pixel positions (`px`).
- **Step 2:** Open **`Network`**, click `index.html`, and check **Response Headers** in Vulnerable Mode — notice **`X-Frame-Options`** is MISSING!
- **Step 3:** Because it is missing, an attacker can put `<iframe src="http://127.0.0.1:8080" style="opacity:0">` on an evil page right over a fake "Win Prize" button!

### 5. Defender View (Simple & Short)
- Send **`X-Frame-Options: DENY`** and **`Content-Security-Policy: frame-ancestors 'none'`** (`server.py` lines `195–198`).
- Now Chrome refuses to open your website inside any attacker `<iframe>`!

---

## Card 06: Mobile Phone Mode (`Ctrl + Shift + M`)

![Chrome Mobile Device Toolbar Beside Elements](./screenshots/08-mobile-responsive-view.png)
*Look right here: **Top-left bar -> `Dimensions: Responsive | 400 × 825`** above the phone screen.*

### 1. What Is What
- **Device Toolbar (`Ctrl + Shift + M`)** = Shrinks your browser into a phone screen so you can test mobile views on your PC.

### 2. Exact Line Number
- **File:** `styles.css` — **Line `1731`** (`@media (max-width: 720px) { ... }`)

### 3. Simple Explanation (How Bugs Happen)
Some websites build a separate "mobile version" or hide checks on smaller screens, trusting the browser's screen size or phone name (`User-Agent`).

### 4. Attacker View (Detailed — Step-by-Step in DevTools)
- **What the attacker changes:** Changes screen width & switches Device to **iPhone / Android** to fake being a mobile app or mobile user.
- **Step 1:** Press **`Ctrl + Shift + M`** inside DevTools.
- **Step 2:** Change **`Responsive`** at the top-left to **`iPhone 14 Pro`** (or type `400` in the width box).
- **Step 3:** Reload (`F5`) and watch **`Network -> Headers`** — Chrome now sends a mobile **`User-Agent`** header! Attackers use this to hunt weaker mobile-only pages or APIs.

### 5. Defender View (Simple & Short)
- Use the **exact same security rules** for both desktop and mobile users.
- Never trust `User-Agent` headers or screen size for security decisions.

---

## Card 07: `Console` Tab — Running Live JS & Global Helpers

![Chrome Console Showing console.table and Freebie Keycap Added](./screenshots/04-console-table-and-freebie.png)
*Look right here: **Bottom-left -> black popup `Console Hack: Added free DevTools Keycap`** + **Right -> `Console` table of all 9 products**.*

### 1. What Is What
- **`Console` (`Ctrl + Shift + J`)** = A live chat box where you type JavaScript commands and see red error messages.

### 2. Exact Line Number
- **File:** `app.js` — **Line `971`** (`window.kineticDebug = { ... }`)
```js
window.kineticDebug = {
  giveFreebie() { /* Adds a $0.00 item directly into state.cart! */ }
};
```

### 3. Simple Explanation (How Bugs Happen)
Developers attach helper tools to `window` (like `window.kineticDebug`) for easy testing. If they forget to remove them before launch, **any visitor can run those secret functions straight from Console**!

### 4. Attacker View (Detailed — Step-by-Step in DevTools)
- **What the attacker runs/changes:** Calls exposed global JS functions or edits live JS objects right in Console!
- **Step 1:** Press **`Ctrl + Shift + J`** to open **`Console`**.
- **Step 2:** Type **`kineticDebug.help()`** and press **`Enter`** to see all exposed developer commands.
- **Step 3:** Type **`kineticDebug.giveFreebie()`** and press **`Enter`**.
- **Step 4:** Boom! A secret **`$0.00`** item jumps right into your shopping cart without clicking any store button!

### 5. Defender View (Simple & Short)
- **Delete** all `window.debug` / `window.test` helpers before shipping live code.
- Always check orders on the server so `$0` injected items are rejected.

---

## Card 08: `Network -> Fetch/XHR` — Spying on APIs & `404` Errors

![Network Fetch XHR Showing Red 404 Row and Secret Header](./screenshots/05-devtools-lab-and-404.png)
*Look right here: **Right -> `Network -> Fetch/XHR` -> red `deprecated-vip-inventory.jso...`** -> **`Status Code: 404`** & **`X-DevTools-Secret-Header`**.*

### 1. What Is What
- **`Network` tab** = Shows every request sent between your browser and `server.py`.
- **`Fetch/XHR` button** = Filters out images/CSS so you only see **API data requests** (`200` = OK, red `404` = Missing).

### 2. Exact Line Number
- **File:** `app.js` — **Line `298`** (`fetchCatalogData`)
- **File:** `server.py` — **Line `191`** (leaks server version header `X-Powered-By: Kinetic-Legacy-DebugServer/0.9-dev`)

### 3. Simple Explanation (How Bugs Happen)
Servers often leak too much info in HTTP response headers (server software version, debug notes) or leave old test endpoints lying around. Attackers read `Network -> Headers` like a roadmap!

### 4. Attacker View (Detailed — Step-by-Step in DevTools)
- **What the attacker inspects/replays:** Hidden API URLs, leaked server headers, and custom requests.
- **Step 1:** Open **`Network`** and click the **`Fetch/XHR`** pill.
- **Step 2:** Open **`DevTools Lab [8]`** -> click **`GET 200 OK`**, **`POST Payload`**, and **`Trigger 404 Error`**.
- **Step 3:** Click the red **`deprecated-vip-inventory.json`** row -> open **`Headers`** -> spot **`X-DevTools-Secret-Header`** (gives promo **`INSPECT25`**) and **`Cookie: kinetic_currency=USD`**.
- **Step 4:** Right-click any request -> **`Copy -> Copy as fetch`** -> paste in **`Console`** to edit and replay the API call with fake data!

### 5. Defender View (Simple & Short)
- Turn OFF leaky headers like `X-Powered-By` and debug notes (`server.py` Hardened Mode).
- Return short, plain error messages (never raw server stack traces).

---

## Card 09: `Sources` Tab — Freezing Code With Breakpoints

![Sources Panel Paused on app.js Line 534 Catching String Price Bug](./screenshots/07-sources-price-bug-mode.png)
*Look right here: **Top-center -> yellow `Paused in debugger`** | **Right -> blue marker on `app.js` line `534`** + **bottom-right `Scope -> Block: unitPrice: "229"`**.*

### 1. What Is What
- **`Sources` tab** = Lets you view the site's JS files and click a line number to place a **Breakpoint** (freeze button!).
- **`Scope` box** = Shows the exact live value of every variable while time is frozen.

### 2. Exact Line Number
- **File:** `app.js` — **Line `534`** inside `calculateCartTotals()` (line `523`):
```js
// BUG: String(item.price) turns 229 into text "229", so "229" + 2 becomes "2292"!
const unitPrice = state.buggyPriceMode ? String(item.price) : Number(item.price);
```

### 3. Simple Explanation (How Bugs Happen)
JavaScript mixes text and numbers easily (`"229" + 2 = "2292"`!). Also, because all JS runs in the user's browser, an attacker can freeze your JS at *any* line and rewrite variables live before a form submits!

### 4. Attacker View (Detailed — Step-by-Step in DevTools)
- **What the attacker changes:** Freezes code at line **`534`** using a breakpoint to inspect or rewrite live variables (`unitPrice`, `subtotal`, or `isAdmin`) right in **`Scope`**!
- **Step 1:** Open **`DevTools Lab [8]`** -> check **`[x] Inject Price Calculation Bug`**, add 2 items to your cart, and open the Cart (total becomes **`$02291179118`**!).
- **Step 2:** Open **`Sources`** -> click **`app.js`** -> press **`Ctrl + G`** -> type **`534`** -> press **`Enter`**.
- **Step 3:** Click the line number **`534`** (blue marker appears), then click **`+`** in your cart. **Time freezes!**
- **Step 4:** Press **`F10`** twice and look at **`Scope -> Block`** -> you see **`unitPrice: "229"`** and **`lineTotal: "2292"`**. *(Double-clicking any variable in `Scope` even lets an attacker type a brand-new value live!)*

### 5. Defender View (Simple & Short)
- Always convert numbers cleanly with `Number(...)`.
- Never trust client-side JS math—re-calculate all totals on your **backend server**.

---

## Card 10: `Application -> Local Storage` — Client Price Tampering *(OWASP API6)*

![Application Local Storage Showing kinetic_cart JSON Beside Cart](./screenshots/06-cart-promo-and-checkout.png)
*Look right here: **Center -> `Workspace Cart`** | **Right -> `Application -> Local storage` -> blue row `kinetic_cart`** & JSON at bottom-right.*

### 1. What Is What
- **`Local Storage`** = Browser's saved notebook so your cart stays even after closing Chrome.
- **Price Tampering** = Editing the saved price inside `Local Storage` to buy a `$229` keyboard for `$1`!

### 2. Exact Line Number
- **File:** `app.js` — **Line `254`** (loads cart from `Local Storage`)
- **File:** `server.py` — **Line `573`** (the defense check that blocks fake prices!):
```python
# server.py Line 573 — Blue Team Shield check:
if tampered_items and mode == "hardened":
    self._send_json(422, {"error": "PRICE_TAMPERING_BLOCKED"})
```

### 3. Simple Explanation (How Bugs Happen)
When a server trusts the `"price"` sent from the user's browser instead of looking up the real price in its own database, **the user gets to pick their own price**!

### 4. Attacker View (Detailed — Step-by-Step in DevTools)
- **What the attacker changes:** Changes **`"price":229`** to **`"price":1`** inside **`Local Storage -> kinetic_cart`**!
- **Step 1:** Open **`Cyber Lab [0/8]`** -> make sure **`🔴 VULNERABLE`** is active. Add the **$229 Field-75 Keyboard** to your cart.
- **Step 2:** Open **`Application -> Local storage -> http://127.0.0.1:8080`** -> click **`kinetic_cart`**.
- **Step 3:** Double-click the Value box -> change **`"price":229`** to **`"price":1`** -> press **`Enter`** -> press **`F5`**.
- **Step 4:** Open the Cart (now **`$1.00`**!) and finish Checkout -> server replies **`201 Created`** and gives **`FLAG{NEVER_TRUST_CLIENT_PRICES}`** (`F1`)!

### 5. Defender View (Simple & Short)
- Flip **`🟢 HARDENED SHIELD`** ON and try again -> **`server.py` line 573** ignores the browser price, checks real prices in `products.json`, and blocks with **`HTTP 422`**!
- **Rule:** Send only `productId` and `qty` from the browser; always look up prices on the server.

![Defense Proof: HTTP 422 Price Tampering Blocked in Network Preview](./screenshots/17-price-tampering-422-blocked.png)
*Defense proof — look right here: **Center -> red `BLUE TEAM SHIELD (HTTP 422)` alert** | **Right -> `Network -> Preview` on red `✖ orders` showing `error: "PRICE_TAMPERING_BLOCKED"`**.*

---

## Card 11: `Performance` & `Rendering` — Paint Flashing & Heavy Loops

![Performance Tab and Rendering Drawer with Neon Green Paint Flashes](./screenshots/11-performance-and-rendering.png)
*Look right here: **Bottom-left -> neon-green glowing boxes** | **Right bottom -> `Rendering` drawer with `[x] Paint flashing` checked**.*

### 1. What Is What
- **`Performance` tab** = Speedometer (`LCP` load speed, `CLS` layout jumps).
- **`Paint flashing`** = Flashes neon green every time Chrome has to redraw part of the screen.

### 2. Exact Line Number
- **File:** `app.js` — **Line `517`** (`performance.measure("kinetic:catalog-render", ...)`)

### 3. Simple Explanation (How Bugs Happen)
If a button or search box triggers a huge un-limited loop every time someone clicks it, the screen freezes—and if it hits a slow server endpoint, attackers can spam it to crash the server (**Denial of Service**).

### 4. Attacker View (Detailed — Step-by-Step in DevTools)
- **What the attacker tests:** Finds heavy pages or unthrottled actions that spike CPU / repaint the whole screen.
- **Step 1:** Click inside DevTools -> press **`Ctrl + Shift + P`** -> type **`Show Rendering`** -> press **`Enter`**.
- **Step 2:** Check **`[x] Paint flashing`**.
- **Step 3:** Open **`DevTools Lab`** -> Mission 08 -> click **`Run 25x Render Benchmark`**.
- **Step 4:** Watch neon-green flashes explode across the grid and check `Performance` (`Timings` lane) for **`kinetic:catalog-benchmark`**.

### 5. Defender View (Simple & Short)
- Keep animations light and avoid re-drawing the whole page on small clicks.
- Limit request size and add rate limits so spam cannot freeze your app.

---

## Card 12: Stored XSS (Cross-Site Scripting) *(OWASP A03)*

![Console Executing Injected XSS img Tag and Capturing Flag F2](./screenshots/14-cyber-xss-console-executed.png)
*Look right here: **Center -> `02 // XSS` broken image icon under `red_team:`** | **Right -> `Console` yellow `⚠ [XSS EXECUTED!]` + green `FLAG{XSS_DOM_INJECTION_PWNED}`**.*

### 1. What Is What
- **XSS (Cross-Site Scripting)** = Sneaking HTML/JavaScript code inside a normal comment box so the browser **runs it as code** instead of showing it as plain text!

### 2. Exact Line Number
- **File:** `app.js` — **Line `1523`** (VULNERABLE raw `innerHTML`) vs. **Line `1528`** (SAFE `escapeHTML`):
```js
// VULNERABLE (Line 1523): plugs raw r.comment straight into HTML!
box.innerHTML = reviews.map((r) => `... ${r.comment} ...`).join("");

// SAFE FIX (Line 1528): turns < and > into harmless text!
box.innerHTML = reviews.map((r) => `... ${escapeHTML(r.comment)} ...`).join("");
```

### 3. Simple Explanation (How Bugs Happen)
When JavaScript writes user input using `innerHTML` without cleaning `<` and `>`, Chrome sees `<img onerror="...">` as a real HTML tag and executes whatever JS is inside `onerror`!

### 4. Attacker View (Detailed — Step-by-Step in DevTools)
- **What the attacker injects:** Posts **`<img src="x" onerror="window.cyberCaptureXSS()">`** into the Product Review box!
- **Step 1:** Open **`Cyber Lab [0/8]`** (`🔴 VULNERABLE` mode) and open Chrome **`Console`**.
- **Step 2:** Under **Topic 02**, click **`Payload`** (fills `<img src="x" onerror="window.cyberCaptureXSS()">`) and click **`Post`**.
- **Step 3:** Chrome tries to load image `x` -> fails (`404`) -> instantly runs `onerror` JavaScript!
- **Step 4:** Look at **`Console`** -> **`⚠ [XSS EXECUTED!]`** fires and captures **`FLAG{XSS_DOM_INJECTION_PWNED}`** (`F2`)! *(On real sites, attackers steal cookies or fake login popups here!)*

### 5. Defender View (Simple & Short)
- Flip **`🟢 HARDENED SHIELD`** ON -> **`app.js` line 1528** escapes HTML with `escapeHTML()` AND **`server.py` line 195** sends a **`Content-Security-Policy`** header that blocks inline JS!
- **Rule:** Use `textContent` (or `escapeHTML`), never raw `innerHTML` with user input.

![Defense Proof: Escaped XSS Displayed Safely as Plain Text in Elements](./screenshots/20-xss-hardened-escaped-safe.png)
*Defense proof — look right here: **Center -> `red_team:` shows `<img src="x" ...>` as harmless plain text (no script ran!)** | **Right -> `Elements` showing safe `#cyber-reviews-box` text divs**.*

---

## Card 13: SQL Injection (`' OR 1=1 --`) *(OWASP A03)*

![Network Preview Showing SQL Injection Dumping Classified SQLite Row](./screenshots/12-cyber-lab-sqli-network.png)
*Look right here: **Center -> `05 // SQL INJECTION` with `' OR 1=1 --`** | **Right -> `Network -> Preview` showing `executedSQL: "... sku LIKE '%' OR 1=1 --%'"` & `count: 5`**.*

### 1. What Is What
- **SQL Injection (SQLi)** = Typing special SQL symbols (`' OR 1=1 --`) into a search box to trick the database into dumping hidden secret rows!

### 2. Exact Line Number
- **File:** `server.py` — **Line `346`** (VULNERABLE string glue) vs. **Line `377`** (SAFE `?` placeholder):
```python
# VULNERABLE (Line 346): glues user text `q` right into SQL!
raw_sql = f"SELECT ... FROM warehouse_inventory WHERE public_visible = 1 AND sku LIKE '%{q}%'"

# SAFE FIX (Line 377): uses `?` placeholder so user text can NEVER become SQL commands!
cur.execute("SELECT ... FROM warehouse_inventory WHERE public_visible = 1 AND sku LIKE ?", (f"%{q}%",))
```

### 3. Simple Explanation (How Bugs Happen)
When the server pastes `q` directly into SQL text, typing a single quote `'` breaks out of the search box and lets the user write their own SQL commands (`OR 1=1` = "give me EVERY row, even secret ones!").

### 4. Attacker View (Detailed — Step-by-Step in DevTools)
- **What the attacker types:** Replaces a normal SKU (`KS-75`) with **`' OR 1=1 --`**!
- **Step 1:** Open **`Network -> Fetch/XHR`** and open **`Cyber Lab -> Topic 05`**.
- **Step 2:** Click the **`' OR 1=1 --`** button -> click **`Query DB`**.
- **Step 3:** Click the new **`search?q=...`** row in **`Network`** -> click the **`Preview`** tab.
- **Step 4:** Look at **`executedSQL`** and expand **`results`** -> hidden vault row **`KS-CLASSIFIED-ZERO` (`public: false`)** dumps out with **`FLAG{SQLI_PARAMETERIZE_QUERIES}`** (`F5`)!

### 5. Defender View (Simple & Short)
- Flip **`🟢 HARDENED SHIELD`** ON -> **`server.py` line 377** uses **`?` parameterized queries**, so `' OR 1=1 --` safely returns **`count: 0`**.
- **Rule:** Never use `f"SELECT ... {user_input}"`—always use `?` placeholders!

![Defense Proof: Parameterized SQL Query Blocking SQLi With 0 Rows](./screenshots/19-sqli-hardened-zero-rows.png)
*Defense proof — look right here: **Right -> `Network -> Preview` showing `executedSQL: "... sku LIKE ?"`, `boundParam: "%' OR 1=1 --%"`, and `count: 0, results: []`**.*

---

## Card 14: JWT Forgery (`alg: "none"`) & `HttpOnly` Cookies *(OWASP A07)*

![Network Fetch XHR Showing Forged JWT Unlocking Admin Vault](./screenshots/13-cyber-jwt-cookies-forged.png)
*Look right here: **Center -> `03 // JWT FORGERY` outputting `ADMIN_VAULT_UNLOCKED` & `FLAG{JWT_ADMIN_ROLE_FORGED}`** | **Right -> `Network` showing `login` (`200`) -> `vault` (`200`)**.*

### 1. What Is What
- **JWT** = A 3-part login pass (`header.payload.signature`). Anyone can read the middle part—only the **signature** proves it is real!
- **`HttpOnly` Cookie** = A lock on a cookie so JavaScript cannot read or overwrite it.

### 2. Exact Line Number
- **File:** `server.py` — **Lines `159–172`** (`verify_jwt`: skips check in vulnerable mode vs. requires `HS256` signature!) & **Line `462`** (`HttpOnly; SameSite=Strict` cookie):
```python
# VULNERABLE (Line 159): trusts ANY decoded JWT without checking signature!
if mode == "vulnerable": return payload, None

# SAFE FIX (Lines 164–172): rejects `alg: "none"` and checks HMAC-SHA256 signature!
if header.get("alg") != "HS256": return None, "Rejected insecure JWT"
```

### 3. Simple Explanation (How Bugs Happen)
If a server forgets to verify the JWT signature (or allows `"alg": "none"`), any normal user can decode their token, change `"role": "customer"` to `"role": "admin"`, and walk right into the Admin Vault!

### 4. Attacker View (Detailed — Step-by-Step in DevTools)
- **What the attacker changes:** Changes JWT header **`"alg":"HS256"` -> `"alg":"none"`**, changes payload **`"role":"customer"` -> `"role":"admin"`**, and deletes the signature!
- **Step 1:** Open **`Network -> Fetch/XHR`** and **`Cyber Lab -> Topic 03`** (`🔴 VULNERABLE`).
- **Step 2:** Click **`1. Login (Customer)`** -> in **`Console`**, run `cyberDebug.decodeJWT()` to see `{ role: "customer" }`.
- **Step 3:** Click **`2. Forge Admin JWT`** (replaces `kinetic_jwt` cookie with unsigned `"role": "admin"` token).
- **Step 4:** Click **`3. Open Admin Vault`** -> **`GET /api/admin/vault`** returns **`200 ADMIN_VAULT_UNLOCKED`** + **`FLAG{JWT_ADMIN_ROLE_FORGED}`** (`F3`)!

### 5. Defender View (Simple & Short)
- Flip **`🟢 HARDENED SHIELD`** ON -> **`server.py` line 164** rejects `alg: "none"` with **`HTTP 401`** AND **line 462** adds **`HttpOnly; SameSite=Strict`** so JS cannot even read the cookie!

![Defense Proof: Hardened JWT Rejecting alg none With HTTP 401](./screenshots/21-jwt-hardened-401-rejected.png)
*Defense proof — look right here: **Center -> `✅ HARDENED SHIELD` + `401 UNAUTHORIZED_JWT`** | **Right -> `Network -> Preview` on red `✖ vault` showing `reason: "Rejected insecure JWT alg='none'"`**.*

---

## Card 15: Brute-Force vs. `HTTP 429` Rate Limit & Security Headers *(OWASP API4 & A05)*

![Network Headers Showing Hardened CSP Grade A+ and Red 429 Blocked PINs](./screenshots/15-cyber-hardened-429-and-headers.png)
*Look right here: **Center -> green `✅ HARDENED SHIELD` active + `"httpStatus": 429`** | **Right -> 6 red `✖ vip-pin` rows + `audit-headers` showing `Content-Security-Policy`**.*

### 1. What Is What
- **Rate Limiter (`HTTP 429`)** = A bouncer that says *"Too many guesses too fast! Wait 15 seconds!"*
- **Security Headers** = Extra safety rules (`CSP`, `X-Frame-Options`, `nosniff`, strict `CORS`) stamped on every server reply.

### 2. Exact Line Number
- **File:** `server.py` — **Line `515`** (blocks after 5 guesses in 15s with **`429`**) & **Lines `195–202`** (adds `CSP`, `X-Frame-Options`, `nosniff`, strict `CORS`):
```python
# server.py Line 515 — Rate Limiter Shield:
if len(LAB_STATE["rate_limit_log"]) >= 5:
    self._send_json(429, {"error": "TOO_MANY_REQUESTS"}, extra_headers={"Retry-After": "15"})
```

### 3. Simple Explanation (How Bugs Happen)
Without a rate limit, a 5-line JavaScript loop guesses 50 PINs in 0.2 seconds. Without security headers, Chrome does not know to block XSS scripts, clickjacking frames, or cross-site data theft (`CORS *`).

### 4. Attacker View (Detailed — Step-by-Step in DevTools)
- **What the attacker runs:** Fires a fast automated loop guessing PINs `00` to `49` at `POST /api/vip-pin`!
- **Step 1:** Open **`Network -> Fetch/XHR`**. In **`🔴 VULNERABLE`** mode, click **`Run 50-PIN Brute-Force Burst`** under **Topic 06** (or type `cyberDebug.bruteForcePin()` in Console).
- **Step 2:** Watch 43 requests fly by in 0.2 seconds -> guess #43 cracks PIN **`42`** and drops **`FLAG{RATE_LIMIT_YOUR_ENDPOINTS}`** (`F6`)!
- **Step 3:** Click **`Scan HTTP Security Headers`** under **Topic 08** -> gets **`Grade F`** (wildcard `CORS`, missing `CSP`).

### 5. Defender View (Simple & Short)
- Flip **`🟢 HARDENED SHIELD`** ON and click both buttons again!
- Watch **`Network`** block guess #6 with red **`HTTP 429 Too Many Requests`** (`Retry-After: 15`) and watch **`audit-headers`** earn **`Grade A+`** + **`FLAG{HARDEN_HTTP_SECURITY_HEADERS}`** (`F8`)!

---

## Card 16: Hardcoded JS Secrets (`Sources`) + IDOR Order Snooping *(OWASP A02 & API1)*

![Sources Tab Showing Leaked STRIPE_STAGE_SECRET_KEY in app.js](./screenshots/16-cyber-sources-secret-recon.png)
*Look right here: **Right -> `Sources -> app.js` lines `1392–1396` showing `STRIPE_STAGE_SECRET_KEY` and `FLAG{NEVER_SHIP_SECRETS_IN_JS}`**.*

### 1. What Is What
- **Hardcoded JS Secret** = Putting a private API key directly inside a browser `.js` file (anyone on Earth can read it!).
- **IDOR (Order Snooping)** = Changing your order number `/api/orders/1004` to `/api/orders/1001` to peek at someone else's private order!

### 2. Exact Line Number
- **Leaked JS Secret:** `app.js` — **Lines `1392–1396`** (`LEGACY_PAYMENT_TELEMETRY_CONFIG`)
- **IDOR Ownership Check:** `server.py` — **Line `326`** (`if order["owner"] != caller: return 403`)

### 3. Simple Explanation (How Bugs Happen)
1. **JS Secrets:** Every `.js` file sent to Chrome is 100% public—hiding keys in JS is like taping your house key to your front door.
2. **IDOR:** If `/api/orders/1001` only checks *"does order 1001 exist?"* and forgets to check *"does order 1001 belong to THIS user?"*, anyone can read every customer's receipt!

### 4. Attacker View (Detailed — Step-by-Step in DevTools)
- **Attack A — Steal Hardcoded Key (`F7`):**
  - **Step 1:** Click inside DevTools and press **`Ctrl + Shift + F`** (Search all files).
  - **Step 2:** Type **`STRIPE_STAGE`** and press **`Enter`** -> click the match in **`app.js` line `1394`**.
  - **Step 3:** Copy **`FLAG{NEVER_SHIP_SECRETS_IN_JS}`** and paste it into the **Cyber Lab** Verify box (`F7`)!

![Live Ctrl+Shift+F Global Search Finding STRIPE_STAGE Secret in Sources](./screenshots/22-sources-global-search-ctrl-shift-f.png)
*Look right here: **Bottom-right -> `Search` drawer (`Ctrl + Shift + F`) with `STRIPE_STAGE` typed in**, highlighting line **`1394`** in **`Sources -> app.js`**!*

- **Attack B — IDOR Order Leak (`F4`):**
  - **Step 1:** In **`Cyber Lab -> Topic 04`** (`🔴 VULNERABLE`), change Order ID **`1004`** -> **`1001`** and click **`GET /api/orders/{id}`**.
  - **Step 2:** The CEO's confidential prototype order leaks with **`FLAG{IDOR_BOLA_ORDER_LEAKED}`** (`F4`)!

### 5. Defender View (Simple & Short)
- **Secrets:** Keep all API keys ONLY on the backend server (`.env`), **never** inside frontend `.js` files.
- **IDOR:** Flip **`🟢 HARDENED SHIELD`** ON -> **`server.py` line `326`** checks `order["owner"] == caller` and blocks `#1001` with **`HTTP 403 Forbidden`**!

![IDOR Attack 200 vs Hardened Shield 403 Block in Network Tab](./screenshots/18-idor-order-1001-vs-403.png)
*Attack vs. Defense proof — look right here: **Right -> `Network -> Fetch/XHR` showing `1001 (200 OK)` before Shield and red `✖ 1001 (403 Forbidden)` after Shield**!*

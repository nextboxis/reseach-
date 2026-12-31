# Web Cybersecurity & OWASP Lab: Inch-by-Inch Guide (Easy English + ADHD Edition)

Welcome to **Level 2** of your **KINETIC // SUPPLY** sandbox!
Now that you know how Browser DevTools works ([DEVTOOLS_GUIDE.md](./DEVTOOLS_GUIDE.md)), you are going to learn the **8 biggest real-world Web & API Cybersecurity vulnerabilities**—by **hacking your own local store first (Red Team)**, then **flipping the Blue Team Shield ON** and watching DevTools block your exact attack!

> **Ethical Rule:** Every hack below runs **100% locally on your own `127.0.0.1:8080` lab server**. Never test attacks on websites you do not own or have written permission to test!

---

## ADHD Quick Rules (15 Seconds)
1. **Do 1 Topic = 1 Flag = 5 Minutes.** Open **`http://127.0.0.1:8080`**, press **`F12`**, and click **`Cyber Lab [0/8]`** in the top-right header.
2. **Always Do BOTH Sides of Every Card:**
   - **Step A (`🔴 VULNERABLE`):** Pull off the attack in DevTools -> capture the green **`FLAG{...}`** badge!
   - **Step B (`🟢 HARDENED SHIELD`):** Flip the top switch to **HARDENED SHIELD**, repeat the exact same attack, and watch the server slam the door shut (`401`, `403`, `422`, `429`, or escaped text)!
3. **Need a Console Cheat Sheet?** Type `cyberDebug.help()` in the **Console** tab anytime.

---

## All 8 CTF Topics At a Glance

| # | Cybersecurity Topic (OWASP) | DevTools Tab Used | Red Team Attack | Blue Team Defense |
| :---: | :--- | :--- | :--- | :--- |
| **01** | **Client-Side Price Tampering** *(API6)* | `Application` + `Network` | Edit `Local Storage` price to `$1` | Server checks real SKU price (`HTTP 422`) |
| **02** | **Stored XSS & CSP** *(A03)* | `Elements` + `Console` | Post `<img onerror=...>` review | Escape HTML (`escapeHTML`) + `CSP` header |
| **03** | **JWT Forgery & `HttpOnly`** *(A07)* | `Cookies` + `Console` | Forge `alg: "none"`, `role: "admin"` | HMAC-SHA256 signature + `HttpOnly` cookie (`401`) |
| **04** | **IDOR / BOLA Order Leak** *(API1)* | `Network -> Fetch/XHR` | Change `/api/orders/1004` -> `1001` | Enforce `order.owner === sessionUser` (`403`) |
| **05** | **SQL Injection (SQLi)** *(A03)* | `Network -> Preview` | Enter `' OR 1=1 --` into SQL search | Parameterized Prepared Statements (`?`) |
| **06** | **Brute-Force vs Rate Limit** *(API4)* | `Console` + `Network` | Fire 50 PIN guesses in 200ms | Sliding-window Rate Limiter (`HTTP 429`) |
| **07** | **Hardcoded JS Secrets** *(A02/A05)* | `Sources` (`Ctrl+Shift+F`) | Search client JS for leaked API keys | Never ship secrets to browser; keep on server |
| **08** | **HTTP Security Headers & CORS** *(A05)* | `Network -> Headers` | Spot missing `CSP` & wildcard `CORS` | Add `CSP`, `X-Frame-Options`, `nosniff` (`A+`) |

---

## Topic 01: Client-Side Price Tampering (Never Trust the Browser!)
**Time:** 4 mins | **OWASP:** Business Logic Flaw (`API6`) | **DevTools:** `Application` + `Network`

### Real-Life Analogy
Imagine a grocery store where the cashier doesn't scan the barcode—they just ask you, *"Hey, how much did that $229 keyboard cost?"* and you say *"$1!"*. Anything living inside the user's browser (**HTML, JS variables, Local Storage, `POST` JSON**) can be rewritten in 3 seconds!

### Step-by-Step (Red Team -> Blue Team)
- [ ] **1. Set mode to `🔴 VULNERABLE`:** Open **`Cyber Lab`** -> make sure **`⚠ VULNERABLE (Attack)`** is active.
- [ ] **2. Tamper the Price to `$1.00`:**
  - Either add the **$229 Field-75 Keyboard** to your cart, open **`Application -> Local storage -> http://127.0.0.1:8080`**, edit `"price":229` to `"price":1` inside `kinetic_cart`, and refresh (`F5`)—**OR** click **`Tamper Cart Item to $1.00`** under Topic 01!
- [ ] **3. Submit Checkout & Capture Flag `F1`:**
  Fill in any fake name, email (`a@b.com`), address, and card (`4242`) -> click **`Authorize & Transmit Order`**.
  * **Red Team Win:** `server.py` blindly accepted your `$1.00` keyboard (`201 Created`) and dropped **`FLAG{NEVER_TRUST_CLIENT_PRICES}`**!
- [ ] **4. Now Turn On `🟢 HARDENED SHIELD`:**
  Switch Cyber Lab to **`✅ HARDENED SHIELD`**, tamper a cart item to `$1.00` again, and click **`Authorize & Transmit Order`** while watching **`Network -> Fetch/XHR`**.
  * **Blue Team Win:** `server.py` ignores the price you sent, checks the real price in `data/products.json` by `id`, and slams you with **`HTTP 422 Unprocessable Entity (PRICE_TAMPERING_BLOCKED)`**!

![Defense Proof: HTTP 422 Price Tampering Blocked in Network Preview](./screenshots/17-price-tampering-422-blocked.png)
*Real-time Blue Team block: Red `✖ orders` (`422`) in `Network -> Preview` displaying `error: "PRICE_TAMPERING_BLOCKED"`!*

---

## Topic 02: Stored XSS (Cross-Site Scripting) & CSP Shield
**Time:** 5 mins | **OWASP:** Injection (`A03`) | **DevTools:** `Elements` + `Console`

### Real-Life Analogy
Imagine a restaurant comment wall where a trickster writes invisible magic commands instead of *"Good food!"*—and every single customer who walks past the wall accidentally obeys those commands! That is **XSS**: sneaking executable `<script>` or `<img onerror="...">` code into text inputs rendered via unsafe **`innerHTML`**.

### Step-by-Step (Red Team -> Blue Team)
- [ ] **1. Stay in `🔴 VULNERABLE` Mode** and open **`Console`** (`Ctrl + Shift + J`).
- [ ] **2. Inject an XSS Review Payload:**
  Under **Topic 02** inside **`Cyber Lab`**, click **`Payload`** to prefill:
  ```html
  <img src="x" onerror="window.cyberCaptureXSS()"> Great keyboard!
  ```
  Then click **`Post`**.
  - *Why did it run?* `src="x"` fails to load an image, which instantly triggers `onerror="..."` JavaScript inside `app.js` because Vulnerable Mode inserted your comment using raw `box.innerHTML = ...`!
  * **Red Team Win:** Look at **`Console`**—`[XSS EXECUTED!]` fires automatically and captures **`FLAG{XSS_DOM_INJECTION_PWNED}`** (`F2`)!

![Real-Time Chrome Console Showing Stored XSS Execution and Captured Flag](./screenshots/14-cyber-xss-console-executed.png)
*Real-time XSS execution: Posting `<img src="x" onerror="window.cyberCaptureXSS()">` in Vulnerable Mode executes JavaScript directly from the DOM (`Elements`) and logs **`[XSS EXECUTED!]`** + **`[CTF FLAG CAPTURED]`** inside Chrome's `Console`!*

- [ ] **3. Flip `🟢 HARDENED SHIELD` ON:**
  Notice two defenses kick in together:
  1. **Output Encoding (`escapeHTML`):** `<` becomes `&lt;` so `<img ...>` displays harmlessly as plain text instead of becoming a real HTML tag!
  2. **`Content-Security-Policy` (CSP) Header:** Even if a developer forgets to escape HTML somewhere else, `script-src 'self'` tells Chrome itself to block inline `onerror="..."` scripts!

![Defense Proof: Escaped XSS Displayed Safely as Plain Text in Elements](./screenshots/20-xss-hardened-escaped-safe.png)
*Real-time Blue Team block: Escaped `<img ...>` displays safely as plain text in `Cyber Lab` and `Elements` with zero script execution!*

---

## Topic 03: JWT Authentication Forgery (`alg: "none"`) & `HttpOnly` Cookies
**Time:** 6 mins | **OWASP:** Broken Authentication (`A07`) | **DevTools:** `Application -> Cookies` + `Console`

### Real-Life Analogy
A **JWT (JSON Web Token)** is a 3-part concert wristband separated by dots: `HEADER.PAYLOAD.SIGNATURE`.
- **Important Myth Buster:** Base64 is **NOT encryption!** Anyone can decode `PAYLOAD` with `atob()` in 1 second!
- The **ONLY** thing stopping a hacker from changing `"role":"customer"` to `"role":"admin"` is the **3rd part (`SIGNATURE`)** verified by the server's secret HMAC key! If a buggy server accepts `"alg": "none"` (unsigned tokens) or skips verifying the signature, anyone can become Admin!

### Step-by-Step (Red Team -> Blue Team)
- [ ] **1. Login as a Regular Customer (`🔴 VULNERABLE` Mode):**
  Under **Topic 03**, click **`1. Login (Customer)`**.
  - Open **`Application -> Cookies -> http://127.0.0.1:8080`** and spot the new **`kinetic_jwt`** cookie! Notice its **`HttpOnly`** column is **BLANK** (meaning JavaScript can steal or overwrite it!).
  - Open **`Console`** and run `cyberDebug.decodeJWT()` to read `{ user: "alex_shopper", role: "customer" }`.
- [ ] **2. Try the Admin Vault Before Hacking:**
  Click **`3. Open Admin Vault`** -> server returns **`403 INSUFFICIENT_ROLE`** (`"currentRole": "customer"`).
- [ ] **3. Forge an Unsigned Admin JWT (`alg: "none"`):**
  Click **`2. Forge Admin JWT`** (or run `cyberDebug.forgeAdminJWT()` in Console!). It encodes `{"alg":"none","typ":"JWT"}` + `{"user":"alex_shopper","role":"admin"}` with an empty signature `.` and updates `kinetic_jwt`!
- [ ] **4. Break Into the Admin Vault:**
  Click **`3. Open Admin Vault`** again!
  * **Red Team Win:** **`200 ADMIN_VAULT_UNLOCKED`** + **`FLAG{JWT_ADMIN_ROLE_FORGED}`** (`F3`)!

![Real-Time Chrome Network Panel Showing Forged JWT Login and Admin Vault Unlock](./screenshots/13-cyber-jwt-cookies-forged.png)
*Real-time JWT forgery in Chrome DevTools: Left shows **`ADMIN_VAULT_UNLOCKED`** + `FLAG{JWT_ADMIN_ROLE_FORGED}` (`F3` captured); right shows **`Network -> Fetch/XHR`** capturing `login` (`200`, `app.js:1710`) followed by the forged `alg: "none"` admin token unlocking `vault` (`200`, `app.js:1737`)!*

- [ ] **5. Flip `🟢 HARDENED SHIELD` ON & Re-Test:**
  1. Click **`1. Login (Customer)`** -> check **`Application -> Cookies`**: **`HttpOnly` now has a `✓` checkmark**! Now run `cyberDebug.decodeJWT()` in Console—JavaScript is **blind** to it!
  2. Click **`3. Open Admin Vault`** with a forged `alg: "none"` token -> server rejects it with **`HTTP 401 Rejected insecure JWT alg='none' (HS256 required)`**!

![Defense Proof: Hardened JWT Rejecting alg none With HTTP 401](./screenshots/21-jwt-hardened-401-rejected.png)
*Real-time Blue Team block: Red `✖ vault` (`401`) in `Network -> Preview` rejecting `alg='none'`!*

---

## Topic 04: IDOR / BOLA (Snooping Another User's Order Receipt)
**Time:** 4 mins | **OWASP:** Broken Object Level Authorization (`API1` — #1 API Vulnerability!) | **DevTools:** `Network -> Fetch/XHR`

### Real-Life Analogy
You stay in Hotel Room `#1004`. You walk down the hall to Room `#1001` (the CEO's suite), turn the doorknob, and it swings right open because nobody checked if your keycard actually owns `#1001`!

### Step-by-Step (Red Team -> Blue Team)
- [ ] **1. Inspect Your Own Order (`1004`):**
  Open **`Network -> Fetch/XHR`**. Under **Topic 04** in `Cyber Lab`, leave **`1004`** in the box and click **`GET /api/orders/{id}`**.
  - Notice `GET /api/orders/1004` returns your normal USB cable order.
- [ ] **2. Change `1004` -> `1001` (The IDOR Attack!):**
  Change the Order ID box to **`1001`** (or right-click `1004` in `Network` -> **`Copy as fetch`**, change `1004` to `1001`, and run it in Console!).
  * **Red Team Win:** You just leaked `ceo@kinetic-supply.internal`'s confidential prototype shipment + **`FLAG{IDOR_BOLA_ORDER_LEAKED}`** (`F4`)!
- [ ] **3. Flip `🟢 HARDENED SHIELD` ON & Try `1001` Again:**
  * **Blue Team Win:** `server.py` checks `order["owner"] == caller` and blocks you with **`HTTP 403 BOLA_IDOR_BLOCKED`**!

![IDOR Attack 200 vs Hardened Shield 403 Block in Network Tab](./screenshots/18-idor-order-1001-vs-403.png)
*Real-time Attack vs. Defense in `Network`: `1001` (`200 OK` leaked) followed by red `✖ 1001` (`403 Forbidden` blocked)!*

---

## Topic 05: SQL Injection (SQLi) vs. Parameterized Queries
**Time:** 5 mins | **OWASP:** Injection (`A03`) | **DevTools:** `Network -> Fetch/XHR -> Preview`

### Real-Life Analogy
Our server runs a real in-memory **SQLite database** (`warehouse_inventory`) with public items (`public_visible = 1`) and a classified vault row (`public_visible = 0`).
In **Vulnerable Mode**, `server.py` glues your typed search word directly into SQL text:
```sql
SELECT sku, aisle, public_visible, notes FROM warehouse_inventory
WHERE public_visible = 1 AND sku LIKE '%YOUR_INPUT_HERE%'
```
Watch what happens when you type **`' OR 1=1 --`** as your search word!
```sql
SELECT sku, aisle, public_visible, notes FROM warehouse_inventory
WHERE public_visible = 1 AND sku LIKE '%' OR 1=1 --%'
```
- The single quote `'` closes the string early.
- `OR 1=1` makes the `WHERE` condition **ALWAYS TRUE** for every row in the table!
- `--` turns the leftover `%'` into a harmless SQL comment!

### Step-by-Step (Red Team -> Blue Team)
- [ ] **1. Run a Normal Search (`KS-75`):**
  Open **`Network -> Fetch/XHR`**. Under **Topic 05**, click **`Query DB`** with `KS-75` -> returns 1 normal keyboard row.
- [ ] **2. Inject `' OR 1=1 --` (`🔴 VULNERABLE` Mode):**
  Click the **`' OR 1=1 --`** button -> click **`Query DB`** -> click the new `search?q=...` row in **`Network`** and open **`Preview`**!
  * **Red Team Win:** Every single row—including hidden **`KS-CLASSIFIED-ZERO` (`public: false`)**—dumps onto your screen with **`FLAG{SQLI_PARAMETERIZE_QUERIES}`** (`F5`)!

![Real-Time Chrome Network Preview Showing SQL Injection Dumping Hidden SQLite Row](./screenshots/12-cyber-lab-sqli-network.png)
*Real-time SQL Injection in `Network -> Preview`: Look at `executedSQL` containing `sku LIKE '%' OR 1=1 --%'` and row **`4: {sku: "KS-CLASSIFIED-ZERO", public: false}`** leaking **`FLAG{SQLI_PARAMETERIZE_QUERIES}`**!*

- [ ] **3. Flip `🟢 HARDENED SHIELD` ON & Click `Query DB` Again:**
  * **Blue Team Win:** `server.py` uses `WHERE public_visible = 1 AND sku LIKE ?` (**Parameterized Prepared Statement**). SQLite treats `' OR 1=1 --` as literal search characters, safely returning **`count: 0`**!

![Defense Proof: Parameterized SQL Query Blocking SQLi With 0 Rows](./screenshots/19-sqli-hardened-zero-rows.png)
*Real-time Blue Team block: `Network -> Preview` showing `sku LIKE ?`, `boundParam: "%' OR 1=1 --%"`, and `count: 0`!*

---

## Topic 06: Brute-Force Stuffing vs. HTTP `429` Rate Limiting
**Time:** 4 mins | **OWASP:** Unrestricted Resource Consumption (`API4`) | **DevTools:** `Console` + `Network`

### Real-Life Analogy
Trying a 2-digit lock by hand takes a minute—but a 5-line JavaScript `for` loop in DevTools tries **50 PINs in 0.2 seconds**! Without a **Rate Limiter**, attackers crack weak PINs, passwords, and promo codes effortlessly.

### Step-by-Step (Red Team -> Blue Team)
- [ ] **1. Crack the VIP PIN in `🔴 VULNERABLE` Mode:**
  Open **`Network -> Fetch/XHR`**. Under **Topic 06**, click **`Run 50-PIN Brute-Force Burst`** (or type `cyberDebug.bruteForcePin()` in Console!).
  * **Red Team Win:** Watch 43 `POST /api/vip-pin` rows fly down Network in a split second -> attempt #43 hits **`200 OK` (`pin: "42"`)** and captures **`FLAG{RATE_LIMIT_YOUR_ENDPOINTS}`** (`F6`)!
- [ ] **2. Flip `🟢 HARDENED SHIELD` ON & Click the Burst Button Again:**
  * **Blue Team Win:** Attempts 1–5 return `401`, and **Attempt #6 turns bright RED with `HTTP 429 Too Many Requests`**, `X-RateLimit-Remaining: 0`, and `Retry-After: 15`!

---

## Topic 07: Hardcoded Secrets Recon (`Sources` -> `Ctrl + Shift + F`)
**Time:** 3 mins | **OWASP:** Cryptographic Failures / Secret Exposure (`A02`) | **DevTools:** `Sources`

### Real-Life Analogy
Anything sent in HTML or JavaScript runs **on the visitor's own laptop**. Putting an AWS key, Stripe secret, or internal password inside `app.js` is like printing your house alarm code on your front doormat!

### Step-by-Step Recon Hunt
- [ ] **1. Open Global DevTools Code Search (`Ctrl + Shift + F`):**
  Click anywhere inside DevTools and press **`Ctrl + Shift + F`** (opens the **Search** drawer across ALL loaded files—HTML, CSS, JS, JSON!).
- [ ] **2. Hunt for Leaked Keys:**
  Type **`STRIPE_STAGE`** (or **`LEGACY_PAYMENT`**) and press **`Enter`**.
- [ ] **3. Click the Match in `app.js` & Capture Flag `F7`:**
  Clicking the search result opens **`Sources -> app.js`** straight to `LEGACY_PAYMENT_TELEMETRY_CONFIG`, exposing `STRIPE_STAGE_SECRET_KEY` and **`FLAG{NEVER_SHIP_SECRETS_IN_JS}`**! Copy that flag and paste it into the **CTF Scoreboard** box at the top of **`Cyber Lab`**!

![Real-Time Chrome Sources Global Search Finding Hardcoded Secret in app.js](./screenshots/16-cyber-sources-secret-recon.png)
*Real-time recon in `Sources`: Searching `STRIPE_STAGE` with `Ctrl + Shift + F` jumps straight to `LEGACY_PAYMENT_TELEMETRY_CONFIG` in `app.js`, proving why API secrets must live ONLY on the backend server (`.env`), never in browser JavaScript!*

![Live Ctrl+Shift+F Global Search Drawer Highlighting STRIPE_STAGE in app.js](./screenshots/22-sources-global-search-ctrl-shift-f.png)
*Live `Ctrl + Shift + F` Global Search drawer open at the bottom of `Sources` highlighting `STRIPE_STAGE_SECRET_KEY` on line `1394`!*

---

## Topic 08: HTTP Security Headers & CORS Audit (`Grade F` -> `Grade A+`)
**Time:** 4 mins | **OWASP:** Security Misconfiguration (`A05`) | **DevTools:** `Network -> Headers`

### Plain-English Guide to the 5 Must-Have Response Headers
When your server replies to a browser, it stamps invisible **security rules** in **`Network -> Response Headers`**:
1. **`Content-Security-Policy` (CSP):** Tells Chrome *"ONLY run JS from my own domain (`script-src 'self'`)—block sneaky inline XSS scripts!"*
2. **`X-Frame-Options: DENY`:** Stops evil websites from hiding your store inside an invisible `<iframe>` to trick users into clicking "Buy Now" (**Clickjacking defense**!).
3. **`X-Content-Type-Options: nosniff`:** Stops browsers from guessing that an uploaded `.txt` or `.jpg` file is actually executable JavaScript.
4. **`Referrer-Policy`:** Stops leaking private URL query parameters when a user clicks an outbound link.
5. **Strict `Access-Control-Allow-Origin` (CORS):** Never blindly reflect every unknown `Origin` alongside `Access-Control-Allow-Credentials: true`—otherwise any random website can read your logged-in users' API responses!

### Step-by-Step (Grade `F` -> Grade `A+`)
- [ ] **1. Audit in `🔴 VULNERABLE` Mode:**
  Open **`Network -> Fetch/XHR`**. Under **Topic 08**, click **`Scan HTTP Security Headers`**.
  - Notice **`grade: "F"`**, leaked `X-Powered-By: Kinetic-Legacy-DebugServer/0.9-dev`, and dangerous wildcard CORS!
- [ ] **2. Flip `🟢 HARDENED SHIELD` ON & Re-Scan:**
  Click **`✅ HARDENED SHIELD`** at the top of `Cyber Lab`, then click **`Scan HTTP Security Headers`** again -> click `audit-headers` in **`Network -> Headers`**!
  * **Blue Team Win:** Watch **`Content-Security-Policy`**, **`X-Frame-Options: DENY`**, **`X-Content-Type-Options: nosniff`**, and **`Referrer-Policy`** appear in real time—earning **`grade: "A+"`** and capturing **`FLAG{HARDEN_HTTP_SECURITY_HEADERS}`** (`F8`)!

![Real-Time Chrome Network Headers Showing Hardened Grade A+ Security Headers and HTTP 429 Rate Limit](./screenshots/15-cyber-hardened-429-and-headers.png)
*Real-time Blue Team Shield proof: Left shows **`🟢 HARDENED SHIELD`** active with `HTTP 429` rate-limit blocking AND `grade: "A+"` header audit; right shows **`Network -> Headers`** displaying live **`Content-Security-Policy`**, **`X-Frame-Options: DENY`**, **`X-Content-Type-Options: nosniff`**, and red `429` throttled PIN requests!*

---

## Congratulations — All 8/8 Flags Mastered!
Once all 8 flag pills (**`F1`–`F8`**) glow green in **`Cyber Lab`**, you have hands-on real-browser experience with the core **OWASP Top 10 & API Security Top 10**—using the exact same **Chrome DevTools** workflow professional AppSec engineers and bug-bounty hunters use every day!

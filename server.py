#!/usr/bin/env python3
"""
KINETIC // SUPPLY — Storefront, DevTools & Web Cybersecurity Lab Server
=======================================================================
100% Python Standard Library (http.server, sqlite3, hmac, hashlib, base64).
Listens strictly on 127.0.0.1 (local learning sandbox).

Supports switching live between:
  - "vulnerable" (Red Team Mode): Intentionally exposes 8 classic web/API flaws
    so learners can exploit them hands-on using Browser DevTools and capture CTF flags.
  - "hardened"   (Blue Team Shield): Activates server-side price validation,
    parameterized SQLite queries, HMAC-SHA256 HttpOnly JWTs, BOLA ownership checks,
    sliding-window rate limiting (HTTP 429), and strict HTTP security headers (CSP, etc.).
"""

import base64
import hashlib
import hmac
import json
import os
import sqlite3
import sys
import time
from datetime import datetime, timezone
from http.cookies import SimpleCookie
from http.server import HTTPServer, SimpleHTTPRequestHandler
from urllib.parse import parse_qs, urlparse

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# Server-wide Lab State (Local Single-Learner Sandbox)
LAB_STATE = {
    "mode": "vulnerable",  # "vulnerable" | "hardened"
    "jwt_secret": b"kinetic_super_secret_hmac_key_2026_do_not_leak",
    "vip_pin": "42",
    "rate_limit_log": [],  # timestamps of recent /api/vip-pin attempts
    "reviews": [
        {
            "id": 1,
            "productId": "ks-kbd-01",
            "author": "maya_dev",
            "rating": 5,
            "comment": "Gasket mount feels incredible during long debugging sessions.",
        }
    ],
    "orders_db": {
        "1001": {
            "orderId": "1001",
            "owner": "ceo@kinetic-supply.internal",
            "role": "executive",
            "items": [{"sku": "KS-PROTO-X", "name": "Unreleased Titanium CyberDeck", "qty": 1, "price": 0}],
            "internalNote": "CONFIDENTIAL PROTOTYPE SHIPMENT — FLAG{IDOR_BOLA_ORDER_LEAKED}",
            "total": 0.00,
        },
        "1002": {
            "orderId": "1002",
            "owner": "studio@mastering.audio",
            "role": "customer",
            "items": [{"sku": "KS-HP-900", "name": "Reference-01 Open-Back Planar Headphones", "qty": 2, "price": 349}],
            "internalNote": "Standard studio dispatch",
            "total": 753.84,
        },
        "1004": {
            "orderId": "1004",
            "owner": "alex_shopper",
            "role": "customer",
            "items": [{"sku": "KS-CBL-2M", "name": "Coiled LEMO-Style Aviator USB-C Cable", "qty": 1, "price": 54}],
            "internalNote": "Your own recent accessory order (#1004). Try checking order 1001 in Network!",
            "total": 58.32,
        },
    },
}


# ---------------------------------------------------------------------------
# In-Memory SQLite Database for Topic 05 (SQL Injection vs Parameterized SQL)
# ---------------------------------------------------------------------------
def init_sqlite_db():
    conn = sqlite3.connect(":memory:", check_same_thread=False)
    cur = conn.cursor()
    cur.execute(
        """
        CREATE TABLE warehouse_inventory (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            sku TEXT NOT NULL,
            aisle TEXT NOT NULL,
            public_visible INTEGER NOT NULL,
            notes TEXT NOT NULL
        )
        """
    )
    rows = [
        ("KS-75-CNC", "Bay A-01", 1, "14 CNC aluminum chassis boxed for dispatch"),
        ("KS-HP-900", "Bay B-04", 1, "6 matched planar driver pairs calibrated"),
        ("KS-DAC-R2", "Bay B-09", 1, "3 desktop units remaining before restock"),
        ("KS-LMP-ARC", "Bay C-02", 1, "28 monitor light bars ready"),
        (
            "KS-CLASSIFIED-ZERO",
            "VAULT-SUBLEVEL-9",
            0,
            "HIDDEN ROW UNLOCKED VIA SQLi! Capture: FLAG{SQLI_PARAMETERIZE_QUERIES}",
        ),
    ]
    cur.executemany(
        "INSERT INTO warehouse_inventory (sku, aisle, public_visible, notes) VALUES (?, ?, ?, ?)",
        rows,
    )
    conn.commit()
    return conn


SQL_CONN = init_sqlite_db()


def load_catalog_prices():
    try:
        with open(os.path.join(BASE_DIR, "data", "products.json"), "r", encoding="utf-8") as f:
            data = json.load(f)
        return {p["id"]: float(p["price"]) for p in data.get("products", [])}
    except Exception:
        return {}


# ---------------------------------------------------------------------------
# Minimal Standard-Library JWT Implementation (Topic 03: alg:none vs HS256)
# ---------------------------------------------------------------------------
def b64url_encode(raw_bytes: bytes) -> str:
    return base64.urlsafe_b64encode(raw_bytes).rstrip(b"=").decode("ascii")


def b64url_decode(seg: str) -> bytes:
    pad = "=" * ((4 - len(seg) % 4) % 4)
    return base64.urlsafe_b64decode((seg + pad).encode("ascii"))


def create_jwt(payload: dict, mode: str) -> str:
    header = {"alg": "HS256", "typ": "JWT"}
    h_b64 = b64url_encode(json.dumps(header, separators=(",", ":")).encode("utf-8"))
    p_b64 = b64url_encode(json.dumps(payload, separators=(",", ":")).encode("utf-8"))
    signing_input = f"{h_b64}.{p_b64}".encode("ascii")
    sig = hmac.new(LAB_STATE["jwt_secret"], signing_input, hashlib.sha256).digest()
    return f"{h_b64}.{p_b64}.{b64url_encode(sig)}"


def verify_jwt(token: str, mode: str):
    """
    In 'vulnerable' mode: accepts unsigned `alg: none` OR skips signature check if modified!
    In 'hardened' mode: strictly enforces alg == HS256 and constant-time HMAC signature match.
    """
    if not token or token.count(".") != 2:
        return None, "Malformed JWT (expected header.payload.signature)"
    h_b64, p_b64, s_b64 = token.split(".")
    try:
        header = json.loads(b64url_decode(h_b64).decode("utf-8"))
        payload = json.loads(b64url_decode(p_b64).decode("utf-8"))
    except Exception as exc:
        return None, f"Invalid Base64/JSON in JWT: {exc}"

    if mode == "vulnerable":
        # Classic JWT flaw: trusts alg:none or forgets to verify signature!
        return payload, None

    # Hardened Blue-Team verification
    if header.get("alg") != "HS256":
        return None, f"Rejected insecure JWT alg='{header.get('alg')}' (HS256 required)"

    signing_input = f"{h_b64}.{p_b64}".encode("ascii")
    expected_sig = b64url_encode(
        hmac.new(LAB_STATE["jwt_secret"], signing_input, hashlib.sha256).digest()
    )
    if not hmac.compare_digest(expected_sig, s_b64):
        return None, "HMAC-SHA256 signature mismatch — forged JWT blocked!"
    return payload, None


# ---------------------------------------------------------------------------
# HTTP Request Handler
# ---------------------------------------------------------------------------
class StorefrontDevToolsHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        mode = LAB_STATE["mode"]
        self.send_header("X-DevTools-Secret-Header", "Nice catch! Promo code INSPECT25 gives 25% off.")
        self.send_header("X-Kinetic-Security-Mode", mode)
        self.send_header("Cache-Control", "no-store")

        if mode == "vulnerable":
            # Topic 08 (Vulnerable): Overly permissive CORS & missing defensive headers
            origin = self.headers.get("Origin", "*")
            self.send_header("Access-Control-Allow-Origin", origin if origin else "*")
            self.send_header("Access-Control-Allow-Credentials", "true")
            self.send_header("X-Powered-By", "Kinetic-Legacy-DebugServer/0.9-dev")
        else:
            # Topic 08 (Hardened): Full defensive HTTP Security Headers suite!
            self.send_header(
                "Content-Security-Policy",
                "default-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; script-src 'self'; frame-ancestors 'none'; object-src 'none'",
            )
            self.send_header("X-Frame-Options", "DENY")
            self.send_header("X-Content-Type-Options", "nosniff")
            self.send_header("Referrer-Policy", "strict-origin-when-cross-origin")
            self.send_header("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
            self.send_header("Access-Control-Allow-Origin", "http://127.0.0.1:8080")
        super().end_headers()

    def _send_json(self, status_code, payload, extra_headers=None):
        body = json.dumps(payload, indent=2).encode("utf-8")
        self.send_response(status_code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        if extra_headers:
            for k, v in extra_headers.items():
                self.send_header(k, v)
        self.end_headers()
        self.wfile.write(body)

    def _extract_jwt(self) -> str:
        auth = self.headers.get("Authorization", "")
        if auth.startswith("Bearer "):
            return auth[7:].strip()
        raw_cookie = self.headers.get("Cookie", "")
        if raw_cookie:
            cookie = SimpleCookie()
            cookie.load(raw_cookie)
            if "kinetic_jwt" in cookie:
                return cookie["kinetic_jwt"].value
        return ""

    # -----------------------------------------------------------------------
    # GET Routes
    # -----------------------------------------------------------------------
    def do_GET(self):
        parsed = urlparse(self.path)
        route = parsed.path
        qs = parse_qs(parsed.query)
        mode = LAB_STATE["mode"]

        if route == "/api/security/mode":
            self._send_json(200, {"mode": mode})
            return

        # Topic 08: Security Headers & Misconfiguration Audit
        if route == "/api/security/audit-headers":
            if mode == "vulnerable":
                self._send_json(
                    200,
                    {
                        "mode": mode,
                        "grade": "F",
                        "findings": [
                            "MISSING Content-Security-Policy (XSS mitigation absent)",
                            "MISSING X-Frame-Options (Clickjacking possible)",
                            "MISSING X-Content-Type-Options (MIME sniffing risk)",
                            "DANGEROUS CORS: Reflects Origin with Credentials=true",
                            "SERVER BANNER LEAK: X-Powered-By exposed",
                        ],
                        "hint": "Switch Cyber Lab to HARDENED SHIELD and re-run audit to earn Grade A+ & capture the flag!",
                    },
                )
            else:
                self._send_json(
                    200,
                    {
                        "mode": mode,
                        "grade": "A+",
                        "findings": [
                            "PASS: Content-Security-Policy active (blocks inline XSS & framing)",
                            "PASS: X-Frame-Options: DENY",
                            "PASS: X-Content-Type-Options: nosniff",
                            "PASS: Referrer-Policy: strict-origin-when-cross-origin",
                            "PASS: CORS restricted strictly to http://127.0.0.1:8080",
                        ],
                        "flag": "FLAG{HARDEN_HTTP_SECURITY_HEADERS}",
                    },
                )
            return

        # Topic 03: Admin Vault (Requires role == "admin" in JWT)
        if route == "/api/admin/vault":
            token = self._extract_jwt()
            claims, err = verify_jwt(token, mode)
            if err or not claims:
                self._send_json(
                    401,
                    {
                        "error": "UNAUTHORIZED_JWT",
                        "mode": mode,
                        "reason": err or "No kinetic_jwt cookie/token found. Sign in as Customer first!",
                    },
                )
                return
            if claims.get("role") != "admin":
                self._send_json(
                    403,
                    {
                        "error": "INSUFFICIENT_ROLE",
                        "currentUser": claims.get("user"),
                        "currentRole": claims.get("role"),
                        "hint": "Your JWT role is 'customer'. Inspect kinetic_jwt in Application -> Cookies or run cyberDebug.decodeJWT()!",
                    },
                )
                return
            self._send_json(
                200,
                {
                    "status": "ADMIN_VAULT_UNLOCKED",
                    "welcome": claims.get("user"),
                    "wholesaleMargin": "68.4%",
                    "supplierApi": "wss://manufacturing.kinetic.internal/cnc-telemetry",
                    "flag": "FLAG{JWT_ADMIN_ROLE_FORGED}",
                },
            )
            return

        # Topic 04: IDOR Order Receipt Lookup (/api/orders/<id>)
        if route.startswith("/api/orders/"):
            order_id = route.split("/api/orders/", 1)[1].strip("/")
            order = LAB_STATE["orders_db"].get(order_id)
            if not order:
                self._send_json(404, {"error": "ORDER_NOT_FOUND", "orderId": order_id})
                return

            if mode == "hardened":
                token = self._extract_jwt()
                claims, _ = verify_jwt(token, mode)
                caller = claims.get("user", "alex_shopper") if claims else "alex_shopper"
                if order["owner"] != caller:
                    self._send_json(
                        403,
                        {
                            "error": "BOLA_IDOR_BLOCKED",
                            "message": f"Access denied: Order #{order_id} does not belong to '{caller}'.",
                            "mode": mode,
                        },
                    )
                    return

            self._send_json(200, {"mode": mode, "order": order})
            return

        # Topic 05: SQL Injection Warehouse Search (/api/warehouse/search?q=...)
        if route == "/api/warehouse/search":
            q = qs.get("q", [""])[0]
            cur = SQL_CONN.cursor()
            if mode == "vulnerable":
                # INTENTIONALLY VULNERABLE RAW SQL CONCATENATION (Educational In-Memory SQLite)
                raw_sql = (
                    f"SELECT sku, aisle, public_visible, notes FROM warehouse_inventory "
                    f"WHERE public_visible = 1 AND sku LIKE '%{q}%'"
                )
                try:
                    rows = cur.execute(raw_sql).fetchall()
                    results = [
                        {"sku": r[0], "aisle": r[1], "public": bool(r[2]), "notes": r[3]}
                        for r in rows
                    ]
                    self._send_json(
                        200,
                        {
                            "mode": mode,
                            "executedSQL": raw_sql,
                            "count": len(results),
                            "results": results,
                        },
                    )
                except sqlite3.Error as sql_err:
                    self._send_json(
                        500,
                        {
                            "error": "SQLITE_SYNTAX_ERROR",
                            "sqlError": str(sql_err),
                            "leakedQuery": raw_sql,
                            "hint": "Classic SQL error leak! Try payload: ' OR 1=1 --",
                        },
                    )
            else:
                # HARDENED: Parameterized Prepared Statement (?)
                safe_sql = (
                    "SELECT sku, aisle, public_visible, notes FROM warehouse_inventory "
                    "WHERE public_visible = 1 AND sku LIKE ?"
                )
                rows = cur.execute(safe_sql, (f"%{q}%",)).fetchall()
                results = [
                    {"sku": r[0], "aisle": r[1], "public": bool(r[2]), "notes": r[3]}
                    for r in rows
                ]
                self._send_json(
                    200,
                    {
                        "mode": mode,
                        "executedSQL": safe_sql,
                        "boundParam": f"%{q}%",
                        "count": len(results),
                        "results": results,
                    },
                )
            return

        # Topic 02: Get Product Reviews
        if route == "/api/reviews":
            prod_id = qs.get("productId", [None])[0]
            items = [
                r for r in LAB_STATE["reviews"] if (not prod_id or r["productId"] == prod_id)
            ]
            self._send_json(200, {"mode": mode, "reviews": items})
            return

        # Existing DevTools Mission 04 intentional 404 route
        if route.startswith("/api/"):
            self._send_json(
                404,
                {
                    "error": "ENDPOINT_NOT_FOUND",
                    "status": 404,
                    "path": self.path,
                    "devtoolsHint": "You inspected a 404 JSON response body in Network -> Response!",
                },
            )
            return

        super().do_GET()

    # -----------------------------------------------------------------------
    # POST Routes
    # -----------------------------------------------------------------------
    def do_POST(self):
        parsed = urlparse(self.path)
        route = parsed.path
        mode = LAB_STATE["mode"]

        length = int(self.headers.get("Content-Length", "0"))
        raw_body = self.rfile.read(length).decode("utf-8") if length > 0 else "{}"
        try:
            body = json.loads(raw_body)
        except json.JSONDecodeError:
            body = {"raw": raw_body}

        # Toggle Vulnerable <-> Hardened Shield Mode
        if route == "/api/security/mode":
            next_mode = body.get("mode", "vulnerable")
            if next_mode not in ("vulnerable", "hardened"):
                self._send_json(400, {"error": "Invalid mode"})
                return
            LAB_STATE["mode"] = next_mode
            LAB_STATE["rate_limit_log"].clear()
            self._send_json(200, {"status": "MODE_UPDATED", "mode": next_mode})
            return

        # Topic 03: Customer Login -> Issues JWT Cookie
        if route == "/api/auth/login":
            username = str(body.get("username") or "alex_shopper").strip()[:32]
            claims = {
                "user": username,
                "role": "customer",
                "iat": int(time.time()),
            }
            token = create_jwt(claims, mode)
            if mode == "vulnerable":
                # Vulnerable: NOT HttpOnly (JS & XSS can read/modify document.cookie!)
                cookie_hdr = f"kinetic_jwt={token}; Path=/; Max-Age=3600; SameSite=Lax"
            else:
                # Hardened: HttpOnly + SameSite=Strict shields cookie from document.cookie!
                cookie_hdr = f"kinetic_jwt={token}; Path=/; Max-Age=3600; HttpOnly; SameSite=Strict"

            self._send_json(
                200,
                {
                    "status": "AUTHENTICATED",
                    "mode": mode,
                    "claims": claims,
                    "httpOnlyCookie": mode == "hardened",
                    "tokenPreview": token if mode == "vulnerable" else "[REDACTED — Stored in HttpOnly Cookie]",
                },
                extra_headers={"Set-Cookie": cookie_hdr},
            )
            return

        if route == "/api/auth/logout":
            self._send_json(
                200,
                {"status": "LOGGED_OUT"},
                extra_headers={"Set-Cookie": "kinetic_jwt=; Path=/; Max-Age=0"},
            )
            return

        # Topic 02: Submit Product Review (XSS Test Bench)
        if route == "/api/reviews":
            comment = str(body.get("comment") or "").strip()
            author = str(body.get("author") or "anon_tester").strip()[:28]
            product_id = str(body.get("productId") or "ks-kbd-01")
            if not comment:
                self._send_json(400, {"error": "Comment required"})
                return
            if body.get("clearAll"):
                LAB_STATE["reviews"] = LAB_STATE["reviews"][:1]
                self._send_json(200, {"status": "REVIEWS_RESET", "reviews": LAB_STATE["reviews"]})
                return

            entry = {
                "id": len(LAB_STATE["reviews"]) + 1,
                "productId": product_id,
                "author": author,
                "rating": int(body.get("rating") or 5),
                "comment": comment,
            }
            LAB_STATE["reviews"].append(entry)
            self._send_json(201, {"status": "REVIEW_SAVED", "mode": mode, "review": entry})
            return

        # Topic 06: VIP 2-Digit PIN Endpoint (Rate Limiting vs Brute-Force)
        if route == "/api/vip-pin":
            now = time.time()
            if mode == "hardened":
                # Keep attempts within last 15 seconds
                LAB_STATE["rate_limit_log"] = [t for t in LAB_STATE["rate_limit_log"] if now - t < 15.0]
                if len(LAB_STATE["rate_limit_log"]) >= 5:
                    self._send_json(
                        429,
                        {
                            "error": "TOO_MANY_REQUESTS",
                            "message": "Rate limit exceeded (max 5 PIN guesses per 15s). Brute-force blocked!",
                            "retryAfterSeconds": 15,
                        },
                        extra_headers={
                            "Retry-After": "15",
                            "X-RateLimit-Limit": "5",
                            "X-RateLimit-Remaining": "0",
                        },
                    )
                    return
                LAB_STATE["rate_limit_log"].append(now)
                remaining = str(max(0, 5 - len(LAB_STATE["rate_limit_log"])))
            else:
                remaining = "UNLIMITED"

            pin_guess = str(body.get("pin", "")).strip().zfill(2)
            if pin_guess == LAB_STATE["vip_pin"]:
                self._send_json(
                    200,
                    {
                        "status": "VIP_PIN_CRACKED",
                        "pin": pin_guess,
                        "flag": "FLAG{RATE_LIMIT_YOUR_ENDPOINTS}",
                    },
                    extra_headers={"X-RateLimit-Remaining": remaining},
                )
            else:
                self._send_json(
                    401,
                    {"status": "WRONG_PIN", "attempted": pin_guess},
                    extra_headers={"X-RateLimit-Remaining": remaining},
                )
            return

        # Topic 01: Order Checkout Submission (Client Price Trust vs Server Price Validation!)
        if route.startswith("/api/orders"):
            catalog_prices = load_catalog_prices()
            items = body.get("items", [])
            tampered_items = []

            for item in items:
                pid = item.get("id")
                client_price = float(item.get("price", 0))
                if pid in catalog_prices and client_price < catalog_prices[pid]:
                    tampered_items.append(
                        {
                            "id": pid,
                            "sku": item.get("sku"),
                            "clientSentPrice": client_price,
                            "realServerPrice": catalog_prices[pid],
                        }
                    )

            if tampered_items and mode == "hardened":
                self._send_json(
                    422,
                    {
                        "error": "PRICE_TAMPERING_BLOCKED",
                        "message": "Server rejected manipulated client-side cart prices! Never trust LocalStorage prices.",
                        "mismatches": tampered_items,
                    },
                )
                return

            response_payload = {
                "status": "ORDER_ACCEPTED",
                "mode": mode,
                "receivedAt": datetime.now(timezone.utc).isoformat(),
                "orderId": body.get("orderId", "KS-DEMO"),
                "itemCount": len(items),
                "priceTampered": bool(tampered_items),
                "echo": body,
            }
            if tampered_items and mode == "vulnerable":
                response_payload["securityAlert"] = "Client price accepted blindly without server lookup!"
                response_payload["flag"] = "FLAG{NEVER_TRUST_CLIENT_PRICES}"

            self._send_json(201, response_payload)
            return

        # Existing DevTools Mission 04 POST telemetry route
        if route.startswith("/api/cart-telemetry"):
            self._send_json(
                200,
                {
                    "status": "TELEMETRY_OK",
                    "receivedHeaders": {
                        "X-DevTools-Mission": self.headers.get("X-DevTools-Mission", "none")
                    },
                    "payloadEcho": body,
                },
            )
            return

        self._send_json(404, {"error": "UNKNOWN_POST_ROUTE", "path": self.path})


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8080
    os.chdir(BASE_DIR)
    server = HTTPServer(("127.0.0.1", port), StorefrontDevToolsHandler)
    print(f"KINETIC // SUPPLY + CyberSec Lab running at http://127.0.0.1:{port}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down server.")


if __name__ == "__main__":
    main()

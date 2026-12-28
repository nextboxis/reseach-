#!/usr/bin/env python3
"""
Local E-Commerce & DevTools Practice HTTP Server for KINETIC // SUPPLY.
Serves static HTML/CSS/JS/JSON files AND realistic API endpoints:
 - GET  /data/products.json   -> 200 OK (with custom X-DevTools-Hint header)
 - GET  /data/promos.json     -> 200 OK
 - POST /api/orders           -> 201 Created JSON receipt
 - POST /api/cart-telemetry   -> 200 OK JSON echo
 - GET  /api/deprecated-*     -> 404 Not Found JSON error payload
"""

import json
import os
import sys
from datetime import datetime, timezone
from http.server import HTTPServer, SimpleHTTPRequestHandler


class StorefrontDevToolsHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        # Custom header for learners inspecting Network -> Headers!
        self.send_header("X-DevTools-Secret-Header", "Nice catch! Promo code INSPECT25 gives 25% off.")
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def _send_json(self, status_code, payload):
        body = json.dumps(payload, indent=2).encode("utf-8")
        self.send_response(status_code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.path.startswith("/api/"):
            self._send_json(
                404,
                {
                    "error": "ENDPOINT_NOT_FOUND",
                    "status": 404,
                    "path": self.path,
                    "devtoolsHint": "You inspected a 404 JSON response body in Network -> Response!"
                },
            )
            return
        super().do_GET()

    def do_POST(self):
        length = int(self.headers.get("Content-Length", "0"))
        raw_body = self.rfile.read(length).decode("utf-8") if length > 0 else "{}"
        try:
            parsed = json.loads(raw_body)
        except json.JSONDecodeError:
            parsed = {"raw": raw_body}

        if self.path.startswith("/api/orders"):
            self._send_json(
                201,
                {
                    "status": "ORDER_ACCEPTED",
                    "receivedAt": datetime.now(timezone.utc).isoformat(),
                    "orderId": parsed.get("orderId", "KS-DEMO"),
                    "itemCount": len(parsed.get("items", [])),
                    "echo": parsed,
                },
            )
        elif self.path.startswith("/api/cart-telemetry"):
            self._send_json(
                200,
                {
                    "status": "TELEMETRY_OK",
                    "receivedHeaders": {
                        "X-DevTools-Mission": self.headers.get("X-DevTools-Mission", "none")
                    },
                    "payloadEcho": parsed,
                },
            )
        else:
            self._send_json(404, {"error": "UNKNOWN_POST_ROUTE", "path": self.path})


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8080
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    server = HTTPServer(("127.0.0.1", port), StorefrontDevToolsHandler)
    print(f"KINETIC // SUPPLY running at http://127.0.0.1:{port}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down server.")


if __name__ == "__main__":
    main()

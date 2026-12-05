import json
import subprocess
import unittest
from unittest.mock import patch

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from core.config import settings
from core.maintenance import MaintenanceMiddleware
from scripts import start_server


async def request(app, path, method="GET", headers=()):
    messages = []

    async def receive():
        return {"type": "http.request", "body": b"", "more_body": False}

    async def send(message):
        messages.append(message)

    await app({
        "type": "http", "asgi": {"version": "3.0"}, "http_version": "1.1",
        "scheme": "http", "method": method, "path": path, "raw_path": path.encode(),
        "query_string": b"", "root_path": "", "headers": list(headers),
        "server": ("test", 80), "client": ("test", 1234),
    }, receive, send)
    start = next(message for message in messages if message["type"] == "http.response.start")
    body = b"".join(message.get("body", b"") for message in messages if message["type"] == "http.response.body")
    return start["status"], dict(start["headers"]), body


class MaintenanceTest(unittest.IsolatedAsyncioTestCase):
    def setUp(self):
        self.calls = 0
        self.app = FastAPI()
        self.app.add_middleware(MaintenanceMiddleware)
        self.app.add_middleware(CORSMiddleware, allow_origins=[settings.FRONTEND_URL], allow_methods=["*"])

        @self.app.api_route("/api/probe", methods=["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"])
        async def business_handler():
            self.calls += 1
            return {"ok": True}

        @self.app.get("/health")
        async def health():
            return {"status": "ok"}

    async def test_all_business_requests_stop_before_handlers_including_reads(self):
        with patch.object(settings, "MAINTENANCE_MODE", True):
            for method in ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"]:
                for path in ["/api", "/api/", "/api/probe", "/api/probe/", "/api/auth/google", "/api/admin/login"]:
                    with self.subTest(method=method, path=path):
                        status, headers, body = await request(self.app, path, method)
                        self.assertEqual(status, 503)
                        self.assertEqual(json.loads(body)["code"], "MAINTENANCE_MODE")
                        self.assertEqual(headers[b"cache-control"], b"no-store")
                        self.assertEqual(headers[b"retry-after"], b"300")
        self.assertEqual(self.calls, 0)

    async def test_cors_and_health_remain_available(self):
        with patch.object(settings, "MAINTENANCE_MODE", True):
            status, headers, _ = await request(self.app, "/api/probe", headers=[(b"origin", settings.FRONTEND_URL.encode())])
            self.assertEqual(status, 503)
            self.assertEqual(headers[b"access-control-allow-origin"], settings.FRONTEND_URL.encode())
            status, _, _ = await request(self.app, "/api/probe", "OPTIONS", [
                (b"origin", settings.FRONTEND_URL.encode()), (b"access-control-request-method", b"POST"),
            ])
            self.assertEqual(status, 200)
            status, _, _ = await request(self.app, "/health")
            self.assertEqual(status, 200)
        self.assertEqual(self.calls, 0)

    async def test_disabling_maintenance_restores_reads_and_writes(self):
        with patch.object(settings, "MAINTENANCE_MODE", False):
            for method in ["GET", "POST", "PUT", "PATCH", "DELETE"]:
                status, _, _ = await request(self.app, "/api/probe", method)
                self.assertEqual(status, 200)
        self.assertEqual(self.calls, 5)


class MaintenanceStartupTest(unittest.TestCase):
    def test_maintenance_starts_without_running_migrations(self):
        with patch.object(settings, "MAINTENANCE_MODE", True), patch.object(start_server.subprocess, "run") as migrate, patch.object(start_server.uvicorn, "run") as serve:
            start_server.main()
        migrate.assert_not_called()
        serve.assert_called_once()

    def test_normal_startup_requires_successful_migrations(self):
        with patch.object(settings, "MAINTENANCE_MODE", False), patch.object(start_server.subprocess, "run") as migrate, patch.object(start_server.uvicorn, "run") as serve:
            start_server.main()
            migrate.assert_called_once()
            serve.assert_called_once()
            serve.reset_mock()
            migrate.side_effect = subprocess.CalledProcessError(1, "alembic")
            with self.assertRaises(subprocess.CalledProcessError):
                start_server.main()
            serve.assert_not_called()


if __name__ == "__main__":
    unittest.main()

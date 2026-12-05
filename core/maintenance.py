from starlette.responses import JSONResponse

from core.config import settings


class MaintenanceMiddleware:
    """Stop business requests before authentication or database dependencies run.

    GET requests are also blocked: some existing query handlers perform writes.
    Migration scripts run separately and are deliberately unaffected.
    """

    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        path = scope.get("path", "")
        if (
            scope["type"] == "http"
            and settings.MAINTENANCE_MODE
            and (path == "/api" or path.startswith("/api/"))
            and scope["method"] != "OPTIONS"
        ):
            response = JSONResponse(
                status_code=503,
                content={
                    "detail": "系統升級中，暫停資料存取，請稍後再試。",
                    "code": "MAINTENANCE_MODE",
                },
                headers={"Retry-After": "300", "Cache-Control": "no-store"},
            )
            await response(scope, receive, send)
            return
        await self.app(scope, receive, send)

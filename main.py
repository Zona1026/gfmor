from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pathlib import Path

from core.config import settings
from core.maintenance import MaintenanceMiddleware


app = FastAPI(
    title="GFmotor API",
    description="GFmotor 改車系統的後端 API。",
    version="0.22.6",
)


frontend_url = settings.FRONTEND_URL

# Register before CORS so maintenance responses retain CORS headers.
app.add_middleware(MaintenanceMiddleware)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        frontend_url,
    ],
    allow_origin_regex=r"^http://(?:localhost|127\.0\.0\.1):\d+$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.mount("/test", StaticFiles(directory="static"), name="static")
app.mount(
    "/assets",
    StaticFiles(directory=Path("assets"), check_dir=False),
    name="assets",
)
app.mount(
    "/uploads/portfolio",
    StaticFiles(directory=Path(settings.PORTFOLIO_UPLOAD_DIR), check_dir=False),
    name="portfolio_uploads",
)


@app.get("/")
def read_root():
    return {"message": "歡迎來到 GFmotor API！"}


@app.get("/health")
def health_check():
    return {"status": "ok"}


from api.router import api_router


app.include_router(api_router, prefix="/api")

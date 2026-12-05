"""Render entry point: bring up the maintenance gate without migrating first."""

import os
from pathlib import Path
import subprocess
import sys

import uvicorn

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from core.config import settings


def main():
    if not settings.MAINTENANCE_MODE:
        subprocess.run([sys.executable, "-m", "alembic", "upgrade", "head"], cwd=ROOT, check=True)
    uvicorn.run("main:app", host="0.0.0.0", port=int(os.environ.get("PORT", "8000")))


if __name__ == "__main__":
    main()

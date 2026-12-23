"""
JayakumarTech YouTube Media Toolkit — Cobalt-compatible yt-dlp backend API.

Designed to be self-hosted on Render, Railway, Fly.io, Cloud Run, or any Docker host,
and plugged directly into tools/yt-media-studio ("Self-hosted Cobalt API URL").

API contract:
  GET  /health         -> {"status": "ok", "ytdlp": "..."}
  POST /               -> {"status": "tunnel", "url": ".../file/<token>", "filename": "..."}
  GET  /file/<token>   -> streams the downloaded MP4/MP3 as an attachment
"""

from __future__ import annotations

import base64
import hmac
import mimetypes
import os
import re
import secrets
import shutil
import subprocess
import tempfile
import threading
import time
from pathlib import Path
from typing import Literal
from urllib.parse import urlparse

from fastapi import BackgroundTasks, FastAPI, Header, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field

app = FastAPI(title="JayakumarTech YT Media API", version="1.0.0")

# --- Configuration via environment variables ---
API_KEY = os.getenv("API_KEY", "").strip()
ALLOWED_ORIGINS = [
    o.strip()
    for o in os.getenv("ALLOWED_ORIGINS", "https://jayakumartech.github.io,*").split(",")
    if o.strip()
]
FILE_TTL_SECONDS = int(os.getenv("FILE_TTL_SECONDS", "600"))
MAX_FILESIZE_MB = int(os.getenv("MAX_FILESIZE_MB", "250"))
PUBLIC_BASE_URL = os.getenv("PUBLIC_BASE_URL", "").strip().rstrip("/")
DOWNLOAD_ROOT = Path(os.getenv("DOWNLOAD_ROOT", tempfile.gettempdir())) / "jt_yt_jobs"
DOWNLOAD_ROOT.mkdir(parents=True, exist_ok=True)

# Optional cookies support for cloud/datacenter IPs
COOKIES_PATH: Path | None = None
_cookies_file_env = os.getenv("COOKIES_FILE", "").strip()
_cookies_b64_env = os.getenv("YTDLP_COOKIES_B64", "").strip()
if _cookies_file_env and Path(_cookies_file_env).is_file():
    COOKIES_PATH = Path(_cookies_file_env)
elif _cookies_b64_env:
    _decoded = DOWNLOAD_ROOT / "_cookies.txt"
    _decoded.write_bytes(base64.b64decode(_cookies_b64_env))
    COOKIES_PATH = _decoded

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"] if "*" in ALLOWED_ORIGINS else ALLOWED_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Accept", "Content-Type", "Authorization"],
)

ALLOWED_HOSTS = {
    "youtube.com",
    "www.youtube.com",
    "m.youtube.com",
    "music.youtube.com",
    "youtu.be",
}
ALLOWED_AUDIO_FORMATS = {"mp3", "m4a", "opus", "wav", "flac"}
ALLOWED_VIDEO_QUALITIES = {"max", "best", "2160", "1440", "1080", "720", "480", "360"}
TOKEN_RE = re.compile(r"^[A-Za-z0-9_-]{20,64}$")

_jobs_lock = threading.Lock()
_jobs: dict[str, tuple[Path, str, float]] = {}  # token -> (job_dir, file_path_name, expires_at)


class MediaRequest(BaseModel):
    url: str = Field(..., min_length=10, max_length=500)
    downloadMode: Literal["auto", "audio", "video"] = "auto"
    videoQuality: str = "1080"
    audioFormat: str = "mp3"


def _cleanup_expired() -> None:
    now = time.time()
    expired: list[tuple[str, Path]] = []
    with _jobs_lock:
        for token, (job_dir, _fname, expires_at) in list(_jobs.items()):
            if expires_at <= now:
                expired.append((token, job_dir))
                del _jobs[token]
    for _token, job_dir in expired:
        shutil.rmtree(job_dir, ignore_errors=True)


def _check_auth(authorization: str | None) -> None:
    if not API_KEY:
        return
    if not authorization:
        raise HTTPException(status_code=401, detail={"error": {"code": "missing_api_key"}})
    token = authorization
    for prefix in ("Api-Key ", "Bearer "):
        if authorization.startswith(prefix):
            token = authorization[len(prefix) :].strip()
            break
    if not hmac.compare_digest(token, API_KEY):
        raise HTTPException(status_code=403, detail={"error": {"code": "invalid_api_key"}})


def _validate_youtube_url(raw_url: str) -> str:
    parsed = urlparse(raw_url.strip())
    if parsed.scheme not in ("http", "https"):
        raise HTTPException(status_code=400, detail={"error": {"code": "invalid_url_scheme"}})
    host = (parsed.hostname or "").lower()
    if host not in ALLOWED_HOSTS:
        raise HTTPException(status_code=400, detail={"error": {"code": "unsupported_host"}})
    return raw_url.strip()


def _base_url(request: Request) -> str:
    if PUBLIC_BASE_URL:
        return PUBLIC_BASE_URL
    proto = request.headers.get("x-forwarded-proto") or request.url.scheme
    host = request.headers.get("x-forwarded-host") or request.headers.get("host") or request.url.netloc
    return f"{proto}://{host}".rstrip("/")


def _ytdlp_version() -> str:
    try:
        out = subprocess.check_output(["yt-dlp", "--version"], text=True, timeout=5)
        return out.strip()
    except Exception:
        return "unknown"


@app.get("/health")
def health() -> dict[str, str]:
    _cleanup_expired()
    return {"status": "ok", "ytdlp": _ytdlp_version()}


@app.post("/")
def create_download(
    payload: MediaRequest,
    request: Request,
    authorization: str | None = Header(default=None),
) -> dict[str, str]:
    _check_auth(authorization)
    _cleanup_expired()
    url = _validate_youtube_url(payload.url)

    job_token = secrets.token_urlsafe(24)
    job_dir = DOWNLOAD_ROOT / job_token
    job_dir.mkdir(parents=True, exist_ok=True)
    out_template = str(job_dir / "%(title).80s [%(id)s].%(ext)s")

    base_cmd: list[str] = [
        "yt-dlp",
        "--no-playlist",
        "--no-warnings",
        "--restrict-filenames",
        "--max-filesize",
        f"{MAX_FILESIZE_MB}M",
        "-o",
        out_template,
    ]
    if COOKIES_PATH and COOKIES_PATH.is_file():
        base_cmd += ["--cookies", str(COOKIES_PATH)]

    if payload.downloadMode == "audio":
        aud_fmt = payload.audioFormat.lower()
        if aud_fmt not in ALLOWED_AUDIO_FORMATS:
            aud_fmt = "mp3"
        base_cmd += [
            "-f",
            "bestaudio/best",
            "-x",
            "--audio-format",
            aud_fmt,
            "--audio-quality",
            "0",
        ]
    else:
        q = payload.videoQuality.lower()
        if q not in ALLOWED_VIDEO_QUALITIES:
            q = "1080"
        if q in ("max", "best"):
            fmt = "bv*[ext=mp4]+ba[ext=m4a]/b[ext=mp4]/bv*+ba/b"
        else:
            fmt = f"bv*[height<={q}][ext=mp4]+ba[ext=m4a]/b[height<={q}][ext=mp4]/bv*[height<={q}]+ba/b[height<={q}]"
        base_cmd += [
            "-f",
            fmt,
            "--merge-output-format",
            "mp4",
        ]

    # Try alternate extractor clients to handle YouTube datacenter IP checks
    attempts = [
        ["--extractor-args", "youtube:player_client=android_vr,ios,web"],
        ["--extractor-args", "youtube:player_client=android,tv_embedded"],
        [],
    ]

    proc = None
    for extra in attempts:
        cmd = base_cmd + extra + ["--", url]
        try:
            proc = subprocess.run(
                cmd,
                capture_output=True,
                text=True,
                timeout=120,
                check=False,
            )
        except subprocess.TimeoutExpired:
            shutil.rmtree(job_dir, ignore_errors=True)
            return {"status": "error", "text": "Download timed out on server."}
        if proc.returncode == 0:
            break

    if proc is None or proc.returncode != 0:
        shutil.rmtree(job_dir, ignore_errors=True)
        raw_out = ((proc.stderr or proc.stdout) if proc else "yt-dlp failed").strip().splitlines()
        msg = raw_out[-1][:240] if raw_out else "yt-dlp failed"
        if "Sign in to confirm" in msg or "Failed to extract any player response" in msg:
            msg = (
                "YouTube blocked this cloud IP. Add YTDLP_COOKIES_B64 in Render env vars "
                "or use cobalt.tools / yt-dlp on your PC/Termux."
            )
        return {"status": "error", "text": msg}

    files = [p for p in job_dir.iterdir() if p.is_file() and not p.name.endswith(".part")]
    if not files:
        shutil.rmtree(job_dir, ignore_errors=True)
        return {"status": "error", "text": "No output file created (file may exceed size limit)."}

    media_file = max(files, key=lambda p: p.stat().st_size)
    with _jobs_lock:
        _jobs[job_token] = (job_dir, media_file.name, time.time() + FILE_TTL_SECONDS)

    download_url = f"{_base_url(request)}/file/{job_token}"
    return {
        "status": "tunnel",
        "url": download_url,
        "filename": media_file.name,
    }


def _remove_dir(path: Path) -> None:
    shutil.rmtree(path, ignore_errors=True)


@app.get("/file/{token}")
def serve_file(token: str, background_tasks: BackgroundTasks) -> FileResponse:
    if not TOKEN_RE.match(token):
        raise HTTPException(status_code=400, detail="Invalid token")
    _cleanup_expired()
    with _jobs_lock:
        entry = _jobs.get(token)
        if not entry:
            raise HTTPException(status_code=404, detail="File expired or not found")
        job_dir, fname, _expires_at = entry
    file_path = job_dir / fname
    if not file_path.is_file():
        raise HTTPException(status_code=404, detail="File missing")

    media_type, _ = mimetypes.guess_type(str(file_path))
    # Keep file briefly for range/resume; cleanup job deletes after TTL.
    background_tasks.add_task(lambda: None)
    return FileResponse(
        path=str(file_path),
        media_type=media_type or "application/octet-stream",
        filename=fname,
    )

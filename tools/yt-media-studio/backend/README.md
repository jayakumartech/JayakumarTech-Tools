# JayakumarTech YouTube Media Toolkit — Backend API

A lightweight, **Cobalt-compatible** `yt-dlp` + `ffmpeg` API designed to plug directly into [`tools/yt-media-studio`](../index.html).

Because GitHub Pages is static HTML/CSS/JS, running this tiny container on a cloud host (Render, Railway, Fly.io, Cloud Run, or your own VPS) enables **1-click MP4/MP3 direct downloads** right inside the website.

---

## Endpoints

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/health` | Returns `{"status": "ok", "ytdlp": "..."}` |
| `POST` | `/` | Cobalt-compatible JSON request (`url`, `downloadMode`, `videoQuality`, `audioFormat`) → returns `{"status": "tunnel", "url": ".../file/<token>", "filename": "..."}` |
| `GET` | `/file/<token>` | Streams the downloaded MP4/MP3 as a file attachment (auto-deleted after TTL) |

---

## Deploy on Render (Free Tier)

1. Go to [render.com](https://render.com) → **New +** → **Web Service**.
2. Connect this GitHub repo: `jayakumartech/JayakumarTech-Tools`.
3. Set **Root Directory** to `tools/yt-media-studio/backend`.
4. Set **Runtime** to `Docker` (auto-detects `Dockerfile`).
5. Add Environment Variables:
   - `ALLOWED_ORIGINS` = `https://jayakumartech.github.io`
   - `API_KEY` = *(optional secret string — strongly recommended)*
   - `FILE_TTL_SECONDS` = `600`
   - `MAX_FILESIZE_MB` = `250`
   - `YTDLP_COOKIES_B64` = *(optional base64-encoded Netscape `cookies.txt` if YouTube asks for sign-in on datacenter IPs)*
6. Deploy and copy your HTTPS service URL (e.g. `https://jayakumartech-yt-api.onrender.com`).

## Connect to `yt-media-studio`

1. Open [YouTube Media Toolkit](https://jayakumartech.github.io/JayakumarTech-Tools/tools/yt-media-studio/).
2. Scroll to **Self-hosted Cobalt API Settings**.
3. Paste your deployed HTTPS URL (and `API_KEY` if you set one).
4. Click **Save**.
5. Now **`↓ Download Video (MP4)`** and **`♪ Download Audio (MP3)`** work directly from the site!

---

## Run Locally with Docker

```bash
cd tools/yt-media-studio/backend
docker build -t jt-yt-api .
docker run -p 8080:8080 -e ALLOWED_ORIGINS="*" jt-yt-api
```

Check health:

```bash
curl http://localhost:8080/health
```

> **Note:** Respect YouTube's Terms of Service and copyright laws. Only download content you own or have permission to download.

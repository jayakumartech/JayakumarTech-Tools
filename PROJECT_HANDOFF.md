# JK Tools — Project Handoff

Last updated: 2026-12-23

## Repository & Live Site
- **Repository:** https://github.com/jayakumartech/JayakumarTech-Tools
- **Active branch:** `main`
- **Live Website:** https://jayakumartech.github.io/JayakumarTech-Tools/
- **Hosting:** GitHub Pages / static hosting (no paid backend or cloud database)
- **License:** MIT (`Copyright (c) 2026 jayakumartech (JK Tools)`)

## Completed Milestones
- **Phase 1 (`590ce29`) — Dashboard & Shared Shell:** Full dashboard redesign, unified `--jt-*` 3-theme tokens (Dark / Light / Grey), SVG theme icons, toast/copy helpers (`window.JK`), Command Palette SVG & `/` leak fix, persistent EN/தமிழ் toggle, removed `shared/global.js` conflicts, fixed Pocket Finance regex data-loss bug, fixed `position: fixed` transform containment bug in `shared/tool-shell.css`.
- **Phase 2 (`ecc18b5`) — Pocket Finance:** 3-theme redesign, spending breakdown chart, `Over!` budget alerts, `All | Expense | Income` filters, JSON Backup/Restore, toast UX.
- **Phase 3 (`def682b`, `ae75e46`) — GST Invoice Maker:** 3-theme redesign, A4 print CSS, Indian Amount in Words, business profile auto-save, History Delete, inline GSTIN validation, mobile preview scroll fix.
- **Phase 4 & 5 (`ae75e46`, `a8e94fd`, `9b59478`, `e437051`, `70337f5`) — JK PDF Studio:** Fixed critical upload/`quickChips`/`$('[data-size]')`/metadata crashes, rebuilt into iLovePDF-style 2-screen step flow (Hub → Focused Tool Screen), added 6 new browser-side tools (**Lock PDF (AES-256)** via `@pdfsmaller/pdf-encrypt@1.2.0`, **Unlock PDF** via `pdf.js`, **Remove Blank Pages**, **Reverse Page Order**, **Single Long Page**, **Remove All Images** — 47 PDF tools total), ZIP split export via `JSZip`, cache-busting `v=4`.
- **Phase 6 (`2191c9a`) — FormFit India:** 8 Indian exam/form presets, binary-search Target KB compressor, Crop/Zoom/Pan sliders, Signature Clean mode, Name & Date strip (DOP), 300 DPI 4×6 printable sheet, EN/தமிழ் toggle, 3-theme UI.
- **Phase 7 — YouTube Media Toolkit (`tools/yt-media-studio`):** Added as 21st tool with URL preview, direct HD thumbnail downloads, smart `yt-dlp` MP4/MP3 command builder (PC & Android Termux), optional self-hosted Cobalt API connector. Updated `.github/workflows/dashboard-check.yml` to enforce 21 tools.

## Tool Folders (21)
`audiokit`, `barcode-label-studio`, `electricity-calculator-india`, `emi-loan-calculator`, `file-utility-box`, `formfit-india`, `gst-invoice-maker`, `imagekit-pro`, `india-tax-calculator`, `india-unit-converter`, `jk-pdf-studio`, `json-toolkit`, `pocket-finance`, `quick-notes-tasks`, `secure-password-toolkit`, `smart-qr-india`, `tamil-typing-studio`, `textmaster`, `videokit`, `webdev-toolbox`, `yt-media-studio`.

## Next Steps
1. Redesign & upgrade the remaining 16 tools one by one using `--jt-*` tokens & `window.JK.toast()`:
   - Priority: `smart-qr-india`, `india-tax-calculator`, `electricity-calculator-india`, `emi-loan-calculator`, `quick-notes-tasks`.
   - Next: `imagekit-pro`, `videokit`, `audiokit`, `textmaster`, `tamil-typing-studio`, `json-toolkit`, `webdev-toolbox`, `india-unit-converter`, `secure-password-toolkit`, `file-utility-box`, `barcode-label-studio`.
2. Consider bundling key CDN libraries locally for offline resilience.
3. **App Packaging (Auto-Updating from GitHub):**
   - Add `manifest.json` + network-first Service Worker (`sw.js`) to turn JK Tools into an installable **PWA**.
   - Wrap the live GitHub Pages URL (`https://jayakumartech.github.io/JayakumarTech-Tools/`) in an **Android Trusted Web Activity (TWA)** / WebView APK so **every push to `main` automatically updates inside the app** without rebuilding the APK.

## Rules
- Continue from actual latest `main` branch; never restart.
- Preserve existing tool URLs.
- Keep `README.md`, `dashboard-check.yml`, and asset `?v=` query strings up to date.
- Do not mix with JayaKumar Bill or Open Retail India.

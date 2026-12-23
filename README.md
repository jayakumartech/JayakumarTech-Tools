# JK Tools

**Tools for everything. Simple by design.**

🌐 **Live Website:** https://jayakumartech.github.io/JayakumarTech-Tools/  
📦 **Repository:** https://github.com/jayakumartech/JayakumarTech-Tools  
📄 **License:** [MIT License](LICENSE)

JK Tools is a free, privacy-first, mobile-friendly collection of **21 browser-based utilities** for everyday work, Indian forms/finance, documents, media, text, and web development. No account, no ads, and local processing wherever practical.

---

## ✨ Key Highlights

- **Unified 3-Theme Design System:** Crisp **Dark / Light / Grey** themes persisted across all 21 tools via [`shared/tool-shell.css`](shared/tool-shell.css) & [`shared/tool-shell.js`](shared/tool-shell.js)
- **Bilingual UI:** Persistent **English / தமிழ் (Tamil)** toggle on the dashboard and core tools
- **Fast Discovery:** Instant search, category filters with live counts, **Favorites** pin, **Last Used** shortcut, **Grid / List** view switcher, and **`Ctrl+K` / `/`** Command Palette
- **Mobile-First & Responsive:** Tested for `360px`–`390px` phones, tablets, laptops, and large desktop displays
- **Privacy-First:** Files, transactions, invoices, and photos are processed locally in your browser (using `localStorage` where saving is helpful). Nothing is synced or uploaded to a server.
- **Toast Notifications:** Clean non-blocking feedback via `window.JK.toast()` & `window.JK.copy()`

---

## 🧰 Complete Tool Directory (21 Tools)

| # | Tool | Folder | Category | Status |
|---:|---|---|---|---|
| 1 | **JK PDF Studio** (47 PDF tools + AES-256 Lock/Unlock + iLovePDF-style flow) | `tools/jk-pdf-studio` | Documents | ✅ Redesigned & Live-Tested |
| 2 | **FormFit India** (8 Indian exam presets, Target KB, Crop/Zoom, Name/Date strip, 4×6 sheet) | `tools/formfit-india` | Image | ✅ Redesigned & Live-Tested |
| 3 | **Pocket Finance** (Income/Expense, Breakdown Chart, Budgets, Backup/Restore) | `tools/pocket-finance` | Business | ✅ Redesigned & Live-Tested |
| 4 | **GST Invoice Maker** (A4 Print, Amount in Words, Profile Auto-Save, History Delete) | `tools/gst-invoice-maker` | Business | ✅ Redesigned & Live-Tested |
| 5 | **YouTube Media Toolkit** (URL Preview, HD Thumbnails, `yt-dlp` MP4/MP3 Builder, Cobalt API) | `tools/yt-media-studio` | Media | ✅ New (21st Tool) |
| 6 | ImageKit Pro | `tools/imagekit-pro` | Image | ⏳ Redesign queued |
| 7 | Smart QR India | `tools/smart-qr-india` | Business | ⏳ Redesign queued |
| 8 | India Tax Calculator | `tools/india-tax-calculator` | Business | ⏳ Redesign queued |
| 9 | VideoKit | `tools/videokit` | Media | ⏳ Redesign queued |
| 10 | AudioKit | `tools/audiokit` | Media | ⏳ Redesign queued |
| 11 | TextMaster | `tools/textmaster` | Text | ⏳ Redesign queued |
| 12 | Tamil Typing Studio | `tools/tamil-typing-studio` | Text | ⏳ Redesign queued |
| 13 | JSON Toolkit | `tools/json-toolkit` | Developer | ⏳ Redesign queued |
| 14 | WebDev Toolbox | `tools/webdev-toolbox` | Developer | ⏳ Redesign queued |
| 15 | India Unit Converter | `tools/india-unit-converter` | Utilities | ⏳ Redesign queued |
| 16 | EMI & Loan Calculator | `tools/emi-loan-calculator` | Utilities | ⏳ Redesign queued |
| 17 | Electricity Calculator India | `tools/electricity-calculator-india` | Utilities | ⏳ Redesign queued |
| 18 | Secure Password Toolkit | `tools/secure-password-toolkit` | Productivity | ⏳ Redesign queued |
| 19 | File Utility Box | `tools/file-utility-box` | Productivity | ⏳ Redesign queued |
| 20 | Quick Notes & Tasks | `tools/quick-notes-tasks` | Productivity | ⏳ Redesign queued |
| 21 | Barcode & Label Studio | `tools/barcode-label-studio` | Business | ⏳ Redesign queued |

---

## ✅ What We Completed Recently

1. **Phase 1 — Dashboard & Shared Shell Redesign** (`590ce29`)
   - Modern Linear/Raycast-inspired dashboard with Dark/Light/Grey contrast fixes
   - Fixed Command Palette raw SVG icon rendering & `/` shortcut leak
   - Persistent `EN / தமிழ்` toggle & overlap-free cards
   - Removed conflicting `shared/global.js` imports and fixed `position: fixed` transform containment across all tools
   - Fixed critical `Pocket Finance` double-escaped regex data-loss bug
2. **Phase 2 — Pocket Finance Redesign** (`ecc18b5`)
   - Added spending breakdown bar chart, `Over!` budget alerts, `All | Expense | Income` filters, JSON Backup/Restore, and toast UX
3. **Phase 3 — GST Invoice Maker Redesign** (`def682b`, `ae75e46`)
   - Added Indian Amount in Words (Crore/Lakh), saved business profile reuse, history Delete, inline GSTIN validation, A4 print layout, and mobile scroll fix
4. **Phase 4 & 5 — JK PDF Studio Overhaul** (`ae75e46`, `a8e94fd`, `9b59478`, `e437051`, `70337f5`)
   - Fixed critical `quickChips`, `$('[data-size]')`, download/share, and metadata crash bugs
   - Rebuilt into an **iLovePDF-style 2-screen step flow** (Tool Hub → Focused Tool Screen)
   - Added **6 new browser-side tools**: **Lock PDF (AES-256)**, **Unlock PDF**, **Remove Blank Pages**, **Reverse Page Order**, **Single Long Page**, and **Remove All Images** (now **47 PDF tools total**)
   - Added ZIP split export via `JSZip` and cache-busting query versions
5. **Phase 6 — FormFit India Redesign** (`2191c9a`)
   - Added 8 Indian exam/form presets (India Passport, TNPSC/SSC, UPSC/NEET, PAN, OCI/Visa, Signatures), binary-search **Target KB compressor**, Crop/Zoom/Pan sliders, Signature Clean mode, Name & Date strip (DOP), and 300 DPI **4×6 printable sheet**
6. **Phase 7 — YouTube Media Toolkit (`yt-media-studio`)**
   - Added as the **21st tool** with instant URL preview, direct HD thumbnail download, smart `yt-dlp` MP4/MP3 command builder (PC & Android Termux), and optional self-hosted Cobalt API connector

---

## 🗺️ Roadmap — What's Next

1. **Priority Tool Upgrades (remaining 16 tools):**
   - **Smart QR India** (live auto-generate, full Tamil UI, printable UPI standee, Wi-Fi `nopass` fix)
   - **India Tax Calculator** (surcharge, marginal relief accuracy, FY selector, 3-theme UI)
   - **Electricity Calculator India** (Tamil Nadu TANGEDCO / BESCOM presets, remove `alert()`, 3-theme UI)
   - **EMI & Loan Calculator** & **Quick Notes & Tasks** (toast UX, 3-theme polish)
   - Remaining image, video, audio, text, dev, and utility tools
2. **Offline-Ready Vendor Bundling:** Bundle critical CDN libraries (`pdf.js`, `pdf-lib`, `jszip`, `qrcode`, `jsbarcode`) locally where practical.
3. **Installable App with Auto-Updates from GitHub (PWA / Android TWA):**
   - Once all 21 tools are polished, package JK Tools as a **Progressive Web App (PWA)** (`manifest.json` + network-first Service Worker) and optionally wrap it in an **Android Trusted Web Activity (TWA) / WebView shell** pointing to `https://jayakumartech.github.io/JayakumarTech-Tools/`.
   - **Why this is great:** Every time changes are pushed to GitHub `main`, GitHub Pages deploys automatically — **the installed app updates itself inside automatically without rebuilding or reinstalling an APK!**

---

## 📖 User Guide (For Everyone)

1. Open **[https://jayakumartech.github.io/JayakumarTech-Tools/](https://jayakumartech.github.io/JayakumarTech-Tools/)** in Chrome, Edge, Safari, or Firefox.
2. Press **`Ctrl+K`** (or **`/`**) to jump straight to any tool.
3. Tap the **☆ Star** on any tool to pin it to **Favorites**.
4. Switch **Dark / Light / Grey** themes or **EN / தமிழ்** anytime from the top bar — your choice is saved automatically.
5. **Back up local data:** Tools like Pocket Finance, GST Invoice Maker, and Quick Notes store data in your browser's `localStorage`. Export CSV/JSON backups regularly before clearing browser data.
6. **YouTube Media Toolkit note:** Because GitHub Pages is static (no backend server), direct YouTube MP4/MP3 stream extraction is blocked by CORS. Use **HD Thumbnails** directly, copy the generated **`yt-dlp` command** for PC or **Android Termux**, or connect your own self-hosted **Cobalt API** instance in the tool settings. Only save content you own or have permission to download.

---

## 🛠️ Developer & Local Setup Guide

No build step or bundler required!

```bash
# 1. Clone the repository
git clone https://github.com/jayakumartech/JayakumarTech-Tools.git
cd JayakumarTech-Tools

# 2. Run a local static server
python3 -m http.server 8080
# Open http://localhost:8080/
```

### Automated Checks (GitHub Actions)
Every push to `main` runs:
- **Syntax checks** (`node --check`) on every JS file in `js/`, `shared/`, and `tools/`
- **Dashboard & shell checks** (all 21 tool folders, shared shell integration, local asset references, balanced CSS braces, `360px` narrow-phone rules)
- **PDF Studio checks** (`pdf.min.js`, viewer, image-to-PDF, category navigation)

### Contributing Rules
- Keep existing tool URLs intact (`tools/<slug>/index.html`).
- Use the shared CSS tokens (`--jt-bg`, `--jt-surface`, `--jt-surface-2`, `--jt-border`, `--jt-text`, `--jt-text-muted`, `--jt-accent`) so **Dark / Light / Grey** themes stay consistent.
- Use `window.JK.toast()` instead of blocking browser `alert()` calls.
- Bump `?v=...` query strings in HTML when updating cached JS/CSS files.
- Do not mix separate projects (JayaKumar Bill, Open Retail India) into this repository.

---

## 📄 License

Licensed under the **MIT License** — see [LICENSE](LICENSE).  
Copyright © 2026 **jayakumartech (JK Tools)**.

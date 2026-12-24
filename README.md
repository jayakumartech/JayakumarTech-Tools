# JK Tools

**Tools for everything. Simple by design.**

🌐 **Live Website:** https://jayakumartech.github.io/JayakumarTech-Tools/  
📦 **Repository:** https://github.com/jayakumartech/JayakumarTech-Tools  
📄 **License:** [MIT License](LICENSE)

JK Tools is a free, privacy-first, mobile-friendly **installable Chrome PWA** suite of **20 browser-based utilities** for everyday work, Indian forms/finance, documents, media, text, and web development. No account, no ads, and local processing wherever practical.

---

## ✨ Key Highlights

- **Installable Chrome App (PWA) with Auto-Updates:** Real `manifest.json` + PNG icons (`192×192`, `512×512`, `maskable`) + network-first Service Worker (`sw.js`). Every push to GitHub `main` updates your installed app automatically!
- **Resume Where You Left Off:** Reopening the installed app automatically returns you straight to the **last tool you used** (clicking `JK Tools` Home stays on Home cleanly).
- **Unified 3-Theme Design System:** Crisp **Dark / Light / Grey** themes persisted across all 20 tools via [`shared/tool-shell.css`](shared/tool-shell.css) & [`shared/tool-shell.js`](shared/tool-shell.js)
- **Global Processing Animation & Progress Bar (`window.JK.busy`):** Smooth frosted-glass spinner + live `%` progress bar during heavy PDF, image, ZIP, and audio processing. Previews render cleanly in the background and appear all at once!
- **Bilingual UI:** Persistent **English / தமிழ் (Tamil)** toggle on the dashboard and core Indian tools
- **Fast Discovery:** Instant search, category filters, **Favorites** pin, **Last Used** shortcut, **Grid / List** view switcher, and **`Ctrl+K` / `/`** Command Palette
- **Zero Blocking Popups:** All legacy `alert()` / `confirm()` dialogs replaced with crisp non-blocking `window.JK.toast()` notifications

---

## 🧰 Complete Tool Directory (20 / 20 Upgraded)

| # | Tool | Folder | Category | Status |
|---:|---|---|---|---|
| 1 | **JK PDF Studio** (47 PDF tools, AES-256 Lock/Unlock, iLovePDF-style flow, Batch Previews + Progress) | `tools/jk-pdf-studio` | Documents | ✅ Complete |
| 2 | **FormFit India** (8 Indian exam presets, Target KB, Crop/Zoom, Name/Date strip, 4×6 sheet) | `tools/formfit-india` | Image | ✅ Complete |
| 3 | **ImageKit Pro** (iLoveIMG-style 2-screen Hub, Target KB, JPG/PNG/WebP, Crop, Watermark, Batch ZIP + Progress) | `tools/imagekit-pro` | Image | ✅ Complete |
| 4 | **Smart QR India** (Live QR, 11 types incl. **Google Review** & UPI, 5-Star/UPI Standee, Logo/Frame, Contrast check) | `tools/smart-qr-india` | Business | ✅ Complete |
| 5 | **Pocket Finance** (Income/Expense, Breakdown Chart, Budgets, Backup/Restore) | `tools/pocket-finance` | Business | ✅ Complete |
| 6 | **GST Invoice Maker** (A4 Print, Amount in Words, Profile Auto-Save, History Delete) | `tools/gst-invoice-maker` | Business | ✅ Complete |
| 7 | **India Tax Calculator** (FY 2026–27 Old vs New, Salary presets, Surcharge, Slab table, Tamil UI) | `tools/india-tax-calculator` | Business | ✅ Complete |
| 8 | **Electricity Calculator India** (TN TANGEDCO, BESCOM, MSEDCL presets, No alerts, Tamil UI) | `tools/electricity-calculator-india` | Utilities | ✅ Complete |
| 9 | **EMI & Loan Calculator** (Home/Car/Personal/Gold presets, Compare, CSV export, Tamil UI) | `tools/emi-loan-calculator` | Utilities | ✅ Complete |
| 10 | **India Unit Converter** (TN Ground/Cent/Kuzhi land & Gold Sovereign/Tola, Tabbed UI, Tamil UI) | `tools/india-unit-converter` | Utilities | ✅ Complete |
| 11 | **Quick Notes & Tasks** (Toast UX, fixed `normal` priority backup import, Unified 3-theme) | `tools/quick-notes-tasks` | Productivity | ✅ Complete |
| 12 | **Barcode & Label Studio** (Live auto-preview, Print sheets, Unified 3-theme) | `tools/barcode-label-studio` | Business | ✅ Complete |
| 13 | **Secure Password Toolkit** (Web Crypto generator, Passphrase, Strength checker, Unified 3-theme) | `tools/secure-password-toolkit` | Productivity | ✅ Complete |
| 14 | **File Utility Box** (ZIP/Unzip with `JK.busy` progress, File inspector, Base64, No alerts) | `tools/file-utility-box` | Productivity | ✅ Complete |
| 15 | **Tamil Typing Studio** (On-screen Tamil keyboard, Unified 3-theme) | `tools/tamil-typing-studio` | Text | ✅ Complete |
| 16 | **TextMaster** (Fixed double-escaped regex/newline bugs, Toast UX, Unified 3-theme) | `tools/textmaster` | Text | ✅ Complete |
| 17 | **JSON Toolkit** (Format, Validate, Tree view, Unified 3-theme) | `tools/json-toolkit` | Developer | ✅ Complete |
| 18 | **WebDev Toolbox** (Live HTML/CSS/JS sandbox, Unified 3-theme) | `tools/webdev-toolbox` | Developer | ✅ Complete |
| 19 | **VideoKit** (Browser video trim/adjust/watermark, Unified 3-theme) | `tools/videokit` | Media | ✅ Complete |
| 20 | **AudioKit** (Join/fade/trim WAV with `JK.busy` progress bar, Unified 3-theme) | `tools/audiokit` | Media | ✅ Complete |

---

## 📱 Install as Chrome App (PWA)

1. Open **[https://jayakumartech.github.io/JayakumarTech-Tools/](https://jayakumartech.github.io/JayakumarTech-Tools/)** in Chrome.
2. Tap **`Install App`** in the top bar (or Chrome menu `⋮` → **Install app**).
3. Close and reopen the app anytime — it automatically resumes the **last tool you used** and updates itself automatically whenever new changes are pushed to GitHub `main`.

> **Note:** Local data saved via `localStorage` (Pocket Finance, GST Invoices, Smart QR History, Quick Notes, themes, language) persists across app restarts. Due to browser security rules, raw file uploads (`<input type="file">`) must be re-selected after fully closing the app.

---

## 🛠️ Developer & Local Setup Guide

```bash
git clone https://github.com/jayakumartech/JayakumarTech-Tools.git
cd JayakumarTech-Tools
python3 -m http.server 8080
# Open http://localhost:8080/
```

### Automated Checks
- `node --check` passes on all **32 JS files**
- **20/20** tool pages link `shared/tool-shell.css` & `shared/tool-shell.js`
- **20/20** tool stylesheets have balanced braces & `@media(max-width:360px)`
- **0** blocking `alert()` calls across all tool scripts

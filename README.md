# JK Tools

**Tools for everything. Simple by design.**

🌐 **Live Website:** https://jayakumartech.github.io/JayakumarTech-Tools/  
📦 **Repository:** https://github.com/jayakumartech/JayakumarTech-Tools  
📄 **License:** [MIT License](LICENSE)

JK Tools is a free, privacy-first, mobile-friendly **installable Chrome PWA** suite of **50 browser-based utilities** for everyday work, Indian forms/finance, documents, design, media, voice, text, productivity, and web development. No account, no ads, and local processing wherever practical.

---

## ✨ Key Highlights

- **Installable Chrome App (PWA) with Auto-Updates:** Real `manifest.json` + PNG icons (`192×192`, `512×512`, `maskable`) + network-first Service Worker (`sw.js`). Every push to GitHub `main` updates your installed app automatically!
- **Resume Where You Left Off:** Reopening the installed app automatically returns you straight to the **last tool you used** (clicking `JK Tools` Home stays on Home cleanly).
- **Unified 3-Theme Design System:** Crisp **Dark / Light / Grey** themes persisted across all 50 tools via [`shared/tool-shell.css`](shared/tool-shell.css), [`shared/tool-shell.js`](shared/tool-shell.js), and [`shared/tool-suite.css`](shared/tool-suite.css)
- **Global Processing Animation & Progress Bar (`window.JK.busy`):** Smooth frosted-glass spinner + live `%` progress bar during heavy PDF, image, OCR, ZIP, and audio processing. Previews render cleanly in the background and appear all at once!
- **Bilingual UI:** Persistent **English / தமிழ் (Tamil)** toggle on the dashboard and Indian tools
- **Fast Discovery:** Instant search, category filters, **Favorites** pin, **Last Used** shortcut, **Grid / List** view switcher, and **`Ctrl+K` / `/`** Command Palette
- **Zero Blocking Popups:** All legacy `alert()` / `confirm()` dialogs replaced with crisp non-blocking `window.JK.toast()` notifications

---

## 🧰 Complete Tool Directory (50 Tools)

### Core Suite (20 Upgraded Tools)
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

### Newly Added Suite (30 Tools — Batches A–E, Marked `NEW`)
| # | Tool | Folder | Category | Batch |
|---:|---|---|---|---|
| 21 | **Gold Bill Calculator** (22K/24K/18K Pavan, VA %, Making, 3% GST, Old Gold Exchange) | `tools/gold-bill-calculator` | Business | Batch A |
| 22 | **SIP, FD, RD & PPF Calculator** (Step-up SIP, FD, RD, PPF 7.1% default, invested vs gain bar) | `tools/sip-fd-ppf-calculator` | Business | Batch A |
| 23 | **GST, Discount & Margin** (Add/remove GST 3–28%, Discount & Profit Margin tabs) | `tools/gst-discount-margin` | Business | Batch A |
| 24 | **Salary CTC Calculator** (CTC → Monthly In-Hand, PF/PT/Tax, Printable A4 Payslip) | `tools/salary-ctc-calculator` | Business | Batch A |
| 25 | **Chit & Vatti Calculator** (₹ per ₹100 Vatti simple/compound + Chit auction calculator) | `tools/chit-vatti-calculator` | Business | Batch A |
| 26 | **Rent Receipt Maker** (HRA 1/3/6/12-month receipts, Landlord PAN, Revenue Stamp, Print PDF) | `tools/rent-receipt-maker` | Documents | Batch A |
| 27 | **Resume & Biodata Builder** (Photo upload, 3 templates, auto-save, Printable A4 PDF) | `tools/resume-biodata-builder` | Documents | Batch B |
| 28 | **Visiting Card Maker** (Front & Back preview, Logo, 10-card A4 print sheet, PNG download) | `tools/visiting-card-maker` | Business | Batch B |
| 29 | **Invitation Card Maker** (Wedding/Birthday/Shop Opening Tamil/English invite + HD PNG) | `tools/invitation-card-maker` | Image | Batch B |
| 30 | **Signature Maker PNG** (Draw/Type modes, ink colors, transparent PNG & white JPG) | `tools/signature-maker-png` | Image | Batch B |
| 31 | **Social Post Studio** (Instagram 1:1, Story 9:16, YouTube 16:9 quote/offer PNG maker) | `tools/social-post-studio` | Media | Batch B |
| 32 | **Image OCR Reader** (Client-side Tesseract.js English & Tamil OCR + copy/download `.txt`) | `tools/image-ocr-reader` | Image | Batch B |
| 33 | **Age & Exam Calculator** (Exact Y/M/D, birthday countdown, TNPSC/UPSC/SSC cutoffs) | `tools/age-exam-calculator` | Utilities | Batch C |
| 34 | **Fuel & Trip Calculator** (Petrol/Diesel/CNG/EV, mileage, toll, per-person split) | `tools/fuel-trip-calculator` | Utilities | Batch C |
| 35 | **Split Bill Calculator** (Group expenses, minimal settlements, WhatsApp summary) | `tools/split-bill-calculator` | Business | Batch C |
| 36 | **CGPA & Cutoff Calculator** (Anna Univ/CBSE CGPA ↔ %, TN Engg/Medical cutoffs) | `tools/cgpa-marks-calculator` | Utilities | Batch C |
| 37 | **BMI & Calorie Calculator** (BMI gauge, BMR, daily TDEE, weight-loss & water intake) | `tools/bmi-calorie-calculator` | Utilities | Batch C |
| 38 | **Event Countdown Planner** (Saved exam, birthday & festival countdown cards) | `tools/event-countdown-planner` | Productivity | Batch C |
| 39 | **Screen & Mic Recorder** (MediaRecorder API — screen/mic capture & `.webm` download) | `tools/screen-mic-recorder` | Media | Batch D |
| 40 | **Voice Speech-to-Text** (Tamil `ta-IN` & English `en-IN` live dictation + `.txt`) | `tools/voice-speech-to-text` | Media | Batch D |
| 41 | **Text-to-Speech Reader** (Read Tamil/English aloud, voice & speed controls) | `tools/text-to-speech-reader` | Text | Batch D |
| 42 | **Symbols & Fancy Text** (Tamil auspicious symbols, arrows, math, Unicode fancy fonts) | `tools/symbols-emoji-picker` | Text | Batch D |
| 43 | **Markdown Live Editor** (Split preview, toolbar, word count, `.md`/`.html`/PDF export) | `tools/markdown-live-editor` | Text | Batch D |
| 44 | **Visual Diff Checker** (Line-by-line green/red highlights, stats, ignore whitespace) | `tools/visual-diff-checker` | Developer | Batch D |
| 45 | **Color & Gradient Studio** (HEX/RGB, WCAG contrast checker, CSS gradient builder) | `tools/color-gradient-studio` | Developer | Batch E |
| 46 | **Regex India Tester** (Live match highlight + PAN/GSTIN/IFSC/Pincode/Mobile/UPI presets) | `tools/regex-india-tester` | Developer | Batch E |
| 47 | **CSV Table Converter** (Upload/filter CSV table & convert to JSON / Markdown table) | `tools/csv-table-converter` | Developer | Batch E |
| 48 | **WhatsApp Direct Link** (`+91` no-save direct chat, templates, `wa.me` link copy) | `tools/whatsapp-direct-link` | Productivity | Batch E |
| 49 | **Pomodoro & Habit Tracker** (25/5 focus timer with Web Audio chime + habit streaks) | `tools/pomodoro-habit-tracker` | Productivity | Batch E |
| 50 | **Stopwatch & Multi-Timer** (Lap stopwatch + parallel countdown timers with alarm) | `tools/stopwatch-multi-timer` | Productivity | Batch E |
| 51 | **Universal ZIP Compressor** (Compress ANY file APK/Video/Image/PDF, Custom-size Split-ZIP parts & Rejoin/Extract) | `tools/universal-zip-compressor` | Productivity | New |

---

## 📱 Install as Chrome App (PWA)

1. Open **[https://jayakumartech.github.io/JayakumarTech-Tools/](https://jayakumartech.github.io/JayakumarTech-Tools/)** in Chrome.
2. Tap **`Install App`** in the top bar (or Chrome menu `⋮` → **Install app**).
3. Close and reopen the app anytime — it automatically resumes the **last tool you used** and updates itself automatically whenever new changes are pushed to GitHub `main`.

> **Note:** Local data saved via `localStorage` (Pocket Finance, GST Invoices, Smart QR History, Quick Notes, Resume/Biodata, Countdowns, Habits, themes, language) persists across app restarts. Due to browser security rules, raw file uploads (`<input type="file">`) must be re-selected after fully closing the app.

---

## 🛠️ Developer & Local Setup Guide

```bash
git clone https://github.com/jayakumartech/JayakumarTech-Tools.git
cd JayakumarTech-Tools
python3 -m http.server 8080
# Open http://localhost:8080/
```

### Automated Checks
- `node --check` passes on **all tool scripts** (`js/app.js`, `js/launcher.js`, and all 30 new tools)
- **50/50** tool pages link `shared/tool-shell.css` & `shared/tool-shell.js`
- **50/50** tool stylesheets have balanced braces & `@media(max-width:360px)`
- **286** local asset references verified
- **0** blocking `alert()` / `confirm()` / `prompt()` calls across the new 30 tools

(() => {
  'use strict';

  const tools = [
    {name:'JK PDF Studio',ta:'JK PDF Studio',badge:'NEW',desc:'Merge, split, organise and manage PDF files.',descTa:'PDF கோப்புகளை இணைக்கவும், பிரிக்கவும், ஒழுங்குபடுத்தவும்.',cat:'documents',icon:'pdf',path:'jk-pdf-studio'},
    {name:'FormFit India',ta:'FormFit India',desc:'Prepare passport photos and signatures for forms.',descTa:'விண்ணப்பங்களுக்கான பாஸ்போர்ட் புகைப்படம், கையொப்பம் தயார் செய்யுங்கள்.',cat:'image',icon:'passport',path:'formfit-india'},
    {name:'ImageKit Pro',ta:'ImageKit Pro',desc:'Resize, crop and compress images in your browser.',descTa:'படங்களை அளவு மாற்றவும், வெட்டவும், சுருக்கவும்.',cat:'image',icon:'image',path:'imagekit-pro'},
    {name:'Smart QR India',ta:'Smart QR India',badge:'POPULAR',desc:'Create QR codes for UPI, Wi-Fi, contacts and links.',descTa:'UPI, Wi-Fi, தொடர்புகள், இணைப்புகளுக்கு QR உருவாக்குங்கள்.',cat:'business',icon:'qr',path:'smart-qr-india'},
    {name:'GST Invoice Maker',ta:'GST Invoice Maker',desc:'Create invoices with Indian GST calculations.',descTa:'இந்திய GST கணக்கீட்டுடன் பில் / invoice உருவாக்குங்கள்.',cat:'business',icon:'invoice',path:'gst-invoice-maker'},
    {name:'Pocket Finance',ta:'Pocket Finance',desc:'Track income, expenses, budgets and savings.',descTa:'வருமானம், செலவுகள், பட்ஜெட், சேமிப்பைக் கண்காணியுங்கள்.',cat:'business',icon:'wallet',path:'pocket-finance'},
    {name:'India Tax Calculator',ta:'India Tax Calculator',desc:'Estimate income tax and compare tax regimes.',descTa:'வருமான வரியை மதிப்பிட்டு Old vs New ஒப்பிடுங்கள்.',cat:'business',icon:'tax',path:'india-tax-calculator'},
    {name:'VideoKit',ta:'VideoKit',desc:'Browser-based video utilities and editing tools.',descTa:'உலாவியிலேயே வீடியோ திருத்தம் மற்றும் பயன்பாடுகள்.',cat:'media',icon:'video',path:'videokit'},
    {name:'AudioKit',ta:'AudioKit',desc:'Trim, convert and manage audio files.',descTa:'ஆடியோ கோப்புகளை வெட்டவும், இணைக்கவும், சேமிக்கவும்.',cat:'media',icon:'audio',path:'audiokit'},
    {name:'TextMaster',ta:'TextMaster',desc:'Format text, count words and clean content.',descTa:'உரையை வடிவமைக்கவும், சொற்களை எண்ணவும், சுத்தம் செய்யவும்.',cat:'text',icon:'text',path:'textmaster'},
    {name:'Tamil Typing Studio',ta:'Tamil Typing Studio',desc:'Tamil typing and Unicode text utilities.',descTa:'தமிழ் தட்டச்சு மற்றும் Unicode உரைக் கருவிகள்.',cat:'text',icon:'tamil',path:'tamil-typing-studio'},
    {name:'JSON Toolkit',ta:'JSON Toolkit',desc:'Format, validate and minify JSON data.',descTa:'JSON தரவை வடிவமைக்கவும், சரிபார்க்கவும், சுருக்கவும்.',cat:'developer',icon:'json',path:'json-toolkit'},
    {name:'WebDev Toolbox',ta:'WebDev Toolbox',desc:'Useful utilities for everyday web development.',descTa:'இணைய மேம்பாட்டிற்கான அன்றாட பயன்பாட்டுக் கருவிகள்.',cat:'developer',icon:'code',path:'webdev-toolbox'},
    {name:'India Unit Converter',ta:'India Unit Converter',desc:'Convert land, length, weight and everyday units.',descTa:'நிலம், நீளம், எடை உள்ளிட்ட அலகுகளை மாற்றுங்கள்.',cat:'utilities',icon:'convert',path:'india-unit-converter'},
    {name:'EMI & Loan Calculator',ta:'EMI & Loan Calculator',desc:'Calculate EMI, interest and repayment schedules.',descTa:'EMI, வட்டி மற்றும் கடன் தவணைகளைக் கணக்கிடுங்கள்.',cat:'utilities',icon:'emi',path:'emi-loan-calculator'},
    {name:'Electricity Calculator India',ta:'Electricity Calculator India',desc:'Estimate appliance usage and electricity costs.',descTa:'மின்சார பயன்பாடு மற்றும் கட்டணத்தை மதிப்பிடுங்கள்.',cat:'utilities',icon:'bolt',path:'electricity-calculator-india'},
    {name:'Secure Password Toolkit',ta:'Secure Password Toolkit',badge:'OFFLINE',desc:'Generate strong passwords and check strength locally.',descTa:'வலுவான கடவுச்சொல் உருவாக்கி பாதுகாப்பைச் சரிபாருங்கள்.',cat:'productivity',icon:'shield',path:'secure-password-toolkit'},
    {name:'File Utility Box',ta:'File Utility Box',desc:'Inspect files and calculate file hashes.',descTa:'கோப்புகளை ஆய்வு செய்து hash மதிப்பைக் கணக்கிடுங்கள்.',cat:'productivity',icon:'file',path:'file-utility-box'},
    {name:'Quick Notes & Tasks',ta:'Quick Notes & Tasks',desc:'Keep notes and to-do lists in your browser.',descTa:'குறிப்புகள் மற்றும் பணிப் பட்டியலை இங்கேயே சேமியுங்கள்.',cat:'productivity',icon:'notes',path:'quick-notes-tasks'},
    {name:'Barcode & Label Studio',ta:'Barcode & Label Studio',desc:'Create printable product barcodes and labels.',descTa:'அச்சிடக்கூடிய barcode மற்றும் label உருவாக்குங்கள்.',cat:'business',icon:'barcode',path:'barcode-label-studio'},
    {name:'Gold Bill Calculator',ta:'தங்க பில் கணிப்பான்',badge:'NEW',desc:'22K/24K/18K Pavan rate, VA %, making, 3% GST & old gold exchange.',descTa:'22K/24K/18K பவுன், சேதாரம், செய்கூலி, 3% GST & பழைய தங்க கழிவு.',cat:'business',icon:'gold',path:'gold-bill-calculator'},
    {name:'SIP, FD, RD & PPF Calculator',ta:'SIP, FD, RD & PPF',badge:'NEW',desc:'Estimate SIP, Step-up SIP, FD, RD and PPF maturity returns.',descTa:'SIP, Step-up SIP, FD, RD மற்றும் PPF முதிர்வுத் தொகையைக் கணக்கிடுங்கள்.',cat:'business',icon:'chart',path:'sip-fd-ppf-calculator'},
    {name:'GST, Discount & Margin',ta:'GST, தள்ளுபடி & லாபம்',badge:'NEW',desc:'Add/remove GST (3–28%), discount savings and profit margin.',descTa:'GST சேர்த்தல்/நீக்கல், தள்ளுபடி மற்றும் லாப விகிதக் கணக்கீடு.',cat:'business',icon:'percent',path:'gst-discount-margin'},
    {name:'Salary CTC Calculator',ta:'சம்பள CTC கணிப்பான்',badge:'NEW',desc:'CTC to monthly in-hand breakdown with PF, PT, tax & payslip.',descTa:'CTC-யிலிருந்து மாதக் கைச் சம்பளம், PF, வரி மற்றும் payslip.',cat:'business',icon:'wallet',path:'salary-ctc-calculator'},
    {name:'Chit & Vatti Calculator',ta:'சீட்டு & வட்டி கணிப்பான்',badge:'NEW',desc:'Calculate ₹ per ₹100 Vatti interest and monthly chit auction.',descTa:'ரூபாய் வட்டி (சாதாரண/கூட்டு) மற்றும் சீட்டு ஏலக் கணக்கீடு.',cat:'business',icon:'emi',path:'chit-vatti-calculator'},
    {name:'Rent Receipt Maker',ta:'வாடகை ரசீது',badge:'NEW',desc:'Generate printable HRA rent receipts with landlord PAN & stamp.',descTa:'HRA வரி விலக்குக்கான அச்சிடக்கூடிய வாடகை ரசீதுகள்.',cat:'documents',icon:'invoice',path:'rent-receipt-maker'},
    {name:'Resume & Biodata Builder',ta:'ரெஸ்யூம் & பயோடேட்டா',badge:'NEW',desc:'Photo upload, templates, auto-save & printable A4 PDF resume.',descTa:'புகைப்படம், டெம்ப்ளேட் மற்றும் A4 PDF ரெஸ்யூம் / பயோடேட்டா.',cat:'documents',icon:'passport',path:'resume-biodata-builder'},
    {name:'Visiting Card Maker',ta:'விசிட்டிங் கார்டு',badge:'NEW',desc:'Front & back business cards with logo & 10-card A4 print sheet.',descTa:'லோகோவுடன் முன்/பின் விசிட்டிங் கார்டு & 10 கார்டு A4 அச்சு.',cat:'business',icon:'invoice',path:'visiting-card-maker'},
    {name:'Invitation Card Maker',ta:'அழைப்பிதழ் உருவாக்கி',badge:'NEW',desc:'Wedding, birthday & shop opening invite cards in HD PNG.',descTa:'திருமணம், பிறந்தநாள், கடை திறப்பு அழைப்பிதழ் HD PNG.',cat:'image',icon:'image',path:'invitation-card-maker'},
    {name:'Signature Maker PNG',ta:'கையொப்பம் (PNG)',badge:'NEW',desc:'Draw or type your signature and export crisp transparent PNG.',descTa:'வரைந்து அல்லது தட்டச்சு செய்து Transparent PNG கையொப்பம்.',cat:'image',icon:'text',path:'signature-maker-png'},
    {name:'Social Post Studio',ta:'சமூக போஸ்ட் ஸ்டுடியோ',badge:'NEW',desc:'Instagram, WhatsApp Status & YouTube text cards in PNG.',descTa:'Instagram, WhatsApp Status & YouTube போஸ்ட் PNG உருவாக்கி.',cat:'media',icon:'video',path:'social-post-studio'},
    {name:'Image OCR Reader',ta:'OCR எழுத்து எடுப்பி',badge:'NEW',desc:'Extract English & Tamil text from images right in browser.',descTa:'படத்திலிருந்து தமிழ்/ஆங்கில எழுத்துகளைப் பிரித்தெடுங்கள்.',cat:'image',icon:'file',path:'image-ocr-reader'},
    {name:'Age & Exam Calculator',ta:'வயது & தேர்வு கட்ஆஃப்',badge:'NEW',desc:'Exact age Y/M/D, birthday countdown & TNPSC/UPSC/SSC cutoff.',descTa:'துல்லியமான வயது, பிறந்தநாள் & TNPSC/UPSC/SSC வயது தகுதி.',cat:'utilities',icon:'convert',path:'age-exam-calculator'},
    {name:'Fuel & Trip Calculator',ta:'எரிபொருள் & பயணச் செலவு',badge:'NEW',desc:'Petrol/Diesel/CNG/EV mileage, toll & per-person trip split.',descTa:'பெட்ரோல்/டீசல்/CNG/EV எரிபொருள், டோல் மற்றும் பங்குக் கணக்கீடு.',cat:'utilities',icon:'bolt',path:'fuel-trip-calculator'},
    {name:'Split Bill Calculator',ta:'பில் பகிர்வு கணிப்பான்',badge:'NEW',desc:'Group expenses with minimal settlements & WhatsApp summary.',descTa:'குழு செலவு பகிர்வு மற்றும் WhatsApp சுருக்கம்.',cat:'business',icon:'wallet',path:'split-bill-calculator'},
    {name:'CGPA & Cutoff Calculator',ta:'CGPA & கட்ஆஃப் கணிப்பான்',badge:'NEW',desc:'Anna Univ/CBSE CGPA to % & TN Engg/Medical cutoff.',descTa:'CGPA → சதவீதம் மற்றும் TN இன்ஜினியரிங்/மருத்துவ கட்ஆஃப்.',cat:'utilities',icon:'chart',path:'cgpa-marks-calculator'},
    {name:'BMI & Calorie Calculator',ta:'BMI & கலோரி கணிப்பான்',badge:'NEW',desc:'BMI gauge, BMR, daily TDEE calories & water intake guide.',descTa:'BMI, BMR, தினசரி கலோரி மற்றும் குடிநீர் அளவு கணிப்பான்.',cat:'utilities',icon:'percent',path:'bmi-calorie-calculator'},
    {name:'Event Countdown Planner',ta:'நிகழ்வு கவுண்டவுன்',badge:'NEW',desc:'Save countdown cards for exams, birthdays & festivals locally.',descTa:'தேர்வு, பிறந்தநாள், திருவிழாக்களுக்கான கவுண்டவுன் கார்டுகள்.',cat:'productivity',icon:'notes',path:'event-countdown-planner'},
    {name:'Screen & Mic Recorder',ta:'ஸ்கிரீன் & மைக் ரெக்கார்டர்',badge:'NEW',desc:'Record screen, tab or mic locally and download .webm.',descTa:'திரை அல்லது மைக் ஆடியோவை .webm கோப்பாகப் பதிவு செய்யுங்கள்.',cat:'media',icon:'video',path:'screen-mic-recorder'},
    {name:'Voice Speech-to-Text',ta:'குரல் வழி தட்டச்சு',badge:'NEW',desc:'Live Tamil (ta-IN) & English (en-IN) voice dictation to text.',descTa:'தமிழ் / ஆங்கிலத்தில் பேசினால் உடனே எழுத்தாக மாற்றும்.',cat:'media',icon:'audio',path:'voice-speech-to-text'},
    {name:'Text-to-Speech Reader',ta:'உரையை ஒலியாக வாசிப்பி',badge:'NEW',desc:'Read Tamil & English text aloud with voice & speed controls.',descTa:'தமிழ்/ஆங்கில உரையை வேகக் கட்டுப்பாட்டுடன் ஒலியாகக் கேளுங்கள்.',cat:'text',icon:'audio',path:'text-to-speech-reader'},
    {name:'Symbols & Fancy Text',ta:'குறியீடுகள் & Fancy உரை',badge:'NEW',desc:'Tamil symbols, arrows, math & fancy Unicode font copy.',descTa:'தமிழ் சின்னங்கள், அம்புகள் மற்றும் Fancy Unicode எழுத்துக்கள்.',cat:'text',icon:'tamil',path:'symbols-emoji-picker'},
    {name:'Markdown Live Editor',ta:'மார்க்டவுன் எடிட்டர்',badge:'NEW',desc:'Split live preview, toolbar & export to .md, .html or PDF.',descTa:'நேரடி முன்னோட்டத்துடன் Markdown எழுதி PDF/HTML ஏற்றுமதி.',cat:'text',icon:'text',path:'markdown-live-editor'},
    {name:'Visual Diff Checker',ta:'உரை வேறுபாடு காட்டி',badge:'NEW',desc:'Compare code or text with green/red line-by-line highlights.',descTa:'இரண்டு உரை/கோடுகளின் வேறுபாடுகளைப் பச்சை/சிவப்பு நிறத்தில் ஒப்பிடுங்கள்.',cat:'developer',icon:'code',path:'visual-diff-checker'},
    {name:'Color & Gradient Studio',ta:'வண்ணம் & Gradient',badge:'NEW',desc:'HEX/RGB picker, WCAG contrast checker & CSS gradient builder.',descTa:'HEX/RGB வண்ண மாற்றம், WCAG Contrast & CSS Gradient.',cat:'developer',icon:'image',path:'color-gradient-studio'},
    {name:'Regex India Tester',ta:'Regex சோதனை & Presets',badge:'NEW',desc:'Live match highlights with PAN, GSTIN, IFSC, Pincode & UPI presets.',descTa:'PAN, GSTIN, IFSC, Pincode, Mobile, UPI Regex சோதனை.',cat:'developer',icon:'code',path:'regex-india-tester'},
    {name:'CSV Table Converter',ta:'CSV அட்டவணை மாற்றி',badge:'NEW',desc:'Upload/filter CSV tables & convert to JSON or Markdown.',descTa:'CSV அட்டவணைப் பார்வை மற்றும் JSON / Markdown மாற்றம்.',cat:'developer',icon:'json',path:'csv-table-converter'},
    {name:'WhatsApp Direct Link',ta:'WhatsApp நேரடி சாட்',badge:'NEW',desc:'Chat on +91 WhatsApp without saving contact & copy wa.me links.',descTa:'எண் சேமிக்காமல் WhatsApp சாட் மற்றும் wa.me இணைப்பு.',cat:'productivity',icon:'qr',path:'whatsapp-direct-link'},
    {name:'Pomodoro & Habit Tracker',ta:'போமோடோரோ & பழக்கங்கள்',badge:'NEW',desc:'25/5 focus timer with audio chime & daily habit streaks.',descTa:'25/5 கவனம் அலாரம் மற்றும் தினசரி பழக்கக் கண்காணிப்பி.',cat:'productivity',icon:'bolt',path:'pomodoro-habit-tracker'},
    {name:'Stopwatch & Multi-Timer',ta:'ஸ்டாப்வாட்ச் & பல டைமர்',badge:'NEW',desc:'Lap stopwatch plus multiple parallel countdown timers.',descTa:'Lap ஸ்டாப்வாட்ச் மற்றும் பல இணையான டைமர்கள்.',cat:'productivity',icon:'bolt',path:'stopwatch-multi-timer'},
    {name:'Universal ZIP Compressor',ta:'ஃபைல் கம்ப்ரசர் & Split ZIP',badge:'NEW',desc:'Compress ANY file (APK, Video, Image, PDF) to ZIP, Split-ZIP parts & Rejoin/Extract.',descTa:'APK, வீடியோ, படம் என எந்த ஃபைலையும் கஸ்டம் சைஸ் ZIP / Split-ZIP parts ஆக மாற்றலாம்.',cat:'productivity',icon:'file',path:'universal-zip-compressor'}
  ];

  const iconPaths = {
    pdf:'M7 3h7l5 5v13H7z M14 3v5h5 M10 13h6 M10 17h6',
    passport:'M6 3h12v18H6z M9 8h6 M9 12h6 M9 16h3',
    image:'M3 5h18v14H3z M5 16l5-5 3 3 3-4 3 6 M8 9h.01',
    qr:'M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M15 14h2v2h-2z M18 18h2v2h-2z',
    invoice:'M6 3h12v18l-3-2-3 2-3-2-3 2z M9 9h6 M9 13h6 M9 17h3',
    wallet:'M4 6h15v14H4z M4 9h15 M15 13h4 M16 16h.01',
    tax:'M5 3h14v18H5z M8 8h8 M8 12h2m4 0h2 M8 16l8-4',
    video:'M4 5h11v14H4z M15 10l5-3v10l-5-3z',
    audio:'M5 10v4 M9 6v12 M13 3v18 M17 8v8 M21 10v4',
    text:'M4 5h16 M10 5v14 M7 19h6',
    tamil:'M4 5h16 M6 5v14 M6 12h9 M15 12l3 7',
    json:'M9 4H7a2 2 0 0 0-2 2v3a2 2 0 0 1-2 2 2 2 0 0 1 2 2v3a2 2 0 0 0 2 2h2 M15 4h2a2 2 0 0 1 2 2v3a2 2 0 0 0 2 2 2 2 0 0 0-2 2v3a2 2 0 0 1-2 2h-2',
    code:'m8 7-5 5 5 5 M16 7l5 5-5 5 M14 4l-4 16',
    convert:'M4 8h15l-3-3 M20 16H5l3 3',
    emi:'M5 3h14v18H5z M8 8h8 M8 12h8 M8 16h4',
    bolt:'m13 2-8 12h6l-1 8 9-13h-6z',
    shield:'M12 3 20 6v6c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6z M8 12l3 3 5-6',
    file:'M6 3h8l5 5v13H6z M14 3v5h5 M9 13h7 M9 17h5',
    notes:'M5 4h14v16H5z M8 9h8 M8 13h8 M8 17h5',
    barcode:'M4 5v14 M7 5v14 M10 5v14 M13 5v14 M17 5v14 M20 5v14',
    gold:'M12 3l7 4v10l-7 4-7-4V7z M12 8v8 M9 10h6',
    chart:'M4 19h16 M7 16v-5 M12 16V8 M17 16v-3',
    percent:'M19 5 5 19 M7.5 7.5m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0 M16.5 16.5m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0'
  };

  function iconSvg(key) {
    const d = iconPaths[key] || iconPaths.file;
    return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="' + d + '" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }

  const root = document.documentElement;
  const grid = document.getElementById('grid');
  const search = document.getElementById('search');
  const count = document.getElementById('count');
  const heroCount = document.getElementById('hero-tool-count');
  const empty = document.getElementById('empty');
  const clear = document.getElementById('clear-search');
  const lastSection = document.getElementById('last-section');
  const lastGrid = document.getElementById('last-used');
  const favGrid = document.getElementById('favorites-grid');
  const favEmpty = document.getElementById('favorites-empty');
  const LANG_KEY = 'jt-lang';

  let language = 'en';
  let category = 'all';

  const labels = {
    all: ['All tools', 'அனைத்தும்'],
    documents: ['Documents', 'ஆவணங்கள்'],
    image: ['Image', 'படங்கள்'],
    business: ['Business', 'வணிகம்'],
    media: ['Media', 'மீடியா'],
    text: ['Text', 'உரை'],
    developer: ['Developer', 'டெவலப்பர்'],
    utilities: ['Utilities', 'பயன்பாடுகள்'],
    productivity: ['Productivity', 'உற்பத்தித்திறன்']
  };

  const themeNames = { dark: 'Dark', light: 'Light', grey: 'Grey' };
  const themeIcons = {
    dark: '<path d="M20.5 15.2A8.5 8.5 0 0 1 8.8 3.5 8.7 8.7 0 1 0 20.5 15.2Z"/>',
    light: '<circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>',
    grey: '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M12 3.5v17a8.5 8.5 0 0 0 0-17Z"/>'
  };

  function safeGet(key, fallback) { try { return localStorage.getItem(key) || fallback; } catch { return fallback; } }
  function safeSet(key, value) { try { localStorage.setItem(key, value); } catch {} }
  function safeArray(key) {
    try {
      const value = JSON.parse(localStorage.getItem(key) || '[]');
      return Array.isArray(value) ? value.filter(x => typeof x === 'string') : [];
    } catch { return []; }
  }

  function applyTheme(theme, animate = false) {
    if (animate) {
      root.classList.add('theme-transitioning');
      requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('theme-transitioning')));
    }
    const value = ['dark', 'light', 'grey'].includes(theme) ? theme : 'dark';
    root.dataset.theme = value;
    const label = document.querySelector('.theme-label');
    if (label) label.textContent = themeNames[value];
    const icon = document.querySelector('.theme-symbol svg');
    if (icon) icon.innerHTML = themeIcons[value];
    const button = document.getElementById('theme');
    if (button) {
      button.setAttribute('aria-label', 'Current theme: ' + value + '. Click to change.');
      button.setAttribute('aria-pressed', String(value !== 'dark'));
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = value === 'light' ? '#f5f7fb' : value === 'grey' ? '#1e222a' : '#0a0e16';
    safeSet('jt-theme', value);
    safeSet('jk-tools-theme', value);
  }

  function setLanguage(next) {
    language = next === 'ta' ? 'ta' : 'en';
    root.lang = language;
    safeSet(LANG_KEY, language);
    document.getElementById('lang').textContent = language === 'en' ? 'தமிழ்' : 'English';
    document.querySelectorAll('[data-en][data-ta]').forEach(el => {
      el.textContent = el.dataset[language];
    });
    search.placeholder = language === 'en' ? 'Search tools...' : 'கருவிகளைத் தேடுங்கள்...';
    search.setAttribute('aria-label', search.placeholder);
    const paletteInputEl = document.getElementById('command-search');
    if (paletteInputEl) {
      paletteInputEl.placeholder = language === 'en' ? 'Search all tools…' : 'அனைத்து கருவிகளிலும் தேடுங்கள்…';
    }
    render();
  }

  function badgeText(b) {
    const p = { NEW: ['NEW', 'புதியது'], POPULAR: ['POPULAR', 'பிரபலம்'], OFFLINE: ['OFFLINE', 'ஆஃப்லைன்'] }[b];
    return p ? p[language === 'en' ? 0 : 1] : '';
  }

  function toolCard(t, { quick = false } = {}) {
    const n = language === 'ta' ? t.ta : t.name;
    const d = language === 'ta' ? t.descTa : t.desc;
    const fav = safeArray('jk-tools-favorites').includes(t.path);
    const badge = badgeText(t.badge);
    const catLabel = labels[t.cat] ? labels[t.cat][language === 'en' ? 0 : 1] : t.cat;
    return (
      '<article class="tool-card' + (quick ? ' quick-card' : '') + '" data-category="' + t.cat + '">' +
        '<a class="tool-card-main" href="tools/' + t.path + '/index.html" data-tool="' + t.path + '" aria-label="' + n + ' — ' + (language === 'ta' ? 'கருவியைத் திறக்கவும்' : 'Open tool') + '">' +
          '<div class="tool-card-top">' +
            '<span class="tool-icon" aria-hidden="true">' + iconSvg(t.icon) + '</span>' +
          '</div>' +
          '<div class="tool-card-copy">' +
            '<h3>' + n + '</h3>' +
            '<p>' + d + '</p>' +
          '</div>' +
          '<div class="tool-card-footer">' +
            '<span class="tool-category">' + catLabel + '</span>' +
            '<span class="tool-footer-right">' +
              (badge ? '<span class="micro-badge badge-' + t.badge.toLowerCase() + '">' + badge + '</span>' : '') +
              '<span class="tool-row-arrow" aria-hidden="true">›</span>' +
            '</span>' +
          '</div>' +
        '</a>' +
        '<button class="favorite-toggle" type="button" data-favorite="' + t.path + '" aria-label="' + (fav ? 'Remove from' : 'Add to') + ' favorites" aria-pressed="' + fav + '">' + (fav ? '★' : '☆') + '</button>' +
      '</article>'
    );
  }

  function updateFilterCounts(q = '') {
    document.querySelectorAll('.filter').forEach(b => {
      const c = b.dataset.cat;
      const n = tools.filter(t => (c === 'all' || t.cat === c) && [t.name, t.ta, t.desc, t.descTa, t.cat].join(' ').toLocaleLowerCase().includes(q)).length;
      const p = labels[c];
      if (p) b.textContent = p[language === 'en' ? 0 : 1] + ' · ' + n;
    });
  }

  function getLastUsed() {
    const arr = safeArray('jk-tools-last-used-list');
    if (arr.length) return arr.slice(0, 3);
    const single = safeGet('jk-tools-last-used', '');
    return single ? [single] : [];
  }
  function recordLastUsed(slug) {
    if (!slug) return;
    safeSet('jk-tools-last-used', slug);
    const next = [slug, ...getLastUsed().filter(p => p !== slug)].slice(0, 3);
    safeSet('jk-tools-last-used-list', JSON.stringify(next));
  }

  function render() {
    const q = search.value.trim().toLocaleLowerCase();
    const favs = safeArray('jk-tools-favorites');
    const lastTools = getLastUsed().map(p => tools.find(t => t.path === p)).filter(Boolean);

    lastSection.hidden = lastTools.length === 0;
    lastGrid.innerHTML = lastTools.map(t => toolCard(t, { quick: true })).join('');

    const favTools = favs.map(p => tools.find(t => t.path === p)).filter(Boolean);
    favGrid.innerHTML = favTools.map(t => toolCard(t, { quick: true })).join('');
    favEmpty.hidden = favTools.length > 0;

    const list = tools.filter(t => (category === 'all' || t.cat === category) && [t.name, t.ta, t.desc, t.descTa, t.cat].join(' ').toLocaleLowerCase().includes(q));
    grid.innerHTML = list.map(t => toolCard(t)).join('');
    count.textContent = list.length;
    if (heroCount) heroCount.textContent = tools.length;
    empty.hidden = list.length !== 0;
    clear.hidden = !search.value;
    updateFilterCounts(q);
  }

  document.getElementById('filters').addEventListener('click', event => {
    const button = event.target.closest('button[data-cat]');
    if (!button) return;
    category = button.dataset.cat;
    document.querySelectorAll('.filter').forEach(item => {
      const active = item === button;
      item.classList.toggle('active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    render();
  });

  document.addEventListener('click', event => {
    const favoriteButton = event.target.closest('[data-favorite]');
    if (favoriteButton) {
      const path = favoriteButton.dataset.favorite;
      const favorites = safeArray('jk-tools-favorites');
      const next = favorites.includes(path) ? favorites.filter(item => item !== path) : [path, ...favorites].slice(0, 8);
      safeSet('jk-tools-favorites', JSON.stringify(next));
      render();
      return;
    }
    const link = event.target.closest('a[data-tool]');
    if (link) recordLastUsed(link.dataset.tool);
  });

  search.addEventListener('input', render);
  clear.addEventListener('click', () => { search.value = ''; render(); search.focus(); });
  document.getElementById('lang').addEventListener('click', () => setLanguage(language === 'en' ? 'ta' : 'en'));
  document.getElementById('theme').addEventListener('click', () => {
    const order = ['dark', 'light', 'grey'];
    applyTheme(order[(order.indexOf(root.dataset.theme) + 1) % order.length], true);
  });

  // Command Palette (⌘K / /) with real SVG icons & no `/` leak
  const palette = document.getElementById('command-backdrop');
  const paletteInput = document.getElementById('command-search');
  const paletteResults = document.getElementById('command-results');
  const heroSearchBtn = document.getElementById('hero-search-btn');
  let paletteItems = [];
  let paletteIndex = 0;

  function renderPalette() {
    const q = paletteInput.value.trim().toLocaleLowerCase();
    paletteItems = tools.filter(t => [t.name, t.ta, t.desc, t.descTa, t.cat].join(' ').toLocaleLowerCase().includes(q));
    paletteIndex = Math.min(paletteIndex, Math.max(0, paletteItems.length - 1));
    paletteResults.innerHTML = paletteItems.map((t, i) =>
      '<a class="command-item' + (i === paletteIndex ? ' is-active' : '') + '" role="option" aria-selected="' + (i === paletteIndex) + '" href="tools/' + t.path + '/index.html" data-palette-tool="' + t.path + '">' +
        '<span class="command-icon" aria-hidden="true">' + iconSvg(t.icon) + '</span>' +
        '<span><strong>' + (language === 'ta' ? t.ta : t.name) + '</strong><small>' + (language === 'ta' ? t.descTa : t.desc) + '</small></span>' +
        '<kbd>↵</kbd>' +
      '</a>'
    ).join('') || '<p class="command-empty">' + (language === 'ta' ? 'கருவிகள் இல்லை' : 'No tools found') + '</p>';
  }

  function openPalette() {
    palette.hidden = false;
    paletteInput.value = '';
    paletteIndex = 0;
    renderPalette();
    document.body.classList.add('palette-open');
    setTimeout(() => {
      paletteInput.focus();
      if (paletteInput.value === '/') paletteInput.value = '';
    }, 0);
  }

  function closePalette() {
    palette.hidden = true;
    document.body.classList.remove('palette-open');
    paletteInput.value = '';
    paletteItems = [];
    paletteIndex = 0;
    paletteResults.innerHTML = '';
  }

  if (heroSearchBtn) heroSearchBtn.addEventListener('click', openPalette);
  window.addEventListener('jk:before-tool-navigation', closePalette);
  window.addEventListener('pageshow', closePalette);
  palette.addEventListener('click', e => { if (e.target === palette) closePalette(); });
  paletteResults.addEventListener('mousemove', e => {
    const item = e.target.closest('[data-palette-tool]');
    if (!item) return;
    paletteIndex = paletteItems.findIndex(t => t.path === item.dataset.paletteTool);
    paletteResults.querySelectorAll('.command-item').forEach((n, i) => n.classList.toggle('is-active', i === paletteIndex));
  });
  paletteResults.addEventListener('click', e => {
    const item = e.target.closest('[data-palette-tool]');
    if (item) recordLastUsed(item.dataset.paletteTool);
  });
  paletteInput.addEventListener('input', () => { paletteIndex = 0; renderPalette(); });
  document.getElementById('command-close')?.addEventListener('click', () => closePalette());

  document.addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    if ((e.metaKey || e.ctrlKey) && k === 'k') {
      e.preventDefault();
      openPalette();
      return;
    }
    if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) {
      e.preventDefault();
      openPalette(true);
      return;
    }
    if (palette.hidden) return;
    if (k === 'escape') { e.preventDefault(); closePalette(); }
    else if (k === 'arrowdown' || k === 'arrowup') {
      e.preventDefault();
      paletteIndex = (paletteIndex + (k === 'arrowdown' ? 1 : -1) + paletteItems.length) % Math.max(1, paletteItems.length);
      renderPalette();
      paletteResults.querySelector('.is-active')?.scrollIntoView({ block: 'nearest' });
    } else if (k === 'enter') {
      e.preventDefault();
      const t = paletteItems[paletteIndex];
      if (t) {
        recordLastUsed(t.path);
        paletteResults.querySelector('[data-palette-tool="' + t.path + '"]')?.click();
      }
    }
  });

  function detectDeviceMode() {
    const isStandalone =
      (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
      window.navigator.standalone === true ||
      new URLSearchParams(location.search).get('source') === 'pwa' ||
      /Capacitor|wv\)/i.test(navigator.userAgent || '');
    root.dataset.appMode = isStandalone ? 'app' : 'web';
    const w = window.innerWidth || 1024;
    root.dataset.device = w <= 700 ? 'mobile' : w < 1024 ? 'tablet' : 'desktop';
  }
  detectDeviceMode();
  window.addEventListener('resize', detectDeviceMode, { passive: true });
  window.addEventListener('orientationchange', detectDeviceMode, { passive: true });

  const navBtns = [...document.querySelectorAll('[data-nav]')];
  navBtns.forEach(b => b.addEventListener('click', () => {
    const action = b.dataset.nav;
    navBtns.forEach(x => x.classList.toggle('is-active', x === b));
    if (action === 'search') { openPalette(true); return; }
    if (action === 'favorites') document.getElementById('favorites-section').scrollIntoView({ behavior: 'smooth' });
    if (action === 'recent') {
      const sec = document.getElementById('last-section');
      (sec.hidden ? document.getElementById('tools') : sec).scrollIntoView({ behavior: 'smooth' });
    }
    if (action === 'categories') document.getElementById('filters').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }));

  document.getElementById('year').textContent = new Date().getFullYear();
  applyTheme(safeGet('jt-theme', safeGet('jk-tools-theme', 'dark')));
  setLanguage(safeGet(LANG_KEY, 'en'));
  if (location.hash === '#search') setTimeout(() => openPalette(true), 120);
})();
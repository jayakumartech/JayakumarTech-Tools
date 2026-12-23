(() => {
'use strict';
const registry={"jk-pdf-studio":["JK PDF Studio","JK PDF Studio","#38d8f4","pdf"],"imagekit-pro":["ImageKit Pro","ImageKit Pro","#a78bfa","aperture"],"formfit-india":["FormFit India","FormFit India","#a78bfa","aperture"],"smart-qr-india":["Smart QR India","Smart QR India","#34d399","qr"],"barcode-label-studio":["Barcode & Label Studio","Barcode & Label Studio","#34d399","qr"],"gst-invoice-maker":["GST Invoice Maker","GST Invoice Maker","#fbbf24","finance"],"pocket-finance":["Pocket Finance","Pocket Finance","#fbbf24","finance"],"india-tax-calculator":["India Tax Calculator","India Tax Calculator","#fbbf24","finance"],"emi-loan-calculator":["EMI & Loan Calculator","EMI & Loan Calculator","#fbbf24","finance"],"videokit":["VideoKit","VideoKit","#fb7185","media"],"audiokit":["AudioKit","AudioKit","#fb7185","media"],"yt-media-studio":["YouTube Media Toolkit","YouTube Media Toolkit","#fb7185","media"],"textmaster":["TextMaster","TextMaster","#818cf8","text"],"tamil-typing-studio":["Tamil Typing Studio","Tamil Typing Studio","#818cf8","text"],"json-toolkit":["JSON Toolkit","JSON Toolkit","#38bdf8","code"],"webdev-toolbox":["WebDev Toolbox","WebDev Toolbox","#38bdf8","code"],"india-unit-converter":["India Unit Converter","India Unit Converter","#2dd4bf","gauge"],"electricity-calculator-india":["Electricity Calculator India","Electricity Calculator India","#2dd4bf","bolt"],"secure-password-toolkit":["Secure Password Toolkit","Secure Password Toolkit","#60a5fa","shield"],"file-utility-box":["File Utility Box","File Utility Box","#34d399","checklist"],"quick-notes-tasks":["Quick Notes & Tasks","Quick Notes & Tasks","#34d399","checklist"]};
const icons={"pdf":"<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linejoin=\"round\"><path d=\"M8 5h10l5 5v14H8zM18 5v5h5M4 9H2v14h14v-2\"/></g><path class=\"scan-beam\" d=\"M5 15h18\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\"/>","aperture":"<g class=\"aperture-core\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.1\"><rect x=\"4\" y=\"4\" width=\"24\" height=\"24\" rx=\"7\"/><circle cx=\"16\" cy=\"16\" r=\"7\"/><path d=\"m16 9 4 5-1 7M9 16l7-2 7 4M12 27l1-7-5-5\"/></g>","qr":"<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.3\"><rect x=\"4\" y=\"4\" width=\"9\" height=\"9\" rx=\"1\"/><rect x=\"7\" y=\"7\" width=\"3\" height=\"3\"/><rect x=\"19\" y=\"4\" width=\"9\" height=\"9\" rx=\"1\"/><rect x=\"22\" y=\"7\" width=\"3\" height=\"3\"/><rect x=\"4\" y=\"19\" width=\"9\" height=\"9\" rx=\"1\"/><rect x=\"7\" y=\"22\" width=\"3\" height=\"3\"/><path d=\"M18 18h4v4h-4zM25 19v3m-7 4h4m3-1h3v3h-3\"/></g><path class=\"qr-scan\" d=\"M2 16h28\" stroke=\"currentColor\" stroke-width=\"1.8\"/>","finance":"<g class=\"receipt\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.1\" stroke-linejoin=\"round\"><path d=\"M8 3h16v26l-4-2-4 2-4-2-4 2zM12 10h8m-8 5h8m-8 5h5\" stroke-linecap=\"round\"/></g><text x=\"16\" y=\"19\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"10\" font-weight=\"800\">₹</text>","media":"<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\"><rect x=\"3\" y=\"5\" width=\"26\" height=\"22\" rx=\"5\"/><path d=\"M12 5v4m8-4v4M12 27v-4m8 4v-4\"/></g><path class=\"media-wave\" d=\"M7 16h3l2-5 3 11 3-13 2 7h4\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\"/>","text":"<path d=\"M7 7h14M14 7v19\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><path class=\"typing-cursor\" d=\"M22 17v9\" stroke=\"currentColor\" stroke-width=\"2.8\"/>","code":"<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.6\" stroke-linecap=\"round\"><path d=\"m11 8-8 8 8 8m10-16 8 8-8 8\"/><path class=\"code-slash\" d=\"m18 5-5 22\"/></g>","gauge":"<g class=\"gauge-face\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\"><path d=\"M5 25a13 13 0 1 1 22 0M9 21h14M16 16l6-6\"/></g><circle cx=\"16\" cy=\"21\" r=\"2\" fill=\"currentColor\"/>","bolt":"<path class=\"bolt-shape\" d=\"M18 2 6 18h8l-2 12 14-18h-9z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.3\" stroke-linejoin=\"round\"/>","shield":"<path class=\"shield-shape\" d=\"M16 3 27 7v8c0 7-4.7 11.5-11 14-6.3-2.5-11-7-11-14V7z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\"/><path d=\"m10 16 4 4 8-9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\"/>","checklist":"<g class=\"checklist-face\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\"><rect x=\"5\" y=\"4\" width=\"22\" height=\"25\" rx=\"4\"/><path d=\"m9 12 2 2 4-4m3 3h5m-14 7 2 2 4-4m3 3h5\"/></g>"};
let overlay=null,timer=null;
const reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)');
function getOverlay(){
 if(overlay)return overlay;
 overlay=document.createElement('div');overlay.className='tool-launcher';overlay.hidden=true;overlay.setAttribute('aria-hidden','true');
 overlay.innerHTML='<div class="tool-launcher__glass" role="status" aria-live="polite" aria-atomic="true"><div class="tool-launcher__icon" aria-hidden="true"><svg viewBox="0 0 32 32" focusable="false"></svg></div><p class="tool-launcher__eyebrow" data-en="OPENING YOUR WORKSPACE" data-ta="உங்கள் பணியிடம் திறக்கப்படுகிறது">OPENING YOUR WORKSPACE</p><h1 class="tool-launcher__title"></h1><p class="tool-launcher__status"></p><div class="tool-launcher__progress" aria-hidden="true"><span></span></div><p class="tool-launcher__privacy" data-en="100% Browser-Based · Private" data-ta="100% Browser-ல் · தனிப்பட்டது">100% Browser-Based · Private</p></div>';
 document.body.appendChild(overlay);return overlay;
}
function hide(){
 if(timer)clearTimeout(timer);timer=null;
 if(overlay){overlay.classList.remove('is-visible');overlay.hidden=true;overlay.setAttribute('aria-hidden','true')}
 document.body.classList.remove('launcher-open');
}
function launch(link,slug){
 const item=registry[slug];if(!item)return;
 const ui=getOverlay(),ta=document.documentElement.lang.toLowerCase().startsWith('ta');
 ui.style.setProperty('--launcher-accent',item[2]);
 ui.querySelector('svg').innerHTML=icons[item[3]];
 ui.querySelector('.tool-launcher__title').textContent=item[ta?1:0];
 ui.querySelector('.tool-launcher__status').textContent=slug==='jk-pdf-studio'?(ta?'PDF பணியிடத்தைத் தயார் செய்கிறது...':'Preparing PDF workspace...'):(ta?item[1]+' பணியிடத்தைத் தயார் செய்கிறது...':'Preparing '+item[0]+' workspace...');
 ui.querySelectorAll('[data-en][data-ta]').forEach(n=>n.textContent=n.dataset[ta?'ta':'en']);
 ui.hidden=false;ui.setAttribute('aria-hidden','false');document.body.classList.add('launcher-open');
 requestAnimationFrame(()=>ui.classList.add('is-visible'));
 timer=setTimeout(()=>window.location.assign(link.href),reduce&&reduce.matches?40:120);
}
document.addEventListener('click',e=>{
 if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 const link=e.target.closest&&e.target.closest('a[data-tool],a[data-palette-tool]');
 if(!link||link.hasAttribute('download')||(link.target&&link.target!=='_self'))return;
 const slug=link.dataset.tool||link.dataset.paletteTool;
 if(!registry[slug])return;
 e.preventDefault();if(link.hasAttribute('data-palette-tool'))window.dispatchEvent(new Event('jk:before-tool-navigation'));launch(link,slug);
},true);
window.addEventListener('pageshow',()=>{hide();const palette=document.getElementById('command-backdrop'),input=document.getElementById('command-search');if(palette)palette.hidden=true;if(input)input.value='';document.body.classList.remove('palette-open')});
window.addEventListener('pagehide',()=>{if(timer)clearTimeout(timer)});
})();
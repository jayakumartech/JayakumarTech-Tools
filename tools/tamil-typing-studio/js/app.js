(()=>{'use strict';
const $=id=>document.getElementById(id),editor=$('editor'),suggestions=$('suggestions'),status=$('status');
const keys=['அ','ஆ','இ','ஈ','உ','ஊ','எ','ஏ','ஐ','ஒ','ஓ','ஔ','ஃ','க்','ங்','ச்','ஞ்','ட்','ண்','த்','ந்','ப்','ம்','ய்','ர்','ல்','வ்','ழ்','ள்','ற்','ன்','ஜ்','ஷ்','ஸ்','ஹ்','ா','ி','ீ','ு','ூ','ெ','ே','ை','ொ','ோ','ௌ','்','ஸ்ரீ','ௐ',' '];
const dict={vanakkam:'வணக்கம்',tamil:'தமிழ்',nanri:'நன்றி',nandri:'நன்றி',eppadi:'எப்படி',epdi:'எப்படி',enna:'என்ன',naan:'நான்',neenga:'நீங்க',nee:'நீ',ungal:'உங்கள்',irukkinga:'இருக்கீங்க',irukka:'இருக்கா',seri:'சரி',ama:'ஆமா',illa:'இல்ல',romba:'ரொம்ப',nalla:'நல்ல',sollu:'சொல்லு',pannu:'பண்ணு',ungalukku:'உங்களுக்கு',epdi:'எப்படி',saptiya:'சாப்பிட்டியா',sapten:'சாப்பிட்டேன்',po:'போ',vaa:'வா',inga:'இங்க',anga:'அங்க'};
const consonants={ng:'ங்',ny:'ஞ்',nj:'ஞ்',zh:'ழ்',th:'த்',dh:'த்',sh:'ஷ்',ch:'ச்',ph:'ப்',kh:'க்',k:'க்',g:'க்',c:'ச்',s:'ச்',j:'ஜ்',t:'ட்',d:'ட்',N:'ண்',n:'ன்',p:'ப்',b:'ப்',m:'ம்',y:'ய்',r:'ர்',l:'ல்',v:'வ்',w:'வ்',L:'ள்',R:'ற்',h:'ஹ்',f:'ஃ'};
const vowels={aa:'ஆ',ii:'ஈ',ee:'ஈ',uu:'ஊ',oo:'ஊ',ai:'ஐ',au:'ஔ',a:'அ',i:'இ',u:'உ',e:'எ',ē:'ஏ',o:'ஒ'};
const signs={aa:'ா',ii:'ீ',ee:'ீ',uu:'ூ',oo:'ூ',ai:'ை',au:'ௌ',a:'',i:'ி',u:'ு',e:'ெ',ē:'ே',o:'ொ'};
function offline(word){
 const w=word.toLowerCase();if(dict[w])return dict[w];
 let out='',i=0;const cs=Object.keys(consonants).sort((a,b)=>b.length-a.length),vs=Object.keys(signs).sort((a,b)=>b.length-a.length);
 while(i<w.length){const c=cs.find(x=>w.startsWith(x,i));if(c){i+=c.length;const v=vs.find(x=>w.startsWith(x,i));if(v){out+=consonants[c].slice(0,-1)+signs[v];i+=v.length;}else out+=consonants[c];continue;}
 const v=vs.find(x=>w.startsWith(x,i));if(v){out+=vowels[v]||'அ';i+=v.length;continue;}out+=w[i++];}
 return out;
}
let timer=null,requestId=0;
function update(){const t=editor.value;$('chars').textContent=[...t].length;$('words').textContent=t.trim()?t.trim().split(/\s+/u).length:0;$('lines').textContent=t?t.split('\n').length:1;}
function replace(start,end,value){editor.setRangeText(value,start,end,'end');editor.focus();update();}
function candidates(list,start,end){suggestions.innerHTML='';list.slice(0,6).forEach(v=>{const b=document.createElement('button');b.type='button';b.textContent=v;b.addEventListener('click',()=>replace(start,end,v));suggestions.appendChild(b);});}
async function convert(word,start,end,tail=''){
 if(!word||!$('phonetic').checked)return;const id=++requestId;status.textContent='Converting…';let list=[],online=false;
 try{const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),1600);const url='https://inputtools.google.com/request?text='+encodeURIComponent(word)+'&itc=ta-t-i0-und&num=6&cp=0&cs=1&ie=utf-8&oe=utf-8';const r=await fetch(url,{signal:controller.signal});clearTimeout(timeout);if(!r.ok)throw Error('network');const data=await r.json();if(data[0]!=='SUCCESS')throw Error('service');list=data[1][0][1]||[];online=!!list[0];}catch{}
 if(id!==requestId)return;const result=list[0]||offline(word);if(!result){status.textContent='Unable to convert';return;}replace(start,end,result+tail);candidates(list.length?list:[result],start,start+result.length);status.textContent=online?'Online mode · converted':'Offline mode · converted';
}
function currentWord(){const pos=editor.selectionStart,m=editor.value.slice(0,pos).match(/[A-Za-z]+$/);return m?{word:m[0],start:pos-m[0].length,end:pos}:null;}
editor.addEventListener('input',()=>{update();clearTimeout(timer);if(!$('phonetic').checked)return;const x=currentWord();if(x)timer=setTimeout(()=>convert(x.word,x.start,x.end),700);});
editor.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&$('phonetic').checked&&$('autoSpace').checked){const x=currentWord();if(x){e.preventDefault();clearTimeout(timer);convert(x.word,x.start,x.end,e.key===' '?' ':'\n');}}});
$('phonetic').addEventListener('change',()=>{requestId++;status.textContent=$('phonetic').checked?'Tanglish → தமிழ் enabled':'Virtual keyboard mode';});
$('clearBtn').onclick=()=>{requestId++;editor.value='';suggestions.innerHTML='';update();editor.focus();};
$('copyBtn').onclick=async()=>{try{await navigator.clipboard.writeText(editor.value);status.textContent='Copied to clipboard';}catch{status.textContent='Copy not available; select and copy';}};
$('downloadBtn').onclick=()=>{const blob=new Blob([editor.value],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='tamil-text.txt';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);};
$('selectBtn').onclick=()=>{editor.select();editor.focus();};
$('backspace').onclick=()=>{const a=editor.selectionStart,b=editor.selectionEnd;if(a!==b)editor.setRangeText('',a,b,'end');else if(a>0){const chars=[...editor.value.slice(0,a)];chars.pop();editor.setRangeText('',chars.join('').length,a,'end');}editor.focus();update();};
const kb=$('keyboard');keys.forEach(k=>{const b=document.createElement('button');b.type='button';b.className='key'+(k==='ஸ்ரீ'||k==='ௐ'?' wide':'');b.textContent=k===' '?'Space':k;b.addEventListener('click',()=>{const a=editor.selectionStart,z=editor.selectionEnd;editor.setRangeText(k,a,z,'end');editor.focus();update();});kb.appendChild(b);});
$('themeBtn').onclick=()=>{document.body.classList.toggle('light');$('themeBtn').textContent=document.body.classList.contains('light')?'☀':'☾';};
$('year').textContent=new Date().getFullYear();update();
})();
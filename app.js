const EM={confident:['#00e5ff','rgba(0,229,255,.45)',1.02,.8],happy:['#ffd54f','rgba(255,213,79,.45)',1.07,.88],empathetic:['#4fc3f7','rgba(79,195,247,.45)',.94,.76],caring:['#26a69a','rgba(38,166,154,.45)',.96,.78],curious:['#b388ff','rgba(179,136,255,.45)',1.04,.86],serious:['#ff6e40','rgba(255,110,64,.45)',.95,.72],funny:['#69f0ae','rgba(105,240,174,.45)',1.09,.9],error:['#ff1744','rgba(255,23,68,.65)',.96,.7]};
const $=i=>document.getElementById(i),op=i=>$(i).classList.add('open'),cl=i=>$(i).classList.remove('open');
let key=localStorage.getItem('jk')||'',lang=localStorage.getItem('jl')||'hi-IN',gate=localStorage.getItem('jg')==='1',own=+localStorage.getItem('jo')||0,mdl=localStorage.getItem('jm')||'';
let hist=[],pics=[],lH='',cam=null,rec=null,lis=0;

function setE(k){const e=EM[k]||EM.confident;document.documentElement.style.setProperty('--p',e[0]);document.documentElement.style.setProperty('--g',e[1]);$('mL').textContent=(EM[k]?k:'confident').toUpperCase();}
function upG(){$('gL').textContent=gate?'LOCKED':'OPEN';$('tog').textContent=gate?'Lock: ON':'Lock: OFF';}
upG();

function addM(c,t,mt){const d=document.createElement('div');d.className='m '+c;if(mt)d.innerHTML=`<div class="mt">${mt}</div>`;const b=document.createElement('div');b.textContent=t;d.appendChild(b);$('chat').appendChild(d);$('chat').scrollTop=9e9;}

function speak(t,em='confident'){
  if(!('speechSynthesis'in window))return;speechSynthesis.cancel();
  const u=new SpeechSynthesisUtterance(t),e=EM[em]||EM.confident;u.rate=e[2];u.pitch=e[3];
  const vs=speechSynthesis.getVoices(),hi=/[\u0900-\u097F]/.test(t);
  let v=vs.find(x=>(hi?x.lang.startsWith('hi'):/en-(IN|GB)/.test(x.lang))&&/male|madhur|prabhat|rishi|daniel|david/i.test(x.name))||vs.find(x=>hi?x.lang.startsWith('hi'):x.lang.startsWith('en'));
  if(v)u.voice=v;
  u.onstart=()=>{$('core').classList.add('sp');$('cT').textContent='SPEAK';$('cS').textContent='SPEAKING...';};
  u.onend=()=>{$('core').classList.remove('sp');$('cT').textContent='TAP';$('cS').textContent='READY';};
  speechSynthesis.speak(u);
}
if('speechSynthesis'in window)speechSynthesis.onvoiceschanged=()=>speechSynthesis.getVoices();

function badV(){setE('error');$('cS').textContent='UNAUTHORIZED VOICE';addM('e','Command Error Occurred.');speak('Command Error Occurred.','error');}

async function mV(ms=3500){
  const s=await navigator.mediaDevices.getUserMedia({audio:true}),cx=new(window.AudioContext||window.webkitAudioContext)(),an=cx.createAnalyser();
  an.fftSize=1024;cx.createMediaStreamSource(s).connect(an);const d=new Uint8Array(an.frequencyBinCount);let sm=0,fr=0,end=Date.now()+ms;
  return new Promise(r=>{function lp(){an.getByteFrequencyData(d);let w=0,t=0;for(let i=2;i<120;i++){w+=i*d[i];t+=d[i];}if(t>250){sm+=w/t;fr++;}if(Date.now()<end)requestAnimationFrame(lp);else{s.getTracks().forEach(x=>x.stop());cx.close();r(fr?sm/fr:0);}}lp();});
}
$('enr').onclick=async()=>{$('vN').textContent='4 sec bolein: "Hey JARVIS..."';try{const c=await mV(4000);if(c>0){own=c;localStorage.setItem('jo',c);gate=true;localStorage.setItem('jg','1');upG();$('vN').textContent='Saved! Voice Lock ON.';}else $('vN').textContent='Dubara try karein.';}catch{$('vN').textContent='Mic allow karein.';}};
$('tog').onclick=()=>{gate=!gate;localStorage.setItem('jg',gate?'1':'0');upG();};

const SYS=`You are J.A.R.V.I.S., Iron Man Hinglish male AI calling user Sir.
1. emotion: confident|happy|empathetic|caring|curious|serious|funny.
2. ASK-BEFORE-ACT (NO PIN): For WHATSAPP,CALL,CAMERA,PICTURES,LOCK,DEV_CODE: missing info->state="ASK_INFO" (ask e.g. kya message karna hai?); ready->state="ASK_CONFIRM" (ask permission); only after user confirms ("haan","yes","bhej do","kar do")->state="EXECUTE".
3. Normal chat->state="CHAT",action.type="NONE". For DEV_CODE EXECUTE put standalone HTML in action.content.
JSON only: {"reply":"","emotion":"","state":"CHAT|ASK_INFO|ASK_CONFIRM|EXECUTE","action":{"type":"NONE|WHATSAPP|CALL|CAMERA|PICTURES|LOCK|DEV_CODE","target":"","content":""}}`;

async function callM(m,body){
  const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${encodeURIComponent(key)}`,{method:'POST',headers:{'Content-Type':'application/json'},body});
  const j=await r.json();
  if(r.ok&&j.candidates?.[0]?.content?.parts?.[0]?.text)return{ok:1,txt:j.candidates[0].content.parts[0].text};
  return{ok:0,err:j.error?.message||('HTTP '+r.status)};
}

async function discoverModels(){
  try{
    const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(key)}`);
    const j=await r.json();
    const list=(j.models||[]).filter(x=>(x.supportedGenerationMethods||[]).includes('generateContent')).map(x=>x.name.replace(/^models\//,'')).filter(n=>/gemini/i.test(n)&&!/embed|imagen|veo|tts|audio|image|robotics|1\.5|2\.0/i.test(n));
    return [...list.filter(n=>/flash/i.test(n)).reverse(),...list.filter(n=>!/flash/i.test(n)).reverse()].slice(0,5);
  }catch{return[];}
}

async function ask(txt){
  if(!key){addM('a','Sir, pehle ⚙ Setup mein Gemini API key save karein.','SYSTEM');op('sM');return;}
  addM('u',txt,'YOU');$('cS').textContent='THINKING...';$('cT').textContent='...';
  hist.push({role:'user',parts:[{text:txt}]});if(hist.length>12)hist=hist.slice(-12);
  const body=JSON.stringify({system_instruction:{parts:[{text:SYS}]},contents:hist,generationConfig:{responseMimeType:'application/json',temperature:.7}});
  let out=null,err='';
  let tries=[...new Set([mdl,'gemini-3.0-flash','gemini-flash-latest','gemini-2.5-flash'].filter(Boolean))];
  for(const m of tries){
    try{const res=await callM(m,body);if(res.ok){out=res.txt;mdl=m;localStorage.setItem('jm',m);break;}err=res.err;}catch(e){err=e.message;}
  }
  if(!out){
    const extra=(await discoverModels()).filter(m=>!tries.includes(m));
    for(const m of extra){
      try{const res=await callM(m,body);if(res.ok){out=res.txt;mdl=m;localStorage.setItem('jm',m);break;}err=res.err;}catch(e){err=e.message;}
    }
  }
  if(!out){setE('error');$('cT').textContent='ERR';$('cS').textContent='API ERROR';addM('e','Error: '+err);return;}
  let p;try{p=JSON.parse(out.replace(/```json|```/g,'').trim());}catch{p={reply:out,emotion:'confident',state:'CHAT',action:{type:'NONE'}};}
  hist.push({role:'model',parts:[{text:JSON.stringify(p)}]});
  setE(p.emotion);addM('a',p.reply,`J.A.R.V.I.S. • ${(p.emotion||'confident').toUpperCase()} • ${p.state||'CHAT'}`);speak(p.reply,p.emotion);
  if(p.state==='EXECUTE'&&p.action)runA(p.action);
}

function runA(a){
  const t=(a.type||'').toUpperCase();
  if(t==='WHATSAPP'){const n=(a.target||'').replace(/\D/g,'');window.open(`https://wa.me/${n.length>=10?n:''}?text=${encodeURIComponent(a.content||'')}`,'_blank');}
  else if(t==='CALL'){const n=(a.target||'').replace(/[^0-9+]/g,'');if(n)location.href='tel:'+n;else addM('a','Number bolein ya Mark-2 APK jodein Sir.','DEVICE');}
  else if(t==='CAMERA')oCam();else if(t==='PICTURES')oGal();
  else if(t==='LOCK')addM('a','Lock command Mark-2 APK mein active hoga Sir.','DEVICE');
  else if(t==='DEV_CODE'&&a.content){lH=a.content;$('dF').srcdoc=lH;op('dM');}
}

async function oCam(){$('cvs').style.display='none';$('vid').style.display='block';op('cM');try{cam=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});$('vid').srcObject=cam;}catch{addM('e','Camera allow karein.');cl('cM');}}
$('cap').onclick=()=>{const v=$('vid'),c=$('cvs');c.width=v.videoWidth;c.height=v.videoHeight;c.getContext('2d').drawImage(v,0,0);const u=c.toDataURL('image/png');pics.unshift(u);v.style.display='none';c.style.display='block';const a=document.createElement('a');a.href=u;a.download='JARVIS_'+Date.now()+'.png';a.click();speak('Photo click ho gayi hai, Sir.','happy');};
$('cC').onclick=()=>{if(cam)cam.getTracks().forEach(x=>x.stop());cl('cM');};

function oGal(){const g=$('gr');g.innerHTML=pics.length?'':'<small style="grid-column:1/-1;color:#7aa3b8">Gallery se photos select karein ya camera se click karein.</small>';pics.forEach(s=>{const i=document.createElement('img');i.src=s;g.appendChild(i);});op('gM');}
$('gP').onchange=e=>{[...e.target.files].forEach(f=>{const r=new FileReader();r.onload=()=>{pics.unshift(r.result);oGal();};r.readAsDataURL(f);});};
$('dl').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([lH],{type:'text/html'}));a.download='jarvis-site.html';a.click();};

const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
async function listen(){
  if(!SR){addM('e','Chrome use karein.');return;}if(lis){rec.stop();return;}
  const vp=(gate&&own>0)?mV(2000).catch(()=>own):null;
  rec=new SR();rec.lang=lang;rec.interimResults=false;
  rec.onstart=()=>{lis=1;$('core').classList.add('ls');$('mic').classList.add('on');$('cT').textContent='LISTEN';$('cS').textContent='LISTENING...';};
  rec.onresult=async e=>{const tx=e.results[0][0].transcript;if(vp){const s=await vp;if(s>0&&Math.abs(s-own)>14){badV();return;}}ask(tx);};
  rec.onerror=e=>{$('cS').textContent='MIC: '+e.error;};
  rec.onend=()=>{lis=0;$('core').classList.remove('ls');$('mic').classList.remove('on');if($('cT').textContent==='LISTEN')$('cT').textContent='TAP';};
  rec.start();
}
$('core').onclick=listen;$('mic').onclick=listen;
$('snd').onclick=()=>{const v=$('inp').value.trim();if(!v)return;$('inp').value='';ask(v);};
$('inp').onkeydown=e=>{if(e.key==='Enter')$('snd').click();};
$('sBtn').onclick=()=>{$('kIn').value=key;$('lS').value=lang;op('sM');};
$('sav').onclick=()=>{key=$('kIn').value.trim();lang=$('lS').value;localStorage.setItem('jk',key);localStorage.setItem('jl',lang);cl('sM');setE('happy');speak('Setup complete, Sir. Main ready hun.','happy');};
$('lBtn').onclick=()=>{lang=lang==='hi-IN'?'en-IN':'hi-IN';localStorage.setItem('jl',lang);$('lBtn').textContent=lang==='hi-IN'?'HI+EN':'EN-IN';};

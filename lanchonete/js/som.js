/* Sons e música feitos na hora com Web Audio. */
let AC=null,FX=null,MUS=null,_ruido=null,passo=0,proxNota=0;
function ligaSom(){
  try{
    if(!AC){
      AC=new(window.AudioContext||window.webkitAudioContext)();
      const l=AC.createDynamicsCompressor();l.threshold.value=-18;l.ratio.value=6;l.connect(AC.destination);
      FX=AC.createGain();FX.connect(l);MUS=AC.createGain();MUS.connect(l);
      _ruido=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=_ruido.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
      volumes();
    }
    if(AC.state==='suspended'&&!document.hidden)AC.resume().catch(()=>{});
  }catch(e){AC=null}
}
function volumes(){if(!AC)return;FX.gain.setTargetAtTime(S.opts.som,AC.currentTime,.03);MUS.gain.setTargetAtTime(S.opts.mus*.5,AC.currentTime,.1)}
for(const k of['pointerdown','keydown','touchend'])addEventListener(k,ligaSom,true);
document.addEventListener('visibilitychange',()=>{if(AC)document.hidden?AC.suspend():AC.resume().catch(()=>{})});
function nota(f,dur,o={}){
  if(!AC)return;const t=(o.t||AC.currentTime)+(o.em||0),s=AC.createOscillator(),g=AC.createGain();s.type=o.tipo||'triangle';s.frequency.setValueAtTime(f,t);if(o.ate)s.frequency.exponentialRampToValueAtTime(o.ate,t+dur);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(o.v||.2,t+(o.a||.005));g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(g).connect(o.saida||FX);s.start(t);s.stop(t+dur+.02);
}
function chiado(dur,o={}){
  if(!AC)return;const t=(o.t||AC.currentTime)+(o.em||0),s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=_ruido;s.loop=true;f.type=o.tipo||'bandpass';f.frequency.setValueAtTime(o.f||3000,t);if(o.ate)f.frequency.exponentialRampToValueAtTime(o.ate,t+dur);f.Q.value=o.q||.8;
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(o.v||.15,t+(o.a||.008));g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f).connect(g).connect(o.saida||FX);s.start(t,Math.random()*.5);s.stop(t+dur+.02);
}
const arpejo=(ns,o={})=>ns.forEach((n,i)=>nota(n,o.d||.22,{v:.16,...o,em:i*(o.p||.07)}));
const _ult={};
/* o mesmo som não se repete em menos de alguns milésimos */
const calmo=(k,ms)=>{const n=performance.now();if(n-(_ult[k]||0)<ms)return false;_ult[k]=n;return true};
const SONS={
  chia:d=>{const c=PROD[d.i].tipo;c==='copo'?(chiado(.5,{f:900,ate:2200,q:3,v:.1}),nota(180,.45,{tipo:'sawtooth',v:.035,ate:240})):chiado(c==='oleo'?.7:.5,{f:c==='oleo'?5200:3600,v:.13,q:.6})},
  saiu:d=>{if(!d.perf&&calmo('saiu',90))nota(1180,.16,{v:.07,tipo:'sine'})},
  perfeito:()=>{nota(1318,.14,{tipo:'sine',v:.17});nota(1976,.3,{tipo:'sine',v:.15,em:.07});chiado(.2,{f:7000,v:.05})},
  cedo:()=>nota(190,.16,{tipo:'square',v:.07,ate:120}),cheia:()=>nota(240,.1,{v:.09}),nada:()=>nota(210,.13,{tipo:'square',v:.06,ate:150}),nadaEnc:()=>nota(210,.13,{tipo:'square',v:.06,ate:150}),
  parte:()=>nota(520,.1,{v:.12}),
  servido:d=>{if(d.mao){const k=Math.pow(2,Math.min(24,R.combo)/24);nota(523*k,.12,{v:.17});nota(784*k,.2,{v:.14,em:.06});chiado(.09,{f:6500,v:.07,em:.05})}else if(calmo('auto',160))nota(660,.09,{v:.05})},
  moeda:d=>{if(d.mao||calmo('caixa',150)){const v=d.mao?.12:.045;nota(1568,.07,{tipo:'square',v:v*.5});nota(2093,.2,{tipo:'square',v:v*.5,em:.06})}},
  embora:()=>{nota(330,.18,{tipo:'sawtooth',v:.06,ate:220});nota(247,.3,{tipo:'sawtooth',v:.06,ate:150,em:.16})},
  raro:()=>arpejo([659,784,988,1319],{tipo:'sine',d:.4,p:.09}),colecao:d=>arpejo(d.novo?[523,659,784,1047,1319]:[784,1047],{d:.4,p:.09}),
  comprou:()=>{nota(440,.08,{v:.13});nota(660,.12,{v:.13,em:.05})},marco:()=>arpejo([523,659,784,1047],{d:.3}),abriu:()=>arpejo([392,523,659,784,1047],{d:.35}),
  contratou:()=>arpejo([440,554,659],{d:.3}),pronto:()=>arpejo([784,784,1047],{tipo:'square',v:.07,p:.11}),
  pico:()=>{for(let i=0;i<4;i++)nota(i%2?740:930,.2,{tipo:'square',v:.09,em:i*.16});chiado(.9,{f:500,ate:6000,v:.12})},picofim:()=>arpejo([784,659,523],{v:.1}),
  combo:d=>arpejo([659,880,1109+d.n*2],{v:.13,p:.05}),enc:()=>{nota(420,.11,{tipo:'square',v:.08});nota(420,.16,{tipo:'square',v:.08,em:.17})},encOk:()=>arpejo([523,784,1047,1568],{d:.3}),encMais:()=>nota(700,.09,{v:.1}),encFoi:()=>nota(300,.3,{v:.09,ate:180}),
  ev:d=>d.k==='pombo'?[0,.14].forEach(e=>nota(520,.12,{tipo:'sine',v:.14,ate:390,em:e})):arpejo([587,740,880],{tipo:'square',v:.06}),evfim:d=>d.ok?arpejo([659,880,1175]):nota(220,.4,{tipo:'sawtooth',v:.07,ate:110}),limpou:()=>chiado(.16,{f:2500,ate:6000,v:.14}),
  missao:()=>arpejo([784,988,1175,1568],{d:.3}),conquista:()=>arpejo([523,659,784,1047,784,1047],{d:.35,p:.1}),presente:()=>arpejo([523,784,1047]),royalty:()=>arpejo([1047,1319,1568],{tipo:'square',v:.05,p:.05}),
  franquia:()=>arpejo([392,523,659,784,1047,1319,1568],{d:.6,p:.12,v:.18})};
ouvintes.push((n,d)=>{if(AC&&S.opts.som>0&&SONS[n])SONS[n](d)});

/* ---------- música: um ritmo por cidade, em laços de 32 passos ---------- */
const RIT={
  samba:{bpm:98,surdo:'....x.......x...',tam:'x.x..x.x.x.xx.x.',cho:'xxxxxxxxxxxxxxxx',baixo:'x..x..x.x..x..x.'},
  baiao:{bpm:104,surdo:'x..x....x..x....',tam:'..x...x...x...x.',cho:'x.xxx.xxx.xxx.xx',baixo:'x..x....x..x..x.'},
  axe:{bpm:112,surdo:'x...x...x...x.x.',tam:'x..x..x...x.x...',cho:'x.x.x.x.x.x.x.x.',baixo:'x..x..x.x...x...'},
  bossa:{bpm:84,surdo:'x.....x.x.....x.',tam:'x..x..x...x..x..',cho:'x.x.x.x.x.x.x.x.',baixo:'x..xx..xx..xx..x'}};
const RCID=['samba','bossa','bossa','axe','baiao','baiao','samba','bossa'],TOMC=[0,3,-2,5,2,-3,1,-1];
const ACO=[[0,4,7,11],[-3,0,4,7],[2,5,9,12],[-5,-1,2,5]],MEL=[12,14,16,19,21,24];
let mel=[];
function novaMel(){const r=sorte(S.cid*97+Math.floor(passo/128)*13+5);let n=2;mel=Array.from({length:32},(_,i)=>{if(r()>(i%4===0?.7:i%2===0?.42:.16))return null;n=lim(n+Math.floor(r()*5)-2,0,5);return MEL[n]})}
const hz=n=>261.63*Math.pow(2,n/12);
function musica(){
  if(!AC||AC.state!=='running'||S.opts.mus<=0)return;
  const c=S.cid%CID.length,q=RIT[RCID[c]],k=TOMC[c],dur=60/(q.bpm*(R.pico>0?1.28:1))/4;
  if(proxNota<AC.currentTime)proxNota=AC.currentTime+.05;
  while(proxNota<AC.currentTime+.15){
    const p=passo%16,t=proxNota+(p%2?dur*.1:0),a=ACO[Math.floor(passo/16)%4],o={t,saida:MUS};if(passo%128===0||!mel.length)novaMel();
    if(q.surdo[p]==='x')nota(82,.3,{...o,tipo:'sine',v:.5,ate:52});
    if(q.tam[p]==='x')chiado(.05,{...o,f:1900,q:4,v:.16});
    if(q.cho[p]==='x')chiado(.035,{...o,f:8500,v:p%4===2?.085:.04,tipo:'highpass'});
    if(q.baixo[p]==='x')nota(hz(a[p%8<5?0:2]+k-24),.22,{...o,v:.32});
    if([0,3,6,10,13].includes(p))for(const n of a)nota(hz(n+k),.16,{...o,v:.045,tipo:'triangle'});
    const m=mel[passo%32];if(m!=null&&Math.floor(passo/64)%2===0){nota(hz(m+k),.26,{...o,v:.1,tipo:'sine'});nota(hz(m+k+12),.12,{...o,v:.025,tipo:'triangle'})}
    if(R.pico>0&&p%4===0)nota(p%8?1480:1110,.06,{...o,tipo:'square',v:.045});
    passo++;proxNota+=dur;
  }
}

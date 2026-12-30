/* Sons e música feitos na hora. */
import{S,R,ouvintes,lim}from'./regras.js';
let AC=null,FX,MUS,ru,passo=0,prox=0,mel=[];
const liga=()=>{try{if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();const l=AC.createDynamicsCompressor();l.threshold.value=-18;l.ratio.value=6;l.connect(AC.destination);FX=AC.createGain();MUS=AC.createGain();FX.connect(l);MUS.connect(l);ru=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=ru.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;volumes()}if(AC.state==='suspended'&&!document.hidden)AC.resume().catch(()=>{})}catch(e){AC=null}};
for(const k of['pointerdown','keydown','touchend'])addEventListener(k,liga,true);
document.addEventListener('visibilitychange',()=>{if(AC)document.hidden?AC.suspend():AC.resume().catch(()=>{})});
export function volumes(){if(!AC)return;FX.gain.setTargetAtTime(S.opts.sfxVolume*S.opts.masterVolume,AC.currentTime,.03);MUS.gain.setTargetAtTime(S.opts.musicVolume*S.opts.masterVolume*.7,AC.currentTime,.1)}
function nota(f,dur,o={}){if(!AC)return;const t=(o.t||AC.currentTime)+(o.em||0),s=AC.createOscillator(),g=AC.createGain();s.type=o.tipo||'triangle';s.frequency.setValueAtTime(f,t);if(o.ate)s.frequency.exponentialRampToValueAtTime(o.ate,t+dur);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(o.v||.15,t+(o.a||.005));g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(g).connect(o.saida||FX);s.start(t);s.stop(t+dur+.02)}
function chia(dur,o={}){if(!AC)return;const t=(o.t||AC.currentTime)+(o.em||0),s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=ru;s.loop=true;f.type=o.tipo||'bandpass';f.frequency.setValueAtTime(o.f||2500,t);if(o.ate)f.frequency.exponentialRampToValueAtTime(o.ate,t+dur);f.Q.value=o.q||.9;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(o.v||.1,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f).connect(g).connect(o.saida||FX);s.start(t,Math.random()*.5);s.stop(t+dur+.02)}
const arp=(n,o={})=>n.forEach((f,i)=>nota(f,o.d||.25,{v:.14,...o,em:i*(o.p||.07)}));
const ult={},calmo=(k,ms)=>{const n=performance.now();if(n-(ult[k]||0)<ms)return false;ult[k]=n;return true};
const SONS={
  caixa:()=>{if(calmo('v',260)){nota(1568,.07,{tipo:'square',v:.022});nota(2093,.14,{tipo:'square',v:.022,em:.05})}},
  subiu:()=>{nota(440,.08);nota(660,.12,{em:.05});chia(.06,{f:3200,v:.08})},item:()=>{nota(494,.08);nota(740,.14,{em:.05});chia(.08,{f:1800,v:.1})},marco:()=>arp([523,659,784,1047],{d:.35}),abriu:()=>arp([392,523,659,784],{d:.35}),
  linha:()=>arp([392,523,659,784,1047,1319],{d:.5,p:.09}),sala:()=>arp([349,440,523,698,880],{d:.45,p:.09}),contratou:()=>arp([523,659,784]),
  caixinha:()=>arp([1047,1319,1568],{tipo:'square',v:.05,p:.05}),raro:()=>arp([784,988,1175,1568,1976],{tipo:'sine',d:.5,p:.08,v:.17}),ideia:()=>arp([880,1175,1480],{tipo:'sine'}),missao:()=>arp([523,784,1047,1319,1568],{d:.4}),
  bate:()=>{chia(.09,{f:3400,q:5,v:.3});nota(300,.12,{tipo:'square',v:.07,ate:180})},consertou:()=>arp([659,880,1175]),luz:()=>arp([330,494,659,988],{d:.4}),turbo:()=>{chia(.8,{f:400,ate:5000,v:.13});arp([523,659,784,1047],{tipo:'square',v:.06})},
  andar:()=>arp([330,415,494,659,831,988,1319],{d:.5,p:.09}),mudou:()=>arp([262,330,392,523,659,784,1047,1319],{d:.6,p:.1}),gerente:()=>arp([440,554,659]),habil:()=>{chia(.4,{f:600,ate:4000,v:.1});arp([659,880,1109],{tipo:'square',v:.05})},opera:()=>{chia(.07,{f:1400,v:.12});nota(260,.08,{v:.1})},drone:()=>arp([988,1319,1760],{tipo:'sine'}),premiada:()=>arp([1047,1319,1568,2093],{tipo:'square',v:.05,p:.05}),premio:d=>arp(d.raro?[523,784,1047,1319,1568,2093]:[784,988,1319],{d:.4}),pesquisa:()=>arp([587,740,880,1175],{tipo:'sine',d:.4}),bau:()=>{chia(.12,{f:900,q:3,v:.25});nota(180,.2,{tipo:'square',v:.06})},boost:()=>arp([523,784,1047]),pulo:()=>arp([523,659,784,1047,1319],{p:.05}),
  caminhao:()=>{nota(233,.28,{tipo:'sawtooth',v:.07});nota(294,.28,{tipo:'sawtooth',v:.06});nota(233,.35,{tipo:'sawtooth',v:.07,em:.36});nota(294,.35,{tipo:'sawtooth',v:.06,em:.36})},
  ev:d=>d.k==='quebra'?(chia(.5,{f:900,ate:200,v:.25}),[0,.22].forEach(e=>nota(620,.16,{tipo:'square',v:.06,em:e+.3}))):d.k==='apagao'?nota(420,1.1,{tipo:'sawtooth',v:.1,ate:60}):arp([659,784,988],{tipo:'sine'})};
ouvintes.push((n,d)=>{if(AC&&S.opts.sfxVolume*S.opts.masterVolume>0&&SONS[n])SONS[n](d)});
export const clique=()=>{if(AC)nota(720,.05,{v:.07})};
/* ambiente: batida da fábrica e uma musiquinha leve que acelera na hora extra */
const AC4=[[0,4,7,12],[-3,0,4,9],[5,9,12,16],[-5,-1,2,7]],ESC=[12,14,16,19,21,24],hz=n=>261.63*2**(n/12);let sem=7;const r=()=>(sem=(sem*16807)%2147483647)/2147483647;
setInterval(()=>{
  if(!AC||AC.state!=='running'||S.opts.musicVolume*S.opts.masterVolume<=0)return;const dur=60/(R.turbo>0?132:104)/4;if(prox<AC.currentTime)prox=AC.currentTime+.05;
  while(prox<AC.currentTime+.15){const p=passo%16,b=(passo>>4)%4,a=AC4[b],o={t:prox+(p%2?dur*.12:0),saida:MUS};
    if(passo%128===0){let n=2;mel=Array.from({length:32},(_,i)=>r()>(i%4===0?.75:i%2?.14:.45)?null:ESC[n=lim(n+Math.floor(r()*5)-2,0,5)])}
    if(p%8===0)nota(90,.22,{...o,tipo:'sine',v:.42,ate:50});if(p%8===4){chia(.09,{...o,f:1500,v:.12});nota(190,.07,{...o,v:.08})}if(p%2===0)chia(.03,{...o,f:8500,tipo:'highpass',v:p%4===2?.075:.035});if(p===14&&b%2)chia(.05,{...o,f:3800,q:9,v:.2});
    if([0,3,6,8,11,14].includes(p))nota(hz(a[p%8<4?0:2]-24),.2,{...o,v:.26});if([2,6,10,13].includes(p))for(const n of a.slice(0,3))nota(hz(n),.12,{...o,v:.05});
    const m=mel[passo%32];if(m!=null&&(passo>>6)%2===0){nota(hz(m),.3,{...o,tipo:'sine',v:.1});nota(hz(m+12),.14,{...o,tipo:'sine',v:.035})}
    passo++;prox+=dur}
},40);
export const estado=()=>AC&&AC.state;

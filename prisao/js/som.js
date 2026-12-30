/* Sons e música feitos na hora. */
import{S,R,ouvintes,lim,molhado}from'./regras.js';import{FASES}from'./dados.js';
let AC=null,FX,MUS,ru,passo=0,prox=0,mel=[];
const liga=()=>{try{if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();const l=AC.createDynamicsCompressor();l.threshold.value=-18;l.ratio.value=6;l.connect(AC.destination);FX=AC.createGain();MUS=AC.createGain();FX.connect(l);MUS.connect(l);ru=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=ru.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;volumes()}if(AC.state==='suspended'&&!document.hidden)AC.resume().catch(()=>{})}catch(e){AC=null}};
for(const k of['pointerdown','keydown','touchend'])addEventListener(k,liga,true);
document.addEventListener('visibilitychange',()=>{if(AC)document.hidden?AC.suspend():AC.resume().catch(()=>{})});
export function volumes(){if(!AC)return;FX.gain.setTargetAtTime(S.opts.sfxVolume*S.opts.masterVolume,AC.currentTime,.03);MUS.gain.setTargetAtTime(S.opts.musicVolume*S.opts.masterVolume*.7,AC.currentTime,.1)}
function nota(f,dur,o={}){if(!AC)return;const t=(o.t||AC.currentTime)+(o.em||0),s=AC.createOscillator(),g=AC.createGain();s.type=o.tipo||'triangle';s.frequency.setValueAtTime(f,t);if(o.ate)s.frequency.exponentialRampToValueAtTime(o.ate,t+dur);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(o.v||.15,t+(o.a||.005));g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(g).connect(o.saida||FX);s.start(t);s.stop(t+dur+.02)}
function chia(dur,o={}){if(!AC)return;const t=(o.t||AC.currentTime)+(o.em||0),s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=ru;s.loop=true;f.type=o.tipo||'bandpass';f.frequency.setValueAtTime(o.f||2500,t);if(o.ate)f.frequency.exponentialRampToValueAtTime(o.ate,t+dur);f.Q.value=o.q||.9;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(o.v||.1,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f).connect(g).connect(o.saida||FX);s.start(t,Math.random()*.5);s.stop(t+dur+.02)}
const arp=(n,o={})=>n.forEach((f,i)=>nota(f,o.d||.25,{v:.14,...o,em:i*(o.p||.07)}));
const ult={},calmo=(k,ms)=>{const n=performance.now();if(n-(ult[k]||0)<ms)return false;ult[k]=n;return true};
const sirene=(em=0,v=.05)=>{v*=S.opts.sirenVolume/.8;if(v<.0005)return;for(let i=0;i<2;i++){nota(440,.5,{tipo:'sawtooth',v,em:em+i*.75,ate:880});nota(880,.35,{tipo:'sawtooth',v:v*.8,em:em+i*.75+.45,ate:440})}};
/* porta de ferro batendo, rádio da guarda e alarme de fuga */
const ferro=(em=0,v=.16)=>{chia(.07,{f:2600,q:6,v,em});nota(196,.34,{tipo:'square',v:v*.22,em,ate:140});nota(523,.22,{v:v*.5,em:em+.01,ate:392})};
const radio=(em=0)=>{chia(.26,{f:1900,q:3,v:.07,em});nota(1250,.06,{tipo:'square',v:.018,em:em+.28});chia(.1,{f:2400,q:4,v:.05,em:em+.34})};
const alarme=()=>{const sv=.056*S.opts.sirenVolume;if(sv<.001)return;for(let i=0;i<4;i++){nota(760,.24,{tipo:'square',v:sv,em:i*.5});nota(560,.24,{tipo:'square',v:sv,em:i*.5+.25})}};
const SONS={
  estrutura:()=>arp([392,523,659,784,1047],{d:.45,p:.09}),trancou:()=>{sirene(0,.03);[0,.12,.24,.36].forEach(e=>ferro(e,.12))},abriu:()=>ferro(0,.12),negocia:()=>arp([440,440,587],{tipo:'square',v:.05,p:.14}),recusou:()=>nota(150,.6,{tipo:'sawtooth',v:.09,ate:90}),
  dano:()=>{chia(.35,{f:700,ate:180,v:.28});ferro(.05,.14)},pane:d=>d.k==='cano'?chia(1.2,{f:3200,ate:900,v:.16}):nota(420,.9,{tipo:'sawtooth',v:.08,ate:60}),reparou:()=>[0,.13,.26].forEach(e=>chia(.05,{f:3000,q:8,v:.2,em:e})),carga:()=>{nota(262,.25,{tipo:'sawtooth',v:.05});nota(262,.4,{tipo:'sawtooth',v:.05,em:.34})},decreto:()=>arp([494,587]),contrato:()=>arp([587,784,988]),x9:()=>radio(),conversa:()=>arp([392,494,587]),separou:()=>[0,.15,.3].forEach(e=>ferro(e,.1)),troca:()=>nota(330,.12,{v:.05}),
  pagou:()=>{if(calmo('v',260)){nota(1568,.07,{tipo:'square',v:.018});nota(2093,.14,{tipo:'square',v:.018,em:.05})}},
  recusa:()=>arp([330,262],{tipo:'square',v:.05,p:.12}),preso:()=>{if(calmo('fs',400))ferro(0,.14)},cumpriu:()=>{if(calmo('fs',400))ferro(0,.08)},critica:()=>{for(let i=0;i<3;i++)nota(520,.22,{tipo:'square',v:.045,em:i*.45,ate:390})},greve:()=>arp([440,440,587],{tipo:'square',v:.05,p:.14}),lavoura:()=>arp([392,523,659,784],{d:.4,p:.09}),solitaria:()=>{ferro(0,.12);arp([392,523,659],{em:.12})},ramal:d=>{if(!d.ok)chia(1,{f:3200,ate:900,v:.14})},exemplar:()=>arp([523,784,1047,1319],{d:.4}),
  subiu:()=>{nota(440,.08);nota(660,.12,{em:.05});chia(.06,{f:3200,v:.08})},vaga:()=>arp([494,659,880]),marco:()=>arp([523,659,784,1047],{d:.35}),cela:()=>{chia(.12,{f:1800,q:4,v:.2});arp([392,523,659],{em:.1})},mobilia:()=>arp([440,554,740]),
  ala:()=>arp([392,523,659,784,1047,1319],{d:.5,p:.09}),bloco:()=>arp([330,415,494,659,831,988],{d:.5,p:.09}),guarda:()=>arp([523,659,784]),treino:()=>arp([440,587,740]),equipou:()=>{chia(.1,{f:4200,q:7,v:.25});arp([659,880,1175])},forca:()=>arp([349,440,587]),onibus:()=>arp([392,494,587]),programa:()=>arp([587,740,880,1175],{tipo:'sine',d:.4}),
  sirene:()=>{sirene(0,.028);if(FASES[R.f].id==='dormir')for(let i=0;i<5;i++)ferro(2.2+i*.17,.1);else if(calmo('ra',4e4))radio(1.9)},bus:()=>{nota(311,.22,{tipo:'sawtooth',v:.05});nota(392,.3,{tipo:'sawtooth',v:.05,em:.26})},voltou:()=>arp([392,330,262],{p:.12}),saiu:d=>d.bom?arp([523,784,1047,1319,1568],{d:.4}):nota(392,.2),encomenda:()=>arp([784,988,1319],{tipo:'square',v:.05,p:.05}),
  golpe:()=>{if(calmo('gp',300)){chia(.05,{f:1100+Math.random()*700,q:1.6,v:.13});nota(130+Math.random()*50,.08,{v:.06,ate:80})}},rendeu:()=>{if(calmo('rd',250))arp([392,523],{d:.12,p:.06,v:.07})},guardaCaiu:()=>{chia(.22,{f:420,ate:90,v:.24});nota(300,.35,{tipo:'square',v:.04,ate:110})},guardaVoltou:()=>{if(calmo('gv',400))radio()},entrou:()=>nota(180,.3,{tipo:'sawtooth',v:.08,ate:260}),
  levantou:()=>[0,.12].forEach(e=>nota(90,.3,{tipo:'sawtooth',v:.12,em:e})),derrubou:()=>chia(.3,{f:300,ate:80,v:.3}),perigoso:()=>[0,.25,.5].forEach(e=>nota(220,.2,{tipo:'square',v:.05,em:e})),
  crise:d=>d.k==='rebeliao'||d.k==='chefe'?sirene(0,.09):d.k==='fuga'?(alarme(),radio(.2)):d.k==='tunel'?[0,.2,.4].forEach(e=>chia(.09,{f:700,q:3,v:.25,em:e})):(chia(.4,{f:900,ate:250,v:.22}),[0,.2].forEach(e=>nota(1900,.13,{tipo:'square',v:.05,em:e}))),
  bate:()=>{chia(.08,{f:1400,q:2,v:.3});nota(210,.12,{tipo:'square',v:.07,ate:120})},acao:d=>{if(d.k==='jato')chia(.9,{f:2600,ate:900,v:.25});else arp([392,523,659])},fim:d=>d.venceu?arp([523,659,784,1047]):arp([392,330,262],{p:.14}),tenso:()=>nota(130,.8,{tipo:'sawtooth',v:.08}),
  geral:()=>sirene(0,.06),geralFim:d=>d.n?arp([659,880,1175]):nota(392,.2),apreendeu:()=>{if(!R.rev)arp([880,1175],{d:.15})},diretor:()=>arp([523,659,784,1047,1319],{d:.4}),tempestade:()=>{chia(1.6,{f:400,ate:90,v:.4});chia(1.2,{f:200,ate:60,v:.4,em:.5})},sobreviveu:()=>arp([523,784,1047,1319,1568],{d:.4}),seca:()=>arp([330,262,196],{p:.15}),falha:d=>d.k==='luz'?nota(420,1.1,{tipo:'sawtooth',v:.1,ate:60}):chia(1,{f:3000,ate:900,v:.18}),religou:()=>arp([330,494,659,988],{d:.4}),missao:()=>arp([523,784,1047,1319,1568],{d:.4})};
ouvintes.push((n,d)=>{if(AC&&S.opts.sfxVolume*S.opts.masterVolume>0&&SONS[n])SONS[n](d)});
export const clique=()=>{if(AC)nota(720,.05,{v:.07})};
/* ambiente: uma batida leve, que acelera durante a confusão */
const AC4=[[-3,0,4,9],[5,9,12,16],[0,4,7,12],[-5,-1,2,7]],ESC=[12,14,16,19,21,24],hz=n=>261.63*2**(n/12);let sem=7;const r=()=>(sem=(sem*16807)%2147483647)/2147483647;
setInterval(()=>{
  if(!AC||AC.state!=='running'||S.opts.musicVolume*S.opts.masterVolume<=0)return;const dur=60/(R.crise?126:96)/4;if(prox<AC.currentTime)prox=AC.currentTime+.05;
  while(prox<AC.currentTime+.15){const p=passo%16,b=(passo>>4)%4,a=AC4[b],o={t:prox+(p%2?dur*.12:0),saida:MUS};
    if(passo%128===0){let n=2;mel=Array.from({length:32},(_,i)=>r()>(i%4===0?.75:i%2?.14:.45)?null:ESC[n=lim(n+Math.floor(r()*5)-2,0,5)])}
    if(p%8===0)nota(90,.22,{...o,tipo:'sine',v:.42,ate:50});if(p%8===4){chia(.09,{...o,f:1500,v:.12});nota(190,.07,{...o,v:.08})}if(p%2===0)chia(.03,{...o,f:8500,tipo:'highpass',v:p%4===2?.075:.035});if(p===14&&b%2)chia(.05,{...o,f:3800,q:9,v:.2});
    if([0,3,6,8,11,14].includes(p))nota(hz(a[p%8<4?0:2]-24),.2,{...o,v:.26});if([2,6,10,13].includes(p))for(const n of a.slice(0,3))nota(hz(n),.12,{...o,v:.05});
    const m=mel[passo%32];if(m!=null&&(passo>>6)%2===0){nota(hz(m),.3,{...o,tipo:'sine',v:.1});nota(hz(m+12),.14,{...o,tipo:'sine',v:.035})}
    passo++;prox+=dur}
},40);
/* chuva ao fundo */
setInterval(()=>{if(AC&&AC.state==='running'&&molhado()&&S.opts.sfxVolume*S.opts.masterVolume>0)chia(2.2,{f:900,q:.4,tipo:'lowpass',v:.035})},900);
export const estado=()=>AC&&AC.state;

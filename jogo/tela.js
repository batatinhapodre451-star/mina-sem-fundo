/* ---------- tela ---------- */
const $=id=>document.getElementById(id);
const cv=$('view'),cx=cv.getContext('2d');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let W=0,H=0,qty=1,F=null,beams=[],picked=null,bagSig='',lastTier=null,autoAcc=0,arena=0,balls=[],booms=[],pool={},parts=[],texts=[],cam=0,px=0,shake=0,swing=0,acc=0,spin=0,toastT=0,away0=null;

/* faíscas e lascas respeitam a intensidade escolhida */
const spark=o=>{if(S.opts.part>=1||Math.random()<S.opts.part)parts.push(o)};
const COPIES=KEY+'-copias';
const SNAP='snapshot_backup';let snapT=0;
let copies=[];try{copies=(JSON.parse(localStorage.getItem(COPIES))||[]).filter(c=>c&&c.s)}catch(e){}
function save(){
  S.t=Date.now();const s=JSON.stringify(S);
  try{localStorage.setItem(KEY,s)}catch(e){}
  if(!S.st.blocks)return;
  if(S.t-snapT>60e3){snapT=S.t;try{sessionStorage.setItem(SNAP,s)}catch(e){}}
  const c=rotate(copies,S.t,s);if(c!==copies){copies=c;try{localStorage.setItem(COPIES,JSON.stringify(c))}catch(e){}}
}
/* guarda o jogo atual antes de trocar ou apagar */
function keepPrevious(){if(S.st.blocks)try{localStorage.setItem(KEY+'-antes',JSON.stringify(S))}catch(e){}}
/* traz saves antigos para as regras atuais sem perder nada */
function upgrade(bal){
  if(!bal)S.oldHp=10;
  if(bal<8){
    S.tool=[0,1,3,7][S.tool]||0;S.st={...fresh().st,...S.st};
    S.st.blocks=PLANETS.slice(0,S.planet).reduce((a,p)=>a+p.len*COLS,0)+S.dep.reduce((a,b)=>a+b,0);
    S.st.bosses=S.pts=S.planet*4+S.bossN-S.queue.length;
    S.st.best=S.items.reduce((a,i)=>Math.max(a,i.r),0);
    S.dep=S.dep.map(d=>Math.min(d,P().len));
  }
  if(bal<9)S.run={t:0,p:[],ok:false};
  S.pos=clampPos(S.pos);
  if(S.planet&&bal<6)measure();
  S.bal=11;
}
function load(data){
  if(!data||data.v!==3){data=null;let raw=null;
    try{raw=localStorage.getItem(KEY);data=JSON.parse(raw)}catch(e){}
    /* save danificado: volta para a cópia mais nova que abrir */
    let snap=null;try{snap=sessionStorage.getItem(SNAP)}catch(e){}
    if(raw&&(!data||data.v!==3)||!raw&&snap)for(const c of[...(snap?[{s:snap}]:[]),...copies])try{const d=JSON.parse(c.s);if(d.v===3){data=d;break}}catch(e){}
  }
  if(data&&data.v===3){const f=fresh();S={...f,...data,lv:{...f.lv,...data.lv},opts:{...f.opts,...data.opts},fever:{...f.fever,...data.fever},x:{...f.x,...data.x}};S.opts.vol={...f.opts.vol,...S.opts.vol};S.x.fx={...f.x.fx,...S.x.fx};if(!data.x)veteran();upgrade(data.bal||0);
    /* campo estragado volta ao padrão em vez de travar o jogo */
    for(const k in f.x)if(typeof f.x[k]==='number'&&!Number.isFinite(S.x[k]))S.x[k]=f.x[k]}
  else reset();
  S.hp=S.hp.map((h,c)=>done(c)?0:Math.min(h>0?h:Infinity,maxHp(S.dep[c])));
}
function toast(msg,ms=3000){$('toast').textContent=msg;$('toast').classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>$('toast').classList.remove('on'),ms)}
function away(){
  const gone=(Date.now()-S.t)/1000,secs=Math.min(gone,(2+T('sono'))*3600);
  if(secs<60)return;
  const rate=without(income),k=.25+.1*T('sono')+.05*lvPas('offline'),gain=rate*secs*k;S.money+=gain;S.t=Date.now();
  if(gain>0)if(S.opts.report&&gone>=300)away0={gone,secs,rate,k,gain};else toast(`Enquanto você estava fora, a mina juntou $ ${fmt(gain)}`,6000);
}

function resize(){
  const r=cv.getBoundingClientRect(),k=Math.min(devicePixelRatio||1,2);
  W=r.width;H=r.height;cv.width=W*k;cv.height=H*k;cx.setTransform(k,0,0,k,0,0);
}
const cell=()=>Math.max(30,Math.floor(Math.min(96,W/COLS,H/5)));
const colX=c=>W/2+(c-3)*cell();
const rowY=r=>H*.5+(r-cam)*cell();


/* ---------- som: tudo gerado na hora, sem arquivos ---------- */
let AC=null,OUT=null,AMB=null,combo=0,comboT=0;const lastS={};
function openSound(){
  if(!AC)try{
    AC=new(window.AudioContext||window.webkitAudioContext)();
    /* compressor na saída: muitos golpes juntos não estouram o volume */
    const lim=AC.createDynamicsCompressor();lim.threshold.value=-20;lim.ratio.value=8;lim.connect(AC.destination);
    OUT=AC.createGain();OUT.connect(lim);
    /* ambiente: ruído filtrado (vento) e um zumbido grave que cresce perto do núcleo */
    const buf=AC.createBuffer(1,AC.sampleRate*3,AC.sampleRate),d=buf.getChannelData(0);let b=0;
    for(let i=0;i<d.length;i++){b=(b+.02*(Math.random()*2-1))/1.02;d[i]=b*3.2*Math.min(1,i/4000,(d.length-i)/4000)}
    const n=AC.createBufferSource(),f=AC.createBiquadFilter(),wind=AC.createGain(),o=AC.createOscillator(),drone=AC.createGain();
    n.buffer=buf;n.loop=true;f.type='lowpass';f.frequency.value=700;wind.gain.value=0;o.type='sine';o.frequency.value=48;drone.gain.value=0;
    n.connect(f).connect(wind).connect(lim);o.connect(drone).connect(lim);n.start();o.start();AMB={f,wind,o,drone};
  }catch(e){}
  if(AC&&AC.state==='suspended')AC.resume().catch(()=>{});
}
for(const k of['pointerdown','touchend','keydown'])addEventListener(k,openSound,true);
/* 0 na superfície, 1 no centro do planeta */
const deepness=()=>Math.sin(Math.PI*Math.min(1,Math.max(0,cam/P().len)));
function ambient(){
  if(!AMB)return;
  const on=S.amb&&!S.mute&&!document.hidden?S.opts.vol.amb:0,t=AC.currentTime,k=deepness();
  AMB.wind.gain.setTargetAtTime(on*(.05-.03*k),t,.6);AMB.f.frequency.setTargetAtTime(900-650*k,t,.6);
  const hot=S.fever.t>0;
  AMB.drone.gain.setTargetAtTime(on*(.055*k+(hot?.05:0)),t,.3);AMB.o.frequency.setTargetAtTime((58-20*k)*(hot?1.5:1),t,.3);
}
/* volume por grupo e timbre: mudam todos os sons de uma vez */
const SGROUP={hit:'imp',crit:'imp',rock:'imp',metal:'imp',crystal:'imp',boom:'imp',buy:'ui',skill:'ui'};
const TIMBRES={classico:{name:'Clássico',f:1,d:1,v:1},cristalino:{name:'Cristalino',f:1.5,d:1.5,v:.8,type:'sine'},grave:{name:'Grave pesado',f:.6,d:1.25,v:1.25},suave:{name:'Suave',f:.85,d:1.6,v:.5,type:'sine',soft:.02}};
let svol=1;
function tone(f,dur,type,vol,to,at=0){
  const tb=TIMBRES[S.opts.tim]||TIMBRES.classico;f*=tb.f;if(to)to*=tb.f;dur*=tb.d;type=tb.type||type;vol=Math.max(.0002,vol*tb.v*svol);
  /* leve desafinação para nenhum golpe soar igual ao outro */
  const w=.92+Math.random()*.16,t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();
  o.type=type;o.frequency.setValueAtTime(f*w,t);if(to)o.frequency.exponentialRampToValueAtTime(to*w,t+dur);
  if(tb.soft){g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+tb.soft)}else g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g).connect(OUT);o.start(t);o.stop(t+dur);
}
const up=()=>1+Math.min(combo,14)*.03;
const SFX={
  hit:()=>tone(150,.06,'triangle',.05,70),
  fever:()=>[330,440,587,880].forEach((f,i)=>tone(f,.25,'sawtooth',.045,f*1.5,i*.07)),
  crit:()=>{tone(620*up(),.1,'square',.03,180);tone(130,.12,'triangle',.08,50)},
  rock:()=>tone(100*up(),.12,'sawtooth',.035,42),
  metal:()=>{tone(640*up(),.16,'square',.018);tone(970*up(),.22,'triangle',.05)},
  crystal:()=>{tone(1450*up(),.55,'sine',.05);tone(2180*up(),.7,'triangle',.022,0,.04)},
  chest:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.22,'triangle',.07,0,i*.08)),
  buy:()=>{tone(600,.07,'sine',.06);tone(900,.09,'sine',.06,0,.06)},
  roar:()=>{tone(110,1.1,'sawtooth',.09,38);tone(73,1.2,'square',.05,30)},
  stun:()=>tone(700,.35,'square',.04,90),
  skill:()=>tone(300,.28,'sawtooth',.05,1100),
  boom:()=>tone(120,.3,'sawtooth',.08,28),
  /* um som para cada arma */
  w_sismica:()=>tone(150,.06,'triangle',.05,70),w_martelo:()=>{tone(90,.22,'square',.06,34);tone(420,.05,'triangle',.03,90)},w_serra:()=>tone(210,.09,'sawtooth',.02,260),
  w_plasma:()=>tone(880,.09,'sawtooth',.018,220),w_sonda:()=>tone(240,.12,'sine',.05,480),w_antimateria:()=>{tone(1200,.07,'sine',.025,300);tone(80,.09,'sine',.06,40)},w_onda:()=>tone(70,.3,'sine',.09,160),
  beat:()=>tone(62,.16,'sine',.16,40),
  fly:()=>{tone(90,.45,'sawtooth',.05,520);tone(180,.5,'triangle',.05,1040)},
  win:()=>[392,523,659,784,1047].forEach((f,i)=>tone(f,.3,'triangle',.08,0,i*.1)),
  lose:()=>[330,262,196].forEach((f,i)=>tone(f,.3,'triangle',.07,0,i*.15))};
const GAPS={hit:85,rock:85,crit:140,metal:90,crystal:110,boom:120};
function sfx(n){
  if(!AC||S.mute||document.hidden||AC.state!=='running')return;
  svol=S.opts.vol[n.startsWith('w_')?'imp':SGROUP[n]||'ev'];if(!svol)return;
  const now=performance.now();
  if(now-(lastS[n]||0)<(GAPS[n]||(n.startsWith('w_')?85:60)))return;lastS[n]=now;SFX[n]();
}
/* cada material tem seu timbre; quebras seguidas sobem o tom */
function breakSound(sp){
  const now=performance.now();combo=now-comboT<700?combo+1:0;comboT=now;
  sfx(sp===4?'chest':[3,5,6,8].includes(sp)?'crystal':sp?'metal':'rock');
}
/* congela o desenho por um instante nos golpes fortes, com um tranco para baixo */
let freeze=0,lastFreeze=0,kick=0;
function punch(ms,k=6){
  const now=performance.now();if(calm||!S.fx||now-lastFreeze<350)return;
  lastFreeze=now;freeze=ms/1000;kick=k;
}
const toolX=()=>colX(S.pos)+(tool().wide%2?0:cell()/2);
function burst(got,who){
  if(!got)return;
  breakSound(got.sp);if(got.sp===4||got.sp===5)punch(30,9);
  const s=cell(),x=colX(got.c),y=rowY(got.row)+s*.4,sp=SPECIALS[got.sp],seen=y>0&&y<H;
  const col=sp?sp.c:layerAt(got.row)[2];
  if(seen&&!calm){for(let i=0;i<(sp?20:5);i++)spark({x,y,vx:(Math.random()-.5)*(sp?340:200),vy:-Math.random()*(sp?280:170),life:1.1,c:col,floor:rowY(got.row)+s*.95})}
  if(seen&&(sp||!who)){texts.push({x,y,life:sp?1.5:.9,t:'+$ '+fmt(got.money),c:sp?sp.c:'#ffb21e'})}
  if(texts.length>7)texts.shift();
  if(parts.length>160)parts.splice(0,parts.length-160);
  if((got.sp===4||got.sp===5)){shake=calm?0:8;toast(`${who?who+' achou':'Você achou'}: ${sp.name}, ${sp.x}x`)}
  if(got.finished&&!S.arrived)toast(`Coluna ${got.c+1} escavada até o outro lado`);
}
function drain(){
  const fresh_=events.some(e=>e.k==='item');
  for(const e of events){
    if(worldEvent(e))continue;
    if(e.k==='dmg'){sfx(e.cr?'crit':e.who==='me'?'w_'+S.x.w:'hit');if(e.who==='me')impact(colX(e.c),rowY(e.row));if(e.cr&&e.who==='me'){punch(24,4);if(!calm)shake=Math.max(shake,3)};chips(e);balloon(e.who,colX(e.c),rowY(e.row)-cell()*.1,e.d,e.cr)}
    else if(e.k==='say')toast(e.t,5000);
    else if(e.k==='form'){sfx('win');punch(30,8);toast(`${FORMS[e.f.k]} desenterrada! +$ ${fmt(e.money)} e itens`,6000)}
    else if(e.k==='relic'){sfx('chest');toast(`Relíquia: ${RELICS[e.i]}! +8% de ${RELIC_FOR[e.i%3]} para sempre`,6000)}
    else if(e.k==='boom'){sfx('boom');booms.push({c:e.c,row:e.row,life:.45});shake=calm?0:7}
    else if(e.k==='pot'){
      $('pouch').classList.remove('pop');void $('pouch').offsetWidth;$('pouch').classList.add('pop');
      if(e.c!==undefined)texts.push({x:colX(e.c),y:rowY(e.row),life:1.8,t:'+ '+POTS[e.id].name,c:POTS[e.id].c});
    }
    else if(e.k==='item')toast(`Novo item: ${title(e.it)}`,e.it.r>2?6000:3000);
    else{sfx('boom');beams.push(e.k==='line'?{row:e.row,life:.7}:{col:e.c,life:.9});shake=calm?0:12;if(e.k==='col')toast('Coluna inteira destruída!',4000)}
  }
  events=[];
  if(fresh_&&S.tidy){tidy();events=[];bagSig=''}
}
/* lascas da cor do minério a cada golpe */
function chips(e){
  if(calm||!S.fx||parts.length>90)return;
  const y=rowY(e.row);if(y<0||y>H)return;
  const sp=SPECIALS[special(e.c,e.row)],s=cell();
  for(let i=0;i<(e.cr?4:1);i++)spark({x:colX(e.c)+(Math.random()-.5)*s*.5,y,vx:(Math.random()-.5)*180,vy:-60-Math.random()*130,life:.8,c:sp?sp.c:layerAt(Math.min(e.row,P().len-1))[2],floor:y+2,z:4});
}
/* balões de dano: golpes rápidos da mesma pessoa se somam em um balão só */
function balloon(who,x,y,d,cr){
  const p=pool[who]||(pool[who]={d:0,t:0,cr:false}),now=performance.now();
  p.d+=d;p.cr=p.cr||cr;
  if(now-p.t<(W<500?700:cr?120:320))return;
  if(y>-20&&y<H+20)balls.push({x:x+(Math.random()-.5)*cell()*.7,y,vx:(Math.random()-.5)*24,life:1,t:fmt(Math.max(1,p.d)),cr:p.cr,c:who==='me'?'#ffb21e':CREW[who].color});
  if(balls.length>30)balls.shift();
  p.d=0;p.t=now;p.cr=false;
}
/* aparição rápida: clicar antes de fugir dá prêmio */
let gold=null,goldWait=50;
const GOLD=['Toupeira mecânica','Drone perdido','Fissura dourada'];
function tickGold(dt){
  if(gold){gold.t+=dt;gold.x+=gold.v*dt;if(gold.t>gold.life)gold=null;return}
  if((goldWait-=dt)>0)return;
  goldWait=90+Math.random()*90;
  const k=Math.floor(Math.random()*3),dir=Math.random()<.5?1:-1,life=k===2?5:Math.max(5,W/130);
  gold={k,life,t:0,x:k===2?W*(.2+.6*Math.random()):dir>0?-20:W+20,y:H*(.3+.3*Math.random()),v:k===2?0:dir*(W+40)/life,dir};
}
function tapGold(x,y){
  if(!gold||Math.hypot(x-gold.x,y-gold.y)>Math.max(34,cell()*.6))return false;
  const n=GOLD[gold.k],r=Math.random();let w;
  if(r<.4){const e0=events.length,id=addPot();events.length=e0;w=POTS[id].name}
  else if(r<.65){give('auto');events.pop();w='1 auto clique'}
  else w='$ '+fmt(coins(30)*1);
  for(let i=0;i<24&&!calm;i++)spark({x:gold.x,y:gold.y,vx:(Math.random()-.5)*380,vy:-Math.random()*320,life:1,c:'#ffd23f'});
  gold=null;sfx('chest');punch(24,5);toast(`${n}: você ganhou ${w}`,4000);ui();return true;
}
function drawGold(){
  if(!gold)return;
  const u=Math.max(3.4,cell()*.06),x=gold.x,y=gold.y+(calm?0:Math.sin(gold.t*8)*3),d=gold.dir,box=(c,a,b,w,h)=>{cx.fillStyle=c;cx.fillRect(x+(d>0?a:-a-w)*u,y+b*u,w*u,h*u)};
  const g=cx.createRadialGradient(x,y,0,x,y,u*10);g.addColorStop(0,'#ffd23f88');g.addColorStop(1,'#ffd23f00');cx.fillStyle=g;cx.fillRect(x-u*10,y-u*10,u*20,u*20);
  if(gold.k===0){box('#8a6a5a',-5,-2,9,5);box('#b9bcc8',-3,-3,4,2);box('#ffd23f',4,-1,4,3);box('#1d1420',1,-1,1,1);box('#5a4438',-4,3,2,1.4);box('#5a4438',1,3,2,1.4)}
  else if(gold.k===1){box('#dfe8ff',-3,-2,6,4);box('#4fe0c4',0,-1,2,2);box('#8c8793',-6,-4,5,1);box('#8c8793',1,-4,5,1);box('#ffd23f',-1,2,2,1.4)}
  else{cx.strokeStyle='#fff0a0';cx.lineWidth=u;cx.beginPath();cx.moveTo(x-u*5,y+u*4);cx.lineTo(x-u*1.5,y);cx.lineTo(x+u,y+u*1.5);cx.lineTo(x+u*5,y-u*5);cx.stroke();cx.strokeStyle='#ffb21e';cx.lineWidth=u*.4;cx.stroke()}
}
const RISE=2.4,TOP=[.9,.9,.6,1.05];
const bossR=()=>Math.min(W,H)*.2;
const tipY=()=>rowY(toolRow());
const bossX=()=>Math.max(bossR()*1.15,Math.min(W-bossR()*1.15,px));
function startFight(){
  const b=S.queue[0];if(!b||F)return;
  F={k:b.k,max:b.hp,hp:b.hp,shown:b.hp,time:BOSS_TIME,phase:'rise',t:0,slam:5,lunge:0,tr:3.5,ox:0,to:0,dive:0,weak:null,wind:0,shield:0,flash:0,kick:0};
  S.crew.forEach(m=>{m.acc=0;m.stun=0});sfx('roar');
  toast(`${bossName(b.k)} está subindo!`,2400);ui();
}
function hurtBoss(who,d,cr,x,y=tipY()+bossR()*.25){
  if(F.dive>.25)return;
  if(F.shield>0){F.shield-=d*hunter(who);if(F.shield<=0){sfx('boom');punch(24,7);toast('Escudo quebrado!',1200)}return}
  d*=hunter(who);sfx(cr?'crit':'hit');F.hp-=d;F.kick=1;
  if(F.flash<-.3)F.flash=.07;
  balloon(who,x,y,d,cr);
}
/* onde cada ajudante fica durante a luta */
function post(i){
  const side=i%2?1:-1,n=Math.floor(i/2),s=cell();
  /* tela estreita: aperta para os lados e desce em degraus */
  const half=s*tool().wide/2,gap=Math.max(.2,Math.min(.72,((W/2-half-18)/s-.45)/2));
  return{x:Math.max(18,Math.min(W-18,px+side*(half+s*(.45+gap*n)))),y:tipY()+s*(.1+(.22+(.72-gap)*1.7)*n)};
}
function stepFight(dt){
  F.t+=dt;
  if(F.phase==='rise'){
    if(!calm)shake=Math.max(shake,3);
    if(F.t>=RISE){F.phase='fight';F.t=0;shake=calm?0:12}
  }else if(F.phase==='fight'){
    F.time-=dt;
    if(skin('tnt'))tickTnt(dt);else if(hits()){acc+=dt;let n=0;while(acc>=1/pHits()&&n<30){acc-=1/pHits();n++;const w=strike(pDmg()*heatMul('boss')*(Math.random()<bonus('me','eco')?2:1));hurtBoss('me',w.d,w.cr,px)}}
    if(F.time<10&&Math.ceil(F.time*2)!==F.beat){F.beat=Math.ceil(F.time*2);if(F.beat%2===0||F.time<5)sfx('beat')}
    traits(dt);
    /* o chefe revida: atordoa um ajudante até você clicar nele */
    if(F.k!==2&&(F.slam-=dt)<=0){
      F.slam=7;strikeCrew(1);
    }
    S.crew.forEach((m,i)=>{
      if(m.stun>0){m.stun-=dt;return}
      m.acc=(m.acc||0)+dt*crewRush(true);let n=0;
      while(m.acc>=1/cHits(m)&&n<30){m.acc-=1/cHits(m);n++;const w=strike(cDmg(m)*(Math.random()<bonus(m.i,'eco')?2:1),m.i);const q=post(i);hurtBoss(m.i,w.d,w.cr,q.x,q.y)}
    });
    if(F.hp<=0)endFight(true);else if(F.time<=0)endFight(false);
  }else if(F.t>=(F.phase==='die'?.8:1.4)){F=null;ui()}
}
function strikeCrew(n){
  const ok=S.crew.filter(m=>!(m.stun>0)).sort(()=>Math.random()-.5).slice(0,n);if(!ok.length)return;
  ok.forEach(m=>m.stun=9);F.lunge=1;shake=calm?0:9;sfx('stun');
  toast(`${ok.map(m=>CREW[m.i].name).join(' e ')}: golpe do chefe! Clique para acordar`,2500);
}
/* cada chefe tem uma mania */
function traits(dt){
  F.dive=Math.max(0,F.dive-dt);F.ox+=(F.to-F.ox)*Math.min(1,dt*4);
  if(F.weak&&(F.weak.t-=dt)<=0)F.weak=null;
  if(F.wind>0&&(F.wind-=dt)<=0){F.wind=0;strikeCrew(2)}
  if((F.tr-=dt)>0)return;
  if(F.k===0){F.tr=6.5;F.dive=1.2;const o=[-1.1,0,1.1].filter(x=>Math.abs(x-F.to)>.1);F.to=o[Math.floor(Math.random()*o.length)];toast('O verme mergulhou! Ele troca de coluna',1400)}
  else if(F.k===1){F.tr=4.5;F.weak={x:(Math.random()-.5)*.8,y:(Math.random()-.3)*.7,t:3};toast('Ponto fraco no casco! Clique nele',1400)}
  else if(F.k===2){F.tr=6;F.wind=1.6;toast('Rasante! Clique no morcego para impedir',1500)}
  else{F.tr=10;F.shield=F.shieldMax=F.max*.06;toast('O golem ergueu pedras! Quebre o escudo',1800)}
}
/* clique direto no chefe: acerta o ponto fraco, corta o rasante ou racha o escudo */
function tapBoss(x,y){
  if(F.phase!=='fight'||F.x===undefined)return;
  const R=bossR(),d=(a,b)=>Math.hypot(x-F.x-a,y-F.y-b);
  if(F.weak&&d(F.weak.x*R,F.weak.y*R)<R*.3+10){F.weak=null;const h=Math.max(teamDps()*1.5,F.max*.035);F.hp-=h;F.flash=.15;punch(28,8);sfx('crystal');balls.push({x,y,vx:0,life:1.3,t:fmt(h),cr:true,c:'#ffd23f'})}
  else if(F.wind>0&&d(0,0)<R*1.4){F.wind=0;F.flash=.15;F.kick=1;punch(24,6);sfx('crit');toast('Rasante interrompido!',1200)}
  else if(F.shield>0)F.shield-=F.shieldMax*.06;
}
function endFight(win){
  F.t=0;acc=0;S.crew.forEach(m=>m.stun=0);sfx(win?'win':'lose');
  if(win){
    punch(30,12);
    F.hp=0;F.phase='die';shake=calm?0:16;
    const g=bossReward();events=[];
    if(!calm)for(let i=0;i<70;i++)spark({x:bossX(),y:tipY()+bossR()*.7,vx:(Math.random()-.5)*620,vy:-Math.random()*480,life:1,c:i%3?BOSSCOL[F.k]:'#ffd23f'});
    toast(`Chefe derrotado! +$ ${fmt(g.money)}, ${title(g.item)}${g.gear?', '+title(g.gear):''}, 2 itens na bolsa e 1 ponto de talento${g.relic===undefined?'':`. O golem guardava: ${RELICS[g.relic]}`}`,6000);
  }else{F.phase='flee';toast('O chefe voltou para o fundo. Fique mais forte e tente de novo',5000)}
  ui();save();
}
let clickT=0,wasHot=false;
/* cliques mais rápidos que 10 por segundo não enchem mais o anel */
function warm(){const now=performance.now();if(now-clickT>=100){clickT=now;feverClick()}}
function feverStart(){
  sfx('fever');ambient();shake=calm?0:8;S.st.fevers=(S.st.fevers||0)+1;
  if(S.st.fevers<4)toast('Febre! Velocidade e minério em dobro por 10 s',3000);
}
function clickRock(auto){
  if(auto!==true)rhythm(performance.now());
  if(skin('tnt')&&(F?F.phase==='fight':!S.arrived)){if(auto!==true)warm();throwTnt(.3);return}
  if(F){
    if(F.phase!=='fight')return;
    if(auto!==true)warm();
    swing=1;
    /* o clique vale pelo menos 10% do dano por segundo da equipe */
    const w=strike(Math.max(pDmg()*(auto===true?1:clickMul()),teamDps()*.1));hurtBoss('me',w.d,w.cr,px);return;
  }
  if(S.arrived)return;
  if(auto!==true)warm();
  swing=1;if(auto!==true)shake=calm?0:Math.max(shake,3);
  playerHit(auto===true?1:clickMul()).forEach(g=>burst(g));follow();
}
function cast(m){
  if(F&&F.phase!=='fight'||!F&&S.arrived||m.stun>0)return;
  const hit=useSkill(m,!!F);if(hit===null)return;
  sfx('skill');toast(`${CREW[m.i].name}: ${CREW[m.i].skill}!`,1500);
  if(hit){const q=post(S.crew.indexOf(m)),d=F.max*hit;F.hp-=d;F.flash=.15;F.kick=1;punch(28,9);shake=calm?0:12;balls.push({x:bossX(),y:q.y+bossR()*.4,vx:0,life:1.3,t:fmt(d),cr:true,c:CREW[m.i].color})}
  if(!F)follow();
  ui();save();
}
/* solta o ajudante atordoado que estiver sob o clique */
function rescue(x,y){
  const s=cell();
  for(let i=0;i<S.crew.length;i++){const m=S.crew[i],q=post(i);if(m.stun>0&&Math.abs(x-q.x)<s*.45+8&&y<q.y+16&&y>q.y-s*.85-16){m.stun=0;sfx('buy');return true}}
  return false;
}
function drink(id){
  if(F&&F.phase!=='fight'&&id==='bomba')return;
  if(!F&&S.arrived)return;
  if(!usePot(id))return;
  if(id==='bomba'){
    if(F){shake=calm?0:12;const d=F.max*.12;F.hp-=d;F.flash=.15;balls.push({x:bossX(),y:tipY()+bossR()*.5,vx:0,life:1.3,t:fmt(d),cr:true,c:'#ff5a4f'})}
    else{bomb();follow()}
  }
  ui();save();
}
function steer(d){if(!F&&!S.arrived&&move(S.pos+d))ui()}
function gemShape(x,y,m,c){cx.fillStyle=c;cx.beginPath();cx.moveTo(x,y-m);cx.lineTo(x+m*.75,y-m*.15);cx.lineTo(x,y+m);cx.lineTo(x-m*.75,y-m*.15);cx.fill()}
function drawSpecial(i,x,y,s){
  const c=SPECIALS[i].c,mx=x+s/2,my=y+s/2;
  cx.fillStyle=c+'33';cx.fillRect(x+3,y+3,s-6,s-6);
  if(i===1){cx.fillStyle=c;for(const[a,b,r]of[[-.18,.1,.13],[.14,-.14,.16],[.18,.18,.1]]){cx.beginPath();cx.arc(mx+a*s,my+b*s,r*s,0,7);cx.fill()}}
  else if(i===4){cx.fillStyle='#8a5a2c';cx.fillRect(mx-s*.28,my-s*.18,s*.56,s*.38);cx.fillStyle=c;cx.fillRect(mx-s*.28,my-s*.05,s*.56,s*.07);cx.fillRect(mx-s*.05,my-s*.05,s*.1,s*.16)}
  else if(i===5){cx.fillStyle='#2a1f38';cx.beginPath();cx.arc(mx,my,s*.26,0,7);cx.fill();gemShape(mx-s*.08,my,s*.12,c);gemShape(mx+s*.11,my-s*.06,s*.08,c)}
  else if(i===7){cx.fillStyle='#4a5a44';cx.fillRect(mx-s*.2,my-s*.26,s*.4,s*.54);cx.fillStyle=c;cx.fillRect(mx-s*.2,my-s*.06,s*.4,s*.14);cx.fillRect(mx-s*.07,my-s*.36,s*.14,s*.1)}
  else if(i===8){cx.fillStyle='#3a3145';cx.beginPath();cx.arc(mx,my,s*.3,0,7);cx.fill();for(let k=0;k<6;k++){const a=k*1.05+(calm?0:Math.sin(performance.now()/300)*.15);gemShape(mx+Math.cos(a)*s*.14,my+Math.sin(a)*s*.14,s*.1,c)}}
  else gemShape(mx,my,s*.3,c);
}

/* clima de cada planeta: gravidade das lascas, cor e jeito das partículas no ar */
const AIR=[{g:640,c:'#e0c8a0',vx:6,vy:8,n:22},{g:110,c:'#d8d8e0',vx:3,vy:5,n:26},{g:250,c:'#ffb08a',vx:150,vy:10,n:34},{g:580,c:'#d6e86a',vx:14,vy:-22,n:30},{g:700,c:'#e0f8ff',vx:-30,vy:46,n:32},{g:660,c:'#ffeab0',vx:70,vy:6,n:28},{g:1450,c:'#ffd8b8',vx:-90,vy:20,n:30}];
let air=[],AW=0;
function drawAir(dt){
  const a=AIR[S.planet];
  if(air.length!==a.n||AW!==W){AW=W;air=Array.from({length:a.n},()=>({x:Math.random()*W,y:Math.random()*H,z:.4+Math.random()}))}
  cx.fillStyle=a.c;
  for(const q of air){
    q.x=(q.x+a.vx*q.z*dt+W)%W;q.y=(q.y+a.vy*q.z*dt+H)%H;
    cx.globalAlpha=.16+.22*q.z;cx.fillRect(q.x,q.y,(Math.abs(a.vx)>60?7:2.4)*q.z,2.2*q.z);
  }
  cx.globalAlpha=1;
}
/* parede do fundo: anda mais devagar que a pedra, com restos da escavação */
function backWall(s){
  const y0=v=>H*.5+(v-cam*.82)*s,a=Math.floor(cam*.82-H*.5/s)-1,n=Math.ceil(H/s)+3,L=P().len;
  for(let v=Math.max(0,a);v<a+n;v++){
    const lay=layerAt(Math.min(L-1,v/.82)),y=y0(v);
    cx.fillStyle=lay[1]+'2e';cx.fillRect(colX(0)-s/2,y,s*COLS,s+1);
    if(v%4===0){cx.fillStyle='#4a382866';cx.fillRect(colX(0)-s/2,y,s*COLS,s*.09)}
    for(let c=0;c<COLS;c++){
      const k=rnd(v+S.planet*77,c+.7),x=colX(c);
      if(k<.05){cx.fillStyle='#5b4a3588';cx.fillRect(x-s*.42,y,s*.08,s);cx.fillRect(x+s*.34,y,s*.08,s);cx.strokeStyle='#5b4a3566';cx.lineWidth=3;cx.beginPath();cx.moveTo(x-s*.4,y+s);cx.lineTo(x+s*.4,y);cx.stroke()}
      else if(k<.09){cx.strokeStyle='#8c879355';cx.lineWidth=2;cx.beginPath();cx.moveTo(x,y);cx.lineTo(x,y+s*.35);cx.stroke();cx.fillStyle='#ffd98a';cx.beginPath();cx.arc(x,y+s*.42,s*.07,0,7);cx.fill();lights.push([x,y+s*.42,s*.9,.55])}
      else if(k<.13){cx.strokeStyle=lay[2]+'55';cx.lineWidth=2.5;for(let i=0;i<4;i++){cx.beginPath();cx.arc(x,y+s*.5,s*(.1+i*.08),.4+i*.3,4.4+i*.3);cx.stroke()}}
      else if(k<.17&&(S.planet===0||S.planet===3)){cx.strokeStyle='#7a5a3a77';cx.lineWidth=2.5;cx.beginPath();cx.moveTo(x-s*.2,y);cx.quadraticCurveTo(x+s*.2,y+s*.4,x-s*.05,y+s*.9);cx.stroke()}
    }
  }
}
/* textura de cada camada: areia, rachadura, cristal, brasa e metal */
function grain(lay,li,x,y,s,r,c){
  cx.fillStyle=lay[2];
  if(li===0){for(let i=0;i<5;i++){cx.globalAlpha=.45;cx.fillRect(x+s*(.1+.8*rnd(r+i,c+3)),y+s*(.1+.8*rnd(r+5,c+i)),s*.05,s*.05)}cx.globalAlpha=1}
  else if(li===1){cx.globalAlpha=.3;for(let i=0;i<2;i++)cx.fillRect(x+s*.1,y+s*(.25+.45*i+.1*rnd(r,c+i)),s*(.3+.5*rnd(r+i,c)),s*.04);cx.globalAlpha=1}
  else if(li===3){cx.globalAlpha=.4;cx.beginPath();cx.arc(x+s*(.25+.5*rnd(r,c+1)),y+s*(.25+.5*rnd(r+1,c)),s*(.06+.1*rnd(r+2,c)),0,7);cx.fill();cx.globalAlpha=1}
  else if(li===4){cx.globalAlpha=.28;cx.fillRect(x+s*.12,y+s*.12,s*.76,s*.05);cx.fillRect(x+s*.12,y+s*.83,s*.76,s*.05);cx.globalAlpha=1}
  if(li!==0)for(let i=0;i<3;i++)if(rnd(r*3+i,c*7)>.68){
    const a=x+s*(.15+.7*rnd(r+i,c+9)),b=y+s*(.15+.7*rnd(r+9,c+i)),m=s*(.04+(li===2?.09:.05)*rnd(i,r+c));
    cx.beginPath();cx.moveTo(a,b-m);cx.lineTo(a+m,b);cx.lineTo(a,b+m);cx.lineTo(a-m,b);cx.fill();
  }
}
/* desenha só o pedaço da formação que cabe neste bloco */
function drawForm(f,c,r,x,y,s){
  cx.save();cx.beginPath();cx.rect(x+2,y+2,s-4,s-4);cx.clip();
  const X=x-(c-f.c)*s,Y=y-(r-f.r)*s,w=f.w*s,h=f.h*s,my=Y+h/2;
  if(f.k===0){cx.strokeStyle='#efe4c8';cx.lineCap='round';cx.lineWidth=h*.09;cx.beginPath();cx.moveTo(X+w*.1,my);cx.quadraticCurveTo(X+w*.5,my-h*.12,X+w*.74,my);cx.stroke();cx.lineWidth=h*.06;for(let i=0;i<6;i++){const a=X+w*(.18+i*.09);cx.beginPath();cx.moveTo(a,my-h*.28);cx.quadraticCurveTo(a+w*.04,my,a,my+h*.28);cx.stroke()}cx.fillStyle='#efe4c8';cx.beginPath();cx.arc(X+w*.83,my,Math.min(h,w)*.2,0,7);cx.fill();cx.fillStyle='#1d1420';cx.beginPath();cx.arc(X+w*.86,my-h*.04,h*.05,0,7);cx.fill()}
  else if(f.k===1){cx.fillStyle='#8a94a8';cx.beginPath();cx.ellipse(X+w/2,my,w*.44,h*.36,0,0,7);cx.fill();cx.fillStyle='#5a6478';cx.fillRect(X+w*.2,my-h*.04,w*.6,h*.08);cx.fillStyle='#7ff0ff';cx.beginPath();cx.arc(X+w*.68,my-h*.1,h*.12,0,7);cx.fill();cx.fillStyle='#ff4f7b';cx.fillRect(X+w*.24,my-h*.22,w*.07,h*.1)}
  else{cx.strokeStyle='#ffd23f';cx.lineCap='round';cx.lineWidth=h*.2;cx.beginPath();cx.moveTo(X+w*.04,my+h*.2);cx.bezierCurveTo(X+w*.3,my-h*.4,X+w*.6,my+h*.4,X+w*.96,my-h*.18);cx.stroke();cx.strokeStyle='#fff0a0';cx.lineWidth=h*.06;cx.stroke()}
  cx.restore();
}
/* escuridão que cresce com a profundidade, rasgada pelas luzes */
let lights=[];const dark=document.createElement('canvas'),dx=dark.getContext('2d');
function drawLight(){
  const night=rule('escuridao'),k=night?.94:.12+.4*deepness();if(!S.fx&&!night||S.arrived&&!F){lights=[];return}
  const q=4,w=Math.ceil(W/q),h=Math.ceil(H/q);if(dark.width!==w||dark.height!==h){dark.width=w;dark.height=h}
  dx.globalCompositeOperation='source-over';dx.clearRect(0,0,w,h);dx.fillStyle=`rgba(8,5,14,${k})`;dx.fillRect(0,0,w,h);
  dx.globalCompositeOperation='destination-out';
  for(const[x,y,far,a]of lights){const r=night&&!F?far*.75:far;const g=dx.createRadialGradient(x/q,y/q,0,x/q,y/q,r/q);g.addColorStop(0,`rgba(0,0,0,${a})`);g.addColorStop(.45,`rgba(0,0,0,${a*.75})`);g.addColorStop(1,'rgba(0,0,0,0)');dx.fillStyle=g;dx.fillRect((x-r)/q,(y-r)/q,2*r/q,2*r/q)}
  cx.drawImage(dark,0,0,W,H);lights=[];
}

/* anel de febre em volta do personagem: enche, e esvazia enquanto ela dura */
function drawFever(ty,s,dt){
  const f=S.fever,hot=f.t>0,k=hot?f.t/feverLen():f.n/100;if(S.arrived&&!F)return;
  const x=S.tool<3?px-s*.3:px,y=ty-s*([0,0,0,.82,.82,.82,.86,1.9,1.9][S.tool]+.36),r=s*.62;
  cx.lineWidth=Math.max(4,s*.07);cx.lineCap='round';
  cx.strokeStyle='#0008';cx.beginPath();cx.arc(x,y,r,0,7);cx.stroke();
  if(k>.005){cx.strokeStyle=hot?'#ff7a2f':k>.8?'#ffd23f':'#ffb21e';cx.beginPath();cx.arc(x,y,r,-Math.PI/2,-Math.PI/2+Math.PI*2*k);cx.stroke()}
  cx.lineCap='butt';
  if(!hot)return;
  const g=cx.createRadialGradient(W/2,H/2,Math.min(W,H)*.25,W/2,H/2,Math.max(W,H)*.7);g.addColorStop(0,'#ff7a2f0c');g.addColorStop(1,'#ff7a2f66');cx.fillStyle=g;cx.fillRect(0,0,W,H);
  if(!calm&&S.fx&&Math.random()<dt*30&&parts.length<120)spark({x:x+(Math.random()-.5)*r*2,y:y+r*.5,vx:(Math.random()-.5)*160,vy:-160-Math.random()*200,life:.7,c:Math.random()<.5?'#ffd23f':'#ff7a2f',z:4});
}

function draw(dt){
  const s=cell(),p=P(),target=toolRow();
  planetTexture();
  /* na luta a câmera desce um pouco para caber o chefe */
  arena+=((F&&F.phase!=='flee'&&F.phase!=='die'?1:0)-arena)*Math.min(1,dt*3.5);if(arena<.002)arena=0;
  cam+=(target+arena*H*.13/s-cam)*Math.min(1,dt*8);px+=(toolX()-px)*Math.min(1,dt*14);
  if(!S.opts.shake)shake=kick=0;
  if(!S.opts.nums){balls=[];texts=[]}
  shake*=Math.pow(.01,dt*3);swing=Math.max(0,swing-dt*6);
  if(!calm)spin+=dt*(hits()||1)*14;
  cx.save();cx.fillStyle='#0d0a11';cx.fillRect(0,0,W,H);
  kick*=Math.pow(.0005,dt);
  cx.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake+kick);
  if(S.fx){backWall(s);drawMarks(s)}
  const first=Math.floor(cam-H*.5/s)-1,last=first+Math.ceil(H/s)+3,side=Math.ceil((W/2)/s)+1;
  for(let r=first;r<last;r++){
    const y=rowY(r);
    for(let c=3-side;c<=3+side;c++){
      const x=colX(c)-s/2,k=rnd(r,c);
      if(r<0||r>=p.len){
        cx.fillStyle=p.sky;cx.fillRect(x,y,s+1,s+1);
        if(k>.8){cx.fillStyle='#fff8';cx.fillRect(x+s*rnd(c,r),y+s*rnd(r+1,c),2,2)}
        if(r===p.len||r===-1){cx.fillStyle=S.planet||S.gal?p.layers[0][2]:'#4c8a43';cx.fillRect(x,r<0?y+s-7:y,s+1,7)}
        continue;
      }
      const lay=layerAt(r),inside=c>=0&&c<COLS;
      if(inside&&r<S.dep[c]){if(!S.fx){cx.fillStyle='#17121c';cx.fillRect(x,y,s+1,s+1);cx.fillStyle=lay[1]+'30';cx.fillRect(x+3,y+3,s-6,s-6)}continue}
      cx.fillStyle=lay[1];cx.fillRect(x,y,s+1,s+1);
      if(rockTex&&S.fx)cx.drawImage(rockTex,(c&1)*64,(r&1)*64,64,64,x,y,s+1,s+1);
      cx.fillStyle=`rgba(0,0,0,${inside?.08+k*.2:.62})`;cx.fillRect(x+2,y+2,s-4,s-4);
      if(!inside)continue;
      const sp=special(c,r);
      const fm=formAt(c,r);
      if(sp){drawSpecial(sp,x,y,s);const pulse=sp===5&&!calm?.25*Math.sin(performance.now()/180):0;lights.push([x+s/2,y+s/2,s*(sp===5?1.25:.85)*(1+pulse),rule('escuridao')?.22:.8])}
      else if(fm){drawForm(fm,c,r,x,y,s);lights.push([x+s/2,y+s/2,s*.9,.6])}
      else grain(lay,p.layers.indexOf(lay),x,y,s,r,c);
      if(r===S.dep[c]){
        const hurt=1-Math.max(0,S.hp[c]/maxHp(r)),mid=x+s/2;
        cx.strokeStyle='#000c';cx.lineWidth=2;
        /* três estágios de fratura: 75%, 50% e 25% de vida */
        for(let i=0;i<(hurt>.75?8:hurt>.5?5:hurt>.25?2:0);i++){
          cx.beginPath();cx.moveTo(mid,y+3);let a=mid,b=y+3;
          for(let j=1;j<4;j++){a+=(rnd(i,j+r)-.5)*s*.45;b+=s*.22*rnd(i+4,j);cx.lineTo(a,b)}
          cx.stroke();
        }
        if(hurt>.75){cx.fillStyle='#120d17';for(const[a,b]of[[x+2,y+2],[x+s-2,y+2]]){const q=a<mid?1:-1;cx.beginPath();cx.moveTo(a,b);cx.lineTo(a+q*s*.22,b);cx.lineTo(a,b+s*.2);cx.fill()}}
      }
    }
  }
  if(S.fx&&!calm)drawAir(dt);
  if(arena||F)drawBoss(dt);
  /* faixa da sua ferramenta */
  if(!arena){cx.strokeStyle='#ffb21e88';cx.lineWidth=2;cx.strokeRect(px-s*tool().wide/2+1,0,s*tool().wide-2,H)}
  cx.textAlign='center';
  S.crew.forEach((m,i)=>{
    const who=CREW[m.i];
    let x=colX(m.col);if(span().includes(m.col))x+=s*.3;
    let y=rowY(Math.min(S.dep[m.col],p.len));
    lights.push([x,y-s*.3,s*1.5,.85]);
    if(arena){const q=post(i),e=arena*arena*(3-2*arena);x+=(q.x-x)*e;y+=(q.y-y)*e}
    if(y<70||y>H-20){
      const up=y<70,ay=up?78:H-118;
      cx.fillStyle=who.color;cx.beginPath();cx.moveTo(x,ay+(up?-9:9));cx.lineTo(x-7,ay);cx.lineTo(x+7,ay);cx.fill();
      cx.font='700 12px Barlow Semi Condensed,sans-serif';cx.fillText(who.name,x,ay+(up?14:-6));
    }else miner(x,y,s,who,i,m);
  });
  if(!S.arrived||F){const ty=rowY(toolRow());TOOL_ART[S.tool](px,ty,s);heroAt(px,ty,s)}
  {const ty=rowY(toolRow());lights.push([px,ty-s*.2,s*(2.3+tool().wide*.55),1]);if(arena)lights.push([bossX(),ty+bossR()*.7,bossR()*2.6*arena,.95])}
  drawWorld(s,dt);drawLight();drawFever(rowY(toolRow()),s,dt);drawGold();drawOver(s,dt);
  for(const q of parts){q.life-=dt;q.vy+=AIR[S.planet].g*(rule('gravidade')?2.2:1)*dt;if(q.floor&&q.y>q.floor&&q.vy>0){q.vy*=-.42;q.vx*=.6;q.y=q.floor}q.x+=q.vx*dt;q.y+=q.vy*dt;cx.fillStyle=q.c;{const z=q.z||6;cx.fillRect(q.x-z/2,q.y-z/2,z,z)}}
  parts=parts.filter(q=>q.life>0);
  cx.font='16px Bungee,Impact,sans-serif';
  for(const t of texts){t.life-=dt*1.1;t.y-=50*dt;cx.globalAlpha=Math.max(0,Math.min(1,t.life*1.6));cx.lineWidth=4;cx.strokeStyle='#000';cx.strokeText(t.t,t.x,t.y);cx.fillStyle=t.c;cx.fillText(t.t,t.x,t.y)}
  texts=texts.filter(t=>t.life>0);
  for(const b of beams){
    b.life-=dt;if(b.drill){cx.globalAlpha=.7;cx.fillStyle='#7ff0ff';cx.fillRect(colX(b.col)-3,0,6,rowY(b.row));continue}cx.globalAlpha=Math.max(0,Math.min(1,b.life*2));cx.fillStyle='#ff4f7b';
    if(b.row!==undefined){const y=rowY(b.row);cx.fillRect(colX(0)-s/2,y+s*.3,s*COLS,s*.4);cx.fillStyle='#fff';cx.fillRect(colX(0)-s/2,y+s*.45,s*COLS,s*.1)}
    else{const x=colX(b.col);cx.fillRect(x-s*.2,0,s*.4,H);cx.fillStyle='#fff';cx.fillRect(x-s*.05,0,s*.1,H)}
  }
  beams=beams.filter(b=>b.life>0);
  for(const b of booms){
    b.life-=dt;const f=1-Math.max(0,b.life)/.45,x=colX(b.c),y=rowY(b.row)+s*.5;
    cx.globalAlpha=1-f;cx.fillStyle='#ff7a2f';cx.beginPath();cx.arc(x,y,s*(.3+1.2*f),0,7);cx.fill();
    cx.fillStyle='#fff0a0';cx.beginPath();cx.arc(x,y,s*(.2+.6*f),0,7);cx.fill();
  }
  booms=booms.filter(b=>b.life>0);
  for(const b of balls){
    b.life-=dt*.95;b.y-=(b.cr?80:62)*dt;b.x+=b.vx*dt;
    const f=b.cr?19:14,t=b.cr?b.t+'!':b.t;
    cx.globalAlpha=Math.max(0,Math.min(1,b.life*2.2));cx.font=`700 ${f}px Barlow Semi Condensed,sans-serif`;
    const w=cx.measureText(t).width+f*1.1,h=f*1.5;
    cx.fillStyle=b.cr?'#ff4f7b':'#f3ecdf';cx.strokeStyle=b.c;cx.lineWidth=2.5;
    cx.beginPath();cx.roundRect(b.x-w/2,b.y-h/2,w,h,h/2);cx.fill();cx.stroke();
    cx.beginPath();cx.moveTo(b.x-4,b.y+h/2);cx.lineTo(b.x+4,b.y+h/2);cx.lineTo(b.x,b.y+h/2+6);cx.fillStyle=b.c;cx.fill();
    cx.fillStyle='#1d1420';cx.fillText(t,b.x,b.y+f*.35);
  }
  balls=balls.filter(b=>b.life>0);cx.globalAlpha=1;
  cx.restore();
  if($('mini').offsetWidth)mini();
}
const BOSSCOL=['#d9668a','#4fb06a','#8a6ad0','#9a8a7a'];
function drawBoss(dt){
  const R=bossR(),t=performance.now()/1000,w=calm?0:Math.sin(t*4),s=cell(),tip=tipY();
  /* caverna que o chefe abre na pedra */
  const cxx=bossX(),blob=(rx,ry,c)=>{cx.fillStyle=c;cx.beginPath();for(let i=0;i<=22;i++){const a=i/22*Math.PI*2,k=.9+.16*rnd(i%22,3);cx.lineTo(cxx+Math.cos(a)*rx*k,tip+R*.7+Math.sin(a)*ry*k)}cx.fill()};
  if(arena>.02){const rx=Math.max(R*1.7,s*(tool().wide/2+1.9))*arena,ry=R*1.75*arena;blob(rx+7,ry+7,layerAt(Math.min(toolRow(),P().len-1))[1]);blob(rx,ry,'#120d17')}
  if(!F)return;
  F.flash-=dt;F.kick=Math.max(0,F.kick-dt*7);
  const ease=k=>1-Math.pow(1-Math.min(1,k),3),far=H+R*1.5,stop=tip+R*TOP[F.k];
  let y=stop+w*3+F.kick*4-Math.sin(F.lunge*Math.PI)*R*.3,scale=1;
  F.lunge=Math.max(0,F.lunge-dt*3);
  if(F.phase==='rise')y=far+(stop-far)*(calm?1:ease(F.t/RISE));
  else if(F.phase==='flee')y=stop+(far-stop)*Math.pow(Math.min(1,F.t/1.4),2);
  else if(F.phase==='die')scale=Math.max(0,1-F.t/.5);
  if(F.dive>0)y+=Math.sin(Math.min(1,F.dive/1.2)*Math.PI)*R*2.4;
  if(F.wind>0)y-=Math.sin((1-F.wind/1.6)*Math.PI*.5)*R*.5;
  const x=Math.max(R*.8,Math.min(W-R*.8,cxx+F.ox*R*1.1+(calm?0:Math.sin(t*1.7)*R*.06)));F.x=x;F.y=y;
  if(F.phase==='rise'||F.phase==='flee'){
    /* túnel por onde ele sobe, com pedras voando */
    cx.fillStyle='#120d17';cx.fillRect(x-R*.8,y,R*1.6,H-y+20);
    if(!calm&&F.phase==='rise'&&parts.length<140)for(let i=0;i<3;i++)spark({x:x+(Math.random()-.5)*R*1.8,y:y-R*.6,vx:(Math.random()-.5)*260,vy:-Math.random()*260,life:.6,c:layerAt(Math.min(toolRow(),P().len-1))[2]});
  }
  cx.save();cx.translate(x,y);cx.scale(scale,scale);cx.translate(-x,-y);
  const body=F.flash>0?'#fff':BOSSCOL[F.k],dark='#1d1420';
  const ball=(a,b,r,c)=>{cx.fillStyle=c;cx.beginPath();cx.arc(a,b,r,0,7);cx.fill()};
  const eyes=(a,b,d,r)=>{for(const k of[-1,1]){ball(a+k*d,b,r,'#ffe95a');ball(a+k*d,b-r*.25,r*.45,dark)}};
  if(F.k===0){
    for(let i=4;i>=1;i--)ball(x+Math.sin(t*5+i)*R*.25*(calm?0:1),y+i*R*.32-R*.3,R*(.62-i*.08),body);
    ball(x,y-R*.3,R*.65,body);eyes(x,y-R*.5,R*.25,R*.13);
    ball(x,y-R*.08,R*.25,dark);cx.fillStyle='#fff';for(const k of[-1,0,1])cx.fillRect(x+k*R*.13-3,y-R*.3,6,R*.14);
  }else if(F.k===1){
    cx.strokeStyle=body;cx.lineWidth=R*.09;
    for(const k of[-1,1])for(let i=0;i<3;i++){cx.beginPath();cx.moveTo(x,y-R*.2+i*R*.3);cx.lineTo(x+k*R,y-R*.4+i*R*.45+w*6*k);cx.stroke()}
    ball(x,y,R*.65,body);cx.strokeStyle=dark;cx.lineWidth=4;cx.beginPath();cx.moveTo(x,y-R*.2);cx.lineTo(x,y+R*.65);cx.stroke();
    ball(x,y-R*.55,R*.35,body);eyes(x,y-R*.6,R*.16,R*.1);
    cx.strokeStyle='#f3ecdf';cx.lineWidth=R*.08;for(const k of[-1,1]){cx.beginPath();cx.arc(x+k*R*.25,y-R*.95,R*.22,k<0?.3:1.6,k<0?1.5:2.8);cx.stroke()}
  }else if(F.k===2){
    cx.fillStyle=body;const flap=calm?0:Math.sin(t*9)*R*.35;
    for(const k of[-1,1]){cx.beginPath();cx.moveTo(x,y-R*.2);cx.lineTo(x+k*R*1.5,y-R*.6-flap);cx.lineTo(x+k*R*1.2,y+R*.15-flap*.4);cx.lineTo(x+k*R*.75,y);cx.lineTo(x+k*R*.5,y+R*.3);cx.fill()}
    for(const k of[-1,1]){cx.beginPath();cx.moveTo(x+k*R*.45,y-R*.2);cx.lineTo(x+k*R*.35,y-R*.85);cx.lineTo(x+k*R*.05,y-R*.4);cx.fill()}
    ball(x,y,R*.5,body);eyes(x,y-R*.1,R*.2,R*.12);
    cx.fillStyle='#fff';for(const k of[-1,1]){cx.beginPath();cx.moveTo(x+k*R*.18,y+R*.15);cx.lineTo(x+k*R*.06,y+R*.17);cx.lineTo(x+k*R*.12,y+R*.36);cx.fill()}
  }else{
    cx.fillStyle=body;
    cx.fillRect(x-R*.6,y-R*.4,R*1.2,R);cx.fillRect(x-R*.35,y-R*.85,R*.7,R*.5);
    for(const k of[-1,1]){cx.fillRect(x+k*R*.95-R*.22,y-R*.25+w*8*k,R*.44,R*.8);cx.fillRect(x+k*R*.33-R*.2,y+R*.6,R*.4,R*.3)}
    eyes(x,y-R*.62,R*.16,R*.09);
    cx.fillStyle='#ffb21e';cx.beginPath();cx.moveTo(x,y-R*.15);cx.lineTo(x+R*.2,y+R*.12);cx.lineTo(x,y+R*.4);cx.lineTo(x-R*.2,y+R*.12);cx.fill();
  }
  if(F.weak){const a=calm?1:.5+.5*Math.sin(t*14),wx=x+F.weak.x*R,wy=y+F.weak.y*R;ball(wx,wy,R*.2,`rgba(255,79,123,${.5+.5*a})`);ball(wx,wy,R*.1,'#fff');cx.strokeStyle='#ffd23f';cx.lineWidth=3;cx.beginPath();cx.arc(wx,wy,R*(.26+.05*a),0,7);cx.stroke()}
  if(F.wind>0){cx.strokeStyle='#ff4f7b';cx.lineWidth=5;cx.beginPath();cx.arc(x,y,R*1.25,-Math.PI/2,-Math.PI/2+Math.PI*2*F.wind/1.6);cx.stroke()}
  if(F.shield>0){const k=Math.ceil(F.shield/F.shieldMax*3);for(let i=0;i<k;i++){cx.fillStyle='#6d6258';cx.fillRect(x-R*.75+i*R*.52,y-R*.95+(i%2)*R*.12,R*.46,R*.5);cx.strokeStyle='#2a2420';cx.lineWidth=3;cx.strokeRect(x-R*.75+i*R*.52,y-R*.95+(i%2)*R*.12,R*.46,R*.5)}}
  cx.restore();
  F.shown+=(F.hp-F.shown)*Math.min(1,dt*12);
  $('hpfill').style.width=Math.max(0,F.shown/F.max*100)+'%';
}
function miner(x,y,s,who,i,m){
  const out=F?m.stun>0:m.out>0,u=s*.1,beat=calm||out?0:Math.sin(spin*.7+i*2);
  if(m.act>0){cx.fillStyle=who.color+'55';cx.beginPath();cx.arc(x,y-u*3.5,u*5,0,7);cx.fill()}
  if(out){
    cx.strokeStyle='#ffd23f';cx.lineWidth=3;cx.beginPath();cx.arc(x,y-u*3.5,u*5,0,7);cx.stroke();
    cx.fillStyle='#ffd23f';const t=calm?0:performance.now()/250;for(let k=0;k<3;k++)cx.fillRect(x+Math.cos(t+k*2.1)*u*2.4-3,y-u*9.6+Math.sin(t+k*2.1)*u*.8-3,6,6);
  }
  if(who.drone){
    const h=y-u*4.5+(out||calm?0:Math.sin(spin*.5)*u*.6);
    if(!out){cx.fillStyle='#ffe27a88';cx.fillRect(x-u*.25,h+u*1.4,u*.5,Math.max(0,y-h-u))}
    cx.fillStyle='#dfe8ff';cx.beginPath();cx.ellipse(x,h,u*2.3,u*1.5,0,0,7);cx.fill();cx.fillStyle='#1d1420';cx.beginPath();cx.arc(x,h,u*.8,0,7);cx.fill();cx.fillStyle=who.color;cx.beginPath();cx.arc(x,h,u*.42,0,7);cx.fill();
    cx.fillStyle='#8c8793';cx.fillRect(x-u*3.6,h-u*1.9,u*2.6,u*.4);cx.fillRect(x+u,h-u*1.9,u*2.6,u*.4);
    cx.font='700 12px Barlow Semi Condensed,sans-serif';cx.lineWidth=3;cx.strokeStyle='#000';cx.strokeText(who.name,x,h-u*2.7);cx.fillStyle=who.color;cx.fillText(who.name,x,h-u*2.7);return;
  }
  cx.fillStyle='#2b2533';cx.fillRect(x-u*1.3,y-u*1.6,u,u*1.6);cx.fillRect(x+u*.3,y-u*1.6,u,u*1.6);
  cx.fillStyle=who.color;cx.fillRect(x-u*1.7,y-u*4,u*3.4,u*2.5);
  cx.fillStyle='#e8ac7c';cx.fillRect(x-u*1.2,y-u*6,u*2.4,u*2);
  cx.fillStyle='#ffb21e';cx.fillRect(x-u*1.5,y-u*6.8,u*3,u*1.1);
  cx.fillStyle='#fff';cx.fillRect(x-u*.4,y-u*6.6,u*.8,u*.6);
  cx.save();cx.translate(x+u*1.6,y-u*3);cx.rotate(.5+beat*.8);
  cx.fillStyle='#a0703f';cx.fillRect(-u*.25,-u*2.8,u*.5,u*3);
  cx.strokeStyle='#dfe8ff';cx.lineWidth=u*.6;cx.beginPath();cx.arc(0,-u*1.3,u*1.8,-2.3,-.8);cx.stroke();cx.restore();
  cx.font='700 12px Barlow Semi Condensed,sans-serif';cx.lineWidth=3;cx.strokeStyle='#000';cx.strokeText(who.name,x,y-u*7.4);cx.fillStyle=who.color;cx.fillText(who.name,x,y-u*7.4);
}
/* mapa: o planeta cortado, com o que já foi escavado em cada coluna */
function mini(){
  const m=$('mini').getContext('2d'),p=P(),R=62,c=76,n=p.layers.length,w=2*R/COLS;
  m.clearRect(0,0,152,152);
  m.save();m.beginPath();m.arc(c,c,R,0,7);m.clip();
  for(let i=0;i<n;i++){m.fillStyle=p.layers[i][1];m.beginPath();m.arc(c,c,R*(1-i/n),0,7);m.fill()}
  m.fillStyle='#0d0a11';
  for(let i=0;i<COLS;i++){
    const x=c-R+i*w,h=2*Math.sqrt(Math.max(0,R*R-Math.pow(x+w/2-c,2))),f=Math.min(1,S.dep[i]/p.len);
    m.fillRect(x,c-h/2-3,w+.5,h*f+(f?3:0));
  }
  m.restore();
  m.strokeStyle=p.col;m.lineWidth=5;m.beginPath();m.arc(c,c,R+2,0,7);m.stroke();
  const gh=ghost();if(gh!==null){m.strokeStyle='#fff';m.lineWidth=3;m.setLineDash([7,5]);const y=c-R+2*R*gh,q=Math.sqrt(Math.max(0,R*R-(y-c)**2));m.beginPath();m.moveTo(c-q,y);m.lineTo(c+q,y);m.stroke();m.setLineDash([])}
  m.fillStyle='#ffb21e';m.beginPath();m.arc(c-R+(S.pos+.5)*w,8,7,0,7);m.fill();
}

/* ferramentas */
function glow(t,s){if(t>2){cx.shadowColor=SKINCOL[t];cx.shadowBlur=s*.12*(t-1)}}
function sparks(mid,y,s,t){
  if(t<4||calm)return;
  cx.fillStyle=t===5?'#ffd23f':'#e8d4ff';
  for(let i=0;i<6;i++){const a=spin*.25+i*1.05,d=s*(.45+.1*Math.sin(spin+i));cx.fillRect(mid+Math.cos(a)*d-2,y+Math.sin(a)*d*.6-2,4,4)}
}
function hand(mid,top,s){
  const t=tier(),y=top-s*.3+swing*s*.3,glove=t?SKINCOL[t]:'#e8ac7c';
  cx.save();cx.fillStyle=t>1?'#3a3145':'#3b6ea8';cx.fillRect(mid-s*.14,y-s*.62,s*.28,s*.3);
  if(t){cx.fillStyle='#f3ecdf';cx.fillRect(mid-s*.2,y-s*.38,s*.4,s*.07)}
  glow(t,s);cx.fillStyle=glove;cx.fillRect(mid-s*.24,y-s*.34,s*.48,s*.38);
  for(let i=0;i<4;i++)cx.fillRect(mid-s*.24+i*s*.125,y,s*.1,s*.17);
  cx.fillRect(mid+s*.22,y-s*.24,s*.11,s*.24);
  if(t>2){cx.fillStyle='#fff';for(let i=0;i<4;i++){cx.beginPath();const x=mid-s*.2+i*s*.125;cx.moveTo(x-s*.04,y-s*.04);cx.lineTo(x+s*.04,y-s*.04);cx.lineTo(x,y-s*.17);cx.fill()}}
  cx.restore();sparks(mid,y,s,t);
}
function pick(mid,top,s){
  const t=tier(),auto=calm?0:(Math.sin(spin*.45)+1)/2,a=swing>0?-1.6*(1-swing):-1.6*auto;
  cx.save();cx.translate(mid-s*.2,top-s*.55);cx.rotate(a+.95);
  cx.fillStyle=t>2?'#4a3a5a':'#a0703f';cx.fillRect(-4,-s*.1,8,s*.72);
  if(t>1){cx.fillStyle=SKINCOL[t];cx.fillRect(-5,-s*.02,10,s*.08);cx.fillRect(-5,s*.45,10,s*.08)}
  glow(t,s);cx.strokeStyle=t?SKINCOL[t]:'#9a9da8';cx.lineWidth=8+t;cx.beginPath();cx.arc(0,s*.2,s*.42,.85,2.3);cx.stroke();
  if(t>2){cx.lineWidth=5;cx.beginPath();cx.arc(0,s*.34,s*.42,1,2.15);cx.stroke()}
  cx.restore();sparks(mid,top-s*.2,s,t);
}
/* o herói: cada peça de roupa tem a cor da raridade equipada */
const HERO_UP=[0,0,0,.82,.82,.82,.86,1.9,1.9];
/* o traje troca as cores; sem traje, vale a cor do equipamento */
function person(g,x,y,u,arm=0,id=S.x.skin){
  const dress=SKIN[id].c,at={capacete:0,armadura:1,calca:2,botas:2};
  const c=(k,d)=>{if(id!=='operario'&&k in at)return dress[at[k]];const it=gearOn(k);return it?RAR[it.r].c:d};
  g.save();if(id==='espectro')g.globalAlpha=.72;
  const box=(col,a,b,w,h)=>{g.fillStyle=col;g.fillRect(x+a*u,y+b*u,w*u,h*u)};
  box(c('calca','#3a4a6a'),-1.4,-2.6,1.2,2);box(c('calca','#3a4a6a'),.2,-2.6,1.2,2);
  box(c('botas','#6a4a30'),-1.7,-.9,1.6,.9);box(c('botas','#6a4a30'),.2,-.9,1.6,.9);
  box(c('armadura','#c9473a'),-1.7,-5.2,3.4,2.8);if(gearOn('armadura')){box('#0004',-.2,-5.2,.4,2.8);box('#fff7',-1.4,-4.9,.9,.5)}
  box('#e8ac7c',-1.2,-7.2,2.4,2.1);box('#1d1420',-.7,-6.5,.45,.5);box('#1d1420',.35,-6.5,.45,.5);box('#5a3a22',-.7,-5.7,1.4,.35);
  box(c('capacete','#ffb21e'),-1.5,-8.1,3,1.2);box(c('capacete','#ffb21e'),-1.9,-7.2,3.8,.35);box('#fff',-.4,-7.9,.8,.6);
  for(const k of[-1,1]){const lift=arm*k;box(c('armadura','#c9473a'),k<0?-2.5:1.7,-5+lift*.3,.8,1.7);box(c('luvas','#e8ac7c'),k<0?-2.7:1.6,-3.4+lift*.5,1.1,1)}
  const dot=(col,a,b,r)=>{g.fillStyle=col;g.beginPath();g.arc(x+a*u,y+b*u,r*u,0,7);g.fill()};
  if(id==='cobre')dot('#fff0a0',0,-7.6,.5);
  if(id==='astronauta'){dot('#f3f6ff',0,-6.5,1.9);box('#f5c242',-1.1,-7.2,2.2,1.4)}
  if(id==='geologo'){box('#d8ccb0',-1.9,-8.4,.5,1);box('#d8ccb0',1.4,-8.4,.5,1);box('#e0a04a',-1.7,-3.2,3.4,.4)}
  if(id==='termico'){box('#1d1420',-1.3,-5.9,2.6,.9);dot('#ff7a2f',1.9,-5.4,.4)}
  if(id==='mergulhador'){dot('#4fb8d0',0,-6.5,2.1);dot('#0f2a36',0,-6.4,1.2);dot('#bff4ff',-.4,-6.8,.35)}
  if(id==='ciborgue'){box('#fb3b4e',-1,-6.6,2,.5);dot('#ff4f7b',0,-3.9,.5)}
  if(id==='espectro'){g.fillStyle='#b08aff88';g.beginPath();g.moveTo(x-1.7*u,y-5*u);g.lineTo(x-4*u,y-1*u);g.lineTo(x-1.5*u,y-2*u);g.fill()}
  if(id==='monarca'){g.fillStyle='#ffd23f';g.beginPath();for(const[a,b]of[[-1.6,-8],[-1.6,-9.6],[-.8,-8.7],[0,-9.9],[.8,-8.7],[1.6,-9.6],[1.6,-8]])g.lineTo(x+a*u,y+b*u);g.fill()}
  if(id==='guardiao')for(let i=0;i<5;i++)dot('#ffffffcc',Math.sin(i*2.4)*3.2,-1.5-i*1.6,.25);
  if(id==='tnt'){for(let i=-1;i<2;i++){box('#e0402a',i*1.15-.5,-5.3,1,3);box('#f3ecdf',i*1.15-.5,-4.2,1,.6)}g.strokeStyle='#d8ccb0';g.lineWidth=u*.3;g.beginPath();g.moveTo(x,y-8.1*u);g.quadraticCurveTo(x+u,y-9.6*u,x+1.8*u,y-9*u);g.stroke();dot('#ffd23f',1.8,-9,.5)}
  g.restore();
}
function heroAt(mid,top,s){
  const y=top-s*HERO_UP[S.tool],x=S.tool<3?mid-s*.3:mid;
  const best=S.gear.reduce((a,g)=>g.on?Math.max(a,g.r):a,0);
  if(best>2){const g=cx.createRadialGradient(x,y-s*.3,0,x,y-s*.3,s*.55);g.addColorStop(0,RAR[best].c+'77');g.addColorStop(1,RAR[best].c+'00');cx.fillStyle=g;cx.fillRect(x-s*.55,y-s*.85,s*1.1,s*1.1)}
  person(cx,x,y,s*.075,calm?0:Math.sin(spin*.6));
}
function jack(mid,top,s){
  const t=tier(),y=top+(calm?0:Math.sin(spin*2)*s*.04)+swing*s*.05,x=mid+s*.12;
  cx.save();glow(t,s);cx.fillStyle=t?SKINCOL[t]:'#9a9da8';
  cx.beginPath();cx.moveTo(x-s*.07,y-s*.28);cx.lineTo(x+s*.07,y-s*.28);cx.lineTo(x,y+s*.08);cx.fill();cx.shadowBlur=0;
  cx.fillStyle=t>2?'#3a3145':'#ffb21e';cx.fillRect(x-s*.13,y-s*.66,s*.26,s*.4);
  cx.fillStyle=t?SKINCOL[t]:'#c98a20';cx.fillRect(x-s*.13,y-s*.5,s*.26,s*.06);
  cx.fillStyle='#17131c';cx.fillRect(x-s*.26,y-s*.74,s*.52,s*.09);
  cx.restore();sparks(mid,y-s*.2,s,t);
}
function twin(mid,top,s){
  const y=top+(calm?0:Math.sin(spin)*2);
  cx.fillStyle='#8c8793';cx.fillRect(mid-s*.6,y-s*.68,s*1.2,s*.16);
  drill(mid-s*.5,top,s);drill(mid+s*.5,top,s);
  cx.fillStyle='#4a4453';cx.fillRect(mid-s*.22,y-s*.82,s*.44,s*.4);cx.fillStyle='#ffd23f';cx.fillRect(mid-s*.06,y-s*.72,s*.12,s*.12);
}
function thermal(mid,top,s){
  const f=Math.min(1,heat.n/15),col=`rgb(255,${Math.round(190-120*f)},${Math.round(90-70*f)})`;
  cx.fillStyle=`rgba(255,110,30,${.15+.35*f})`;cx.beginPath();cx.arc(mid,top+s*.1,s*(.3+.3*f),0,7);cx.fill();
  drill(mid,top,s,col);
}
function laser(mid,top,s){
  const t=tier(),col=t?SKINCOL[t]:'#ff5a4f',y=top+(calm?0:Math.sin(spin)*1.5),b=.6+(calm?.2:.4*Math.abs(Math.sin(spin*1.3)));
  cx.save();cx.fillStyle='#8c8793';cx.fillRect(mid-3,0,6,y-s*.8);
  cx.globalAlpha=b*.45;cx.fillStyle=col;cx.fillRect(mid-s*.13,y-s*.1,s*.26,s*3.2);cx.globalAlpha=b;cx.fillStyle='#fff';cx.fillRect(mid-s*.04,y-s*.1,s*.08,s*3.2);cx.globalAlpha=1;
  cx.fillStyle=t>2?'#2a2036':'#5a6478';cx.fillRect(mid-s*.36,y-s*.86,s*.72,s*.42);
  cx.fillStyle=col;cx.fillRect(mid-s*.36,y-s*.6,s*.72,s*.07);
  cx.fillStyle='#4a4453';cx.fillRect(mid-s*.2,y-s*.44,s*.4,s*.22);
  glow(Math.max(3,t),s);cx.fillStyle=col;cx.beginPath();cx.arc(mid,y-s*.16,s*.13,0,7);cx.fill();cx.restore();sparks(mid,y,s,t);
}
function drill(mid,top,s,hot){
  const t=tier(),col=hot||(t?SKINCOL[t]:'#9a6a52');
  const bob=calm?0:Math.sin(spin)*2,y=top+bob-swing*4;
  cx.save();cx.fillStyle='#8c8793';cx.fillRect(mid-3,0,6,y-s*.8);
  if(t>2){cx.fillStyle=col;for(const k of[-1,1])cx.fillRect(mid+k*s*.42-s*.07,y-s*.76,s*.14,s*.34);
    cx.fillStyle='#ffd23f';if(!calm)for(const k of[-1,1])cx.fillRect(mid+k*s*.42-s*.03,y-s*.9-(spin%3),s*.06,s*.14)}
  cx.fillStyle=['#a86a2a','#ffb21e','#ffb21e','#3b6ea8','#6a3aa0','#2a1f38'][t];cx.fillRect(mid-s*.36,y-s*.82,s*.72,s*.46);
  if(t>1){cx.fillStyle=col;cx.fillRect(mid-s*.36,y-s*.46,s*.72,s*.06)}
  cx.fillStyle='#17131c';cx.fillRect(mid-s*.22,y-s*.72,s*.44,s*.2);
  cx.fillStyle='#7ff0ff';cx.fillRect(mid-s*.18,y-s*.69,s*.12,s*.14);
  cx.fillStyle='#4a4453';cx.fillRect(mid-s*.3,y-s*.36,s*.6,s*.1);
  const w=s*(.3+t*.012);
  glow(t,s);cx.beginPath();cx.moveTo(mid-w,y-s*.26);cx.lineTo(mid+w,y-s*.26);cx.lineTo(mid,y+s*.12+t*s*.02);cx.closePath();
  cx.fillStyle=col;cx.fill();cx.shadowBlur=0;cx.clip();
  cx.strokeStyle='#0007';cx.lineWidth=4;
  for(let i=-1;i<7;i++){const ly=y-s*.3+i*s*.1+(spin%(Math.PI*2))/(Math.PI*2)*s*.1;cx.beginPath();cx.moveTo(mid-s*.4,ly);cx.lineTo(mid+s*.4,ly+s*.09);cx.stroke()}
  cx.restore();sparks(mid,y,s,t);
}
function borer(mid,top,s){
  const t=tier(),y=top+(calm?0:Math.sin(spin)*1.5),w=s*(tool().wide-.2),l=mid-w/2;
  const [a1,a2]=[['#c98a20','#a86f14'],['#8a94a8','#6a7488'],['#ffd23f','#e0a810'],['#4fb8d0','#358aa8'],['#8a5ac8','#6a3aa0'],['#3a2a50','#2a1f38']][t];
  cx.save();
  for(let i=0;i<3;i++){const gy=y-s*(1.9-i*.42);cx.fillStyle=i%2?a2:a1;cx.fillRect(l+s*.15,gy,w-s*.3,s*.4)}
  if(t>2){glow(t,s);cx.fillStyle=SKINCOL[t];for(let i=0;i<3;i++)cx.fillRect(l+s*.15,y-s*(1.52-i*.42),w-s*.3,3);cx.shadowBlur=0}
  cx.fillStyle=t>3?SKINCOL[t]:'#17131c';for(let x=l+s*.4;x<l+w-s*.5;x+=s*.55)cx.fillRect(x,y-s*1.78,s*.3,s*.18);
  cx.fillStyle='#8c8793';cx.fillRect(l,y-s*.64,w,s*.4);
  cx.fillStyle='#4a4453';cx.fillRect(l,y-s*.28,w,s*.3);
  glow(t,s);cx.fillStyle=t?SKINCOL[t]:'#dfe8ff';
  const shift=(spin*4)%(s*.4);
  for(let x=l-s*.4+shift;x<l+w;x+=s*.4){
    const a=Math.max(x,l),b=Math.min(x+s*.24,l+w);if(b<=a)continue;
    cx.beginPath();cx.moveTo(a,y);cx.lineTo(b,y);cx.lineTo((a+b)/2,y+s*(.2+t*.012));cx.fill();
  }
  cx.restore();sparks(mid,y-s*.6,s*2,t);
}

const TOOL_ART=[hand,pick,jack,drill,twin,thermal,laser,borer,borer];
/* ---------- viagem ---------- */
let trip=null;
const mmss=t=>t>=3600?`${Math.floor(t/3600)} h ${Math.floor(t%3600/60)} min`:`${Math.floor(t/60)} min ${Math.floor(t%60)} s`;
function globe(p,x,y,r){
  if(r<1)return;
  for(let i=0;i<p.layers.length;i++){cx.fillStyle=p.layers[i][1];cx.beginPath();cx.arc(x,y,r*(1-i*.02),0,7);cx.fill()}
  cx.save();cx.beginPath();cx.arc(x,y,r,0,7);cx.clip();cx.fillStyle=p.col;cx.fillRect(x-r,y-r,2*r,2*r);
  cx.fillStyle=p.layers[0][2]+'88';for(let i=0;i<7;i++){cx.beginPath();cx.ellipse(x+(rnd(i,p.len)-.5)*2*r,y+(rnd(p.len,i)-.5)*2*r,r*(.15+.3*rnd(i,3)),r*.1,0,0,7);cx.fill()}
  const g=cx.createRadialGradient(x-r*.4,y-r*.4,r*.2,x,y,r*1.1);g.addColorStop(0,'#0000');g.addColorStop(1,'#000a');cx.fillStyle=g;cx.fillRect(x-r,y-r,2*r,2*r);cx.restore();
}
function drawTrip(dt){
  trip.t+=dt;const k=Math.min(1,trip.t/trip.len),e=k*k*(3-2*k),R=Math.min(W,H)*.34;
  cx.fillStyle='#0a0812';cx.fillRect(0,0,W,H);
  for(let i=0;i<70;i++){cx.fillStyle='#ffffff99';const z=.3+rnd(i,2);cx.fillRect(((rnd(i,1)*W-e*W*.5*z)%W+W)%W,rnd(1,i)*H,1.6*z*(1+(calm?0:6*Math.sin(k*Math.PI))),1.6*z)}
  globe(trip.from,W*.28-e*W*.7,H*.62,R*(1-e*.5));globe(trip.to,W*1.35-e*W*.63,H*.55,R*(.4+.6*e));
  const x=W*(.3+.3*e),y=H*(.55-.22*Math.sin(k*Math.PI)),u=Math.max(4,H*.011),a=-.5+k*.9;
  cx.save();cx.translate(x,y);cx.rotate(a);
  if(!calm)for(let i=0;i<5;i++){cx.fillStyle=i%2?'#ffd23f':'#ff7a2f';cx.fillRect(-u*(5+i*1.6+Math.random()*2),-u*(1-i*.16),u*2.2,u*(2-i*.32))}
  cx.fillStyle='#dfe8ff';cx.fillRect(-u*4,-u*1.6,u*7,u*3.2);cx.fillStyle='#ffb21e';cx.beginPath();cx.moveTo(u*3,-u*1.6);cx.lineTo(u*6.4,0);cx.lineTo(u*3,u*1.6);cx.fill();
  cx.fillStyle='#7ff0ff';cx.beginPath();cx.arc(u,0,u*.9,0,7);cx.fill();cx.fillStyle='#ff4f7b';cx.fillRect(-u*5,-u*2.6,u*2.4,u*1.2);cx.fillRect(-u*5,u*1.4,u*2.4,u*1.2);cx.restore();
  cx.textAlign='center';cx.fillStyle='#ffb21e';cx.font=`${Math.min(24,W/15)}px Bungee,Impact,sans-serif`;cx.fillText(`Rumo a ${trip.to.name}`,W/2,H*.12+8);
  cx.fillStyle='#f3ecdf';cx.font='700 16px Barlow Semi Condensed,sans-serif';trip.lines.forEach((l,i)=>cx.fillText(l,W/2,H*.86+i*20));
  if(trip.t>=trip.len){const trip0=trip.lines;trip=null;cam=0;px=toolX();const rec=trip0.filter(Boolean).join(' · ');toast(S.rule&&!S.planet?`${system(S.gal).name}, ${RULES[S.rule].name}: ${RULES[S.rule].txt}`:`Chegando: ${P().name}. ${rec}`,S.rule&&!S.planet?7000:5000)}
}
/* ---------- loja ---------- */
const btns=UPS.map(u=>{
  const b=document.createElement('button');b.type='button';b.className='up';
  b.innerHTML='<b></b><span class="price"></span><em></em><span class="fx"></span><i class="falta"></i>';
  /* Shift compra 10 e Ctrl compra o máximo, sem trocar o seletor */
  b.addEventListener('click',e=>{if(buy(u,e.ctrlKey||e.metaKey?'max':e.shiftKey?10:qty)){sfx('buy');seen('up:'+u.id);ui();save()}});
  $('list').append(b);
  return{u,b,name:b.querySelector('b'),price:b.querySelector('.price'),desc:b.querySelector('em'),fx:b.querySelector('.fx'),bar:b.querySelector('.falta')};
});
function set(el,t){if(el.textContent!==t)el.textContent=t}
let tab='shop';
const whoName=w=>w==='me'?'Você':CREW[w].name;
function el(tag,cls,text,click){
  const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;
  if(click){e.type='button';e.addEventListener('click',()=>{click();bagSig='';evSig='';ui();save()})}
  return e;
}
function itemButton(it,extra,click){
  const b=el('button','it',null,click);
  const name=el('b',null,title(it)+extra);name.style.color=RAR[it.r].c;
  if(it.r===TOP_R)b.classList.add('cosmic');
  b.style.borderColor=RAR[it.r].c;b.append(name,el('small',null,desc(it)));
  return b;
}
/* ações da forja para o item escolhido; more são os botões de quem usa */
function forge(it,more){
  const chips=el('div','chips');chips.append(...more);
  const paid=(text,cost,fn)=>{const b=el('button','chip',`${text}: ${fmt(cost)} de pó`,()=>{if(fn()){sfx('chest');toast(title(it)+': '+desc(it),4000)}});b.disabled=S.po+1e-6<cost;return b};
  if(it.r<TOP_R)chips.append(paid(`Subir para ${RAR[it.r+1].name.toLowerCase()}`,raiseCost(it),()=>raise(it.id)));
  if(!it.k||it.r)chips.append(paid(it.k?'Trocar extras':'Trocar atributo',rerollCost(it),()=>reroll(it.id)));
  if(loose(it))chips.append(holdBtn('chip off',`Reciclar: +${fmt1(dustOf(it))} de pó`,()=>{
    recycle([it.id]);picked=null;sfx('metal');
  }));
  return chips;
}
/* recicla de uma vez o que sobra até épico */
function forgeCard(list){
  const c=el('div','evc'),h=el('h2',null,'Pó Estelar');h.append(el('span',null,fmt(S.po+1e-6)));
  const low=list.filter(i=>loose(i)&&i.r<3),sum=low.reduce((a,i)=>a+dustOf(i),0),ids=low.map(i=>i.id);
  const b=holdBtn('big',low.length?`Reciclar ${low.length} ${low.length===1?'solto':'soltos'} até épico (+${fmt1(sum)})`:'Nada solto até épico',()=>{
    const v=recycle(ids);picked=null;sfx('metal');toast(`+${fmt1(v)} de Pó Estelar`,3000);
  });b.disabled=!low.length;
  c.append(h,el('p','note','Recicle o que sobra e use o pó para subir um item escolhido ou trocar o atributo dele.'),b);return c;
}
function drawBag(){
  const who=['me',...S.crew.map(m=>m.i)];
  const sig=JSON.stringify([S.items,who,picked,S.tool,S.mode,S.tidy,S.po]);
  if(sig===bagSig)return;bagSig=sig;
  const box=$('bag'),out=[];
  const spare=S.items.filter(i=>i.on===null).sort((a,b)=>b.r-a.r||a.type.localeCompare(b.type));
  if(!S.items.length)out.push(el('p','note','Nenhum encantamento ainda. Quebre baús perdidos ou derrote chefes para conseguir.'));
  else{
    const two=el('div','two'),n=fusable(S.items.filter(i=>i.on===null)),fb=el('button','big',n?'Fundir tudo':'Nada para fundir',()=>fuseUi(false));fb.disabled=!n;
    const auto=el('button','big',S.tidy?'Organização automática: ligada':'Organização automática: desligada',()=>{S.tidy=!S.tidy;if(S.tidy){tidy();events=events.filter(e=>e.k!=='item')}});
    auto.setAttribute('aria-pressed',String(S.tidy));if(!S.tidy)auto.classList.add('off');
    const goal=el('div','three');for(const k in MODES){const b=el('button','pickm',MODES[k].name,()=>{S.mode=k;equipBest()});b.setAttribute('aria-pressed',String(S.mode===k));goal.append(b)}
    two.append(el('button','big','Equipar os melhores',()=>equipBest()),fb);out.push(el('b',null,'Equipar pensando em'),goal,two,auto,forgeCard(S.items));
    for(const w of who){
      const card=el('div','who'),slots=el('div','slots'),has=worn(w);
      card.append(el('b',null,whoName(w)),slots);
      for(let i=0;i<SLOTS;i++){
        const it=has[i];
        if(!it){slots.append(el('div','it note','Espaço vazio'));continue}
        const b=itemButton(it,'',()=>{picked=picked===it.id?null:it.id});b.setAttribute('aria-pressed',String(picked===it.id));slots.append(b);
        if(picked===it.id)card.append(forge(it,[el('button','chip','Tirar',()=>{it.on=null;picked=null})]));
      }
      out.push(card);
    }
    out.push(el('b',null,`Mochila (${spare.length})`));
    const seen=new Map();
    for(const it of spare){const k=it.type+it.r;seen.has(k)?seen.get(k).push(it):seen.set(k,[it])}
    for(const group of seen.values()){
      const it=group[0],wrap=el('div','bag');
      const b=itemButton(it,group.length>1?` ×${group.length}`:'',()=>{picked=picked===it.id?null:it.id});
      b.setAttribute('aria-pressed',String(picked===it.id));wrap.append(b);
      if(picked===it.id){
        wrap.append(forge(it,who.map(w=>el('button','chip',whoName(w),()=>{equip(it.id,w);picked=null}))));
      }
      out.push(wrap);
    }
    out.push(el('p','note','Toque num item para ver o que dá para fazer: escolher quem usa, tirar, subir, trocar o atributo ou reciclar. A organização automática funde e equipa sozinha a cada item novo. Três da mesma raridade viram um da próxima, mesmo de tipos diferentes. Dois iguais na mesma pessoa rendem 25% a mais, e três rendem 60%. Do mítico para cima, quebram linha e coluna.'));
  }
  box.replaceChildren(...out);
}
const clock=v=>`${Math.floor(v/60)}:${String(Math.floor(v%60)).padStart(2,'0')}`;
let evSig='';
function drawEvents(){
  const m=today(),e=S.ev,free=freeLeft()<=0;
  const sig=JSON.stringify([S.daily,canDaily(),m,e&&[e.id,e.n,e.tier],free]);
  if(sig!==evSig){
    evSig=sig;
    const card=(name,id,hot)=>{const c=el('div','evc'+(hot?' hot':'')),h=el('h2',null,name),t=el('span');if(id)t.id=id;h.append(t);c.append(h);return c};
    const claim=(text,ok,fn)=>{const b=el('button','big',text,()=>{const got=fn();if(got){events=events.filter(x=>x.k!=='item'&&x.k!=='pot');toast('Você ganhou: '+got,5000)}});b.disabled=!ok;return b};
    const goal=(a,b,ok)=>{const g=el('div','goal'+(ok?' ok':''));g.append(el('span',null,a),el('span',null,b));return g};
    const ev=card(e?EVENTS[e.type].name:'Próximo evento','evleft',!!e);
    if(e){
      ev.append(el('p','note',EVENTS[e.type].txt+'.'));
      const bar=el('div','evbar'),f=el('div');f.style.width=Math.min(100,e.n/e.goals[2]*100)+'%';bar.append(f);ev.append(bar);
      e.goals.forEach((g,i)=>ev.append(goal(EV_PRIZES[i],e.tier>i?'Recebido':`${e.n} / ${g}`,e.tier>i)));
    }else ev.append(el('p','note','Eventos duram 8 minutos e dão itens valiosos por quebrar blocos.'));
    const day=card('Login diário',null,canDaily()),grid=el('div','days'),at=S.daily.n%7,passed=!canDaily()&&at===0?7:at;
    DAILY.forEach((d,i)=>{const x=el('div',i<passed?'got':i===at&&canDaily()?'now':'');x.append(el('b',null,'Dia '+(i+1)),d.txt);grid.append(x)});
    day.append(grid,claim(canDaily()?'Receber prêmio de hoje':'Volte amanhã',canDaily(),claimDaily));
    const box=card('Baú grátis','freeleft',free);
    box.append(el('p','note','Um a cada 30 minutos: encantamento, poção e chance de auto clique.'),claim('Abrir baú',free,openFree));
    const mis=card('Missões de hoje',null,MISSIONS.some((_,i)=>canMission(i)));
    MISSIONS.forEach((q,i)=>{
      const got=m.got.includes(i);
      mis.append(goal(q.txt,got?'Recebido':`${Math.min(q.goal,m[q.key])} / ${q.goal}`,got));
      if(!got)mis.append(claim(q.prize,canMission(i),()=>claimMission(i)));
    });
    const y=$('evs').scrollTop;$('evs').replaceChildren(ev,day,box,mis);$('evs').scrollTop=y;
  }
  set($('evleft'),clock(e?e.left:Math.max(0,S.evWait)));
  set($('freeleft'),free?'':clock(freeLeft()));
}
const fusable=a=>RAR.some((_,r)=>r<TOP_R&&a.filter(i=>i.r===r).length>=3);
function fuseUi(gear){const f=fuseAll(gear);events=events.filter(e=>e.k!=='item');if(f){sfx('chest');toast(`${f.n} ${f.n===1?'fusão':'fusões'}. Melhor resultado: ${RAR[f.top].name.toLowerCase()}`,4000)}}
const sigs={};
/* só redesenha a aba quando algo dela muda */
function panel(id,sig,build){const k=JSON.stringify(sig);if(sigs[id]===k)return;sigs[id]=k;const y=$(id).scrollTop;$(id).replaceChildren(...build());$(id).scrollTop=y}
function drawHero(){
  const st=[['Dano',fmt(pDmg())],['Golpes por segundo',fmt1(pHits())],['Crítico',pct(critP())+' ('+fmt1(critX())+'x)'],['Minério',pct(pLoot())],['Dano em chefes',pct(hunter('me'))]];
  panel('hero',[S.gear,st,picked,S.po],()=>{
    const out=[],top=el('div','hero'),c=document.createElement('canvas');c.width=224;c.height=300;
    const g=c.getContext('2d');person(g,112,272,29);
    const box=el('div','stats');for(const[a,b]of st)box.append(el('span','note',a),el('b',null,b));
    top.append(c,box);out.push(top);
    const bag=S.gear.filter(i=>!i.on),n=fusable(bag),two=el('div','two'),fb=el('button','big',n?'Fundir tudo':'Nada para fundir',()=>{fuseUi(true);wearBest()});fb.disabled=!n;
    two.append(el('button','big','Vestir os melhores',wearBest),fb);out.push(two);
    const put=it=>{
      const b=itemButton(it,'',()=>{picked=picked===it.id?null:it.id});b.setAttribute('aria-pressed',String(picked===it.id));out.push(b);
      if(picked===it.id)out.push(forge(it,[el('button','chip',it.on?'Tirar':'Vestir',()=>{wear(it.id);picked=null})]));
    };
    out.push(forgeCard(S.gear));
    for(const k in GEAR){const it=gearOn(k);if(it)put(it);else out.push(el('div','it note',GEAR[k].name+': vazio'))}
    out.push(el('b',null,`Guardados (${bag.length})`));
    bag.sort((a,b)=>b.r-a.r).slice(0,40).forEach(put);
    out.push(el('p','note','Equipamentos caem de chefes e baús. Toque num deles para vestir, tirar, subir ou reciclar. Três da mesma raridade viram um da próxima.'));
    return out;
  });
}
function drawTalents(){
  panel('tal',[S.pts,S.tal],()=>{
    const out=[el('b',null,`${S.pts} ${S.pts===1?'ponto':'pontos'} para gastar`),el('p','note','Cada chefe dá 1 ponto, e cada sistema terminado dá 5. Talentos nunca zeram.')];
    TREE.forEach((b,bi)=>{
      const card=el('div','evc');card.append(el('h2',null,b.name));
      b.nodes.forEach((n,i)=>{
        const l=T(n.id),p=b.nodes[i-1],need=p&&T(p.id)<Math.min(3,p.max),can=canTalent(bi,i);
        const x=el('button','node'+(can?' can':need?' lock':''),null,()=>{if(learn(bi,i))sfx('buy')});x.disabled=!can;
        x.append(el('b',null,n.name),el('span',null,`${l}/${n.max}`),el('small',null,need?`Precisa de ${Math.min(3,p.max)} em ${p.name}`:l>=n.max?n.txt(l):`Próximo: ${n.txt(l+1)}`));card.append(x);
      });
      out.push(card);
    });
    return out;
  });
}
/* desenhos das relíquias numa grade de 40: c círculo, r retângulo, p polígono, a arco */
const ART=[
  [['c','#c9b48a',20,20,13],['a','#7a6440',20,20,13,0,7,2],['r','#7a6440',19,8,2,24],['r','#7a6440',10,14,20,1.5],['r','#7a6440',8,20,24,1.5],['r','#7a6440',10,26,20,1.5]],
  [['c','#d8a53a',20,20,13],['a','#8a5a10',20,20,10,0,7,2],['r','#8a5a10',18,13,4,14]],
  [['r','#8a6a4a',18,6,5,18],['p','#8a6a4a',[18,22,8,34,12,35,21,26]],['p','#8a6a4a',[22,22,32,33,28,35,20,26]],['p','#6a4a30',[18,12,9,9,10,12,18,16]]],
  [['r','#b9bcc8',11,6,2.5,29],['p','#ff4f7b',[13,7,32,10,30,15,33,20,13,20]],['c','#fff',21,13.5,2.5]],
  [['p','#7ff0ff',[20,5,31,16,26,34,14,34,9,16]],['p','#d8fbff',[20,5,24,18,20,30,15,17]]],
  [['p','#dfe0ea',[13,8,23,8,23,22,33,26,33,31,13,31]],['r','#8a8a98',12,31,22,4],['r','#ff7a4f',13,12,10,3]],
  [['c','#5a5a66',20,20,14],['c','#b9bcc8',20,20,7],['r','#2a2a33',18.5,6,3,28],['r','#2a2a33',6,18.5,28,3],['c','#d0603a',20,20,3]],
  [['p','#d0603a',[14,33,10,16,17,6,22,18,20,33]],['p','#ff9a6a',[21,33,23,14,30,11,32,24,28,33]]],
  [['p','#4fa8ff',[20,5,30,22,10,22]],['c','#4fa8ff',20,24,10],['c','#cfe8ff',16.5,23,3]],
  [['c','#ff7a2f',20,20,12],['c','#ffd23f',20,20,8],['c','#fff6d0',16.5,16,3]],
  [['p','#c98a3a',[13,28,15,12,25,12,27,28]],['r','#a86a20',10,27,20,4],['c','#7a4a10',20,33,3],['p','#c98a3a',[25,28,30,37,27,28]]],
  [['r','#6a8a3a',19,20,2.5,16],['c','#ffe04a',20,10,5],['c','#ffe04a',12,16,5],['c','#ffe04a',28,16,5],['c','#ffb21e',20,16,5]],
  [['p','#bff4ff',[20,34,7,17,13,8,27,8,33,17]],['p','#fff',[20,34,14,17,26,17]]],
  [['p','#4f7ae0',[20,33,6,18,10,10,20,7,30,10,34,18]],['p','#8ab0ff',[20,33,14,9,17,8]],['p','#8ab0ff',[20,33,26,9,23,8]]],
  [['c','#9ae8ff',14.5,15,7.5],['c','#9ae8ff',25.5,15,7.5],['p','#9ae8ff',[7.5,18,32.5,18,20,34]],['c','#fff',13,13,2.5]],
  [['a','#e0c080',20,26,15,3.6,5.8,6],['a','#fff0c8',20,26,11,3.7,5.7,2]],
  [['p','#ffe8a0',[11,8,29,8,20,20]],['p','#e0b060',[20,20,29,32,11,32]],['r','#8a5a2c',9,5,22,3],['r','#8a5a2c',9,32,22,3]],
  [['c','#cfd2de',20,20,11],['c','#9a9db0',16,17,3],['c','#9a9db0',24,24,2.5],['a','#e0c080',20,20,16,.3,2.4,2]],
  [['p','#d08060',[4,20,20,9,36,20,20,31]],['c','#fff0d8',20,20,7],['c','#8a2a18',20,20,4]],
  [['r','#bff4ff66',13,12,14,22],['r','#8a6a4a',15,7,10,5],['p','#ffe04a',[21,14,15,24,20,24,17,32,26,21,21,21]]],
  [['c','#ff8ad8',20,20,12],['c','#ffd0f0',20,20,7],['c','#fff',20,20,3],['a','#c48cff',20,20,16,0,7,1.5]]];
function relicArt(g,i,got){
  g.scale(2.2,2.2);
  if(!got){g.fillStyle='#5a5066';g.font='700 26px sans-serif';g.textAlign='center';g.fillText('?',20,30);return}
  for(const[k,c,...v]of ART[i]){
    g.fillStyle=g.strokeStyle=c;g.beginPath();
    if(k==='c'){g.arc(v[0],v[1],v[2],0,7);g.fill()}else if(k==='r')g.fillRect(...v);
    else if(k==='a'){g.lineWidth=v[5];g.arc(v[0],v[1],v[2],v[3],v[4]);g.stroke()}
    else{for(let j=0;j<v[0].length;j+=2)g.lineTo(v[0][j],v[0][j+1]);g.fill()}
  }
}
const LORE=[
  'Bia jura que ele piscou.','De um lado, um rei. Do outro, o rosto do Zé.','Está seca há milhões de anos e ainda cresce à noite.',
  'Ninguém lembra que país era. A mancha é de café.','Reflete um céu que não é o de hoje.','Número 44. Tonhão calça 44 e não quer falar disso.',
  'Ainda tenta andar para o norte.','Tem gosto de prego, segundo a Lurdes.','A última de um oceano inteiro. Não beba.',
  'Quente por fora, fria por dentro.','Toca sozinho dez minutos antes de cada chefe.','Cheira mal, mas a Rosa guardou uma no capacete.',
  'Caiu do céu. Lá, isso é só mau tempo.','Encoste no ouvido: dá para ouvir a nossa broca.','Bate uma vez por ano. Ontem bateu duas.',
  'Falta só o resto.','A areia sobe quando ninguém olha.','Tem crateras. Em uma delas, uma bandeirinha.',
  'Ele sabe em que coluna você está.','O rótulo diz: agite antes de abrir. Não agite.','As iniciais gravadas são as suas.'];
const SAVE_TAG='MINA2:';
/* soma de verificação: acusa código cortado ou alterado por engano */
function checksum(t){let h=2166136261;for(let i=0;i<t.length;i++)h=Math.imul(h^t.charCodeAt(i),16777619);return(h>>>0).toString(36)}
const packSave=()=>{const b=btoa(unescape(encodeURIComponent(JSON.stringify(S))));return SAVE_TAG+checksum(b)+':'+b};
function readSave(v){
  try{
    let b;
    if(v.startsWith(SAVE_TAG)){const[,sum,body]=v.split(':');if(checksum(body)!==sum)return'O código veio incompleto. Copie de novo, inteiro';b=body}
    else if(v.startsWith('MINA1:'))b=v.slice(6);else return'Isso não é um código do jogo';
    const d=JSON.parse(decodeURIComponent(escape(atob(b))));
    if((d.bal||0)>11)return'Este código é de uma versão mais nova do jogo';
    if(d.v!==3||!d.lv||!Array.isArray(d.dep)||d.dep.length!==COLS||!(d.money>=0)||!PLANETS[d.planet]||!TOOLS[d.tool])return'O código está danificado';
    return d;
  }catch(e){return'O código está danificado'}
}
const ago=t=>{const m=Math.max(0,Math.floor((Date.now()-t)/60e3));return m<1?'Agora há pouco':m<60?`Há ${m} min`:m<1440?`Há ${Math.floor(m/60)} h`:`Há ${Math.floor(m/1440)} ${m<2880?'dia':'dias'}`};
/* força as abas a se redesenharem quando o formato muda */
function redraw(){for(const k in sigs)delete sigs[k];bagSig=evSig=''}
const backup=()=>{try{return JSON.parse(localStorage.getItem(KEY+'-antes'))}catch(e){return null}};
function swapSave(d){
  F=null;trip=null;gold=null;events=[];bombs=[];mets=[];refined=null;held=null;
  load(d);cam=toolRow();px=toolX();S.t=Date.now();lastTier=null;for(const k in sigs)delete sigs[k];bagSig=evSig='';applyOpts();muteIcon();ui();save();toast('Save carregado',3000);
}
function drawCollection(){
  panel('col',[S.gal,S.via,S.rule,S.rel,S.relNow,S.planet],()=>{
    const y=system(S.gal),gal=el('div','evc');
    gal.append(el('h2',null,y.name),el('p','note',S.gal?`Sistema ${S.gal+1}. Bônus permanente: ${fmt1(Math.pow(GAL,S.gal))}x de dano e de minério.`:'Escave os 7 planetas para viajar a outro sistema com 1,5x de dano e de minério.'));
    if(S.rule){const r=el('p',null,`${RULES[S.rule].name}: ${RULES[S.rule].txt}.`);r.style.color=RULES[S.rule].c;gal.append(r)}
    const rel=el('div','evc'),grid=el('div','bag');
    rel.append(el('h2',null,`Relíquias: ${relicCount()} de 21`),el('p','note',`Cada nível dá 8% para sempre. Hoje: ${pct(relicBonus(0)-1)} de dano, ${pct(relicBonus(1)-1)} de minério, ${pct(relicBonus(2)-1)} de velocidade.`),el('p',null,museum()?`O museu rende $ ${fmt(museumRate())} por segundo e minério de cada planeta. Repetida vira nível.`:'Relíquias no museu rendem dinheiro o tempo todo.'));
    RELICS.forEach((n,i)=>{
      const got=S.rel[i],d=el('div','relrow'+(got?'':' no')),c=document.createElement('canvas');c.width=c.height=88;relicArt(c.getContext('2d'),i,got);
      d.append(c,el('b',null,got?`${n} · nível ${got}`:`Escondida em: ${world(Math.floor(i/3)).name}`),el('small',null,got?LORE[i]:'Ainda enterrada'));grid.append(d);
    });rel.append(grid);
    return[gal,rel];
  });
}
function drawAchs(){
  panel('ach',[S.ach,S.x.tier,Object.keys(FEATS).map(k=>[Math.floor(Math.min(1e9,FEATS[k].v())),canFeat(k)]),ACHS.map(a=>Math.min(a[2],a[3]()))],()=>{
    const ach=el('div','evc');ach.append(el('h2',null,`Conquistas: ${S.ach.length} de ${ACHS.length}`),el('p','note','Cada uma vale 1 ponto de talento e 1 auto clique.'));
    ACHS.map((a,i)=>i).sort((a,b)=>canAch(b)-canAch(a)||S.ach.includes(a)-S.ach.includes(b)).forEach(i=>{
      const a=ACHS[i],got=S.ach.includes(i),g=el('div','goal'+(got?' ok':''));
      g.append(el('span',null,`${a[0]}: ${a[1].toLowerCase()}`),el('span',null,got?'Feita':`${fmt(Math.min(a[2],a[3]()))} / ${fmt(a[2])}`));ach.append(g);
      if(canAch(i))ach.append(el('button','big','Receber: '+a[0],()=>{const w=claimAch(i);if(w){sfx('chest');events=events.filter(e=>e.k!=='pot');toast('Você ganhou '+w,4000)}}));
    });
    return[featCard(),ach];
  });
}
let skillSig='';
function skillsUi(){
  const sig=S.crew.map(m=>m.i).join();
  if(sig!==skillSig){
    skillSig=sig;
    $('skills').replaceChildren(...S.crew.map((m,i)=>{const k=CREW[m.i],b=document.createElement('button');b.type='button';b.style.borderColor=b.style.color=k.color;b.title=`${k.skill}: ${k.txt}`;b.setAttribute('aria-label',`${k.name}, ${b.title}`);b.append(k.name.slice(0,2),document.createElement('i'));b.addEventListener('click',()=>cast(S.crew[i]));return b}));
  }
  $('skills').hidden=S.arrived&&!F;$('skills').style.display=$('skills').hidden?'none':'';
  S.crew.forEach((m,i)=>{const b=$('skills').children[i];set(b.lastChild,m.cd>0?String(Math.ceil(m.cd)):'');b.lastChild.style.setProperty('--k',1-m.cd/CREW[m.i].cd);b.classList.toggle('on',m.act>0)});
}
const potIcon=id=>id==='bomba'
  ?'<svg viewBox="0 0 26 30" aria-hidden="true"><circle cx="12" cy="18" r="10" fill="#4a4453"/><circle cx="9" cy="14" r="3" fill="#8c8793"/><path d="M17 9l4-5" stroke="#c98a4e" stroke-width="3"/><circle cx="22" cy="3" r="3" fill="#ffb21e"/></svg>'
  :`<svg viewBox="0 0 26 30" aria-hidden="true"><path d="M9 3h8v8l7 12q2 6-4 6H6q-6 0-4-6L9 11z" fill="#dfe8ff55" stroke="#f3ecdf" stroke-width="1.5"/><path d="M6 18h14l3 6q1 3-3 3H6q-4 0-3-3z" fill="${POTS[id].c}"/><path d="M8 1h10v4H8z" fill="#c98a4e"/></svg>`;
const potBtns=Object.keys(POTS).map((id,i)=>{
  const b=document.createElement('button');b.type='button';
  b.innerHTML=potIcon(id)+'<b></b><small></small>';b.lastChild.textContent=POTS[id].txt;
  b.addEventListener('click',()=>drink(id));$('potions').append(b);
  return{id,b,name:b.querySelector('b')};
});
$('pouch').addEventListener('click',()=>{const o=$('potions').hidden;$('potions').hidden=!o;$('pouch').setAttribute('aria-expanded',String(o))});
let buffSig='';
const FLAME='<svg viewBox="0 0 26 30" aria-hidden="true"><path d="M13 1c2 7 9 9 9 17a9 10 0 0 1-18 0c0-5 3-6 4-10 2 1 3 3 3 5 2-3 3-7 2-12z" fill="#ff7a2f"/><path d="M13 14c1 4 4 5 4 9a4 5 0 0 1-8 0c0-4 3-5 4-9z" fill="#ffd23f"/></svg>';
function pouchUi(){
  let sum=0;
  for(const p of potBtns){const n=S.pots[p.id]||0;sum+=n;set(p.name,`${POTS[p.id].short} ×${n}`);p.b.disabled=!n}
  set($('potn'),String(sum));
  const on=Object.keys(S.buffs);if(S.fever.t>0)on.unshift('febre');const sig=on.join();
  if(sig!==buffSig){buffSig=sig;$('buffs').innerHTML=on.map(id=>`<span>${id==='febre'?FLAME:potIcon(id)}<i style="font-style:normal"></i></span>`).join('')}
  on.forEach((id,i)=>set($('buffs').children[i].lastChild,id==='febre'?`Febre ${Math.ceil(S.fever.t)} s`:Math.ceil(S.buffs[id])+' s'));
}

const times=v=>'× '+(v<1000?String(+v.toFixed(2)).replace('.',','):fmt(v));
function drawDps(){
  if($('dps').hidden)return;
  const d=dpsParts(),out=[],row=(a,b,cls)=>out.push(el('span',cls,a),el('b',cls,b));
  out.push(el('h2',null,'Você'));
  d.me.forEach(([n,v],i)=>{if(!i)row(n,fmt(v));else if(Math.abs(v-1)>1e-9)row(n,times(v))});
  row(d.auto?'Seu dano por segundo':'Seu dano por clique',fmt(d.mine),'sum');
  if(d.crew.length){out.push(el('h2',null,'Equipe'));d.crew.forEach(([n,v])=>row(n,fmt(v)));if(d.auto)row('Total por segundo',fmt(d.total),'sum')}
  /* o botão continua o mesmo entre atualizações para o toque não se perder */
  const old=$('dps').lastElementChild,b=old&&old.tagName==='BUTTON'?old:Object.assign(document.createElement('button'),{type:'button',className:'big',textContent:'Fechar',onclick:()=>openDps(false)});
  $('dps').replaceChildren(...out,b);
}
function openDps(on){$('dps').hidden=!on;$('dpsb').setAttribute('aria-expanded',String(on));drawDps()}
$('dpsb').addEventListener('click',()=>openDps($('dps').hidden));
$('rule').addEventListener('click',()=>toast(RULES[S.rule].txt,5000));
/* fim do sistema: um botão por destino */
let routeSig='';
function drawRoutes(show){
  $('routes').hidden=!show;if(!show){routeSig='';return}
  const r=routes(),sig=r.join()+S.gal;if(sig===routeSig)return;routeSig=sig;
  $('routes').replaceChildren(...r.map((id,i)=>{
    const u=RULES[id],b=document.createElement('button'),t=el('i',null,' · '+u.name),n=el('b',null,system(S.gal+1,i).name);n.append(t);b.type='button';b.style.borderColor=t.style.color=u.c;
    b.append(el('small',null,u.risk?'Rota de risco':'Rota de fartura'),n,el('small',null,u.txt+'.'));
    b.addEventListener('click',()=>depart(i));return b;
  }));
}
function ui(){
  pouchUi();
  panels();skillsUi();hotUi();
  const skin=S.tool+':'+tier();
  if(lastTier!==null&&lastTier!==skin)toast(`Nova aparência: ${SKINS[S.tool][tier()]}`);
  lastTier=skin;
  $('mine').classList.toggle('fighting',!!F);
  $('fight').hidden=!S.queue.length||!!F||S.arrived;
  if(S.queue.length)set($('fight'),`Enfrentar ${bossName(S.queue[0].k)}${S.queue.length>1?` (+${S.queue.length-1})`:''}`);
  const p=P(),t=tool(),n=TOOLS[S.tool+1],r=toolRow(),c=span().find(x=>S.dep[x]===r)??S.pos,full=done(c),sp=full?0:special(c,r),end=S.planet===PLANETS.length-1;
  set($('money'),'$ '+fmt(S.money));
  set($('rate'),t.auto||S.crew.length?'$ '+fmt(income())+' por segundo':'Toque na terra para cavar');
  {const d=hits()?null:pDmg();set($('dpsb'),d?`${fmt(d)} de dano/clique`:`${fmt(dpsParts().total)} de dano/s`)}
  drawDps();
  $('rule').hidden=!S.rule;if(S.rule){set($('rule'),RULES[S.rule].name);$('rule').style.color=RULES[S.rule].c}
  set($('depth'),km(r)+' km');
  set($('layer'),`${p.name}: ${percent()}% escavado`);
  if(!F)set($('blockname'),full?'Coluna terminada':sp?`${SPECIALS[sp].name} (vale ${SPECIALS[sp].x}x)`:layerAt(r)[0]);
  if(!F)set($('hptext'),full?'':fmt(Math.ceil(Math.max(0,S.hp[c])))+' de resistência');
  if(F){set($('blockname'),bossName(F.k));set($('hptext'),F.phase==='fight'?`${fmt(Math.max(0,F.hp))} de vida · ${Math.ceil(Math.max(0,F.time))} s`:F.phase==='rise'?'Prepare-se':F.phase==='die'?'Derrotado':'Fugiu')}
  else $('hpfill').style.width=(full?0:Math.max(0,S.hp[c]/maxHp(r)*100))+'%';
  shopUi();
  set($('tname'),SKINS[S.tool][tier()]+(TIERS[tier()+1]?` · nova aparência na força ${TIERS[tier()+1]}`:' · aparência máxima'));
  const tlock=n&&S.planet<(n.planet||0);
  set($('tnext'),!n?'Você tem a maior máquina de todas.':tlock?`Próxima: ${n.name}, à venda ${em(world(n.planet).name)}.`:`Próxima: ${n.name}. ${n.info}.`);
  $('tbtn').hidden=!n||tlock;
  if(n){set($('tbtn'),`Comprar ${n.name.toLowerCase()} por $ ${fmt(price(n))}`);$('tbtn').disabled=S.money<price(n)}
  const who=CREW[S.crew.length];
  set($('cname'),`Equipe: ${S.crew.length} de ${CREW.length}`);
  if($('names').childElementCount!==S.crew.length){
    $('names').replaceChildren(...S.crew.map(m=>{const k=CREW[m.i],d=el('div','evc'),h=el('b',null,k.name);h.style.color=k.color;d.append(h,el('span','note',`${k.info}. ${k.skill}: ${k.txt}.`));return d}));
  }
  const locked=who&&S.planet<who.planet;
  set($('cnext'),!who?'Equipe completa.':locked?`${who.name} espera você ${em(world(who.planet).name)}.`:S.tool?`${who.name}: ${who.info}. ${who.skill}: ${who.txt}.`:'Compre a picareta para poder contratar.');
  $('cbtn').hidden=!who||!S.tool||locked;
  if(who){set($('cbtn'),`Contratar ${who.name} por $ ${fmt(price(who))}`);$('cbtn').disabled=S.money<price(who)}
  $('left').hidden=$('right').hidden=S.arrived||!!F;
  $('arrive').hidden=!S.arrived||!!F;
  if(S.arrived){
    $('abtn2').hidden=!S.queue.length;set($('abtn2'),S.queue.length?`Antes, enfrentar ${bossName(S.queue[0].k)}`:'');
    drawRoutes(end);$('abtn').hidden=end;
    set($('atitle'),end?`${system(S.gal).name} concluído!`:'100% escavado!');
    set($('atext'),end?`Dinheiro, ferramentas, melhorias e equipe recomeçam. Itens, bolsa, talentos e relíquias vão junto, com mais 1,5x de dano e minério e 5 pontos de talento.`:`Não sobrou nada ${em(p.name)}. Ferramentas, equipe e melhorias vão junto.`);
    if(!end)set($('abtn'),'Viajar para '+world(S.planet+1).to);
  }
}

/* ---------- controles ---------- */
cv.addEventListener('pointerdown',e=>{
  e.preventDefault();
  if(trip){trip.t=trip.len;return}
  if(F){if(!rescue(e.offsetX,e.offsetY)){tapBoss(e.offsetX,e.offsetY);clickRock()}return}
  if(tapGold(e.offsetX,e.offsetY)||tapWorld(e.offsetX,e.offsetY)){ui();return}
  const c=Math.round((e.offsetX-W/2)/cell())+3;
  /* clicar em outra coluna leva a ferramenta até lá */
  if(c>=0&&c<COLS&&!span().includes(c)){if(!S.arrived&&move(c))ui();return}
  if(!press())clickRock();
});
cv.addEventListener('pointermove',e=>{if(e.buttons)drag(Math.round((e.offsetX-W/2)/cell())+3);if(e.buttons&&S.x.pile.n>=1&&!F&&!held){const[a,b]=pileAt();if(near(e.offsetX,e.offsetY,a,b,cell()*.5))takePile(6)}});
addEventListener('keyup',e=>{if(e.key===' ')release()});
addEventListener('keydown',e=>{
  if(e.target.tagName==='TEXTAREA'||e.target.tagName==='INPUT'||e.ctrlKey||e.metaKey||!$('modal').hidden||G)return;
  const k=e.key.toLowerCase();
  if(k==='arrowleft'||k==='a'){e.preventDefault();steer(-1)}
  else if(k==='arrowright'||k==='d'){e.preventDefault();steer(1)}
  else if(e.repeat)return;
  /* 1 a 5 habilidades, Shift+1 a 7 poções, Q pet, E calamidade, Z a M equipe */
  else if(e.shiftKey&&/^Digit[1-7]$/.test(e.code))drink(potBtns[e.code[5]-1].id);
  else if(k>='1'&&k<='5'&&k.length===1)castAb(k-1);
  else if(k==='q')castPet();
  else if(k==='e')calmDown();
  else if(k.length===1&&'zxcvbnm'.includes(k)&&S.crew['zxcvbnm'.indexOf(k)])cast(S.crew['zxcvbnm'.indexOf(k)]);
  else if((k===' '||k==='enter')&&e.target.tagName!=='BUTTON'){e.preventDefault();if(k!==' '||!press())clickRock()}
});
$('fight').addEventListener('click',startFight);
$('abtn2').addEventListener('click',startFight);
$('left').addEventListener('click',()=>steer(-1));
$('right').addEventListener('click',()=>steer(1));
$('cbtn').addEventListener('click',()=>{const who=CREW[S.crew.length];if(hire()){sfx('buy');ui();save();toast(`${who.name} entrou na equipe`)}});
document.querySelectorAll('.qty button').forEach(b=>b.addEventListener('click',()=>{
  qty=+b.dataset.q||b.dataset.q;
  document.querySelectorAll('.qty button').forEach(o=>o.setAttribute('aria-pressed',String(o===b)));ui();
}));
$('tbtn').addEventListener('click',()=>{if(evolve()){sfx('buy');ui();save();toast(`Agora você tem: ${tool().name}`)}});
$('abtn').addEventListener('click',()=>depart(0));
function depart(i){
  if(!S.arrived||trip)return;
  parts=[];texts=[];beams=[];balls=[];booms=[];gold=null;bombs=[];mets=[];held=null;
  const from=P(),n=COLS*from.len,run=closeRun();
  if(!travel())ascend(i);
  lastTier=null;cam=0;
  trip={t:0,len:.28,from,to:P(),lines:[`${from.name}: ${n.toLocaleString('pt-BR')} blocos${run.ok?' em '+mmss(run.t):''}`,run.best?'Novo recorde neste planeta!':run.old?`Seu recorde aqui: ${mmss(run.old)}`:'']};
  sfx('fly');
  ui();save();
}
/* ---------- laço ---------- */
function step(dt){
  if(active('auto')){autoAcc+=dt;let n=0;while(autoAcc>=.125&&n<10){autoAcc-=.125;n++;clickRock(true)}}
  tickBuffs(dt);tickSkills(dt);if(F||!S.arrived)tickFever(dt);
  if(S.fever.t>0!==wasHot){wasHot=!wasHot;if(wasHot)feverStart();else ambient()}
  tickRun(dt);stepWorld(dt);
  if(!F&&!S.arrived){tickEvent(dt);tickGold(dt)}
  if(F){stepFight(dt);return}
  if(spawnBosses()){
    if(!document.hidden&&!S.arrived&&S.queue.length===1&&performance.now()>5000&&!G){startFight()}
    else toast('Um chefe apareceu!');
  }
  drain();
  if(S.arrived)return;
  if(skin('tnt'))tickTnt(dt);else if(hits()){
    acc+=dt;
    let n=0;
    while(acc>=1/pHits()&&n<30){acc-=1/pHits();n++;playerHit().forEach(g=>burst(g));follow()}
  }
  for(const m of S.crew){
    m.acc=(m.acc||0)+dt*crewRush(false);
    let n=0;
    while(m.acc>=1/cHits(m)&&n<30){m.acc-=1/cHits(m);n++;burst(crewHit(m),CREW[m.i].name);follow()}
  }
  drain();
}
function start(data){
  load(data);resize();cam=toolRow();px=toolX();away();applyOpts();muteIcon();ui();if(away0)awayCard();
  new ResizeObserver(resize).observe(cv);
  let last=performance.now(),uiT=0,saveT=0,ambT=0;
  (function frame(now){
    if(S.opts.fps30&&now-last>=0&&now-last<31){requestAnimationFrame(frame);return}
    const dt=Math.max(0,(now-last)/1000);last=now;
    if(dt>30){away()}else if(!trip)step(Math.min(dt,1));
    S.t=Date.now();
    if(G)arcadeFrame(Math.min(dt,.05));else if(trip)drawTrip(Math.min(dt,.05));else if(freeze>0)freeze-=dt;else draw(Math.min(dt,.05));
    if(!trip&&!G&&refined){const r=refined;refined=null;if(S.opts.ref!==false&&$('modal').hidden)refineCard(r);else toast(`Refinador: ${r.bars} ${r.bars===1?'barra':'barras'}`,2500)}
    if((ambT+=dt)>.5){ambT=0;ambient()}
    if((uiT+=dt)>.12){uiT=0;ui()}
    if((saveT+=dt)>5){saveT=0;save()}
    requestAnimationFrame(frame);
  })(last);
  addEventListener('pagehide',save);
  document.addEventListener('visibilitychange',()=>{ambient();if(document.hidden)save()});
}

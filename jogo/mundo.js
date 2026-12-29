/* ---------- tela do mundo vivo: calamidade, coleta, armas, pets, trajes e os painéis novos ---------- */
let held=null,bombs=[],mets=[],rings=[],metT=3,tntT=0,oddity=0,markSeen='';
const near=(x,y,a,b,r)=>Math.hypot(x-a,y-b)<r;

/* ---------- toque e teclado das armas ---------- */
/* devolve true quando a arma cuida do clique sozinha */
function press(){
  if(F||S.arrived||skin('tnt'))return false;
  if(S.x.w==='martelo'){held={t:0,k:'martelo'};return true}
  if(S.x.w==='serra')held={t:0,k:'serra'};
  return false;
}
function release(){
  const h=held;held=null;if(!h||h.k!=='martelo'||F||S.arrived)return;
  const k=Math.min(1,h.t/.9);if(k<.25){clickRock();return}
  warm();swing=1;shake=calm?0:4+8*k;punch(20+20*k,10*k);sfx('w_martelo');hammer(k).forEach(g=>burst(g));follow();
}
function drag(c){if(held&&held.k==='serra'&&c>=0&&c<COLS&&!span().includes(c)&&move(c))ui()}
function tickHold(dt){
  if(!held)return;held.t+=dt;
  if(held.k==='serra'&&held.t>.18&&!F&&!S.arrived){swing=1;const g=saw(S.pos,dt);if(g)burst(g);if(!sawHot){sfx('w_serra');if(Math.random()<.5)spark({x:px+(Math.random()-.5)*cell()*.6,y:rowY(toolRow()),vx:(Math.random()-.5)*260,vy:-140*Math.random(),life:.5,c:'#ffb070',z:3})}follow()}
}
/* dinamite: o arco obedece à gravidade do planeta */
function throwTnt(k){if(bombs.length<12)bombs.push({t:0,T:Math.max(.25,Math.min(1.1,.62/Math.sqrt(GRAV[S.planet]))),k,c:S.pos,s:Math.random()<.5?-1:1})}
function tickTnt(dt){if((tntT+=dt)>=1){tntT%=1;throwTnt(1)}}
function tickBombs(dt){
  for(const b of bombs)if((b.t+=dt)>=b.T){
    b.dead=true;sfx('boom');punch(40,9);if(!calm)shake=14;
    if(F){if(F.phase==='fight')hurtBoss('me',tntPower()*3.5*b.k,false,px)}
    else if(!S.arrived&&!done(b.c)){burst(tntBlast(b.c,b.k));follow()}
    if(!calm)for(let i=0;i<10;i++)spark({x:colX(b.c),y:rowY(S.dep[b.c]),vx:(Math.random()-.5)*300,vy:-Math.random()*260,life:1,c:i%2?'#ff7a2f':'#6a6470'});
  }
  bombs=bombs.filter(b=>!b.dead);
}

/* ---------- toques no mundo: meteoros, ajudante caído, minério no chão e anomalia ---------- */
const pileAt=()=>[colX(S.pos+(S.pos>2?-1:1)*1),rowY(Math.min(P().len,S.dep[Math.max(0,Math.min(6,S.pos+(S.pos>2?-1:1)))]))];
function takePile(n=8){const v=sweep(n,1.1);if(!v)return false;sfx('metal');const[x,y]=pileAt();texts.push({x,y:y-20,life:1,t:'+$ '+fmt(v),c:'#34d399'});return true}
function tapWorld(x,y){
  const m=mets.find(m=>near(x,y,m.x,m.y,34));
  if(m){
    m.t=99;sfx('chest');S.x.ess+=1;rollTnt(5);const f=fichas(1),q=quickGoal();if(q&&(q.n+=3)>=QGOAL&&!q.got){q.got=true;addItem(2);fichas(15);toast('Meta do evento: encantamento épico e 15 fichas',5000)}
    texts.push({x,y,life:1.4,t:`+1 essência, +${f} ficha${f>1?'s':''}`,c:'#7ff0ff'});for(let i=0;i<14;i++)spark({x,y,vx:(Math.random()-.5)*300,vy:-Math.random()*240,life:.9,c:'#7ff0ff'});return true;
  }
  const s=cell();
  for(const m of S.crew)if(m.out>0&&near(x,y,colX(m.col),rowY(S.dep[m.col])-s*.4,s*.6)){wake(m);sfx('buy');toast(`${CREW[m.i].name} acordou`,1200);return true}
  if(S.x.pile.n>=1){const[a,b]=pileAt();if(near(x,y,a,b-s*.15,s*.45))return takePile()}
  if(S.planet===4&&!S.x.fossil){const o=oddAt();if(o&&near(x,y,o[0],o[1],s*.6)){
    if(++oddity>=7){S.x.fossil=1;S.x.frag+=5;S.x.title=S.x.title||'Ouvinte do Abismo';sfx('win');toast('A estrutura respondeu. +5 Fragmentos e o título Ouvinte do Abismo',7000)}
    else{sfx('crystal');toast('Algo pulsa lá dentro… '+'•'.repeat(oddity),1200)}return true}}
  return false;
}
const oddAt=()=>{const r=Math.floor(P().len*.85);return Math.max(...S.dep)>r+1?[colX(3),rowY(r)+cell()*.5]:null};

/* ---------- marcos silenciosos no fundo ---------- */
const LOGS=[
  ['Um peixe de pedra. Não havia mar aqui.','Cápsula 01: "o elevador parou de responder".','Alguém já esteve no centro.'],
  ['Pegadas para baixo. Nenhuma para cima.','Cápsula 07: "o silêncio tem um ritmo".','Um corredor reto demais.'],
  ['Um osso do tamanho de um trem.','Cápsula 12: "a areia sabe o caminho".','Portas sem maçaneta.'],
  ['Conchas fundidas em vidro.','Cápsula 19: "está quente, e mesmo assim cresce".','Um relógio de sombra, sem sol.'],
  ['Uma nadadeira presa no gelo.','Cápsula 23: "eles cavam de volta".','A estrutura pulsa a cada sete.'],
  ['Um anel dentro do anel.','Cápsula 31: "não conte as luas".','Escadas do tamanho errado.'],
  ['Algo enorme dormiu aqui.','Cápsula 44: "se ler isto, já passou do fim".','Sua própria silhueta, em pedra.']];
const MARK_AT=[.2,.5,.85];
function drawMarks(s){
  if(S.arrived)return;const L=P().len;
  MARK_AT.forEach((f,i)=>{
    const r=Math.floor(L*f),y=rowY(r)+s*.5,x=colX(3);if(y<-s*3||y>H+s*3)return;
    cx.save();cx.translate(x,y);cx.globalAlpha=.5;cx.lineCap='round';
    if(i===0){cx.strokeStyle='#d8ccb0';cx.lineWidth=s*.1;cx.beginPath();cx.moveTo(-s*2.4,s*.2);cx.quadraticCurveTo(0,-s*.5,s*2,0);cx.stroke();cx.lineWidth=s*.06;for(let k=-4;k<5;k++){cx.beginPath();cx.moveTo(k*s*.42,-s*.1);cx.quadraticCurveTo(k*s*.42+s*.2,s*.5,k*s*.42-s*.05,s*.95);cx.stroke()}cx.fillStyle='#d8ccb0';cx.beginPath();cx.ellipse(s*2.4,0,s*.6,s*.4,0,0,7);cx.fill()}
    else if(i===1){cx.fillStyle='#7a869a';cx.beginPath();cx.roundRect(-s*1.1,-s*.5,s*2.2,s,s*.45);cx.fill();cx.fillStyle='#1a2230';cx.fillRect(-s*.5,-s*.28,s,s*.5);cx.fillStyle='#34d399';cx.fillRect(-s*.4,-s*.18,s*.5,s*.06);cx.fillRect(-s*.4,0,s*.3,s*.06)}
    else{const c=S.planet===4?'#7ff0ff':'#a89ac8',p=S.planet===4&&!calm?.35+.25*Math.sin(performance.now()/420):.35;cx.strokeStyle=c;cx.lineWidth=s*.07;for(let k=0;k<4;k++){cx.globalAlpha=p;cx.beginPath();cx.moveTo(-s*(2.6-k*.55),s*.9);cx.lineTo(-s*(1.5-k*.35),-s*(.9-k*.2));cx.lineTo(s*(1.5-k*.35),-s*(.9-k*.2));cx.lineTo(s*(2.6-k*.55),s*.9);cx.stroke()}
      if(S.planet===4){cx.globalAlpha=.9;cx.fillStyle=S.x.fossil?'#ffe08a':c;cx.beginPath();cx.arc(0,0,s*(.16+.03*oddity),0,7);cx.fill()}}
    cx.restore();
    const id=S.seed+'.'+S.planet+'.'+i;
    if(toolRow()>r+1&&toolRow()<r+4&&!markSeen.includes(id)){markSeen+=id+' ';toast(LOGS[S.planet][i],4500)}
  });
}

/* ---------- pets, traje, arma e efeitos na mina ---------- */
function petArt(g,k,x,y,u,bob=0){
  const p=PETS[k],st=petStage(k),z=u*(1+.18*(st-1));y-=bob;g.save();g.translate(x,y);
  if(st>2){g.fillStyle=p.c+'33';g.beginPath();g.arc(0,-z*2,z*3.6,0,7);g.fill()}
  g.fillStyle=p.c;const e=(a,b,r1,r2)=>{g.beginPath();g.ellipse(a*z,b*z,r1*z,r2*z,0,0,7);g.fill()};
  if(k==='toupeira'){e(0,-1.5,2,1.5);g.fillStyle='#e8c8a8';e(1.8,-1.4,.6,.5);g.fillStyle='#fff';g.fillRect(-1.8*z,-.5*z,.8*z,.5*z);g.fillRect(.6*z,-.5*z,.8*z,.5*z)}
  else if(k==='sonda'){e(0,-3,1.7,1.3);g.fillStyle='#38bdf8';e(0,-3,.7,.7);g.fillStyle='#aab2c8';g.fillRect(-3*z,-3.2*z,1.2*z,.4*z);g.fillRect(1.8*z,-3.2*z,1.2*z,.4*z)}
  else if(k==='escorpiao'){e(0,-1,2,.9);g.strokeStyle=p.c;g.lineWidth=z*.5;g.beginPath();g.moveTo(-1.8*z,-1.2*z);g.quadraticCurveTo(-3*z,-4*z,-.6*z,-3.8*z);g.stroke();g.fillStyle='#ffe04a';e(-.4,-3.8,.45,.4)}
  else if(k==='magma'){g.fillRect(-1.6*z,-3.4*z,3.2*z,2.6*z);g.fillStyle='#5a2a1a';g.fillRect(-1.4*z,-.8*z,1*z,.8*z);g.fillRect(.4*z,-.8*z,1*z,.8*z);g.fillStyle='#ffd23f';g.fillRect(-1*z,-2.8*z,.6*z,.5*z);g.fillRect(.4*z,-2.8*z,.6*z,.5*z)}
  else if(k==='polvo'){e(0,-2.8,1.7,1.6);g.strokeStyle=p.c;g.lineWidth=z*.5;for(let i=-2;i<3;i++){g.beginPath();g.moveTo(i*.6*z,-1.6*z);g.lineTo(i*.9*z,0);g.stroke()}}
  else if(k==='baleia'){e(0,-2.2,2.6,1.5);g.beginPath();g.moveTo(-2.3*z,-2.2*z);g.lineTo(-4*z,-3.6*z);g.lineTo(-3.8*z,-1.2*z);g.fill();g.fillStyle='#fff8';e(.6,-1.4,1.6,.5)}
  else{e(0,-2.4,1.3,1.3);g.globalAlpha=.5;g.beginPath();g.moveTo(-.6*z,-3.4*z);g.lineTo(-4.6*z,-4.4*z);g.lineTo(-.8*z,-1.4*z);g.fill();g.globalAlpha=1}
  g.fillStyle='#1d1420';if(k!=='magma'&&k!=='sonda')e(.8,-2.3,.28,.32);
  const a=S.x.fx.pet;if(a==='coroa'){g.fillStyle='#ffd23f';g.beginPath();for(const[i,j]of[[-1,-4],[-1,-5.4],[-.5,-4.7],[0,-5.6],[.5,-4.7],[1,-5.4],[1,-4]])g.lineTo(i*z,j*z);g.fill()}
  else if(a==='capacete'){g.strokeStyle='#dff4ff';g.fillStyle='#bfe8ff33';g.lineWidth=z*.25;g.beginPath();g.arc(0,-2.5*z,2.5*z,0,7);g.fill();g.stroke()}
  g.restore();
}
/* a arma na mão do boneco, com a cor escolhida na Oficina */
const BEAM={padrao:null,ouro:'#ffd23f',vazio:'#8a4fff',arco:'#7ff0ff'};
const armColor=()=>BEAM[S.x.fx.arma]||ARMS[S.x.w].c;
function drawArm(s){
  if(S.arrived&&!F)return;
  const y=rowY(toolRow())-s*(HERO_UP[S.tool]+.34),x=(S.tool<3?px-s*.3:px),c=armColor();
  if(skin('tnt')){cx.fillStyle='#e0402a';cx.fillRect(x+s*.2,y-s*.02,s*.08,s*.2);if(!calm&&Math.random()<.4)spark({x:x+s*.24,y:y-s*.05,vx:(Math.random()-.5)*60,vy:-60,life:.35,c:'#ffd23f',z:3});return}
  cx.save();cx.translate(x+s*.27,y);cx.rotate(.4+swing*.9);cx.strokeStyle='#8a6a4a';cx.lineWidth=s*.045;cx.beginPath();cx.moveTo(0,s*.12);cx.lineTo(0,-s*.18);cx.stroke();cx.fillStyle=cx.strokeStyle=c;cx.lineWidth=s*.055;
  const w=S.x.w;
  if(w==='sismica'){cx.beginPath();cx.arc(0,-s*.04,s*.17,-2.4,-.7);cx.stroke()}
  else if(w==='martelo')cx.fillRect(-s*.12,-s*.27,s*.24,s*.13);
  else if(w==='serra'){cx.beginPath();cx.arc(0,-s*.2,s*.1,0,7);cx.stroke()}
  else if(w==='plasma'){cx.fillRect(-s*.045,-s*.3,s*.09,s*.2)}
  else if(w==='sonda'){cx.beginPath();cx.arc(0,-s*.22,s*.09,.4,5.9);cx.stroke()}
  else{cx.beginPath();cx.moveTo(-s*.04,-s*.12);cx.lineTo(0,-s*.4);cx.lineTo(s*.05,-s*.12);cx.fill()}
  cx.restore();
  /* carga do martelo, calor da serra e ritmo da picareta */
  const k=held&&held.k==='martelo'?Math.min(1,held.t/.9):w==='serra'?sawHeat:w==='sismica'?S.x.combo/10:0;
  if(k>.02){cx.fillStyle='#000a';cx.fillRect(x-s*.3,y-s*.62,s*.6,5);cx.fillStyle=w==='serra'&&(sawHot||k>.8)?'#fb7185':c;cx.fillRect(x-s*.3,y-s*.62,s*.6*k,5)}
  if(!calm&&w==='plasma'&&hits()&&Math.random()<.3){cx.strokeStyle=c;cx.lineWidth=2;cx.beginPath();cx.moveTo(px,rowY(toolRow()));cx.lineTo(px+(Math.random()-.5)*s*1.6,rowY(toolRow())+s*.4);cx.stroke()}
}
function impact(x,y){
  const k=S.x.fx.imp;if(k==='faiscas'||calm||S.opts.part<.2)return;
  if(rings.length<10)rings.push({x,y,t:0,k,a:Math.random()*6});
}
function drawWorld(s,dt){
  if(!S.arrived){
    if(!F&&S.x.pile.n>=1){const[x,y]=pileAt(),n=Math.min(14,Math.ceil(S.x.pile.n/3));for(let i=0;i<n;i++){const row=i<7?0:i<12?1:2,j=i<7?i-3:i<12?i-9:i-12.5;cx.fillStyle=['#ffd23f','#7ff0ff','#c9a27a'][i%3];cx.beginPath();cx.arc(x+j*s*.09,y-s*(.05+row*.09),s*.055,0,7);cx.fill()}lights.push([x,y,s*.6,.6])}
    S.x.act.forEach((k,i)=>{const x=px+(i%2?1:-1)*s*(.95+.5*(i>>1)),c=Math.max(0,Math.min(6,Math.round((x-W/2)/s)+3)),y=F?rowY(toolRow())-s*.3:rowY(Math.min(P().len,S.dep[c]))-s*.03;
      petArt(cx,k,x,y,s*.06,calm?0:Math.abs(Math.sin(spin*.4+i))*s*.06);lights.push([x,y-s*.2,s*.8,.6]);
      if(S.x.fx.pet==='trilha'&&!calm&&Math.random()<.15)spark({x,y:y-s*.1,vx:0,vy:-40,life:.7,c:PETS[k].c,z:3})});
    drawArm(s);
  }
}
function drawOver(s,dt){
  const c=S.x.cala,t=performance.now()/1000;
  if(c&&!F&&S.opts.fx!==false){
    const col=['#8a6a4a','#cfd6ea','#e08a4a','#ff5a2f','#3a7ad0','#e0c080','#c88a5a'][c.k],k=Math.min(1,c.t/2);
    cx.globalAlpha=k*(c.k===2?.42:.2);cx.fillStyle=col;cx.fillRect(0,0,W,H);cx.globalAlpha=1;
    if(!calm){cx.fillStyle=cx.strokeStyle=col;cx.globalAlpha=.7*k;for(let i=0;i<Math.round(26*S.opts.part);i++){const v=(i*97.3+t*(c.k===2?620:360))%(W+80);if(c.k===2)cx.fillRect(v-40,(i*53+t*40)%H,26,2);else if(c.k<2)cx.fillRect((i*131)%W,(i*71+t*420)%H,4,9);else cx.fillRect((i*131)%W,H-(i*71+t*160)%H,3,12)}cx.globalAlpha=1}
    if(!c.k&&!calm)shake=Math.max(shake,2.5);
  }
  for(const b of bombs){
    const f=b.t/b.T,x0=px+s*.2,y0=rowY(toolRow())-s*1.1,x1=F?bossX():colX(b.c),y1=F?tipY()+bossR()*.4:rowY(S.dep[b.c]),x=x0+(x1-x0)*f+b.s*Math.sin(f*Math.PI)*s*.3,y=y0+(y1-y0)*f-Math.sin(f*Math.PI)*s*.9;
    cx.save();cx.translate(x,y);cx.rotate(f*7);cx.fillStyle='#e0402a';cx.fillRect(-s*.05,-s*.16,s*.1,s*.32);cx.fillStyle='#f3ecdf';cx.fillRect(-s*.05,-s*.03,s*.1,s*.06);cx.restore();
    cx.fillStyle='#ffd23f';cx.beginPath();cx.arc(x,y-s*.16,3+2*Math.random(),0,7);cx.fill();
  }
  for(const m of mets){cx.strokeStyle='#7ff0ff88';cx.lineWidth=6;cx.beginPath();cx.moveTo(m.x,m.y);cx.lineTo(m.x-m.v*.22,m.y-34);cx.stroke();cx.fillStyle='#8a94a8';cx.beginPath();cx.arc(m.x,m.y,15,0,7);cx.fill();cx.fillStyle='#d8fbff';cx.beginPath();cx.arc(m.x-4,m.y-4,5,0,7);cx.fill()}
  for(const r of rings){
    r.t+=dt*2.4;cx.globalAlpha=Math.max(0,1-r.t);const c=armColor();cx.fillStyle=cx.strokeStyle=c;
    if(r.k==='anel'){cx.lineWidth=3;cx.beginPath();cx.arc(r.x,r.y,s*.6*r.t,0,7);cx.stroke()}
    else for(let i=0;i<8;i++){const a=r.a+i*.785,d=s*.7*r.t;if(r.k==='pixel')cx.fillRect(Math.round((r.x+Math.cos(a)*d)/6)*6,Math.round((r.y+Math.sin(a)*d)/6)*6,7,7);else{cx.beginPath();cx.arc(r.x+Math.cos(a+r.t)*d,r.y+Math.sin(a+r.t)*d,2.4,0,7);cx.fill()}}
    cx.globalAlpha=1;
  }
  rings=rings.filter(r=>r.t<1);
}
let autoS=0;
function stepWorld(dt){
  if(autoOn('autoskill','skill')&&!S.arrived&&(autoS+=dt)>1){autoS=0;const i=ABIL.findIndex((a,i)=>lvAb(i)&&S.x.cd[i]<=0&&(i!==2||S.x.cala)&&(i!==1||S.x.pile.n>10));if(i>=0)castAb(i);else if(S.x.act[0]&&S.x.qcd<=0)castPet()}
  tickX(dt,!!F);tickHold(dt);tickBombs(dt);
  for(const m of mets){m.t+=dt;m.x+=m.v*dt;m.y+=70*dt}mets=mets.filter(m=>m.t<9&&m.x>-60&&m.x<W+60&&m.y<H+40);
  if(!F&&!S.arrived&&quick('meteoros')&&(metT-=dt)<0){metT=5+Math.random()*4;const d=Math.random()<.5?1:-1;mets.push({x:d>0?-30:W+30,y:H*(.1+.3*Math.random()),v:d*W/4.5,t:0})}
}
/* acontecimentos novos vindos das regras; devolve true se cuidou */
function worldEvent(e){
  if(e.k==='cala'){sfx('roar');if(!calm)shake=14;toast(`${CALA[e.i].name}! ${CALA[e.i].txt}. Botão ${CALA[e.i].act}, tecla E`,6000)}
  else if(e.k==='calend'){if(e.ok){sfx('win');toast(`O planeta acalmou: +$ ${fmt(e.money)}, 1 geodo e fichas`,4000)}else toast('A calamidade passou',2500)}
  else if(e.k==='geo'){sfx('crystal');texts.push({x:colX(e.c),y:rowY(e.row),life:1.6,t:'+1 geodo',c:'#c084fc'})}
  else if(e.k==='pet'){sfx('win');toast(`Pet novo: ${PETS[e.id].name}! Veja em Equipe, na aba Pets`,6000)}
  else if(e.k==='skin')e.id==='tnt'?mythCard():(sfx('win'),toast(`Traje novo: ${SKIN[e.id].name}. Está na Oficina`,6000));
  else if(e.k==='wave'){sfx('w_onda');rings.push({x:colX(e.c),y:rowY(e.row),t:0,k:'anel',a:0})}
  else if(e.k==='drill'){beams.push({drill:true,col:e.c,row:e.row,life:.18})}
  else return false;
  return true;
}
function mythCard(){
  sfx('win');if(!$('game').classList.contains('zen')&&!calm)shake=20;const c=skinCanvas('tnt');
  modal('O impossível aconteceu',c,el('p',null,`Boneco TNT desbloqueado na tentativa ${S.x.tnt.toLocaleString('pt-BR')}. A chance era de 0,000001%.`),el('p','note','Título: Mito Vivo da Pólvora'),btn('big danger','Vestir agora',()=>{wearSkin('tnt');closeModal();save()}),btn('big off','Depois',closeModal));
}

/* ---------- habilidades, pet e calamidade: barra de baixo ---------- */
const HICON=['<path d="M13 2 5 14h6l-1 8 9-13h-6z"/>','<path d="M6 4v7a6 6 0 0 0 12 0V4M6 8h4M14 8h4"/>','<path d="M12 2v20M3 7l18 10M21 7 3 17"/>','<path d="M6 3v9l2 3 2-3V3zM14 8v9l2 3 2-3V8z"/>','<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>'];
const PETICON='<circle cx="7" cy="9" r="2"/><circle cx="12" cy="6" r="2"/><circle cx="17" cy="9" r="2"/><path d="M7 17c0-3 2-5 5-5s5 2 5 5-3 2-5 2-5 1-5-2z"/>',CALICON='<path d="M12 3 2 20h20zM12 10v4M12 17v.5"/>';
function castAb(i){
  if(!useAb(i,!!F))return;sfx('skill');toast(ABIL[i].name,1200);punch(20,4);
  if(F&&F.phase==='fight'&&i===3)hurtBoss('me',pDmg()*58,true,px);
  if(!F)follow();ui();save();
}
function castPet(){
  const p=F?null:usePet();if(!p)return;sfx('skill');if(!calm)shake=8;toast(`${p.name}: ${p.q}!`,1600);follow();ui();save();
}
function calmDown(){
  if(S.x.cala){answer(1);sfx('metal');if(!calm)shake=4}
  else{const v=vent();if(v){sfx('chest');toast(`Pressão aliviada: +$ ${fmt(v)}`,1800)}}
  ui();
}
const hot=[];
function buildHot(){
  const add=(key,icon,name,fn)=>{const b=document.createElement('button');b.type='button';b.innerHTML=svg(icon)+`<kbd>${key}</kbd><i></i>`;b.title=name;b.setAttribute('aria-label',name);b.addEventListener('click',fn);$('hotbar').append(b);hot.push(b)};
  ABIL.forEach((a,i)=>add(i+1,HICON[i],`${a.name}: ${a.txt}`,()=>castAb(i)));
  add('Q',PETICON,'Habilidade do pet',castPet);add('E',CALICON,'Aliviar a instabilidade',calmDown);
  const chip=(id,icon,fn)=>{const b=document.createElement('button');b.type='button';b.id=id;b.className='tick';b.innerHTML=svg(icon)+'<span></span>';b.addEventListener('click',fn);$('side').append(b)};
  chip('cInst',CALICON,calmDown);chip('cPile','<path d="M3 19h18M6 19l3-6 3 6M12 19l3-9 4 9"/>',()=>{takePile(20);ui()});
  chip('cGeo','<path d="M12 3 4 9l3 11h10l3-11zM4 9h16M12 3l-3 6 3 11 3-11z"/>',geodeCard);chip('cLift','<path d="M6 3h12v18H6zM12 8v7M9 12l3 3 3-3"/>',liftCard);
}
const cdText=(b,cd,full)=>{const i=b.querySelector('i');set(i,cd>0?String(Math.ceil(cd)):'');i.style.setProperty('--k',1-cd/full)};
function hotUi(){
  const x=S.x;ABIL.forEach((a,i)=>{const b=hot[i];b.hidden=!lvAb(i);b.classList.toggle('on',x.on[a.id]>0);if(!b.hidden)cdText(b,x.cd[i],a.cd*cdMul()*(1-.08*(lvAb(i)-1)))});
  const p=x.act[0];hot[5].hidden=!p||!!F;if(p){hot[5].style.color=PETS[p].c;hot[5].title=`${PETS[p].q}: ${PETS[p].qt}`;cdText(hot[5],x.qcd,90)}
  const c=x.cala,e=hot[6];e.hidden=!!F||S.arrived||!c&&!canVent();e.classList.toggle('hurry',!!c);e.style.color=c?'#fb7185':'#f5c242';e.setAttribute('aria-label',c?CALA[c.k].act:'Aliviar a instabilidade');
  const tick=(id,on,t,warn,label)=>{const b=$(id);b.hidden=!on||!!F||S.arrived;if(b.hidden)return;set(b.lastChild,t);b.classList.toggle('warn',!!warn);b.setAttribute('aria-label',label);b.title=label};
  tick('cInst',x.cal>1||c||x.calm>0,c?`${CALA[c.k].act} ${c.got}/${CAL_NEED} · ${Math.ceil(c.t)} s`:x.calm>0?'Calmo':Math.floor(x.cal)+'%',c||x.cal>80,c?`${CALA[c.k].name}. ${CALA[c.k].txt}`:'Instabilidade do planeta. Toque a partir de 40% para aliviar e ganhar um pouco');
  $('cInst').style.setProperty('--k',(c?c.got/CAL_NEED:x.cal/100)*100+'%');
  tick('cPile',x.pile.n>=3,saturated()?'Coleta cheia':String(Math.floor(x.pile.n)),saturated(),'Minério no chão, esperando coleta. Toque para recolher com 10% a mais. Quando enche, metade do valor novo se perde');
  tick('cGeo',x.geo>0,String(x.geo),false,'Geodos para raspar');
  tick('cLift',x.dive||canDive(),x.dive?fmt1(LIFT[x.dive.n])+'x':'Descer',false,'Elevador de risco');
}

/* ---------- janelas: geodo, elevador e refinador ---------- */
function geodeCard(){
  if(S.x.geo<1)return;
  const c=document.createElement('canvas');c.width=c.height=240;c.className='scratch';const g=c.getContext('2d'),box=el('div','scratchbox'),win=el('div','scratchwin'),row=el('div','two');
  g.fillStyle='#6a5a86';g.fillRect(0,0,240,240);for(let i=0;i<90;i++){g.fillStyle=['#7d6c9c','#574a70','#8f7fb0'][i%3];g.beginPath();g.arc(Math.random()*240,Math.random()*240,6+Math.random()*14,0,7);g.fill()}
  g.globalCompositeOperation='destination-out';const hitc=new Set();let got=null,down=false;
  box.append(win,c);const again=btn('big','Abrir direto',()=>{got?S.x.geo?geodeCard():closeModal():show()});row.append(again,btn('big off','Fechar',closeModal));
  const show=()=>{got=openGeode();if(!got){closeModal();return}c.style.opacity=0;c.style.pointerEvents='none';win.replaceChildren(el('b',null,got.name),el('span',null,got.txt));win.className='scratchwin '+(got.big?'big1':got.bad?'bad':'');sfx(got.big?'win':got.bad?'lose':'chest');again.textContent=S.x.geo?`Abrir outro (${S.x.geo})`:'Pronto';save()};
  const rub=e=>{if(!down||got)return;const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*240,y=(e.clientY-r.top)/r.height*240;g.beginPath();g.arc(x,y,24,0,7);g.fill();for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const a=Math.floor(x/20)+i,b=Math.floor(y/20)+j;if(a>=0&&b>=0&&a<12&&b<12)hitc.add(a*12+b)}if(hitc.size>=79)show()};
  c.addEventListener('pointerdown',e=>{down=true;c.setPointerCapture(e.pointerId);rub(e)});c.addEventListener('pointermove',rub);c.addEventListener('pointerup',()=>down=false);
  modal('Geodo',el('p','note','Raspe a pedra para ver o que tem dentro.'),box,row);
}
function liftCard(){
  if(!S.x.dive&&!canDive())return;
  const info=el('div','lift'),row=el('div','two'),msg=el('p','note');
  const draw=(t='')=>{
    const d=S.x.dive;msg.textContent=t;
    if(!d){info.replaceChildren(el('b',null,'$ '+fmt(S.x.lote)),el('span','note','no lote guardado'));go.textContent='Descer com o lote';out.textContent='Agora não';go.disabled=!canDive();out.className='big off';return}
    const bar=el('div','evbar'),f=el('div');f.style.width=Math.min(100,d.shield)+'%';f.style.background=d.shield<35?'var(--accent-danger)':'var(--accent-tech)';bar.append(f);
    info.replaceChildren(el('b',null,`${fmt1(LIFT[d.n])}x = $ ${fmt(d.v*LIFT[d.n])}`),el('span','note',`Andar ${d.n} de ${LIFT.length-1} · escudo ${Math.max(0,Math.round(d.shield))}`),bar);
    go.disabled=d.n>=LIFT.length-1;go.textContent=go.disabled?'Fundo do poço':`Descer: ${fmt1(LIFT[d.n+1])}x`;out.textContent='Sacar';out.className='big';
  };
  const go=btn('big danger','',()=>{
    if(!S.x.dive){dive();sfx('fly');draw('O elevador começou a descer.');save();return}
    const r=descend();if(!r)return;if(r.lost){sfx('lose');draw(`O escudo quebrou. Você salvou $ ${fmt(r.v)}.`)}else{sfx('w_martelo');draw(`O escudo perdeu ${S.x.dive.hit}.`)}save();ui();
  }),out=btn('big','',()=>{if(S.x.dive){const v=cashOut();sfx('chest');toast(`Você sacou $ ${fmt(v)}`,3000);save()}closeModal()});
  row.append(go,out);draw();modal('Extrair ou descer mais',el('p','note','Uma parte do que você minera enche o lote. Cada andar vale mais e gasta de 12 a 48 do escudo. Se ele zerar, sobra só 40% do lote.'),info,msg,row);
}
function refineCard(r){
  const c=document.createElement('canvas'),w=300,h=330;c.width=w*2;c.height=h*2;c.className='plinko';const g=c.getContext('2d');g.scale(2,2);
  const gold=goldPins(),mid=.5+lvRef('buraco'),last=Math.max(...r.balls.map(b=>b.wait+b.path.length)),p=el('p','note','O minério cai com a gravidade de lá.'),b=btn('big','Pular',()=>{if(n<last)n=last;else closeModal()});
  let n=0,t0=performance.now(),end=0;modal('Refinador',p,c,b);
  const speed=Math.max(1,last/60/7);
  (function loop(now){
    if(!c.isConnected)return;n=Math.max(n,(now-t0)/1000*60*speed);
    g.clearRect(0,0,w,h);PINS.forEach(([x,y],i)=>{g.fillStyle=gold[i]?gold[i]>2?'#ff4fd8':'#ffd23f':'#7f8fb0';g.beginPath();g.arc(x*w,y*h,gold[i]?5.5:4,0,7);g.fill()});
    g.font='700 13px sans-serif';g.textAlign='center';for(let i=0;i<7;i++){const v=i===3?mid:SLOTS_X[i];g.fillStyle=v>=5?'#f5c242':v>=2?'#38bdf8':'#44506a';g.fillRect(i*w/7+2,h*.94,w/7-4,h*.06);g.fillStyle=v>=2?'#0b1220':'#eef2ff';g.fillText(fmt1(v)+'x',(i+.5)*w/7,h*.985)}
    for(const b of r.balls){const i=Math.floor(n-b.wait);if(i<0||i>=b.path.length)continue;const[x,y]=b.path[i];g.fillStyle='#ff9a3d';g.beginPath();g.arc(x*w,y*h,6,0,7);g.fill()}
    if(n<last)requestAnimationFrame(loop);else{p.textContent=`${r.balls.length} bolas renderam ${r.bars} ${r.bars===1?'barra refinada':'barras refinadas'}. Use na Refinaria.`;b.textContent='Continuar';sfx('chest');if(!end){end=1;setTimeout(()=>{if(c.isConnected)closeModal()},7000)}}
  })(t0);
}

/* ---------- painéis ---------- */
const pc=(k,t)=>{const b=el('div','evbar'),f=el('div');f.style.width=Math.min(100,k*100)+'%';if(t)f.style.background=t;b.append(f);return b};
const buyNode=(name,right,txt,can,fn,extra='')=>{const b=el('button','node'+(can?' can':'')+extra,null,()=>{if(fn())sfx('buy')});b.disabled=!can;b.append(el('b',null,name),el('span',null,right),el('small',null,txt));return b};
const coin=n=>`${fmt(n)} ${n===1?'fragmento':'fragmentos'}`;
function drawArms(){
  const st=Object.keys(ARMS).map(k=>{const p=wProgress(k);return[p.l,Math.round(p.k*50)]});
  panel('arm',[S.x.w,S.x.wOpen,st,S.x.skin],()=>[
    el('p','note','A arma muda como a sua ferramenta bate. Ela ganha nível com os blocos que você quebra e nunca perde esse nível. Cada nível da arma em uso dá 1% de dano.'),
    ...(skin('tnt')?[el('p','note','O Boneco TNT guardou sua arma. Ela volta quando você trocar de traje.')]:[]),
    ...Object.keys(ARMS).map(k=>{
      const a=ARMS[k],p=wProgress(k),open=S.x.wOpen.includes(k),c=card(a.name,el('p',null,a.txt+'.'));c.querySelector('h2').style.color=a.c;c.querySelector('h2').append(el('span',null,open?'nível '+p.l:''));
      if(!open){c.append(el('p','note','Liberada ao chegar '+em(PLANETS[a.planet].name)));return c}
      const nx=WMARK.find(m=>m>p.l);c.append(pc(p.k,a.c));if(nx)c.append(el('p','note',`Próximo marco em ${nx-p.l} ${nx-p.l===1?'nível':'níveis'}`));
      a.m.forEach((m,i)=>{const g=el('div','goal'+(p.l>=WMARK[i]?' ok':''));g.append(el('span',null,m),el('span',null,'nv '+WMARK[i]));c.append(g)});
      const on=S.x.w===k,b=el('button','big'+(on?' off':''),on?'Em uso':'Usar',()=>{wield(k);held=null;sfx('w_'+k)});b.disabled=on;c.append(b);return c})]);
}
function drawAbils(){
  panel('hab',[S.x.sp,S.x.ab,S.x.pas],()=>{
    const a=card('Habilidades');a.querySelector('h2').append(el('span',null,`${S.x.sp} ${S.x.sp===1?'ponto':'pontos'}`));
    a.append(el('p','note','Cada planeta terminado e cada prestígio dão 1 ponto. Use pelos botões da mina ou pelas teclas 1 a 5.'));
    ABIL.forEach((q,i)=>a.append(buyNode(q.name,lvAb(i)+'/5',`${q.txt}. Recarga: ${Math.round(q.cd*cdMul()*(1-.08*Math.max(0,lvAb(i)-1)))} s`,S.x.sp>0&&lvAb(i)<5,()=>learnAb(i))));
    return[a,...PASS.map(b=>card('Passivas de '+b.name.toLowerCase(),...Object.entries(b.n).map(([k,[n,t]])=>buyNode(n,lvPas(k)+'/'+PASS_MAX,t(Math.min(PASS_MAX,lvPas(k)+1)),S.x.sp>0&&lvPas(k)<PASS_MAX,()=>learnPas(k)))))];
  });
}
function drawPets(){
  panel('pet',[S.x.pets,S.x.act,S.x.ess,petSlots(),S.x.fx.pet],()=>{
    const top=card('Pets ativos');top.querySelector('h2').append(el('span',null,`${S.x.act.length} de ${petSlots()}`));
    top.append(el('p',null,`${S.x.ess} de essência`),el('p','note','Chefes e meteoros dão essência. O golem de cada planeta dá um pet. O bônus de coleção vale mesmo com o pet guardado. O principal é quem usa a habilidade da tecla Q.'));
    return[top,...Object.keys(PETS).map(k=>{
      const p=PETS[k],l=petL(k),i=S.x.act.indexOf(k),r=el('div','evc'),row=el('div','relrow'+(l?'':' no')),cv2=document.createElement('canvas');cv2.width=cv2.height=88;
      if(l)petArt(cv2.getContext('2d'),k,46,72,9);else{const g=cv2.getContext('2d');g.fillStyle='#8894ad';g.font='700 46px sans-serif';g.textAlign='center';g.fillText('?',44,60)}
      row.append(cv2,el('b',null,l?`${p.name} · nv ${l}`:p.name),el('small',null,l?`${STAGE[petStage(k)]}${l<25?`, muda no nível ${l<10?10:25}`:''}`:p.planet<0?'Prêmio final da trilha do mês':`Vença o golem ${em(PLANETS[p.planet].name)}${k==='toupeira'?' ou o primeiro chefe':''}`));r.append(row);
      if(l){r.append(el('p','note',`${p.q}: ${p.qt}. Coleção: ${p.col(petStage(k))}.`));const c=el('div','chips');
        const up=el('button','chip',l>=50?'Nível máximo':`Subir: ${petCost(k)} de essência`,()=>{if(growPet(k))sfx('buy')});up.disabled=l>=50||S.x.ess<petCost(k);c.append(up,el('button','chip off',i<0?'Ativar':'Guardar',()=>togglePet(k)));if(i!==0)c.append(el('button','chip off','Tornar principal',()=>leadPet(k)));r.append(c)}
      return r})];
  });
}
function drawPrestige(){
  const g=S.planet?fragGain():0;
  panel('pre',[S.x.frag,S.x.selo,S.x.prest,g,S.x.sel,S.planet,S.arrived],()=>{
    const c=card('Prestígio');c.append(el('p',null,`Você tem ${coin(S.x.frag)} e ${S.x.selo} ${S.x.selo===1?'Selo Cósmico':'Selos Cósmicos'}.`),
      el('p','note','Volta à Terra deste mesmo sistema e troca o avanço por Fragmentos de Núcleo. Recomeçam: dinheiro, ferramentas, melhorias, equipe e planeta. Ficam: itens, armas, pets, talentos, relíquias, ligas, loja e trajes.'));
    const b=holdBtn('big is-prestige',canPrestige()?`Segure: +${coin(g)}`:S.arrived?'Viaje primeiro':'Chegue à Lua para liberar',()=>{const n=prestige();parts=[];bombs=[];cam=0;px=toolX();lastTier=null;sfx('win');toast(`+${coin(n)}. A Terra espera você`,5000);setTab('loj')});b.disabled=!canPrestige();c.append(b);
    const s=card('Selos Cósmicos',el('p','note','Terminar um sistema dá 3 selos, e conquistas por nível também dão. Cada um muda uma regra para sempre.'),...Object.entries(SEALS).map(([k,v])=>buyNode(v.name,S.x.sel[k]?'Ativo':v.cost+' selos',v.txt,!S.x.sel[k]&&S.x.selo>=v.cost,()=>buySeal(k))));
    return[c,s];
  });
}
function drawShop(){
  panel('loj',[S.x.frag,S.x.shop,S.x.auto,S.x.af],()=>{
    const out=[el('b',null,`Você tem ${coin(S.x.frag)}`)];
    SHOP.forEach((b,bi)=>{const c=card(b.name);
      for(const k in b.n){const n=b.n[k],l=lvShop(k),max=l>=n.max;c.append(buyNode(n.name+(n.max>1?` · nv ${l}`:''),max?n.max===1?'Comprado':'No máximo':String(shopCost(k)),max||!l?n.txt(max?l:1):`${n.txt(l)} → ${n.txt(l+1)}`,canShop(k),()=>buyShop(k),max?' max':''));
        const a={autobuy:'buy',autogeo:'geo',autoskill:'skill'}[k];if(a&&l)c.append(el('button','chip'+(S.x.auto[a]?'':' off'),S.x.auto[a]?'Ligado':'Desligado',()=>{S.x.auto[a]=!S.x.auto[a]}))}
      if(bi===3){c.append(el('p','note','Planeta da afinidade:'),choices(Object.fromEntries(PLANETS.map((p,i)=>[i,p.name])),String(S.x.af),i=>S.x.af=+i))}
      out.push(c)});
    return out;
  });
}
function drawRefinery(){
  const x=S.x;
  panel('ref',[x.ore.map(v=>Math.floor(v/10)),x.bar,x.ref,x.liga,Math.floor(crossed()*100)],()=>{
    const o=card('Minério guardado');o.querySelector('h2').append(el('span',null,`${x.bar} ${x.bar===1?'barra':'barras'}`));
    o.append(el('p','note',`Cada bloco dá minério do planeta. ${BAR_ORE} t viram 1 barra. Minério de outros planetas ajuda a achar relíquias: hoje, +${pct(crossed())}.`));
    PLANETS.forEach((p,i)=>{if(!x.tot[i])return;const g=el('div','goal'),n=Math.floor(x.ore[i]/BAR_ORE),b=el('button','chip',n?`Fundir ${n}`:'Fundir',()=>{if(smelt(i))sfx('metal')});b.disabled=!n;g.append(el('span',null,`${p.name}: ${fmt(Math.floor(x.ore[i]))} t`),b);o.append(g)});
    const l=card('Ligas planetárias',el('p','note','Cada liga usa minério de dois planetas vizinhos e dá bônus para sempre.'),...LIGAS.map((g,i)=>{const n=lvLiga(i);return buyNode(`${g.name} · nv ${n}`,n>=LIGA_MAX?'No máximo':`${ligaBar(i)} ${ligaBar(i)===1?'barra':'barras'}`,`+${g.v*n}% de ${g.txt}. Próximo nível: ${fmt(ligaOre(i))} t ${LIGA_OF[i].map(p=>de(PLANETS[p].name)).join(' e ')}`,canLiga(i),()=>forgeLiga(i))}));
    const r=card('Refinador',el('p','note','Ao viajar, o minério cai pelos pinos com a gravidade do planeta e vira barras.'),...Object.entries(REFS).map(([k,v])=>buyNode(v.name+' · nv '+lvRef(k),lvRef(k)>=v.max?'No máximo':`${refCost(k)} barras`,v.txt(Math.min(v.max,lvRef(k)+1)),lvRef(k)<v.max&&x.bar>=refCost(k),()=>buyRef(k))),
      toggle('Mostrar ao viajar','Desligue para só receber as barras',S.opts.ref!==false,()=>{S.opts.ref=S.opts.ref===false;delete sigs.ref}));
    return[l,r,o];
  });
}
const DEP=['da Terra','da Lua','de Marte','de Vênus','de Netuno','de Saturno','de Júpiter'],de=n=>DEP[PLANETS.findIndex(p=>p.name===n)];
function featCard(){
  const c=card('Conquistas por nível',el('p','note','Dão Selos Cósmicos e um bônus para sempre.'));
  for(const k in FEATS){const f=FEATS[k],t=tierOf(k),v=f.v(),top=t>=f.g.length,g=f.g[t],b=el('button','big',top?'Completa':canFeat(k)?'Receber '+featName(k,t):`${featName(k,t)}: ${f.low?`até ${fmt1(g)} min`:`${Math.floor(v)} / ${g}`}`,()=>{const p=claimFeat(k);if(p){sfx('win');toast(`${f.name}: ${p}`,5000)}});b.disabled=!canFeat(k);
    c.append(el('b',null,f.name+(t?` · ${featName(k,t-1)}`:'')),el('p','note',`${f.txt}${f.low&&isFinite(v)?`. Seu melhor: ${mmss(S.x.fast)}`:''}. ${f.b}.`),b)}
  return c;
}
const span2=ms=>{const m=Math.ceil(ms/60e3);return m<60?`${m} min`:m<1440?`${Math.floor(m/60)} h${m%60?` ${m%60} min`:''}`:`${Math.floor(m/1440)} d ${Math.floor(m%1440/60)} h`};
const hhmm=t=>new Date(t).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});
function drawCalendar(){
  const now=NOW(),c=calendar(now,6),q=quickGoal(),k=contract(),x=S.x,tr=x.tr&&x.tr.m===monthKey()?x.tr:{p:0,got:0},pr=alignPair();
  panel('cal',[Math.floor(now/60e3),q,k,x.ficha,x.key,tr,x.align],()=>{
    const live=card(c.on?c.on.name:'Próximo: '+c.next[0].name);live.classList.toggle('hot',!!c.on);live.querySelector('h2').append(el('span',null,c.on?span2(c.on.left):span2(c.next[0].wait)));
    live.append(el('p','note',(c.on||c.next[0]).txt+'.'));if(q){live.append(pc(q.n/QGOAL));const g=el('div','goal'+(q.got?' ok':''));g.append(el('span',null,'Meta: blocos raros e meteoros'),el('span',null,q.got?'Recebido':`${Math.min(q.n,QGOAL)} / ${QGOAL}`));live.append(g)}
    const day=card('Contrato de hoje',el('p','note',`Planeta do dia: ${PLANETS[dayPlanet()].name}. Lá, cada passo vale por dois.`));
    CONTRACT.forEach((g,i)=>{const d=el('div','goal'+(k.n[i]>=g[1]?' ok':''));d.append(el('span',null,g[0]),el('span',null,`${Math.min(k.n[i],g[1])} / ${g[1]}`));day.append(d)});
    const cb=el('button','big',k.got?'Recebido. Volte amanhã':'Receber: equipamento, Chave Cósmica e 20 fichas',()=>{const g=claimContract();if(g){sfx('chest');toast(g,5000)}});cb.disabled=!canContract();day.append(cb);
    const ag=card('Próximas horas');c.next.forEach(n=>{const g=el('div','goal');g.append(el('span',null,n.name),el('span',null,`${hhmm(n.at)} · em ${span2(n.wait)}`));ag.append(g)});
    const al=card('Alinhamento Orbital',el('p','note',`Nos 7 primeiros dias de cada mês, fichas em dobro e +30% de minério ${pr.map(p=>em(PLANETS[p].name)).join(' e ')}. ${aligned(now)?'Está valendo agora!':'Volta no dia 1º.'}`));al.classList.toggle('hot',aligned(now));
    const t=card('Trilha do mês');t.querySelector('h2').append(el('span',null,`${tr.got} / 20`));t.append(el('p','note',`Um marco a cada ${TRAIL_STEP} fichas ganhas. O último dá o pet Cometa e o tema Alinhamento.`),pc(tr.got<20?(tr.p-tr.got*TRAIL_STEP)/TRAIL_STEP:1));
    const tb=el('button','big',tr.got>=20?'Trilha completa':`Marco ${tr.got+1}: ${trailPrize(tr.got)}`,()=>{const g=claimTrail();if(g){sfx('chest');toast('Você ganhou: '+g,4000)}});tb.disabled=!canTrail();t.append(tb);
    const f=card('Loja de fichas');f.querySelector('h2').append(el('span',null,`${x.ficha} fichas`));f.append(el('p','note','Fichas vêm de eventos, meteoros, calamidades, contratos e do Arcade.'),...FAIR.map((v,i)=>buyNode(v.name,v.cost+' fichas','',x.ficha>=v.cost,()=>buyFair(i))));
    return[live,day,t,f,ag,al];
  });
}
function skinCanvas(k){const c=document.createElement('canvas');c.width=176;c.height=220;c.className='skinpic';person(c.getContext('2d'),88,204,21,.2,k);return c}
const FXS={
  arma:['Cor da arma',{padrao:['Original',()=>true],ouro:['Plasma dourado',()=>Object.keys(ARMS).some(k=>wl(k)>=25),'arma no nível 25'],vazio:['Void violeta',()=>S.x.prest>=3,'3 prestígios'],arco:['Arco voltaico',()=>tierOf('colecionador')>0,'2 armas no nível 25']}],
  imp:['Efeito do golpe',{faiscas:['Faíscas',()=>true],anel:['Anel',()=>S.st.blocks>=2000,'2.000 blocos'],pixel:['Pixel retrô',()=>S.x.prest>=1,'1 prestígio'],poeira:['Poeira estelar',()=>S.gal>=1,'segundo sistema']}],
  pet:['Acessório dos pets',{nada:['Nenhum',()=>true],capacete:['Capacete espacial',()=>Object.keys(S.x.pets).some(k=>petL(k)>=10),'pet no nível 10'],coroa:['Coroa',()=>S.x.prest>=1,'1 prestígio'],trilha:['Trilha de luz',()=>Object.keys(S.x.pets).some(k=>petL(k)>=25),'pet no nível 25']}]};
function drawSkins(){
  const aff=Object.keys(SKIN).map(k=>S.money>=skinPrice(k));
  panel('ski',[S.x.skins,S.x.skin,Math.floor(S.x.tnt/25),S.planet,S.gal,aff,S.x.fx,S.x.title,S.x.prest,Object.keys(FXS).map(g=>Object.values(FXS[g][1]).map(o=>o[1]()))],()=>{
    const out=[el('p','note',`Cada traje da coleção dá 1% de dano e de minério para sempre, mesmo guardado.${S.x.title?` Seu título: ${S.x.title}.`:''}`)],grid=el('div','skins');
    for(const k in SKIN){const s=SKIN[k],own=ownSkin(k),d=el('div','skin'+(own?'':' no')+(S.x.skin===k?' use':'')),n=el('b',null,s.name);n.style.color=RAR[s.r].c;
      const f=s.feat,how=s.how||(f?`${FEATS[f[0]].name}, nível ${TIER[f[1]-1]}`:s.planet>S.planet&&!S.gal?`À venda ${em(PLANETS[s.planet].name)}`:'');
      d.append(skinCanvas(k),n,el('small',null,s.txt));
      if(own)d.append((()=>{const b=el('button','chip'+(S.x.skin===k?' off':''),S.x.skin===k?'Vestido':'Vestir',()=>{wearSkin(k);held=null;sfx('buy')});b.disabled=S.x.skin===k;return b})());
      else if(!how){const b=el('button','chip',`$ ${fmt(skinPrice(k))}`,()=>{if(buySkin(k))sfx('chest')});b.disabled=S.money<skinPrice(k);d.append(b)}else d.append(el('small','note',how));
      grid.append(d)}
    out.push(grid,card('Boneco TNT',el('p',null,`Tentativas: ${S.x.tnt.toLocaleString('pt-BR')}`),el('p','note','Chance por tentativa: 0,000001%, ou 1 em 100 milhões. Cada bloco, geodo, chefe, meteoro e minijogo conta.')));
    for(const g in FXS){const c=card(FXS[g][0]),d=el('div','two');for(const o in FXS[g][1]){const[n,ok,how]=FXS[g][1][o],b=el('button','pickm',null,()=>{S.x.fx={...S.x.fx,[g]:o}});b.append(n);if(!ok()){b.disabled=true;b.append(el('small','note',how))}b.setAttribute('aria-pressed',String(S.x.fx[g]===o));d.append(b)}c.append(d);out.push(c)}
    return out;
  });
}
buildHot();
addEventListener('pointerup',release);addEventListener('pointercancel',()=>held=null);addEventListener('blur',()=>held=null);

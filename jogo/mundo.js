/* ---------- tela do mundo vivo: calamidade, coleta, armas, pets, trajes e os painéis novos ---------- */
let held=null,bombs=[],mets=[],rings=[],bolts=[],metT=3,tntT=0,oddity=0,markSeen='';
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
    if(F){if(F.phase==='fight')duelHurt('me',tntPower()*3.5*b.k,false)}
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
    m.t=99;sfx('chest');S.x.ess+=1;rollTnt(5);const f=fichas(1),q=quickGoal();if(q&&!q.got){q.n+=3;quickPrize()}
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
/* a arma na mão do boneco, com a cor escolhida em Trajes */
const BEAM={padrao:null,ouro:'#ffd23f',vazio:'#8a4fff',arco:'#7ff0ff'};
const armColor=()=>BEAM[S.x.fx.arma]||ARMS[S.x.w].c;
function drawArm(s){
  if(S.arrived&&!F)return;
  const y=rowY(toolRow())-s*(HERO_UP[S.tool]+.34),x=(S.tool<3?px-s*.3:px),c=armColor();
  if(skin('tnt')){cx.fillStyle='#e0402a';cx.fillRect(x+s*.2,y-s*.02,s*.08,s*.2);if(!calm&&Math.random()<.4)spark({x:x+s*.24,y:y-s*.05,vx:(Math.random()-.5)*60,vy:-60,life:.35,c:'#ffd23f',z:3});return}
  cx.save();cx.translate(x+s*.27,y);cx.rotate(.4+swing*.9);cx.strokeStyle='#8a6a4a';cx.lineWidth=s*.045;cx.beginPath();cx.moveTo(0,s*.12);cx.lineTo(0,-s*.18);cx.stroke();cx.fillStyle=cx.strokeStyle=c;cx.lineWidth=s*.055;
  const w=S.x.w,mk=WMARK.filter(v=>wlNow()>=v).length;
  /* marcos 10, 25, 50 e 100: brilho, faixas no cabo, lâmina maior e coroa de luz */
  if(mk){cx.shadowColor=c;cx.shadowBlur=s*.07*mk;if(mk>2)cx.scale(1.25,1.25)}
  if(mk>1){cx.fillRect(-s*.035,s*.02,s*.07,s*.025);cx.fillRect(-s*.035,s*.07,s*.07,s*.025)}
  if(mk>3){cx.save();cx.lineWidth=s*.02;cx.globalAlpha=.8;for(let i=0;i<8;i++){const a=i*.785+(calm?0:performance.now()/700);cx.beginPath();cx.moveTo(Math.cos(a)*s*.2,-s*.18+Math.sin(a)*s*.2);cx.lineTo(Math.cos(a)*s*.28,-s*.18+Math.sin(a)*s*.28);cx.stroke()}cx.restore()}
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
    const f=b.t/b.T,x0=px+s*.2,y0=rowY(toolRow())-s*1.1,x1=colX(b.c),y1=rowY(S.dep[b.c]),x=x0+(x1-x0)*f+b.s*Math.sin(f*Math.PI)*s*.3,y=y0+(y1-y0)*f-Math.sin(f*Math.PI)*s*.9;
    cx.save();cx.translate(x,y);cx.rotate(f*7);cx.fillStyle='#e0402a';cx.fillRect(-s*.05,-s*.16,s*.1,s*.32);cx.fillStyle='#f3ecdf';cx.fillRect(-s*.05,-s*.03,s*.1,s*.06);cx.restore();
    cx.fillStyle='#ffd23f';cx.beginPath();cx.arc(x,y-s*.16,3+2*Math.random(),0,7);cx.fill();
  }
  for(const m of mets){cx.strokeStyle='#7ff0ff88';cx.lineWidth=6;cx.beginPath();cx.moveTo(m.x,m.y);cx.lineTo(m.x-m.v*.22,m.y-34);cx.stroke();cx.fillStyle='#8a94a8';cx.beginPath();cx.arc(m.x,m.y,15,0,7);cx.fill();cx.fillStyle='#d8fbff';cx.beginPath();cx.arc(m.x-4,m.y-4,5,0,7);cx.fill()}
  for(const r of rings){
    r.t+=dt*2.4;if(r.t<0)continue;cx.globalAlpha=Math.max(0,1-r.t);const c=armColor();cx.fillStyle=cx.strokeStyle=c;
    if(r.k==='anel'){cx.lineWidth=3;cx.beginPath();cx.arc(r.x,r.y,s*.6*r.t,0,7);cx.stroke()}
    else for(let i=0;i<8;i++){const a=r.a+i*.785,d=s*.7*r.t;if(r.k==='pixel')cx.fillRect(Math.round((r.x+Math.cos(a)*d)/6)*6,Math.round((r.y+Math.sin(a)*d)/6)*6,7,7);else{cx.beginPath();cx.arc(r.x+Math.cos(a+r.t)*d,r.y+Math.sin(a+r.t)*d,2.4,0,7);cx.fill()}}
    cx.globalAlpha=1;
  }
  rings=rings.filter(r=>r.t<1);
  for(const b of bolts){b.t-=dt;cx.globalAlpha=Math.max(0,b.t/.35);cx.strokeStyle='#fff3c0';cx.lineWidth=5;cx.beginPath();cx.moveTo(b.x+30,-10);for(let i=1;i<7;i++)cx.lineTo(b.x+(rnd(i,b.x)-.5)*40,b.y*i/7);cx.lineTo(b.x,b.y);cx.stroke();cx.strokeStyle='#ffb21e';cx.lineWidth=1.5;cx.stroke();cx.globalAlpha=1}
  bolts=bolts.filter(b=>b.t>0);
}
let autoS=0;
function stepWorld(dt){
  if((!S.arrived||F)&&(!F||F.phase==='fight')&&(autoS+=dt)>.8){
    autoS=0;const i=autoPick(!!F),m=S.x.crewOn&&S.crew.find(m=>!(m.cd>0)&&!(m.stun>0)&&!(m.out>0));
    if(i>=0)castAb(i);else if(!F&&S.x.petOn&&S.x.act[0]&&S.x.qcd<=0)castPet();else if(m)cast(m);
  }
  if(sonarT>0)sonarT-=dt;if(sonarCd>0)sonarCd-=dt;
  if(!F&&!S.arrived&&S.x.falas&&S.crew.length&&(chatT-=dt)<0){chatT=32+Math.random()*26;const m=S.crew[Math.floor(Math.random()*S.crew.length)];if(!(m.out>0))say3(m,chat(m))}
  tickX(dt,!!F);tickHold(dt);tickBombs(dt);
  for(const m of mets){m.t+=dt;m.x+=m.v*dt;m.y+=70*dt}mets=mets.filter(m=>m.t<9&&m.x>-60&&m.x<W+60&&m.y<H+40);
  if(!F&&!S.arrived&&quick('meteoros')&&(metT-=dt)<0){metT=5+Math.random()*4;const d=Math.random()<.5?1:-1;mets.push({x:d>0?-30:W+30,y:H*(.1+.3*Math.random()),v:d*W/4.5,t:0})}
}
/* acontecimentos novos vindos das regras; devolve true se cuidou */
function worldEvent(e){
  if(e.k==='cala'){sfx('roar');if(!calm)shake=14;toast(`${CALA[e.i].name}! ${CALA[e.i].txt}. Toque em ${CALA[e.i].act}`,6000)}
  else if(e.k==='calend'){if(e.ok){sfx('win');toast(`O planeta acalmou: +$ ${fmt(e.money)}, 1 geodo e fichas`,4000)}else toast('A calamidade passou',2500)}
  else if(e.k==='geo'){sfx('crystal');texts.push({x:colX(e.c),y:rowY(e.row),life:1.6,t:'+1 geodo',c:'#c084fc'})}
  else if(e.k==='pet'){sfx('win');toast(`Pet novo: ${PETS[e.id].name}! Está na aba Pets`,6000)}
  else if(e.k==='skin')e.id==='tnt'?mythCard():(sfx('win'),toast(`Traje novo: ${SKIN[e.id].name}. Está em Pets, Trajes`,6000));
  else if(e.k==='wave'){sfx('w_onda');rings.push({x:colX(e.c),y:rowY(e.row),t:0,k:'anel',a:0})}
  else if(e.k==='po'){texts.push({x:colX(e.c),y:rowY(e.row)-14,life:1.3,t:`+${fmt1(e.v)} pó`,c:'#c084fc'});if(!calm)for(let i=0;i<5;i++)spark({x:colX(e.c),y:rowY(e.row),vx:(Math.random()-.5)*150,vy:-160*Math.random(),life:.9,c:'#d8a8ff',z:3})}
  else if(e.k==='sala'){sfx('win');toast(`Sala secreta: ${SALAS[e.i].name}! Toque em Entrar`,5000)}
  else if(e.k==='fissura'){sfx('w_onda');rings.push({x:W/2,y:rowY(toolRow()),t:0,k:'anel',a:0},{x:W/2,y:rowY(toolRow()),t:-.3,k:'anel',a:0});for(let c=0;c<COLS;c++)texts.push({x:colX(c),y:rowY(S.dep[c]),life:.5,t:'✦',c:'#b06aff'})}
  else if(e.k==='queda'){sfx('rock');if(!calm)for(let i=0;i<6;i++)spark({x:colX(e.c)+(Math.random()-.5)*cell(),y:rowY(e.row),vx:(Math.random()-.5)*60,vy:20,life:1,c:'#cfd0da',floor:rowY(e.row)+cell()*.95,z:5})}
  else if(e.k==='vapor'){sfx('crystal');texts.push({x:colX(e.c),y:rowY(e.row)-16,life:1.2,t:'Vapor: +30% de velocidade',c:'#bff4ff'})}
  else if(e.k==='diamante'){sfx('crystal');texts.push({x:colX(e.c),y:rowY(e.row)-16,life:1.4,t:`Diamante +$ ${fmt(e.m)}`,c:'#7ff0ff'})}
  else if(e.k==='raio'){sfx('boom');if(!calm)shake=8;bolts.push({x:colX(e.c),y:rowY(e.row),t:.35})}
  else if(e.k==='drill'){beams.push({drill:true,col:e.c,row:e.row,life:.18})}
  else return false;
  return true;
}
function mythCard(){
  sfx('win');if(!$('game').classList.contains('zen')&&!calm)shake=20;const c=skinCanvas('tnt');
  modal('O impossível aconteceu',c,el('p',null,`Boneco TNT desbloqueado na tentativa ${S.x.tnt.toLocaleString('pt-BR')}. A chance era de 0,000001%.`),el('p','note','Título: Mito Vivo da Pólvora'),btn('big danger','Vestir agora',()=>{wearSkin('tnt');closeModal();save()}),btn('big off','Depois',closeModal));
}

/* ---------- habilidades, pet e calamidade ---------- */
function castAb(i){
  if(F&&F.phase!=='fight'||!useAb(i,!!F))return;sfx('skill');say3(null,ABIL[i].name+'!');punch(20,4);
  if(F&&i===3)heavyHit(pDmg()*58,'#ffb070');
  if(!F)follow();ui();save();
}
function castPet(){
  const p=F?null:usePet();if(!p)return;sfx('skill');if(!calm)shake=5;say3('pet',p.q+'!');follow();ui();save();
}
function calmDown(){
  if(S.x.cala){answer(1);sfx('metal');if(!calm)shake=4}
  else{const v=vent();if(v){sfx('chest');toast(`Pressão aliviada: +$ ${fmt(v)}`,1800)}}
  ui();
}
/* selos da esquerda: só aparecem quando dá para usar */
function buildSide(){
  const chip=(id,icon,fn)=>{const b=document.createElement('button');b.type='button';b.id=id;b.className='tick';b.innerHTML=ico(icon)+'<span></span>';b.addEventListener('click',()=>{fn();ui()});$('side').append(b)};
  chip('cInst','alerta',calmDown);chip('cPile','pilha',()=>takePile(20));chip('cGeo','geodo',()=>geodeCard());chip('cLift','descer',()=>liftCard());chip('cSon','radar',sonar);
  $('calm').addEventListener('click',calmDown);const door=document.createElement('button');door.type='button';door.id='sala';door.className='act door';door.hidden=true;door.addEventListener('click',roomCard);$('acts').append(door);
}
function sideUi(){
  const x=S.x,c=x.cala,off=!!F||S.arrived;
  const tick=(id,on,t,warn,label)=>{const b=$(id);b.hidden=!on||off;if(b.hidden)return;set(b.lastChild,t);b.classList.toggle('warn',!!warn);b.setAttribute('aria-label',label);b.title=label};
  tick('cInst',!c&&(x.cal>25||x.calm>0),x.calm>0?'Calmo':Math.floor(x.cal)+'%',x.cal>75,'Instabilidade do planeta. Toque a partir de 40% para aliviar e ganhar um pouco');
  $('cInst').style.setProperty('--k',x.cal+'%');
  tick('cPile',x.pile.n>=3,saturated()?'Cheio':String(Math.floor(x.pile.n)),saturated(),'Minério no chão, esperando coleta. Toque para recolher com 10% a mais. Quando enche, metade do valor novo se perde');
  tick('cGeo',x.geo>0,String(x.geo),false,'Geodos para raspar');
  tick('cLift',x.dive||canDive(),x.dive?fmt1(LIFT[x.dive.n])+'x':'Descer',false,'Elevador de risco');
  tick('cSon',true,sonarT>0?'Ligado':sonarCd>0?Math.ceil(sonarCd)+' s':'Sonar',false,'Sonar: mostra os blocos raros e as salas secretas mais abaixo. Tecla R');$('cSon').classList.toggle('dim',sonarCd>0&&sonarT<=0);
  const b=$('calm');b.hidden=!c||off;if(!b.hidden)set(b,`${CALA[c.k].act} ${c.got}/${CAL_NEED} · ${Math.ceil(c.t)} s`);
  const d=$('sala');d.hidden=!x.salas.length||off;if(!d.hidden)set(d,`Entrar: ${SALAS[x.salas[0]].name}`);
}

/* ---------- sonar: um pulso mostra as 20 linhas de baixo ---------- */
let sonarT=0,sonarCd=0,chatT=14;
function sonar(){
  if(F||S.arrived||sonarCd>0)return;sonarT=10;sonarCd=45;sfx('w_sonda');sfx('w_onda');
  const r0=toolRow();let n=0,q=0;for(let r=r0;r<r0+20;r++)for(let c=0;c<COLS;c++)if(r>=S.dep[c]&&r<P().len){if(roomAt(c,r))q++;else if(special(c,r))n++}
  toast(q?`Sonar: ${plural(q,'sala secreta','salas secretas')} e ${plural(n,'bloco raro','blocos raros')}`:n?`Sonar: ${plural(n,'bloco raro','blocos raros')} logo abaixo`:'Sonar: nada raro nas próximas 20 linhas',3000);
}
function drawSonar(s){
  if(sonarT<=0)return;const a=10-sonarT,y0=rowY(toolRow());
  if(a<1.6&&!calm)for(let i=0;i<3;i++){const k=(a-i*.25)/1.1;if(k<0||k>1)continue;cx.globalAlpha=1-k;cx.strokeStyle='#5ad8ff';cx.lineWidth=4;cx.beginPath();cx.arc(px,y0,Math.max(W,H)*k,0,7);cx.stroke()}
  /* mapinha: 7 colunas por 20 linhas, sempre inteiro na tela */
  const u=Math.min(13,(H*.42)/20),w=u*COLS,h=u*20,x=W-w-22,y=Math.max(176,H*.3),r0=toolRow();
  cx.globalAlpha=Math.min(1,sonarT,a*3)*.94;cx.fillStyle='#06121cdd';cx.strokeStyle='#5ad8ff';cx.lineWidth=1.5;cx.beginPath();cx.roundRect(x-8,y-24,w+16,h+32,10);cx.fill();cx.stroke();
  cx.fillStyle='#bfeaff';cx.font='600 11px Inter,sans-serif';cx.textAlign='center';cx.fillText('Sonar',x+w/2,y-8);
  for(let j=0;j<20;j++)for(let c=0;c<COLS;c++){const r=r0+j,X=x+c*u,Y=y+j*u;if(r>=P().len)continue;if(r<S.dep[c]){cx.fillStyle='#000';cx.fillRect(X,Y,u-1,u-1);continue}const q=roomAt(c,r),sp=special(c,r);cx.fillStyle=q?'#fff':sp?SPECIALS[sp].c:'#1b3344';if(q||sp)cx.fillRect(X,Y,u-1,u-1);else cx.fillRect(X+u*.3,Y+u*.3,u*.3,u*.3)}
  const k=(a*.8)%1;cx.fillStyle='#5ad8ff44';cx.fillRect(x,y+h*k,w,3);cx.globalAlpha=1;
}
/* porta entalhada na rocha: quebre o bloco para entrar */
function drawDoor(q,x,y,s){
  const c=SALAS[q.k].c,p=calm?.8:.65+.35*Math.sin(performance.now()/260);
  cx.fillStyle='#120d1a';cx.fillRect(x+3,y+3,s-6,s-6);cx.fillStyle=c+'44';cx.beginPath();cx.moveTo(x+s*.24,y+s*.92);cx.lineTo(x+s*.24,y+s*.42);cx.arc(x+s*.5,y+s*.42,s*.26,Math.PI,0);cx.lineTo(x+s*.76,y+s*.92);cx.fill();
  cx.globalAlpha=p;cx.strokeStyle=c;cx.lineWidth=Math.max(2,s*.05);cx.stroke();cx.beginPath();cx.moveTo(x+s*.5,y+s*.2);cx.lineTo(x+s*.5,y+s*.92);cx.stroke();cx.fillStyle='#fff';cx.beginPath();cx.arc(x+s*.42,y+s*.62,s*.04,0,7);cx.arc(x+s*.58,y+s*.62,s*.04,0,7);cx.fill();cx.globalAlpha=1;
  lights.push([x+s/2,y+s/2,s*1.5*p,.95]);
}
/* linha de energia entre dois amigos lado a lado */
function drawPair(m,o,s){
  const y=q=>rowY(Math.min(S.dep[q.col],P().len))-s*.35,x1=colX(m.col),y1=y(m),x2=colX(o.col),y2=y(o);cx.strokeStyle='#ffd98a';cx.lineWidth=2;cx.globalAlpha=calm?.6:.45+.25*Math.sin(performance.now()/300);cx.setLineDash([4,5]);cx.beginPath();cx.moveTo(x1,y1);cx.quadraticCurveTo((x1+x2)/2,Math.min(y1,y2)-s*.35,x2,y2);cx.stroke();cx.setLineDash([]);cx.globalAlpha=1;
}

/* ---------- falas: balãozinhos curtos em cima de cada um ---------- */
const FALA=[
  ['Bora cavar!','Já vi pedra pior','Cadê meu café?','Essa eu quebro'],
  ['Sigam o mapa!','Mais fundo!','Anotado','Cheiro de ouro'],
  ['Pedra? Cadê?','Deixa comigo','Quebra tudo!','Tô só aquecendo'],
  ['Silêncio… ouviu?','Tem algo ali','Fé na picareta','Eu avisei'],
  ['Calculando…','Vai dar certo','Quase explodiu','Mais pressão!'],
  ['Cuidado aí','Essa brilha!','Capacete, gente','Olha o teto'],
  ['Bip.','Sinal forte','Órbita estável','Bip bip!']];
const TERRA_FALA=['Quanta raiz!','Tudo flutua aqui','Areia no sapato','Que calor!','Que frio…','Olha os anéis!','Meus joelhos!'];
const chat=m=>S.queue.length?'Chefe à vista!':S.x.cal>70?'Tá tremendo…':S.x.salas.length?'Tem uma porta ali!':Math.random()<.3?TERRA_FALA[S.planet]:FALA[m.i%FALA.length][Math.floor(Math.random()*4)];
let talk=[];
/* m: ajudante, 'pet' ou null para você */
function say3(m,t){talk=talk.filter(q=>q.m!==m);talk.push({m,t,life:1.9});if(talk.length>4)talk.shift()}
function drawTalk(s,dt){
  for(const q of talk){
    q.life-=dt;let x,y;
    if(q.m&&q.m!=='pet'){x=colX(q.m.col);y=rowY(Math.min(S.dep[q.m.col],P().len))-s*.98}else{x=q.m?px+s*.95:px;y=rowY(toolRow())-s*(q.m?.6:HERO_UP[S.tool]+1.02)}
    if(y<60||y>H-70)continue;cx.globalAlpha=Math.max(0,Math.min(1,q.life*3));cx.font='600 12px Inter,sans-serif';const w=cx.measureText(q.t).width+18;x=Math.max(w/2+6,Math.min(W-w/2-6,x));
    cx.fillStyle='#f6f2ff';cx.beginPath();cx.roundRect(x-w/2,y-24,w,22,11);cx.fill();cx.beginPath();cx.moveTo(x-5,y-4);cx.lineTo(x+5,y-4);cx.lineTo(x,y+3);cx.fill();cx.fillStyle='#17131c';cx.textAlign='center';cx.fillText(q.t,x,y-9);cx.globalAlpha=1;
  }
  talk=talk.filter(q=>q.life>0);
}

/* aura do aprimoramento: +5 brilha, +10 solta faíscas, +15 vira cósmica */
function auraAt(g,x,y,r){
  const n=aura();if(n<5)return;const t=calm?0:performance.now()/1000,c=n>14?`hsl(${(t*60)%360} 90% 70%)`:n>9?'#ffb84d':'#7fd8ff',q=g.createRadialGradient(x,y,r*.1,x,y,r);
  g.save();g.globalAlpha=.5;q.addColorStop(0,c);q.addColorStop(1,'transparent');g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,7);g.fill();
  if(n>9){g.globalAlpha=.95;g.fillStyle=c;for(let i=0;i<(n>14?10:6);i++){const a=i*(n>14?.628:1.047)+t*1.2,d=r*(.62+.12*Math.sin(t*3+i));g.beginPath();g.arc(x+Math.cos(a)*d,y+Math.sin(a)*d*.8,r*.035,0,7);g.fill()}}
  if(n>14){g.strokeStyle=c;g.lineWidth=r*.025;g.beginPath();g.ellipse(x,y,r*.8,r*.26,t*.4,0,7);g.stroke()}
  g.restore();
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
const coin=n=>plural(n,'fragmento','fragmentos');
const goalList=(list,done)=>list.map((t,i)=>{const g=el('div','goal'+(done(i)?' ok':''));g.append(el('span',null,t[0]),el('span',null,t[1]));return g});
function drawArms(){
  const st=Object.keys(ARMS).map(k=>{const p=wProgress(k);return[p.l,Math.round(p.k*50)]});
  panel('arm',[S.x.w,S.x.wOpen,st,S.x.skin],()=>[
    ...(skin('tnt')?[el('p','note','O Boneco TNT guardou sua arma. Ela volta quando você trocar de traje.')]:[]),
    ...Object.keys(ARMS).map(k=>{
      const a=ARMS[k],p=wProgress(k),open=S.x.wOpen.includes(k),on=S.x.w===k,nx=WMARK.find(m=>m>p.l);
      return row3({id:'arm'+k,name:a.name,tag:on?'Em uso':'',ico:open?ARMICO[k]:'cadeado',c:a.c,txt:open?`Nv. ${p.l}${nx?` • marco no ${nx}`:' • todos os marcos'}`:a.txt,btn:on?'Em uso':open?'Usar':PLANETS[a.planet].name,off:on||!open,state:on?'max':open?'can':'lock',k:open&&!on?p.k:undefined,fn:()=>{wield(k);held=null;sfx('w_'+k)},
        more:[a.txt+'.',...goalList(a.m.map((m,i)=>[m,'nv '+WMARK[i]]),i=>p.l>=WMARK[i])]})}),
    el('p','note','A arma em uso ganha nível com os blocos que você quebra. Cada nível dá 1% de dano, e nos marcos 10, 25, 50 e 100 ela muda de aparência.')]);
}
function drawAbils(){
  const x=S.x;
  panel('hab',[x.sp,x.ab,x.pas,x.abOn,x.petOn,x.act[0]],()=>{
    const out=[h3(`${plural(x.sp,'ponto','pontos')} para gastar`)];
    ABIL.forEach((q,i)=>{const l=lvAb(i),up=x.sp>0&&l<5,cd=Math.round(q.cd*cdMul()*(1-.08*Math.max(0,l-1)));
      const r=row3({id:'hab'+q.id,name:q.name,tag:l?`${l}/5`:'',ico:ABICO[i],c:['#ffd23f','#7fd8ff','#bff4ff','#ffa07a','#c084fc'][i],txt:q.txt,btn:l?up?'Subir':'Usar':'Aprender',off:!l&&!up,state:up?'can':l?'':'lock',fn:()=>{if(up){if(learnAb(i))sfx('buy')}else castAb(i)},
        more:[`${q.txt}. Recarga de ${cd} s.`,l?toggle('Automática',WHEN[i],x.abOn[i],()=>{x.abOn=x.abOn.map((v,j)=>j===i?!v:v)}):'',l&&up?chipsOf(chip('Usar agora',()=>castAb(i),{off:1})):'']});out.push(r)});
    out.push(toggle('Pet automático','O pet principal usa a habilidade assim que recarrega',x.petOn,()=>{x.petOn=!x.petOn}));
    PASS.forEach((b,bi)=>{out.push(h3('Passivas: '+b.name));Object.entries(b.n).forEach(([k,[n,t]])=>{const l=lvPas(k),top=l>=PASS_MAX;out.push(row3({id:'pas'+k,name:n,tag:`${l}/${PASS_MAX}`,ico:['ima','alvo','alerta'][bi]||'estrela',txt:t(Math.min(PASS_MAX,l+1)),btn:top?'MÁX':'1 ponto',off:top||!x.sp,state:top?'max':x.sp?'can':'poor',fn:()=>{if(learnPas(k))sfx('buy')},more:[l?`Agora: ${t(l)}.`:'']}))})});
    out.push(el('p','note','Cada planeta terminado e cada prestígio dão 1 ponto. No computador, as teclas 1 a 5 também usam.'));return out;
  });
}
function drawPets(){
  panel('pet',[S.x.pets,S.x.act,S.x.ess,petSlots(),S.x.fx.pet,S.x.exp.map(e=>e.k)],()=>[
    h3(`Ativos: ${S.x.act.length} de ${petSlots()}`,`${fmt(S.x.ess)} de essência`),
    ...Object.keys(PETS).map(k=>{
      const p=PETS[k],l=petL(k),i=S.x.act.indexOf(k),out=petAway(k),max=l>=50,cost=petCost(k),can=l&&!max&&S.x.ess>=cost;
      if(!l)return row3({id:'pet'+k,name:p.name,ico:'cadeado',txt:p.planet<0?'Final da trilha do mês':`Vença o golem ${em(PLANETS[p.planet].name)}${k==='toupeira'?' ou o 1º chefe':''}`,state:'lock',more:[`${p.q}: ${p.qt}.`]});
      return row3({id:'pet'+k,name:p.name,tag:out?'Viajando':i===0?'Principal':i>0?'Ativo':'',art:petPic(k),c:p.c,txt:`Nv. ${l} • ${STAGE[petStage(k)]}`,btn:max?'MÁX':`${cost} ess.`,off:!can,state:max?'max':can?'can':'poor',k:max?undefined:S.x.ess/cost,fn:()=>{if(growPet(k))sfx('buy')},
        more:[`${p.q}: ${p.qt}.`,`Coleção: ${p.col(petStage(k))}. Vale mesmo guardado.`,l<25?`Muda de forma no nível ${l<10?10:25}.`:'',out?'':chipsOf(chip(i<0?'Ativar':'Guardar',()=>togglePet(k),{off:1}),i!==0?chip('Tornar principal',()=>leadPet(k),{off:1}):null)]})}),
    el('p','note','O principal usa a habilidade sozinho. Chefes, meteoros e expedições dão essência.')]);
}
function drawPrestige(){
  const g=S.planet?fragGain():0,x=S.x;
  panel('pre',[x.frag,x.selo,x.prest,g,x.sel,S.planet,S.arrived,x.shop,x.auto,x.af],()=>{
    const c=card('Voltar à Terra');c.querySelector('h2').append(el('span',null,coin(x.frag)));
    c.append(el('p','note','Troca o avanço por Fragmentos de Núcleo. Recomeçam: dinheiro, ferramentas, melhorias, equipe e planeta. Fica todo o resto.'));
    const b=holdBtn('big is-prestige',canPrestige()?`Segure: +${coin(g)}`:S.arrived?'Viaje primeiro':'Chegue à Lua para liberar',()=>{const n=prestige();parts=[];bombs=[];cam=0;px=toolX();lastTier=null;sfx('win');toast(`+${coin(n)}. A Terra espera você`,5000)});b.disabled=!canPrestige();c.append(b);
    const out=[c],SI=['motor','moeda','engrenagem','nucleo'];
    SHOP.forEach((b,bi)=>{out.push(h3(b.name));
      for(const k in b.n){const n=b.n[k],l=lvShop(k),max=l>=n.max,can=canShop(k),a={autobuy:'buy',autogeo:'geo'}[k];
        out.push(row3({id:'pre'+k,name:n.name,tag:n.max>1?`Nv. ${l}`:'',ico:SI[bi]||'nucleo',c:'var(--accent-prestige)',txt:n.txt(max?l:l+1),btn:max?n.max===1?'Ativo':'MÁX':`${shopCost(k)} frag.`,off:!can,state:max?'max':can?'can':'poor',k:max?undefined:x.frag/shopCost(k),fn:()=>{if(buyShop(k))sfx('buy')},more:[l&&!max?`Agora: ${n.txt(l)}.`:'',a&&l?toggle('Ligado','Funciona sozinho',x.auto[a],()=>{x.auto={...x.auto,[a]:!x.auto[a]}}):'']}))}
      if(bi===3)out.push(el('p','note','Planeta da afinidade:'),choices(Object.fromEntries(PLANETS.map((p,i)=>[i,p.name])),String(x.af),i=>x.af=+i))});
    out.push(h3('Selos Cósmicos',`Você tem ${x.selo}`),...Object.entries(SEALS).map(([k,v])=>{const on=x.sel[k],can=!on&&x.selo>=v.cost;return row3({id:'sel'+k,name:v.name,ico:'selo',c:'#ff9ee0',txt:v.txt,btn:on?'Ativo':plural(v.cost,'selo','selos'),off:!can,state:on?'max':can?'can':'poor',k:on?undefined:x.selo/v.cost,fn:()=>{if(buySeal(k))sfx('win')},more:['Terminar um sistema dá 3 selos. Conquistas por nível também dão.']})}));
    return out;
  });
}
function drawRefinery(){
  const x=S.x;
  panel('ref',[x.ore.map(v=>Math.floor(v/10)),x.bar,x.ref,x.liga,Math.floor(crossed()*100),S.opts.ref],()=>{
    const out=[h3('Minério guardado',plural(x.bar,'barra','barras'))];
    PLANETS.forEach((p,i)=>{if(!x.tot[i])return;const n=Math.floor(x.ore[i]/BAR_ORE);out.push(row3({id:'ore'+i,name:p.name,ico:'minerio',c:p.col,txt:`${fmt(Math.floor(x.ore[i]))} t`,btn:n?`+${plural(n,'barra','barras')}`:'Fundir',off:!n,state:n?'can':'poor',k:n?undefined:x.ore[i]/BAR_ORE,fn:()=>{if(smelt(i))sfx('metal')},more:[`${BAR_ORE} t viram 1 barra.`]}))});
    out.push(h3('Ligas planetárias'),...LIGAS.map((g,i)=>{const n=lvLiga(i),max=n>=LIGA_MAX,can=canLiga(i);return row3({id:'lig'+i,name:g.name,tag:`Nv. ${n}`,ico:'barra',c:'#ffb070',txt:n?`+${g.v*n}% de ${g.txt}`:`Dá ${g.v}% de ${g.txt}`,btn:max?'MÁX':plural(ligaBar(i),'barra','barras'),off:!can,state:max?'max':can?'can':'poor',k:max?undefined:Math.min(x.bar/ligaBar(i),...LIGA_OF[i].map(p=>x.ore[p]/ligaOre(i))),fn:()=>{if(forgeLiga(i))sfx('metal')},more:[max?'':`Próximo nível: +${g.v*(n+1)}%. Usa ${plural(ligaBar(i),'barra','barras')} e ${fmt(ligaOre(i))} t ${LIGA_OF[i].map(p=>de(PLANETS[p].name)).join(' e ')}.`]})}));
    out.push(h3('Refinador de viagem'),...Object.entries(REFS).map(([k,v])=>{const l=lvRef(k),max=l>=v.max,can=!max&&x.bar>=refCost(k);return row3({id:'rf'+k,name:v.name,tag:`Nv. ${l}`,ico:'pilha',txt:v.txt(Math.min(v.max,l+1)),btn:max?'MÁX':`${refCost(k)} barras`,off:!can,state:max?'max':can?'can':'poor',k:max?undefined:x.bar/refCost(k),fn:()=>{if(buyRef(k))sfx('buy')},more:['Ao viajar, o minério cai pelos pinos com a gravidade do planeta e vira barras.']})}),
      toggle('Mostrar ao viajar','Desligue para só receber as barras',S.opts.ref!==false,()=>{S.opts.ref=S.opts.ref===false}),
      el('p','note',`Minério de vários planetas também ajuda a achar relíquias: hoje, +${pct(crossed())}.`));
    return out;
  });
}
const DEP=['da Terra','da Lua','de Marte','de Vênus','de Netuno','de Saturno','de Júpiter'],de=n=>DEP[PLANETS.findIndex(p=>p.name===n)];
function featRows(){
  return Object.keys(FEATS).map(k=>{const f=FEATS[k],t=tierOf(k),v=f.v(),top=t>=f.g.length,g=f.g[t],can=canFeat(k);
    return row3({id:'feat'+k,name:f.name,tag:t?featName(k,t-1):'',ico:'trofeu',c:'#ff9ee0',txt:top?'Completa':f.low?`Meta: até ${fmt1(g)} min`:`${fmt(Math.floor(v))} de ${fmt(g)}`,btn:top?'MÁX':can?'Receber':featName(k,t),off:!can,state:top?'max':can?'can':'poor',k:top||f.low?undefined:v/g,fn:()=>{const p=claimFeat(k);if(p){sfx('win');toast(`${f.name}: ${p}`,5000)}},more:[`${f.txt}. ${f.b}.`,f.low&&isFinite(v)?`Seu melhor: ${mmss(S.x.fast)}.`:'']})});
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
    const f=[h3('Loja de fichas',plural(x.ficha,'ficha','fichas')),...FAIR.map((v,i)=>row3({id:'fair'+i,name:v.name,ico:'ficha',c:'#34d399',txt:'Fichas de eventos e do Arcade',btn:`${v.cost} fichas`,off:x.ficha<v.cost,state:x.ficha<v.cost?'poor':'can',k:x.ficha/v.cost,fn:()=>{if(buyFair(i))sfx('buy')},more:['Fichas vêm de eventos, meteoros, calamidades, contratos e do Arcade.']}))];
    return[live,day,t,...f,ag,al];
  });
}
function skinCanvas(k){const c=document.createElement('canvas');c.width=176;c.height=220;c.className='skinpic';person(c.getContext('2d'),88,204,21,.2,k);return c}
const FXS={
  arma:['Cor da arma',{padrao:['Original',()=>true],ouro:['Plasma dourado',()=>Object.keys(ARMS).some(k=>wl(k)>=25),'arma no nível 25'],vazio:['Void violeta',()=>S.x.prest>=3,'3 prestígios'],arco:['Arco voltaico',()=>tierOf('colecionador')>0,'2 armas no nível 25']}],
  imp:['Efeito do golpe',{faiscas:['Faíscas',()=>true],anel:['Anel',()=>S.st.blocks>=2000,'2.000 blocos'],pixel:['Pixel retrô',()=>S.x.prest>=1,'1 prestígio'],poeira:['Poeira estelar',()=>S.gal>=1,'segundo sistema']}],
  pet:['Acessório dos pets',{nada:['Nenhum',()=>true],capacete:['Capacete espacial',()=>Object.keys(S.x.pets).some(k=>petL(k)>=10),'pet no nível 10'],coroa:['Coroa',()=>S.x.prest>=1,'1 prestígio'],trilha:['Trilha de luz',()=>Object.keys(S.x.pets).some(k=>petL(k)>=25),'pet no nível 25']}]};
function skinCard(k){
  const s=SKIN[k],own=ownSkin(k),d=el('div','skin'+(own?'':' no')+(S.x.skin===k?' use':'')+(s.gem?' exc':'')),n=el('b',null,s.name);d.style.setProperty('--rc',RAR[s.r].c);
  const f=s.feat,how=s.how||(f?`${FEATS[f[0]].name}, nível ${TIER[f[1]-1]}`:!s.gem&&s.planet>S.planet&&!S.gal?`À venda ${em(PLANETS[s.planet].name)}`:'');
  d.append(skinCanvas(k),n,el('small',null,s.txt));
  if(own){const b=el('button','rb',S.x.skin===k?'Vestido':'Vestir',()=>{wearSkin(k);held=null;sfx('buy')});b.disabled=S.x.skin===k;d.append(b)}
  else if(s.gem){const b=el('button','rb',`${s.gem} gemas`,()=>{if(buySkin(k)){sfx('win');wearSkin(k)}});b.disabled=S.x.gem<s.gem;d.append(b)}
  else if(!how){const b=el('button','rb',`$ ${fmt(skinPrice(k))}`,()=>{if(buySkin(k))sfx('chest')});b.disabled=S.money<skinPrice(k);d.append(b)}else d.append(el('small','note',how));
  return d;
}
function drawSkins(){
  const aff=Object.keys(SKIN).map(k=>S.money>=skinPrice(k));
  panel('ski',[S.x.skins,S.x.skin,Math.floor(S.x.tnt/25),S.planet,S.gal,aff,S.x.fx,S.x.title,S.x.prest,Object.keys(FXS).map(g=>Object.values(FXS[g][1]).map(o=>o[1]()))],()=>{
    const grid=el('div','skins');for(const k in SKIN)if(!SKIN[k].gem||ownSkin(k))grid.append(skinCard(k));
    const out=[el('p','note',`Cada traje dá 1% de dano e minério para sempre, mesmo guardado, e os exclusivos dão 3%.${S.x.title?` Seu título: ${S.x.title}.`:''}`),grid,btn('big off','Ver trajes exclusivos',()=>setTab('exc')),el('p','note',`Boneco TNT: ${S.x.tnt.toLocaleString('pt-BR')} tentativas. A chance é de 1 em 100 milhões por bloco, geodo, chefe, meteoro ou minijogo.`)];
    for(const g in FXS){const c=card(FXS[g][0]),d=el('div','two');for(const o in FXS[g][1]){const[n,ok,how]=FXS[g][1][o],b=el('button','pickm',null,()=>{S.x.fx={...S.x.fx,[g]:o}});b.append(n);if(!ok()){b.disabled=true;b.append(el('small','note',how))}b.setAttribute('aria-pressed',String(S.x.fx[g]===o));d.append(b)}c.append(d);out.push(c)}
    return out;
  });
}
buildSide();
addEventListener('pointerup',release);addEventListener('pointercancel',()=>held=null);addEventListener('blur',()=>held=null);

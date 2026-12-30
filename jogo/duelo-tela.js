/* ---------- duelo com o chefe: arena, chefes e sinais ---------- */
const bossCv=document.createElement('canvas'),bg2=bossCv.getContext('2d'),denCv=document.createElement('canvas');
let denKey='',dfx=[],shots=[],calls=[],heroX=0,lunge=0,recoil=0,bossFlash=0,redT=0,ghostT=0,tut=null,endCardT=0,roarT=0;
const HEX=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const mix=(a,b,k)=>{const x=HEX(a),y=HEX(b);return'#'+x.map((v,i)=>Math.round(v+(y[i]-v)*k).toString(16).padStart(2,'0')).join('')};
const BOSSCOL=['#c8587c','#3f9a62','#7a5ac8','#8f8274'];
const hex6=c=>c.length===4?'#'+[...c.slice(1)].map(x=>x+x).join(''):c.slice(0,7);
/* cada planeta tinge o chefe com a própria cor */
function bossPal(k){const p=P(),b=mix(BOSSCOL[k],hex6(p.layers[1][2]),.28);return{b,d:mix(b,'#07040c',.62),dd:mix(b,'#07040c',.82),l:mix(b,'#ffffff',.38),g:hex6(p.layers[p.layers.length-1][2])}}
function arenaBox(){
  const lw=Math.min(W*.19,122),fy=H*.86,R=Math.max(46,Math.min(W*.29,H*.225,176));
  return{lw,fy,R,bx:W/2+(calm?0:Math.sin(performance.now()/1300)*R*.09),by:Math.max(H*.4,R*1.25+64),x:l=>W/2+(l-2)*lw};
}
const say2=(t,c='#fff',big=false)=>{calls.push({t,c,big,life:big?1.5:1});if(calls.length>3)calls.shift()};

/* ---------- começo e fim ---------- */
function startFight(){
  const b=S.queue[0];if(!b||F||trip||G)return;
  /* no celular a gaveta fecha: o duelo precisa da tela inteira */
  if(S.opts.open&&narrow())panelOpen(false);closePop();
  F=newDuel(b);dfx=[];shots=[];calls=[];balls=[];tut=null;heroX=arenaBox().x(2);lunge=recoil=bossFlash=redT=0;held=null;
  S.crew.forEach(m=>{m.acc=0;m.stun=0});sfx('roar');$('fim').hidden=true;if(!calm)shake=10;ui();cv.focus({preventScroll:true});
}
function endFight(win){
  S.crew.forEach(m=>m.stun=0);sfx(win?'win':'lose');
  if(!win){duelLost();save();return}
  punch(60,12);shake=calm?0:20;const g=duelPrize();events=events.filter(e=>e.k==='pet'||e.k==='skin');F.prize=g;save();
}
function closeFight(){
  const f=F,g=f.prize;F=null;acc=0;
  if(!g){const v=Math.round(S.queue[0].hp/S.queue[0].max*100);toast(v>99?`${LAIR[f.k].name} foi embora inteiro. Fique mais forte e tente de novo`:`${LAIR[f.k].name} recuou ferido. Ele volta com ${v}% da vida`,5000);ui();return}
  const L=$('fim'),r=el('b','nota',g.rank);r.style.color=RANK[g.rank].c;
  const loot=[`$ ${fmt(g.money)}`,title(g.item),g.gear&&title(g.gear),g.relic!==undefined&&'Relíquia: '+RELICS[g.relic],g.dust&&`${fmt(g.dust)} de pó`,g.gem&&'1 gema','1 ponto de talento'].filter(Boolean);
  const how=f.good?[`${f.good} ${f.good===1?'resposta certa':'respostas certas'}`,f.hits?`${f.hits} ${f.hits===1?'golpe levado':'golpes levados'}`:'nenhum golpe levado'].join(', '):'A equipe lutou sozinha. Jogando, a nota e o prêmio sobem';
  L.replaceChildren(r,el('h2',null,`${LAIR[f.k].name} caiu`),el('p','note',how+'.'),el('p','loot',loot.join(' · ')),el('p','veio',`Veio aberto: minério em dobro por ${VEIN} s`));
  L.hidden=false;clearTimeout(endCardT);endCardT=setTimeout(()=>L.hidden=true,6500);ui();
}
/* golpes que vêm de fora do duelo: bomba, habilidade e ajudante */
function heavyHit(d,c){if(!F||F.phase!=='fight')return;wound(F,d);bossFlash=1;recoil=1;punch(30,8);const a=arenaBox();balls.push({x:a.bx,y:a.by-a.R*.3,t0:0,t:fmt(d),big:true,c:c||'#ffd23f'})}

/* ---------- toque ---------- */
const crewSpot=i=>{const a=arenaBox(),side=i%2?1:-1,n=i>>1;return{x:W/2+side*(Math.min(W/2,a.lw*3.7)-Math.min(30,W*.075)-n%2*Math.min(46,W*.09)),y:a.fy-H*.1-n*H*.075}};
const rockAt=r=>{const a=arenaBox(),k=1-r.t/r.T;return[a.bx+(a.x(r.l)-a.bx)*Math.min(1,k*1.5),a.by-a.R*.9+(a.fy-a.R*.25-a.by+a.R*.9)*k*k]};
function tapDuel(x,y){
  if(F.phase==='rise'){if(F.t>.5)F.t=9;return}if(F.phase!=='fight')return;
  const a=arenaBox();
  for(const r of F.rocks){const[p,q]=rockAt(r);if(Math.hypot(x-p,y-q)<Math.max(40,a.R*.34)&&duelRock(r))return}
  for(let i=0;i<S.crew.length;i++){const m=S.crew[i],q=crewSpot(i);if(m.stun>0&&Math.abs(x-q.x)<30&&Math.abs(y-q.y+20)<34){m.stun=0;F.idle=0;sfx('buy');return}}
  if(y>a.fy-H*.13){duelMove(Math.max(0,Math.min(4,Math.round((x-W/2)/a.lw)+2)));return}
  strikeBoss((x-a.bx)/a.R,(y-a.by)/a.R);
}
let tapT=0;
function strikeBoss(wx,wy){
  const r=duelTap(wx,wy);if(r!=='golpe')return;
  /* golpes a mais: no máximo 6 por segundo contam */
  const now=performance.now();if(now-tapT<160)return;tapT=now;swing=1;
  const w=strike(Math.max(pDmg()*clickMul(),teamDps()*.05));duelHurt('me',w.d,w.cr);warm();
}
/* espaço: rebate a pedra da sua faixa ou acerta o chefe */
function duelKey(){const r=F.rocks.find(r=>r.l===F.lane&&r.t<r.T*.7)||F.rocks.find(r=>r.t<.5);if(F.phase==='rise'){if(F.t>.5)F.t=9}else if(!(r&&duelRock(r)))strikeBoss(F.weak?F.weak.x:9,F.weak?F.weak.y:9)}

/* ---------- passo a passo ---------- */
const TUTOR={
  faixa:[()=>F.haz.some(h=>h.l===F.lane&&h.t<h.T*.62),'Chão vermelho: toque em outra faixa'],
  pedra:[()=>F.rocks.some(r=>r.t<r.T*.62),'Pedra dourada: toque nela para rebater'],
  grito:[()=>F.shout&&F.shout.t<.62,'Anel fechou: toque no chefe agora'],
  fraco:[()=>F.broken>0&&F.weak,'Ele caiu: toque nos alvos']};
function stepFight(dt){
  if(F.phase==='die'&&F.t>=1.9||F.phase==='flee'&&F.t>=1.5){closeFight();return}
  /* na primeira vez de cada sinal, o tempo anda devagar até você responder */
  if(tut){tut.t+=dt;if(F.man>tut.man||tut.t>3)tut=null;else dt*=.08}
  else if(F.phase==='fight'&&!document.hidden)for(const k in TUTOR)if(!S.x.tut[k]&&TUTOR[k][0]()){S.x.tut[k]=1;tut={k,t:0,man:F.man};break}
  if(F.phase==='fight'&&F.time<10&&Math.ceil(F.time*2)!==F.beat){F.beat=Math.ceil(F.time*2);if(F.beat%2===0||F.time<5)sfx('beat')}
  duelTick(dt);
  const a=arenaBox();
  for(const e of F.ev){
    if(e.k==='dano'){
      const me=e.who==='me',i=me?-1:S.crew.findIndex(m=>m.i===e.who),q=me?{x:heroX,y:a.fy-a.R*.5}:crewSpot(i);sfx(e.cr?'crit':me?'w_'+S.x.w:'hit');
      if(shots.length<16)shots.push({x:q.x,y:q.y-(me?0:16),tx:a.bx+(Math.random()-.5)*a.R,ty:a.by+(Math.random()-.4)*a.R*.8,t:0,c:me?armColor():CREW[e.who].color,big:e.cr});
      if(e.cr){recoil=Math.max(recoil,.5);bossFlash=Math.max(bossFlash,.5)}balloon(e.who,a.bx+(Math.random()-.5)*a.R*1.3,a.by-a.R*(.2+.5*Math.random()),e.d,e.cr,true);
    }
    else if(e.k==='bateu'){lunge=1;sfx('boom');if(!calm)shake=Math.max(shake,7);dfx.push({k:e.kind,l:e.l,t:0,T:.5});if(!calm)for(let i=0;i<9;i++)spark({x:a.x(e.l)+(Math.random()-.5)*a.lw*.7,y:a.fy,vx:(Math.random()-.5)*260,vy:-120-Math.random()*260,life:.8,c:layerAt(toolRow()<P().len?toolRow():0)[2],z:5})}
    else if(e.k==='levou'||e.k==='caiu'){redT=1;sfx('stun');punch(40,10);if(!calm)shake=16;say2(e.k==='caiu'?'Você caiu! Levanta em 3 s':'Acertou você','#ff6b81')}
    else if(e.k==='desviou'){sfx('skill');if(e.perfect)punch(26,0);say2(e.perfect?'No último instante!':'Desviou',e.perfect?'#ffd23f':'#7ff0ff');ghostT=.35}
    else if(e.k==='parede'){recoil=1;if(!calm)shake=14;say2('Bateu na parede!','#ffd23f')}
    else if(e.k==='rebate'){sfx('crystal');punch(24,4);bossFlash=.8;recoil=1;shots.push({x:a.x(e.l),y:a.fy-a.R*.5,tx:a.bx,ty:a.by,t:0,c:'#ffd23f',big:true});say2('Rebateu!','#ffd23f')}
    else if(e.k==='caiuPedra')dfx.push({k:'pedra',l:e.l,t:0,T:.4});
    else if(e.k==='fraco'){sfx(e.last?'boom':'crit');punch(e.last?44:22,e.last?12:5);bossFlash=1;recoil=1;dfx.push({k:'alvo',x:a.bx+e.x*a.R,y:a.by+e.y*a.R,t:0,T:.4});if(!calm)for(let i=0;i<(e.last?26:10);i++)spark({x:a.bx+e.x*a.R,y:a.by+e.y*a.R,vx:(Math.random()-.5)*460,vy:-Math.random()*360,life:.8,c:'#ffd23f'});if(e.last)say2('Em cheio!','#ffd23f')}
    else if(e.k==='calou'){sfx('crit');punch(30,6);bossFlash=1;recoil=1;say2('Calou o grito!','#e0b0ff')}
    else if(e.k==='cedo')say2('Cedo demais','#c3c6d1');
    else if(e.k==='grito'){sfx('roar');roarT=1;if(!calm)shake=16;say2('O grito derrubou a equipe. Toque neles','#ff6b81')}
    else if(e.k==='quebra'){sfx('win');punch(60,14);if(!calm)shake=18;say2('Postura quebrada!','#ffd23f',true)}
    else if(e.k==='ergueu'){sfx('roar');say2('Ele se levantou','#c3c6d1')}
    else if(e.k==='fase'){sfx('roar');roarT=1;if(!calm)shake=12;say2(e.n===1?'Ele ficou bravo':'Última fase',PHASEC[e.n],true)}
    else if(e.k==='escudo0'){sfx('boom');punch(30,8);say2('Escudo no chão','#ffd23f')}
    else if(e.k==='fim'){endFight(e.win);if(!F)return}
  }
  F.ev=[];
}
const PHASEC=['#ff5470','#ff8a3d','#ff3b3b'];

/* ---------- fundo da arena, desenhado uma vez por planeta e tamanho ---------- */
function den(){
  const k=[S.planet,S.gal,Math.round(W),Math.round(H)].join();if(k===denKey)return denCv;denKey=k;
  denCv.width=W+40;denCv.height=H;const g=denCv.getContext('2d'),p=P(),w=W+40,a=arenaBox(),L=p.layers,c0=hex6(L[2][1]),c1=hex6(L[1][2]),glowc=hex6(L[L.length-1][2]);
  let q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,mix(c0,'#05030a',.72));q.addColorStop(.55,mix(c0,'#05030a',.4));q.addColorStop(1,'#08060d');g.fillStyle=q;g.fillRect(0,0,w,H);
  q=g.createRadialGradient(w/2,a.by,10,w/2,a.by,a.R*3);q.addColorStop(0,mix(c1,glowc,.4)+'70');q.addColorStop(1,mix(c1,'#000000',.5)+'00');g.fillStyle=q;g.fillRect(0,0,w,H);
  /* três planos de pedra, do fundo para a frente */
  for(let z=0;z<3;z++){
    const col=mix(c0,'#07050c',.35+.23*z),n=7-z,step=w/n;g.fillStyle=col;
    g.beginPath();g.moveTo(0,0);for(let i=0;i<=n;i++){const x=i*step,h=H*(.1+.17*rnd(i+z*9,S.planet+1))*(1+(Math.abs(i/n-.5)*1.5))*(1-.12*z);g.lineTo(x-step*.3,h*.35);g.lineTo(x,h);g.lineTo(x+step*.24,h*.3)}g.lineTo(w,0);g.fill();
    for(const s of[0,1]){g.beginPath();const e=s?w:0,d=s?-1:1;g.moveTo(e,0);for(let i=0;i<=8;i++)g.lineTo(e+d*(w*(.05+.03*z*0)+w*.075*(2-z)*(.6+rnd(i+z*5,s+3))),i/8*H);g.lineTo(e,H);g.fill()}
  }
  /* cristais do planeta nas laterais */
  for(let i=0;i<9;i++){const s=i%2,x=s?w-20-rnd(i,4)*w*.13:20+rnd(i,5)*w*.13,y=H*(.24+.5*rnd(i,6)),m=7+13*rnd(i,7);
    q=g.createRadialGradient(x,y,0,x,y,m*3.4);q.addColorStop(0,glowc+'66');q.addColorStop(1,glowc+'00');g.fillStyle=q;g.fillRect(x-m*4,y-m*4,m*8,m*8);
    for(let j=-1;j<2;j++){g.save();g.translate(x,y);g.rotate(j*.5+(s?-.5:.5));g.fillStyle=mix(glowc,'#ffffff',.2+.2*(j+1));g.beginPath();g.moveTo(-m*.24,0);g.lineTo(0,-m*(1.5-.4*Math.abs(j)));g.lineTo(m*.24,0);g.fill();g.restore()}}
  /* chão */
  const f0=a.fy-H*.055;q=g.createLinearGradient(0,f0,0,H);q.addColorStop(0,mix(c1,'#100c16',.45));q.addColorStop(.25,mix(c1,'#100c16',.62));q.addColorStop(1,'#0a0810');g.fillStyle=q;
  g.beginPath();g.moveTo(0,f0+8);for(let i=0;i<=14;i++)g.lineTo(i/14*w,f0+(i%2?4:0)+6*Math.abs(i/14-.5));g.lineTo(w,H);g.lineTo(0,H);g.fill();
  g.fillStyle=mix(c1,'#ffffff',.25)+'55';g.fillRect(0,f0+7,w,2);
  g.strokeStyle=mix(c1,'#ffffff',.3)+'40';g.lineWidth=1.5;for(let l=0;l<=5;l++){g.beginPath();g.moveTo(w/2+(l-2.5)*a.lw*.9,f0+8);g.lineTo(w/2+(l-2.5)*a.lw*1.2,H);g.stroke()}
  for(let i=0;i<26;i++){g.fillStyle=mix(c1,'#000000',.2+.5*rnd(i,2))+'aa';g.beginPath();g.ellipse(rnd(i,1)*w,f0+14+rnd(i,3)*(H-f0),3+7*rnd(i,4),1.6+2.4*rnd(i,5),0,0,7);g.fill()}
  return denCv;
}

/* ---------- chefes: desenhados em unidades, 100 = raio ---------- */
const orb=(g,x,y,rx,ry,p,k=1)=>{const q=g.createRadialGradient(x-rx*.35,y-ry*.45,rx*.08,x,y,Math.max(rx,ry)*1.08);q.addColorStop(0,p.l);q.addColorStop(.45*k,p.b);q.addColorStop(1,p.d);g.fillStyle=q;g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill()};
const poly=(g,c,...v)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<v.length;i+=2)g.lineTo(v[i],v[i+1]);g.closePath();g.fill()};
const eye=(g,x,y,r,c,look=0,lid=0)=>{const q=g.createRadialGradient(x,y,0,x,y,r*3);q.addColorStop(0,c+'aa');q.addColorStop(1,c+'00');g.fillStyle=q;g.fillRect(x-r*3,y-r*3,r*6,r*6);g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,r*(1-.75*lid),0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.ellipse(x-r*.25,y-r*.3*(1-lid),r*.3,r*.25*(1-lid),0,0,7);g.fill();g.fillStyle='#180810';g.beginPath();g.ellipse(x+look*r*.4,y+r*.1,r*.24,r*.62*(1-lid*.8),0,0,7);g.fill()};
const PEYE=['#ffd84a','#ff9a3a','#ff4a3a'];
const cracks=(g,n,c,seed,r)=>{g.strokeStyle=c;g.lineWidth=2.6;g.lineJoin='round';for(let i=0;i<n;i++){let x=(rnd(i,seed)-.5)*r*1.3,y=(rnd(seed,i)-.6)*r;g.beginPath();g.moveTo(x,y);for(let j=0;j<4;j++){x+=(rnd(i+j,seed+2)-.5)*r*.4;y+=r*.16*(.4+rnd(j,i));g.lineTo(x,y)}g.stroke()}};
const BOSS_ART=[
  /* verme: corpo em anéis saindo do buraco e uma boca de broca */
  (g,p,t,o)=>{
    const s=x=>calm?0:Math.sin(x);
    for(let i=11;i>0;i--){const k=i/11,x=s(t*2+k*4)*20*k,y=20+k*118,r=52+10*k;orb(g,x,y,r,r*.52,p);g.strokeStyle=p.dd;g.lineWidth=3;g.beginPath();g.ellipse(x,y+3,r*.98,r*.5,0,.15,3);g.stroke();
      for(const d of[-1,1])poly(g,mix(p.l,'#fff0d0',.5),x+d*r*.9,y-6,x+d*(r+17),y-13+s(t*5+i)*2,x+d*r*.92,y+7)}
    orb(g,0,-8,74,70,p);
    for(const d of[-1,1]){g.save();g.translate(d*56,18);g.rotate(d*(.15+.5*o.open));g.fillStyle='#f0e2c0';g.beginPath();g.moveTo(-d*8,-12);g.quadraticCurveTo(d*34,8,d*4,62);g.quadraticCurveTo(d*8,22,-d*16,8);g.fill();g.fillStyle='#0003';g.beginPath();g.moveTo(d*4,62);g.quadraticCurveTo(d*8,22,-d*16,8);g.lineTo(-d*4,8);g.quadraticCurveTo(d*16,22,d*4,62);g.fill();g.restore()}
    const m=36+14*o.open;g.fillStyle=p.l;g.beginPath();g.ellipse(0,8,m+9,m+6,0,0,7);g.fill();
    const q=g.createRadialGradient(0,12,2,0,8,m);q.addColorStop(0,o.open>.3?'#ff5a2a':'#7a1420');q.addColorStop(.4,'#3a0612');q.addColorStop(1,'#120208');g.fillStyle=q;g.beginPath();g.ellipse(0,8,m,m*.95,0,0,7);g.fill();
    for(const[n,a,b,v]of[[16,1,.68,1],[11,.66,.4,-1.4]])for(let i=0;i<n;i++){const u=i/n*6.283+t*v*(calm?0:.8+o.open*3),w=.16;g.fillStyle=a>.8?'#fff3d8':'#e0c8a0';g.beginPath();g.moveTo(Math.cos(u-w)*m*a,8+Math.sin(u-w)*m*a*.95);g.lineTo(Math.cos(u+w)*m*a,8+Math.sin(u+w)*m*a*.95);g.lineTo(Math.cos(u)*m*b,8+Math.sin(u)*m*b*.95);g.fill()}
    for(const[x,y,r]of[[-34,-46,10],[34,-46,10],[-14,-60,7],[14,-60,7],[-54,-26,6],[54,-26,6]])eye(g,x,y,r,PEYE[o.stage],o.look,o.shut);
  },
  /* besouro: casco polido, chifre em forquilha e pernas articuladas */
  (g,p,t,o)=>{
    const s=(x,a)=>calm?0:Math.sin(x)*a;
    for(const d of[-1,1])for(let i=0;i<3;i++){const y=-8+i*30,k=s(t*7+i*2+d,7);g.strokeStyle=p.dd;g.lineWidth=13;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(d*52,y);g.lineTo(d*(98+i*6),y-28+k);g.lineTo(d*(122+i*4),y+42+k*.4);g.stroke();g.strokeStyle=p.b;g.lineWidth=6;g.stroke();poly(g,'#e8d8b0',d*(118+i*4),y+40+k*.4,d*(130+i*4),y+58+k*.4,d*(110+i*4),y+48+k*.4)}
    orb(g,0,-12,90,84,p,1.1);
    g.save();g.beginPath();g.ellipse(0,-12,90,84,0,0,7);g.clip();
    for(const d of[-1,1])for(let i=1;i<4;i++){g.strokeStyle=p.d+'cc';g.lineWidth=4;g.beginPath();g.ellipse(0,-12,24*i,84,0,d>0?-1.57:1.57,d>0?1.57:4.71);g.stroke()}
    g.fillStyle='#ffffff2e';g.beginPath();g.ellipse(-34,-56,34,16,-.5,0,7);g.fill();
    for(const[x,y,r]of[[-46,-30,8],[46,-30,8],[-30,8,6],[30,8,6],[-60,2,5],[60,2,5]]){g.fillStyle=p.g+'cc';g.beginPath();g.arc(x,y,r,0,7);g.fill();g.fillStyle='#fff8';g.beginPath();g.arc(x-2,y-2,r*.35,0,7);g.fill()}
    if(o.stage)cracks(g,o.stage*3,'#ffb04a',21,80);g.restore();
    g.strokeStyle=p.dd;g.lineWidth=5;g.beginPath();g.moveTo(0,-96);g.lineTo(0,46);g.stroke();
    orb(g,0,52,50,34,{l:mix(p.b,'#ffffff',.22),b:mix(p.d,p.b,.4),d:p.dd});
    for(const d of[-1,1]){g.save();g.translate(d*22,74);g.rotate(d*(.5*o.open));g.fillStyle='#e8d8b0';g.beginPath();g.moveTo(-d*8,-6);g.quadraticCurveTo(d*26,10,-d*6,40);g.quadraticCurveTo(d*6,14,-d*12,6);g.fill();g.restore()}
    const q=g.createLinearGradient(-10,0,14,0);q.addColorStop(0,'#fff0cc');q.addColorStop(1,'#a8885a');g.fillStyle=q;const h=o.open*8;
    g.beginPath();g.moveTo(-17,48);g.quadraticCurveTo(-13,-10-h,-9,-30-h);g.quadraticCurveTo(-30,-44-h,-32,-74-h);g.quadraticCurveTo(-14,-60-h,0,-46-h);g.quadraticCurveTo(14,-60-h,32,-74-h);g.quadraticCurveTo(30,-44-h,9,-30-h);g.quadraticCurveTo(13,-10-h,17,48);g.fill();
    g.strokeStyle='#7a5c3488';g.lineWidth=2;for(let i=0;i<4;i++){g.beginPath();g.moveTo(-13+i,36-i*16);g.quadraticCurveTo(0,42-i*16,13-i,36-i*16);g.stroke()}
    for(const d of[-1,1])eye(g,d*33,46,10,PEYE[o.stage],o.look,o.shut);
  },
  /* morcego: asas com osso e membrana, orelhas enormes, boca que grita */
  (g,p,t,o)=>{
    const f=calm?0:Math.sin(t*(o.stage>1?9:6.5))*24;
    for(const d of[-1,1]){
      const E=[d*78,-84-f],T=[d*158,-48-f*1.5],a=[d*138,20-f*.7],b=[d*104,4-f*.3],c=[d*88,46-f*.2],e=[d*56,22],h=[d*30,52];
      const q=g.createLinearGradient(0,-60,d*150,20);q.addColorStop(0,p.d);q.addColorStop(.6,p.b);q.addColorStop(1,p.l);g.fillStyle=q;
      g.beginPath();g.moveTo(d*16,-26);g.lineTo(...E);g.lineTo(...T);g.quadraticCurveTo(d*140,-20-f,...a);g.quadraticCurveTo(d*118,-6-f*.5,...b);g.quadraticCurveTo(d*98,16-f*.3,...c);g.quadraticCurveTo(d*70,14,...e);g.quadraticCurveTo(d*42,24,...h);g.lineTo(d*14,30);g.fill();
      g.strokeStyle=p.dd;g.lineWidth=5;g.lineCap='round';for(const v of[T,a,c,h]){g.beginPath();g.moveTo(...E);g.quadraticCurveTo((E[0]+v[0])/2+d*5,(E[1]+v[1])/2-6,...v);g.stroke()}
      g.lineWidth=9;g.beginPath();g.moveTo(d*18,-22);g.lineTo(...E);g.stroke();poly(g,'#efe2c4',E[0]-5,E[1],E[0]+d*3,E[1]-18,E[0]+5,E[1]);
    }
    orb(g,0,22,38,50,p);g.fillStyle=p.l+'66';for(let i=0;i<9;i++){const x=-22+(i%3)*22+(i>5?0:4),y=2+Math.floor(i/3)*18;g.beginPath();g.moveTo(x-7,y);g.lineTo(x,y+13);g.lineTo(x+7,y);g.fill()}
    for(const d of[-1,1]){poly(g,'#efe2c4',d*10,68,d*16,88,d*20,68);poly(g,'#efe2c4',d*20,66,d*28,84,d*29,64)}
    for(const d of[-1,1]){g.fillStyle=p.b;g.beginPath();g.moveTo(d*8,-48);g.quadraticCurveTo(d*20,-116,d*50,-122);g.quadraticCurveTo(d*56,-78,d*38,-36);g.fill();g.fillStyle='#e88aa0';g.beginPath();g.moveTo(d*18,-52);g.quadraticCurveTo(d*26,-98,d*45,-108);g.quadraticCurveTo(d*46,-74,d*34,-46);g.fill()}
    orb(g,0,-32,42,38,p);
    poly(g,mix(p.b,'#e88aa0',.5),-9,-32,0,-44,9,-32,5,-23,-5,-23);
    const m=6+20*o.open;g.fillStyle='#1a0410';g.beginPath();g.ellipse(0,-10+m*.35,17+5*o.open,m,0,0,7);g.fill();if(o.open>.2){g.fillStyle='#c83a5a';g.beginPath();g.ellipse(0,-6+m*.8,10,m*.4,0,0,7);g.fill()}
    for(const d of[-1,1])poly(g,'#fff',d*5,-14,d*9,2+6*o.open,d*13,-13);
    for(const d of[-1,1])eye(g,d*20,-42,10,PEYE[o.stage],o.look,o.shut);
    if(o.stage)cracks(g,o.stage*2,'#ff9ad0',8,40);
  },
  /* golem: blocos facetados, núcleo aceso no peito e punhos soltos no ar */
  (g,p,t,o)=>{
    const s=(x,a)=>calm?0:Math.sin(x)*a,G1=p.b,G2=mix(p.b,'#ffffff',.2),G3=p.d,G4=p.dd,c=o.stage>1?'#ff5a3a':o.stage?'#ffa53d':p.g;
    for(let i=0;i<7;i++){const a=t*.5+i*.9,x=Math.cos(a)*138,y=-30+Math.sin(a)*34,m=5+4*rnd(i,3);poly(g,i%2?G1:G3,x-m,y,x,y-m,x+m,y,x,y+m)}
    for(const d of[-1,1]){poly(g,G3,d*18,66,d*56,62,d*62,112,d*12,112);poly(g,G1,d*18,66,d*40,64,d*42,112,d*12,112)}
    poly(g,G1,-78,-56,-30,-78,30,-78,78,-56,66,48,26,78,-26,78,-66,48);poly(g,G2,-78,-56,-30,-78,0,-40,-46,-6);poly(g,G3,78,-56,66,48,26,78,40,0);poly(g,mix(G1,G3,.5),-66,48,-26,78,26,78,0,30);poly(g,mix(G1,G2,.5),30,-78,78,-56,40,0,0,-40);
    for(const d of[-1,1]){poly(g,d<0?G2:G1,d*62,-72,d*104,-62,d*112,-20,d*72,-14);poly(g,G3,d*72,-14,d*112,-20,d*96,2,d*76,2)}
    const pu=calm?.8:.7+.3*Math.sin(t*4);let q=g.createRadialGradient(0,0,2,0,0,62);q.addColorStop(0,c);q.addColorStop(.35,c+'99');q.addColorStop(1,c+'00');g.globalAlpha=pu;g.fillStyle=q;g.fillRect(-64,-64,128,128);g.globalAlpha=1;
    poly(g,G4,-30,-6,-14,-34,14,-34,30,-6,14,28,-14,28);poly(g,c,-20,-4,0,-28,20,-4,0,24);poly(g,mix(c,'#ffffff',.6),-20,-4,0,-28,0,-4);
    poly(g,G1,-34,-122,30,-126,40,-84,26,-68,-26,-68,-40,-84);poly(g,G2,-34,-122,30,-126,4,-104,-30,-100);poly(g,G3,26,-68,40,-84,30,-126,14,-92);poly(g,G4,-32,-104,32,-106,30,-88,-30,-86);
    for(const d of[-1,1])eye(g,d*15,-96,8,o.stage>1?'#ff5a3a':o.stage?'#ffa53d':'#ffe27a',o.look,o.shut);
    poly(g,G4,-18,-78,18,-78,12,-74+8*o.open,-12,-74+8*o.open);
    g.strokeStyle=c+'dd';g.lineWidth=2.5;g.beginPath();g.moveTo(-52,-44);g.lineTo(-40,-20);g.lineTo(-54,6);g.moveTo(50,-40);g.lineTo(46,-14);g.lineTo(58,14);g.stroke();if(o.stage)cracks(g,o.stage*3,c,31,60);
    for(const d of[-1,1]){const y=28+s(t*2+d,7)-o.open*46,x=d*(126+o.open*6);poly(g,G1,x-30,y-26,x+22,y-30,x+32,y+8,x+18,y+32,x-24,y+30,x-34,y);poly(g,G2,x-30,y-26,x+22,y-30,x+4,y-10,x-24,y-6);poly(g,G3,x+32,y+8,x+18,y+32,x+4,y+10,x+22,y-30);for(let i=0;i<3;i++)poly(g,G4,x-22+i*15,y+12,x-12+i*15,y+12,x-13+i*15,y+30,x-21+i*15,y+30)}
  }];
/* desenha o chefe num quadro à parte para poder piscar em branco sem manchar a arena */
function bossFrame(k,R,o){
  const d=Math.min(devicePixelRatio||1,2),z=Math.ceil(R*3.7*d);if(bossCv.width!==z){bossCv.width=bossCv.height=z}
  const g=bg2;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,z,z);g.setTransform(R/100*d,0,0,R/100*d,z/2,z/2);g.lineCap='butt';
  BOSS_ART[k](g,bossPal(k),performance.now()/1000,o);
  if(o.tint){g.globalCompositeOperation='source-atop';g.fillStyle=o.tint;g.fillRect(-200,-200,400,400);g.globalCompositeOperation='source-over'}
  return bossCv;
}

/* ---------- cena ---------- */
const ease3=k=>1-Math.pow(1-Math.min(1,Math.max(0,k)),3);
function lane(a,l,k,c,al){
  const x=a.x(l),w=a.lw*.94,y0=a.fy-H*.05,y1=Math.min(H,a.fy+H*.075);
  const q=cx.createLinearGradient(0,y0-H*.32,0,y0);q.addColorStop(0,c+'00');q.addColorStop(1,c+'55');cx.globalAlpha=al*(.35+.65*k);cx.fillStyle=q;cx.fillRect(x-w/2,y0-H*.32,w,H*.32);
  const sh=(m,f)=>{cx.fillStyle=f;cx.beginPath();cx.moveTo(x-w*.47*m,y0);cx.lineTo(x+w*.47*m,y0);cx.lineTo(x+w*.55*m,y1);cx.lineTo(x-w*.55*m,y1);cx.fill()};
  cx.globalAlpha=al*.4;sh(1,c);cx.globalAlpha=al*.85;sh(k,c);cx.globalAlpha=al;cx.strokeStyle='#fff';cx.lineWidth=k>.6?3:1.5;cx.beginPath();cx.moveTo(x-w*.47,y0);cx.lineTo(x+w*.47,y0);cx.lineTo(x+w*.55,y1);cx.lineTo(x-w*.55,y1);cx.closePath();cx.stroke();cx.globalAlpha=1;
}
function fallKind(h,a){
  const k=1-h.t/h.T,x=a.x(h.l),y=-50+(a.fy+50)*Math.pow(k,3.2),u=a.lw;
  if(h.kind==='estalactite'){poly(cx,'#cfc6d8',x-u*.2,y-u*.9,x+u*.2,y-u*.9,x,y);poly(cx,'#8a7f98',x,y-u*.9,x+u*.2,y-u*.9,x,y)}
  else if(h.kind==='soco'){const p=bossPal(3);poly(cx,p.b,x-u*.36,y-u*.62,x+u*.34,y-u*.66,x+u*.4,y-u*.16,x+u*.24,y,x-u*.28,y,x-u*.42,y-u*.2);poly(cx,mix(p.b,'#ffffff',.25),x-u*.36,y-u*.62,x+u*.34,y-u*.66,x,y-u*.4);poly(cx,p.d,x+u*.4,y-u*.16,x+u*.24,y,x-u*.28,y,x,y-u*.2)}
  else if(h.kind==='cuspe'){const x0=a.bx,q=Math.min(1,k*1.1),X=x0+(x-x0)*q,Y=a.by+(a.fy-a.by)*q-Math.sin(q*3.14)*H*.16;cx.fillStyle='#b6f04a';cx.beginPath();cx.arc(X,Y,u*.17,0,7);cx.fill();cx.fillStyle='#eaffb0';cx.beginPath();cx.arc(X-u*.05,Y-u*.05,u*.06,0,7);cx.fill()}
  else if((h.kind==='bote'||h.kind==='chifre')&&!calm&&Math.random()<.5)spark({x:x+(Math.random()-.5)*u*.7,y:a.fy,vx:(Math.random()-.5)*120,vy:-60-160*k*Math.random(),life:.5,c:'#d8b890',z:4});
}
function drawHit(e,a,p){
  const k=e.t/e.T,x=e.l===undefined?e.x:a.x(e.l),u=a.lw,up=Math.sin(Math.min(1,k*1.15)*Math.PI);
  if(e.k==='bote'){cx.save();cx.beginPath();cx.rect(x-u,0,u*2,a.fy+6);cx.clip();const y=a.fy+u*.8-up*u*1.9;for(let i=4;i>0;i--)orb(cx,x,y+i*u*.3,u*.4,u*.24,p);orb(cx,x,y,u*.46,u*.46,p);cx.fillStyle='#2a0410';cx.beginPath();cx.arc(x,y-u*.1,u*.3,0,7);cx.fill();for(let i=0;i<10;i++){const t=i*.628;poly(cx,'#fff3d8',x+Math.cos(t-.2)*u*.3,y-u*.1+Math.sin(t-.2)*u*.3,x+Math.cos(t+.2)*u*.3,y-u*.1+Math.sin(t+.2)*u*.3,x+Math.cos(t)*u*.15,y-u*.1+Math.sin(t)*u*.15)}cx.restore()}
  else if(e.k==='chifre'){const h=up*u*1.7;cx.globalAlpha=1-k*.4;poly(cx,'#fff0cc',x-u*.2,a.fy,x-u*.07,a.fy-h*.7,x-u*.22,a.fy-h,x,a.fy-h*.82,x+u*.22,a.fy-h,x+u*.07,a.fy-h*.7,x+u*.2,a.fy);cx.globalAlpha=1}
  else if(e.k==='investida'||e.k==='rasante'){cx.globalAlpha=1-k;cx.strokeStyle=e.k==='rasante'?'#e0c0ff':'#ffe0a0';cx.lineWidth=u*.13*(1-k);for(let i=0;i<3;i++){cx.beginPath();cx.moveTo(x-u*.6+k*u*.6,a.fy-u*(.2+i*.34));cx.quadraticCurveTo(x,a.fy-u*(.5+i*.34),x+u*.6+k*u*.3,a.fy-u*(.12+i*.34));cx.stroke()}cx.globalAlpha=1}
  else if(e.k==='alvo'){cx.globalAlpha=1-k;cx.strokeStyle='#ffd23f';cx.lineWidth=5*(1-k);cx.beginPath();cx.arc(e.x,e.y,a.R*(.15+.6*k),0,7);cx.stroke();cx.globalAlpha=1;return}
  cx.globalAlpha=(1-k)*.8;cx.strokeStyle='#ffdca0';cx.lineWidth=5*(1-k);cx.beginPath();cx.ellipse(x,a.fy+4,u*(.2+.8*k),u*(.07+.24*k),0,0,7);cx.stroke();cx.globalAlpha=1;
}
const heart=(x,y,r,on)=>{cx.fillStyle=on?'#ff5470':'#0008';cx.strokeStyle='#0009';cx.lineWidth=1.5;cx.beginPath();cx.moveTo(x,y+r);cx.bezierCurveTo(x-r*1.7,y-r*.3,x-r*.8,y-r*1.4,x,y-r*.4);cx.bezierCurveTo(x+r*.8,y-r*1.4,x+r*1.7,y-r*.3,x,y+r);cx.fill();cx.stroke()};
function label(t,x,y,f,c,al=1){cx.globalAlpha=al;cx.font=f;cx.textAlign='center';cx.lineJoin='round';cx.lineWidth=4;cx.strokeStyle='#0009';cx.strokeText(t,x,y);cx.fillStyle=c;cx.fillText(t,x,y);cx.globalAlpha=1}
function wrapText(t,w){const o=[];let l='';for(const p of t.split(' ')){if(l&&cx.measureText(l+' '+p).width>w){o.push(l);l=p}else l=l?l+' '+p:p}o.push(l);return o}
function drawDuel(dt){
  const f=F,a=arenaBox(),t=performance.now()/1000,pal=bossPal(f.k);
  if(!S.opts.shake)shake=kick=0;
  shake*=Math.pow(.01,dt*3);kick*=Math.pow(.0005,dt);swing=Math.max(0,swing-dt*6);if(!calm)spin+=dt*14;
  lunge=Math.max(0,lunge-dt*3.2);recoil=Math.max(0,recoil-dt*5);bossFlash=Math.max(0,bossFlash-dt*7);redT=Math.max(0,redT-dt*2.2);roarT=Math.max(0,roarT-dt*1.4);ghostT=Math.max(0,ghostT-dt);
  heroX+=(a.x(f.lane)-heroX)*Math.min(1,dt*20);
  cx.save();cx.fillStyle='#08060d';cx.fillRect(0,0,W,H);cx.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake+kick);
  cx.drawImage(den(),-20-(heroX-W/2)*.035,0);
  /* luz que acompanha o humor do chefe */
  {const c=f.broken>0?'#ffd23f':PHASEC[f.stage],q=cx.createRadialGradient(a.bx,a.by,a.R*.4,a.bx,a.by,a.R*2.4);q.addColorStop(0,c+(f.broken>0?'44':'2a'));q.addColorStop(1,c+'00');cx.fillStyle=q;cx.fillRect(0,0,W,H)}
  /* chefe */
  const hz=f.haz[0],windup=hz?Math.max(0,1-hz.t/hz.T):0,cast=f.shout?1-f.shout.t/f.shout.T:0,open=Math.min(1,Math.max(windup*.8,cast,lunge,roarT,f.phase==='rise'&&f.t>1.2?1-Math.abs(f.t-1.8)/.8:0));
  let y=a.by-windup*a.R*.14+Math.sin(lunge*Math.PI)*a.R*.42+recoil*a.R*-.06,x=a.bx,sc=1,rot=0,al=1;
  const dig=f.haz.some(h=>h.kind==='bote')&&f.k===0,dash=f.k===1&&dfx.find(e=>e.k==='investida');
  if(f.phase==='rise')y+=(1-ease3(f.t/1.5))*(f.k===2?-(a.by+a.R*2):H-a.by+a.R*1.6);
  if(f.phase==='flee')y+=ease3(f.t/1.4)*(H-a.by+a.R*2);
  if(dig)y+=windup*a.R*.9;
  if(dash)x+=(a.x(dash.l)-a.bx)*Math.sin(Math.min(1,dash.t/dash.T)*Math.PI)*.8;
  if(f.broken>0){y+=a.R*.2;rot=.07*Math.sin(t*2);}
  if(f.phase==='die'){sc=1+f.t*.12;al=Math.max(0,1-Math.max(0,f.t-.7)/.7);x+=(Math.random()-.5)*(calm?0:10);if(!calm&&Math.random()<dt*28)dfx.push({k:'alvo',x:x+(Math.random()-.5)*a.R*1.6,y:y+(Math.random()-.5)*a.R*1.5,t:0,T:.5})}
  const look=Math.max(-1,Math.min(1,(heroX-a.bx)/(a.lw*1.5)));
  const im=bossFrame(f.k,a.R,{open,stage:f.stage,look,shut:f.broken>0||f.phase==='die'?.8:0,tint:bossFlash>.05?`rgba(255,255,255,${bossFlash*.75})`:f.phase==='die'?`rgba(255,240,190,${Math.min(.85,f.t)})`:f.broken>0?'rgba(255,210,63,.13)':''});
  cx.save();cx.globalAlpha=al;cx.translate(x,y);cx.rotate(rot);cx.scale(sc*(1+recoil*.03),sc*(1-recoil*.04));const z=a.R*3.7;if(f.k===0||f.k===3){cx.beginPath();cx.rect(-z,-z*2,z*2,z*2+(a.fy-H*.05-y));cx.clip()}cx.drawImage(im,-z/2,-z/2,z,z);cx.restore();
  if(f.k===0){cx.fillStyle='#07050b';cx.beginPath();cx.ellipse(x,a.fy-H*.05,a.R*.9,a.R*.13,0,0,7);cx.fill()}
  /* escudo de pedra, grito e pontos fracos */
  if(f.shield>0){const n=Math.ceil(f.shield/f.shieldMax*5);for(let i=0;i<n;i++){const u=i/5*6.283+t*.8,X=x+Math.cos(u)*a.R*1.25,Y=y+Math.sin(u)*a.R*.5+a.R*.1,m=a.R*.24;poly(cx,pal.b,X-m,Y,X-m*.3,Y-m,X+m,Y-m*.5,X+m*.7,Y+m*.8,X-m*.5,Y+m*.8);poly(cx,pal.l,X-m,Y,X-m*.3,Y-m,X+m,Y-m*.5,X,Y)}}
  if(f.shout){const s=f.shout,k=s.t/s.T,ok=s.t<=.6;cx.strokeStyle=ok?'#fff':'#c084fc';cx.lineWidth=ok?9:5;cx.beginPath();cx.arc(x,y,a.R*(1.05+1.35*k),0,7);cx.stroke();cx.strokeStyle='#c084fc88';cx.lineWidth=3;cx.beginPath();cx.arc(x,y,a.R*1.05,0,7);cx.stroke();if(ok)label('AGORA',x,y-a.R*1.25,`700 ${Math.round(a.R*.26)}px Chakra Petch,sans-serif`,'#fff')}
  if(roarT>0&&!calm)for(let i=0;i<3;i++){const k=(1-roarT)+i*.16;cx.globalAlpha=Math.max(0,.5-k*.4);cx.strokeStyle='#fff';cx.lineWidth=4;cx.beginPath();cx.arc(x,y,a.R*(.6+k*2.2),0,7);cx.stroke();cx.globalAlpha=1}
  if(f.broken>0&&f.weak){const X=x+f.weak.x*a.R,Y=y+f.weak.y*a.R,q=calm?1:1+.14*Math.sin(t*12),r=a.R*.23*q;cx.lineWidth=5;cx.strokeStyle='#ffd23f';cx.beginPath();cx.arc(X,Y,r,0,7);cx.stroke();cx.fillStyle='#ff5470cc';cx.beginPath();cx.arc(X,Y,r*.55,0,7);cx.fill();cx.fillStyle='#fff';cx.beginPath();cx.arc(X,Y,r*.2,0,7);cx.fill();cx.lineWidth=2;for(let i=0;i<4;i++){const u=i*1.571+t;cx.beginPath();cx.moveTo(X+Math.cos(u)*r*1.15,Y+Math.sin(u)*r*1.15);cx.lineTo(X+Math.cos(u)*r*1.55,Y+Math.sin(u)*r*1.55);cx.stroke()}}
  /* sinais no chão */
  for(const h of f.haz){const k=1-h.t/h.T;if(k<0)continue;lane(a,h.l,k,h.track&&h.t>h.T*.45?'#ff9a3d':'#ff2f4f',.9)}
  /* equipe nas laterais */
  S.crew.forEach((m,i)=>{const q=crewSpot(i),s=Math.min(66,H*.078);cx.fillStyle='#0a080f';cx.beginPath();cx.ellipse(q.x,q.y+2,s*.5,s*.13,0,0,7);cx.fill();miner(q.x,q.y,s,CREW[m.i],i,m)});
  /* você */
  const u=Math.min(13,Math.max(6,H*.0135)),lean=Math.max(-1,Math.min(1,(a.x(f.lane)-heroX)/30));
  cx.fillStyle='#0008';cx.beginPath();cx.ellipse(heroX,a.fy+u*.4,u*3,u*.8,0,0,7);cx.fill();
  if(ghostT>0){cx.globalAlpha=ghostT*1.4;person(cx,heroX-lean*u*3,a.fy,u,0);cx.globalAlpha=1}
  cx.save();cx.translate(heroX,a.fy);if(f.ko>0)cx.rotate(1.45);else cx.rotate(lean*.3);if(f.inv>0&&!calm&&Math.floor(t*14)%2)cx.globalAlpha=.45;person(cx,0,f.phase==='die'&&!calm?-Math.abs(Math.sin(t*7))*u*2:0,u,calm?0:swing*3+Math.sin(t*9));cx.restore();cx.globalAlpha=1;
  if(f.phase==='fight'){const hn=hearts();for(let i=0;i<hn;i++)heart(heroX+(i-(hn-1)/2)*u*2.4,a.fy-u*10.6,u*.8,i<f.guard);if(f.ko>0)label(`${Math.ceil(f.ko)}`,heroX,a.fy-u*12.5,'700 20px Chakra Petch,sans-serif','#ff6b81')}
  for(const h of f.haz)fallKind(h,a);
  /* pedras que dá para rebater */
  for(const r of f.rocks){const[X,Y]=rockAt(r),m=a.R*.19,k=1-r.t/r.T,g=cx.createRadialGradient(X,Y,0,X,Y,m*2.6);g.addColorStop(0,'#ffd23f99');g.addColorStop(1,'#ffd23f00');cx.fillStyle=g;cx.fillRect(X-m*3,Y-m*3,m*6,m*6);cx.save();cx.translate(X,Y);cx.rotate(t*3);poly(cx,'#ffd23f',-m,-m*.2,-m*.4,-m,m*.5,-m*.9,m,0,m*.5,m*.9,-m*.6,m*.8);poly(cx,'#fff3b8',-m,-m*.2,-m*.4,-m,m*.5,-m*.9,0,-m*.1);poly(cx,'#b8860b',m,0,m*.5,m*.9,-m*.6,m*.8,0,m*.2);cx.restore();cx.strokeStyle='#fff';cx.lineWidth=3;cx.beginPath();cx.arc(X,Y,m*(2.4-1.1*k),0,7);cx.stroke()}
  for(const e of dfx){e.t+=dt;drawHit(e,a,pal)}dfx=dfx.filter(e=>e.t<e.T);
  /* tiros: mostram quem está batendo */
  for(const s of shots){s.t+=dt*5;const k=Math.min(1,s.t),X=s.x+(s.tx-s.x)*k,Y=s.y+(s.ty-s.y)*k;cx.strokeStyle=s.c;cx.lineWidth=s.big?6:3;cx.lineCap='round';cx.globalAlpha=.9;cx.beginPath();cx.moveTo(X,Y);cx.lineTo(X-(s.tx-s.x)*.13,Y-(s.ty-s.y)*.13);cx.stroke();if(k>=1&&!calm)for(let i=0;i<(s.big?5:2);i++)spark({x:X,y:Y,vx:(Math.random()-.5)*280,vy:-Math.random()*200,life:.45,c:s.c,z:4})}
  shots=shots.filter(s=>s.t<1);cx.globalAlpha=1;
  for(const b of bombs){const k=b.t/b.T,X=heroX+(a.bx-heroX)*k,Y=a.fy-a.R*.5+(a.by-a.fy+a.R*.5)*k-Math.sin(k*3.14)*a.R*.5;cx.save();cx.translate(X,Y);cx.rotate(k*7);cx.fillStyle='#e0402a';cx.fillRect(-4,-12,8,24);cx.restore()}
  drawParts(dt,640);drawBalls(dt);
  cx.restore();
  if(redT>0){const g=cx.createRadialGradient(W/2,H/2,Math.min(W,H)*.25,W/2,H/2,Math.max(W,H)*.65);g.addColorStop(0,'#ff203000');g.addColorStop(1,'#ff2030aa');cx.globalAlpha=redT;cx.fillStyle=g;cx.fillRect(0,0,W,H);cx.globalAlpha=1}
  drawDuelHud(dt,a);
}
function drawDuelHud(dt,a){
  const f=F,l=LAIR[f.k],w=Math.min(W-28,520),x=(W-w)/2,y=H<420?30:44,small=W<420;
  f.shown+=(f.hp-f.shown)*Math.min(1,dt*5);
  if(f.phase==='rise'){
    /* apresentação: quem é, por que está aqui e o que ele guarda */
    const k=Math.min(1,f.t/.4),bh=H*.1;cx.fillStyle='#000';cx.fillRect(0,0,W,bh*k);cx.fillRect(0,H-bh*k,W,bh*k);
    if(f.t>.7){const q=ease3((f.t-.7)/.4),fs=Math.min(44,W*.095);cx.globalAlpha=q;const g=cx.createLinearGradient(0,H*.55,0,H*.8);g.addColorStop(0,'#0000');g.addColorStop(.3,'#000c');g.addColorStop(1,'#000c');cx.fillStyle=g;cx.fillRect(0,H*.55,W,H*.4);
      label(l.name,W/2+(1-q)*60,H*.66,`700 ${fs}px Chakra Petch,sans-serif`,'#fff',q);label(l.line,W/2,H*.66+fs*.72,`500 ${small?13:15}px Inter,sans-serif`,'#d8d0e4',q);
      cx.font=`600 ${small?12:14}px Inter,sans-serif`;wrapText(l.tip,W-40).forEach((v,i)=>label(v,W/2,H*.66+fs*.72+26+i*18,`600 ${small?12:14}px Inter,sans-serif`,'#ffd23f',q))}
    return;
  }
  cx.textAlign='left';cx.font=`700 ${small?15:18}px Chakra Petch,sans-serif`;cx.lineWidth=4;cx.strokeStyle='#0009';cx.strokeText(l.name,x,y-8);cx.fillStyle='#fff';cx.fillText(l.name,x,y-8);
  cx.textAlign='right';const tt=`${Math.ceil(Math.max(0,f.time))} s`;cx.strokeText(tt,x+w,y-8);cx.fillStyle=f.time<10?'#ff6b81':'#d8d0e4';cx.fillText(tt,x+w,y-8);
  const bar=(yy,h,k,c,back)=>{cx.fillStyle=back;cx.beginPath();cx.roundRect(x,yy,w,h,h/2);cx.fill();if(k>.004){cx.fillStyle=c;cx.beginPath();cx.roundRect(x,yy,Math.max(h,w*k),h,h/2);cx.fill()}};
  bar(y,13,Math.max(0,f.shown/f.max),'#ffe0e6','#000a');if(f.hp>0){cx.fillStyle=f.shield>0?'#9aa4b8':PHASEC[f.stage];cx.beginPath();cx.roundRect(x,y,Math.max(13,w*f.hp/f.max),13,6.5);cx.fill()}
  cx.fillStyle='#000b';for(const k of[1/3,2/3])cx.fillRect(x+w*k-1.5,y,3,13);
  bar(y+17,6,f.broken>0?f.broken/BROKEN:f.brk/100,'#ffd23f','#000a');
  if(!small||f.combo>1){cx.textAlign='left';cx.font='600 11px Inter,sans-serif';cx.fillStyle='#ffd23f';cx.strokeStyle='#0009';cx.lineWidth=3;const s=f.combo>1?`Combo ${f.combo}: +${5*Math.min(10,f.combo)}% de dano`:f.broken>0?'Postura quebrada: dano em dobro':'Postura';cx.strokeText(s,x,y+37);cx.fillText(s,x,y+37)}
  calls.forEach((c,i)=>{c.life-=dt;const n=calls.length-1-i;let fs=c.big?Math.min(38,W*.085):Math.min(22,W*.052);cx.font=`700 ${fs}px Chakra Petch,sans-serif`;fs*=Math.min(1,(W-40)/cx.measureText(c.t).width);label(c.t,W/2,a.fy-H*.2-n*28-(1-Math.min(1,c.life))*14,`700 ${fs}px Chakra Petch,sans-serif`,c.c,Math.max(0,Math.min(1,c.life*2)))});calls=calls.filter(c=>c.life>0);
  if(tut&&f.phase==='fight'){const s=TUTOR[tut.k][1];cx.font='700 16px Inter,sans-serif';const v=Math.min(W-24,cx.measureText(s).width+36);cx.fillStyle='#ffd23f';cx.beginPath();cx.roundRect(W/2-v/2,a.fy-H*.32,v,42,21);cx.fill();cx.fillStyle='#1a1206';cx.textAlign='center';cx.fillText(s,W/2,a.fy-H*.32+27,v-20)}
}
$('fim').addEventListener('click',()=>{$('fim').hidden=true});

/* ---------- duelo com o chefe: só as regras, sem desenho ----------
   Cinco faixas no chão. O chefe avisa cada golpe antes de bater e você responde:
   chão vermelho = saia da faixa; pedra dourada = toque para rebater; anel roxo = toque no chefe quando fechar.
   Cada resposta certa enche a postura dele. Cheia, ele cai e leva dano de sobra.
   Quem deixa o jogo aberto continua lutando sozinho, só que pior. */
let F=null;
const FAIXAS=5,DUEL_TIME=60,BROKEN=5,HEARTS=3,hearts=()=>HEARTS+(uni('casaca')?1:0);
const LAIR=[
  {name:'Engole-Trilhos',line:'Comeu a última equipe. Deixou os capacetes.',tip:'Ele mergulha e sai por baixo de você. Troque de faixa quando ela acender.'},
  {name:'Casco-Velho',line:'Onze brocas já quebraram nesse casco.',tip:'Desvie da investida: ele bate na parede e perde a postura.'},
  {name:'Asa-Rouca',line:'Quando ele grita, a mina inteira escuta.',tip:'Toque nele quando o anel roxo fechar para calar o grito.'},
  {name:'Guardião do Núcleo',line:'Está aqui para ninguém chegar ao centro.',tip:'Rebata as pedras douradas para quebrar o escudo.'}];
/* a caça a chefes ajuda, mas não apaga o duelo: metade dela vai para a vida dele */
const bossHp=k=>without(()=>Math.max(teamDps(),pDmg()*3)*Math.pow(hunter('me'),.6))*BOSS_TIME*[1.35,1.45,1.45,1.55][k];

function newDuel(b){
  return{k:b.k,max:b.max||b.hp,hp:b.hp,shown:b.hp,time:DUEL_TIME,phase:'rise',t:0,stage:b.hp>(b.max||b.hp)*2/3?0:1,lane:2,guard:hearts(),stun:0,ko:0,inv:0,brk:0,broken:0,weak:null,weakN:0,
    shield:0,shieldMax:1,combo:0,best:0,haz:[],rocks:[],shout:null,q:[],next:1.4,last:-1,idle:0,man:0,acc:0,gid:0,ev:[],good:0,auto:0,hits:0,breaks:0,perf:0};
}
const tele=f=>[1.55,1.3,1.1][f.stage];
const later=(f,t,fn)=>f.q.push({t,fn});
const pickLanes=(f,n,first)=>{const o=[...Array(FAIXAS).keys()].filter(l=>l!==first).sort(()=>Math.random()-.5).slice(0,n-(first===undefined?0:1));return first===undefined?o:[first,...o]};
/* um golpe em uma ou mais faixas; g junta as faixas do mesmo golpe */
function hazard(f,kind,lanes,o={}){
  const g=++f.gid,T=o.T||tele(f),auto=Math.random()<.68;
  lanes.forEach((l,i)=>f.haz.push({g,kind,l,t:T+(o.gap||0)*i,T:T+(o.gap||0)*i,track:!!o.track,was:false,left:9,auto,wall:!!o.wall}));
}
function rock(f,l){const T=tele(f)+.35;f.rocks.push({l,t:T,T,auto:Math.random()<.35})}
const MOVES=[
  [ /* verme: persegue, cospe, joga pedra */
    f=>{for(let i=0;i<=f.stage;i++)later(f,i*1.15,()=>hazard(f,'bote',[f.lane],{track:true}))},
    f=>hazard(f,'cuspe',pickLanes(f,2+f.stage,f.lane)),
    f=>{for(let i=0;i<=f.stage;i++)later(f,i*.7,()=>rock(f,pickLanes(f,1)[0]))}],
  [ /* besouro: investida que varre três faixas, chifrada e pedras */
    f=>{const a=f.lane<2?0:f.lane>2?2:Math.random()<.5?0:2;hazard(f,'investida',[a,a+1,a+2],{wall:true,T:tele(f)+.15})},
    f=>{hazard(f,'chifre',[f.lane],{track:true});if(f.stage)later(f,1,()=>hazard(f,'chifre',pickLanes(f,2,f.lane)))},
    f=>{for(let i=0;i<1+f.stage;i++)later(f,i*.6,()=>rock(f,pickLanes(f,1)[0]))}],
  [ /* morcego: grito, chuva de estalactites e rasante */
    f=>{f.shout={t:1.9-.2*f.stage,T:1.9-.2*f.stage,auto:Math.random()<.4,lock:0}},
    f=>{const safe=pickLanes(f,f.stage?1:2,f.stage?undefined:pickLanes(f,1)[0]),l=[...Array(FAIXAS).keys()].filter(x=>!safe.includes(x));hazard(f,'estalactite',l,{T:tele(f)+.25})},
    f=>{const d=Math.random()<.5,s=pickLanes(f,2,f.lane)[1],l=[...Array(FAIXAS).keys()].filter(x=>x!==s);hazard(f,'rasante',d?l:l.reverse(),{gap:.12,T:tele(f)+.1})}],
  [ /* golem: dois punhos, chuva de pedras e grito */
    f=>{const n=f.lane+(f.lane<4&&(Math.random()<.5||!f.lane)?1:-1);hazard(f,'soco',[f.lane,n]);if(f.stage)later(f,1.05,()=>hazard(f,'soco',[f.lane],{track:true}))},
    f=>{for(let i=0;i<2+f.stage;i++)later(f,i*.6,()=>rock(f,pickLanes(f,1)[0]))},
    f=>{f.shout={t:1.9,T:1.9,auto:Math.random()<.4,lock:0}}]];
function nextMove(f){
  let i;do i=Math.floor(Math.random()*3);while(i===f.last);f.last=i;MOVES[f.k][i](f);
  f.next=[2,1.65,1.35][f.stage]+(f.q.length?f.q[f.q.length-1].t:0);
}
/* resposta certa: v é quanto enche a postura; sozinho vale metade e não soma combo */
function answerWell(f,v,manual,perfect){
  if(manual){f.good++;f.combo++;f.best=Math.max(f.best,f.combo);if(perfect)f.perf++}else{f.auto++;v*=.5}
  if(f.broken>0)return;f.brk+=v;if(f.brk>=100)breakPosture(f);
}
function breakPosture(f){
  f.brk=100;f.broken=BROKEN;f.breaks++;f.haz=[];f.rocks=[];f.shout=null;f.q=[];f.shield=0;f.weakN=0;newWeak(f);f.ev.push({k:'quebra'});
}
function newWeak(f){f.weak={x:(Math.random()-.5)*1.1,y:(Math.random()-.5)*.8,t:0}}
function takeHit(f){
  if(f.inv>0)return;
  f.hits++;f.combo=0;f.inv=1.1;f.guard--;
  if(f.guard<=0){f.ko=3;f.ev.push({k:'caiu'})}else{f.stun=.7;f.ev.push({k:'levou'})}
}
function duelMove(l,manual=true){
  const f=F;l=Math.max(0,Math.min(FAIXAS-1,l));if(manual){f.idle=0;f.man++}
  if(f.phase!=='fight'||f.ko>0||l===f.lane)return false;
  for(const h of f.haz)if(h.l===f.lane&&!(h.track&&h.t>h.T*.45))h.left=h.t;
  f.lane=l;f.ev.push({k:'passo'});return true;
}
/* rebater: volta como dano e racha o escudo */
function duelRock(r,manual=true){
  const f=F;if(!f.rocks.includes(r)||f.ko>0)return false;if(manual){f.idle=0;f.man++}
  f.rocks=f.rocks.filter(x=>x!==r);f.ev.push({k:'rebate',l:r.l,t:r.t/r.T});
  if(f.shield>0){f.shield-=f.shieldMax*.5;if(f.shield<=0){f.shield=0;f.ev.push({k:'escudo0'})}}
  wound(f,f.max*(manual?.03:.015));answerWell(f,22,manual,false);return true;
}
/* toque no chefe: ponto fraco, grito ou um golpe a mais. d é a distância ao centro, em raios do chefe */
function duelTap(wx,wy){
  const f=F;f.idle=0;f.man++;if(f.phase!=='fight'||f.ko>0||f.stun>0)return null;
  if(f.broken>0&&f.weak&&(wx===undefined||Math.hypot(wx-f.weak.x,wy-f.weak.y)<.42)){
    f.weakN++;const last=f.weakN%3===0;wound(f,f.max*(last?.04:.015));f.ev.push({k:'fraco',last,x:f.weak.x,y:f.weak.y});newWeak(f);return'fraco';
  }
  const s=f.shout;if(s&&!s.lock){
    if(s.t<=.6){f.shout=null;f.ev.push({k:'calou'});answerWell(f,34,true,s.t<.25);return'calou'}
    s.lock=1;f.ev.push({k:'cedo'});return'cedo';
  }
  return'golpe';
}
function wound(f,d){f.hp-=d;return d}
/* dano normal: escudo primeiro, combo e postura quebrada multiplicam */
function duelHurt(who,d,cr){
  const f=F;if(!f||f.phase!=='fight')return 0;
  d*=hunter(who)*(1+.05*Math.min(10,f.combo))*(f.broken>0?2:1);
  if(f.shield>0){f.shield-=d;if(f.shield<=0){f.shield=0;f.ev.push({k:'escudo0'})}return 0}
  wound(f,d);f.ev.push({k:'dano',who,d,cr});return d;
}
const autopilot=f=>f.idle>3.5;
const safeLane=f=>[0,1,-1,2,-2,3,-3,4,-4].map(d=>f.lane+d).find(l=>l>=0&&l<FAIXAS&&!f.haz.some(h=>h.l===l&&h.t<.9)&&!f.rocks.some(r=>r.l===l&&r.t<.7));
function duelTick(dt){
  const f=F;f.t+=dt;f.idle+=dt;
  if(f.phase==='rise'){if(f.t>=2.6){f.phase='fight';f.t=0;f.ev.push({k:'ja'})}return}
  if(f.phase!=='fight')return;
  f.time-=dt;f.inv=Math.max(0,f.inv-dt);f.stun=Math.max(0,f.stun-dt);
  if(f.ko>0&&(f.ko-=dt)<=0){f.ko=0;f.guard=hearts();f.inv=1.2;f.ev.push({k:'levantou'})}
  /* fase nova a cada terço de vida */
  const st=f.hp>f.max*2/3?0:f.hp>f.max/3?1:2;
  if(st>f.stage){f.stage=st;f.next=Math.max(f.next,1.3);if(f.broken<=0&&f.k===3)f.shield=f.shieldMax=f.max*.07;f.ev.push({k:'fase',n:st})}
  if(f.broken>0){if((f.broken-=dt)<=0){f.broken=0;f.brk=0;f.weak=null;f.next=1;f.ev.push({k:'ergueu'})}}
  else{
    f.brk=Math.min(99,f.brk+dt*1.2);
    const due=f.q.filter(q=>(q.t-=dt)<=0);f.q=f.q.filter(q=>q.t>0);due.forEach(q=>q.fn());
    if((f.next-=dt)<=0&&!f.shout)nextMove(f);
  }
  const auto=autopilot(f)&&f.ko<=0&&f.stun<=0;
  for(const h of f.haz){
    if(h.track&&h.t>h.T*.45)h.l=f.lane;
    h.t-=dt;if(h.l===f.lane&&h.t<h.T*.8)h.was=true;
    if(auto&&h.auto&&h.l===f.lane&&h.t<.42&&h.t>0){const l=safeLane(f);if(l!==undefined)duelMove(l,false)}
  }
  const now=f.haz.filter(h=>h.t<=0);
  if(now.length){
    f.haz=f.haz.filter(h=>h.t>0);
    for(const h of now)f.ev.push({k:'bateu',kind:h.kind,l:h.l});
    const hurt=now.find(h=>h.l===f.lane);
    if(hurt&&f.inv<=0&&f.ko<=0){takeHit(f);f.haz.forEach(h=>{if(h.g===hurt.g)h.done=true})}
    else for(const h of now)if(h.was&&!h.done&&h.l!==f.lane){
      const man=!autopilot(f),perfect=h.left<.45;f.haz.forEach(x=>{if(x.g===h.g)x.done=true});now.forEach(x=>{if(x.g===h.g)x.done=true});
      f.ev.push({k:'desviou',perfect:perfect&&man});answerWell(f,(perfect?20:11)+(h.wall?15:0),man,perfect);if(h.wall)f.ev.push({k:'parede'});
    }
  }
  for(const r of[...f.rocks]){
    r.t-=dt;if(auto&&r.auto&&r.t<.4){duelRock(r,false);continue}
    if(r.t<=0){f.rocks=f.rocks.filter(x=>x!==r);f.ev.push({k:'caiuPedra',l:r.l});if(r.l===f.lane&&f.ko<=0)takeHit(f)}
  }
  const s=f.shout;if(s){
    s.t-=dt;if(auto&&s.auto&&s.t<.3){f.shout=null;f.ev.push({k:'calou'});answerWell(f,34,false)}
    else if(s.t<=0){f.shout=null;f.ev.push({k:'grito'});const o=S.crew.filter(m=>!(m.stun>0)).sort(()=>Math.random()-.5).slice(0,2);o.forEach(m=>m.stun=6);if(!o.length)takeHit(f);f.combo=0}
  }
  /* golpes: a ferramenta sozinha, e cada ajudante de pé */
  if(!(f.ko>0||f.stun>0)){
    if(skin('tnt')){f.acc+=dt;if(f.acc>=1){f.acc%=1;duelHurt('me',tntPower()*3.5,true)}}
    else if(hits()){f.acc+=dt;let n=0;while(f.acc>=1/pHits()&&n++<30){f.acc-=1/pHits();const w=strike(pDmg()*heatMul('boss')*(Math.random()<bonus('me','eco')?2:1));duelHurt('me',w.d,w.cr)}}
  }
  for(const m of S.crew){
    if(m.stun>0){m.stun-=dt;continue}
    m.acc=(m.acc||0)+dt*crewRush(true)*duo(m);let n=0;
    while(m.acc>=1/cHits(m)&&n++<30){m.acc-=1/cHits(m);const w=strike(cDmg(m)*(Math.random()<bonus(m.i,'eco')?2:1),m.i);duelHurt(m.i,w.d,w.cr)}
  }
  if(f.hp<=0){f.hp=0;f.phase='die';f.t=0;f.ev.push({k:'fim',win:true})}
  else if(f.time<=0){f.phase='flee';f.t=0;f.ev.push({k:'fim',win:false})}
}
/* nota: só conta o que você respondeu; sem jogar, o máximo é B */
function duelRank(f=F){
  const all=f.good+f.auto+f.hits*2,k=all?(f.good+f.auto)/all:.5;
  if(!f.good)return k>=.7?'B':'C';
  return!f.hits&&f.good>=5?'S':k>=.75?'A':k>=.5?'B':'C';
}
const RANK={S:{money:1,c:'#ffd23f'},A:{money:.5,c:'#7ff0ff'},B:{money:.2,c:'#a6f06a'},C:{money:0,c:'#c3c6d1'}};
const VEIN=45;
/* vencer abre o veio que o chefe guardava: minério em dobro por um tempo */
function duelPrize(){
  const rank=duelRank(),g=bossReward();if(!g)return null;
  const more=g.money*RANK[rank].money;S.money+=more;g.money+=more;g.rank=rank;S.x.on.tesouro=VEIN;S.x.rank[rank]=(S.x.rank[rank]||0)+1;
  if(rank==='S'){gems(1);g.gem=1}if(rank==='S'||rank==='A'){addPot();g.dust=gainDust(3+2*S.planet)}
  return g;
}
/* fugiu ferido: a próxima tentativa começa de onde esta parou, até 40% da vida */
function duelLost(){const b=S.queue[0];if(b){b.max=F.max;b.hp=Math.max(F.max*.4,F.hp)}}

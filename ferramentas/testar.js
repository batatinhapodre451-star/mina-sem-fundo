// Confere as regras sem abrir o navegador. Uso: node ferramentas/testar.js
const fs=require('fs'),path=require('path'),assert=require('assert');
const ler=f=>fs.readFileSync(path.join(__dirname,'..','jogo',f),'utf8');
const src=ler('pagamento.js')+ler('extras.js')+ler('sistemas.js')+ler('baus.js')+ler('regras.js')+ler('duelo.js')+ler('codigo.js');
/* cada teste roda num jogo novo e isolado */
const tests={
'compra em lote: x100 soma cem níveis e respeita o teto'(){
  const q=quote(UPS[0],100);assert.equal(q.n,100);const s=quote(UPS.find(u=>u.id==='sorte'),100);assert.equal(s.n,30);
},
'números: engenharia usa expoente múltiplo de 3 e completo mostra tudo'(){
  S.opts.not='engenharia';assert.equal(fmt(1240000),'1,24E6');assert.equal(fmt(12400000),'12,40E6');
  S.opts.not='completo';assert.equal(fmt(1240000),'1.240.000');
},
'coleta: sem capacidade o minério fica no chão, e recolher devolve com bônus'(){
  S.x.flow=0;S.money=0;haul(100);assert.equal(S.money,0);assert.equal(S.x.pile.n,1);
  sweep(Infinity,1.1);assert.ok(Math.abs(S.money-110)<1e-6);assert.equal(S.x.pile.n,0);
  for(let i=0;i<PILE_MAX;i++)haul(1);haul(100);assert.equal(S.x.pile.n,PILE_MAX);assert.ok(Math.abs(S.x.pile.v-PILE_MAX-50)<1e-6);
},
'coleta: o tempo esvazia o chão'(){S.tool=1;for(let i=0;i<10;i++)haul(5);tickX(10,false);assert.equal(S.x.pile.n,0);assert.ok(S.money>=50)},
'calamidade: enche, atordoa na Lua e acalma com quatro respostas'(){
  S.planet=1;measure();S.crew=[0,1,2].map(i=>({i,col:i}));S.x.cal=99.99;tickX(1,true);shakeUp(.5);assert.ok(S.x.cala);assert.equal(S.crew.filter(m=>m.out>0).length,3);
  assert.equal(crewHit(S.crew[0]),null);S.crew.forEach(wake);const g=S.x.geo;answer(1);assert.equal(S.x.cala,null);assert.equal(S.x.geo,g+1);
},
'calamidade: sem resposta passa sozinha e a equipe volta'(){S.crew=[{i:0,col:0},{i:1,col:1}];S.x.cal=100;startCalamity();for(let i=0;i<40;i++)tickX(1,false);assert.equal(S.x.cala,null);assert.ok(S.crew.every(m=>!(m.out>0)))},
'bônus de momento não entram na medida do planeta'(){
  S.tool=3;S.planet=4;const a=without(()=>[pDmg(),pHits(),pLoot()].join());S.x.cala={k:3,t:9,got:0};S.x.on.sobrecarga=5;S.x.pile.n=40;S.x.tax=5;S.x.w='sonda';S.x.xp.sonda=1e6;
  const w=S.x.w;S.x.xp.sonda=0;assert.equal(without(()=>[pDmg(),pHits(),pLoot()].join()),a);S.x.w=w;
},
'elevador: sacar paga o lote vezes o andar, e o escudo zerado deixa 40%'(){
  S.x.lote=value(60);const v=S.x.lote;assert.ok(dive());S.x.dive.n=2;S.money=0;cashOut();assert.ok(Math.abs(S.money-v*1.9)<1e-6);
  S.x.lote=v;dive();S.x.dive.shield=1;S.money=0;assert.equal(descend().lost,true);assert.ok(Math.abs(S.money-v*.4)<1e-6);assert.equal(S.x.dive,null);
},
'refinador: toda bola cai numa faixa em todos os planetas'(){
  S.x.ref={bolas:10,pinos:10,dup:10,buraco:10};for(let p=0;p<7;p++){const b=plinko(p);assert.ok(b.length>=28&&b.length<=60);assert.ok(b.every(x=>x.slot>=0&&x.slot<7&&x.path.length<2400&&x.win>0),'planeta '+p)}
},
'ligas: gastam os dois minérios e aumentam o bônus'(){
  S.x.ore=S.x.ore.map(()=>1e4);S.x.bar=5;const a=without(pLoot);assert.ok(forgeLiga(0));assert.ok(S.x.ore[0]<1e4&&S.x.ore[1]<1e4&&S.x.ore[2]===1e4);assert.ok(without(pLoot)>a);S.x.bar=0;assert.equal(forgeLiga(0),false);
},
'geodo: todo prêmio funciona, e o imposto passa'(){
  const r=Math.random;for(let i=0;i<60;i++){S.x.geo=1;Math.random=()=>(i+.5)/60;const g=openGeode();Math.random=r;assert.ok(g.txt)}
  S.x.tax=15;tickX(16,true);assert.equal(S.x.tax,0);assert.equal(openGeode(),null);
},
'armas: o nível fica guardado ao trocar e no prestígio'(){
  S.x.wOpen=Object.keys(ARMS);gainXp(400);const l=wl('sismica');assert.ok(l>5);wield('martelo');assert.equal(wl(),0);wield('sismica');assert.equal(wl(),l);S.planet=2;prestige();assert.equal(wl('sismica'),l);
},
'armas: nenhum marco trava o golpe'(){
  S.tool=6;for(const k in ARMS){S.planet=k==='sonda'?4:1;measure();reset();S.x.w=k;S.x.xp[k]=1e7;for(let i=0;i<300&&!S.arrived;i++){swingOnce();follow();events=[]}hammer(1);saw(S.pos,.1);assert.ok(S.st.blocks>0)}
},
'habilidades: precisam de ponto, recarregam e a dobra acelera só a equipe'(){
  assert.equal(useAb(0),false);learnAb(0);assert.equal(learnAb(1),false);assert.ok(useAb(0));assert.equal(useAb(0),false);assert.ok(S.x.on.sobrecarga>0);tickX(61,true);assert.ok(useAb(0));
  S.x.on.dobra=1;assert.equal(crewRush(false),15);
},
'pets: repetido vira essência e todos os poderes funcionam'(){
  addPet('toupeira');const e=S.x.ess;addPet('toupeira');assert.ok(S.x.ess>e);S.planet=5;measure();reset();
  for(const k in PETS){S.x.pets[k]=30;S.x.act=[k];S.x.qcd=0;assert.ok(usePet());assert.equal(usePet(),null)}
},
'prestígio: dá fragmentos, volta à Terra e guarda o que é permanente'(){
  assert.equal(prestige(),0);S.planet=3;S.tool=6;S.money=1e9;S.rel={2:3};S.x.pets={sonda:4};const g=S.gal,n=fragGain();assert.ok(n>10);assert.equal(prestige(),n);
  assert.deepEqual([S.planet,S.tool,S.money,S.gal,S.rel[2],S.x.pets.sonda,S.x.frag],[0,0,0,g,3,4,n]);
},
'loja: custo cresce e o ramo sem limite não acaba'(){S.x.frag=1e9;const a=shopCost('ressonancia');for(let i=0;i<60;i++)assert.ok(buyShop('ressonancia'));assert.ok(shopCost('ressonancia')>a*100);buyShop('autobuy');assert.equal(buyShop('autobuy'),false)},
'calendário: cada tipo aparece a cada 6 horas, por 25 minutos'(){
  const t=Date.UTC(2026,0,5);assert.equal(calendar(t+60e3).on!==null,true);assert.equal(calendar(t+26*60e3).on,null);const ids=[0,1,2].map(i=>calendar(t+i*QUICK_CYCLE).on.id);assert.equal(new Set(ids).size,3);assert.equal(calendar(t+3*QUICK_CYCLE).on.id,ids[0]);assert.ok(calendar(t).next.every((n,i,a)=>!i||n.at-a[i-1].at===QUICK_CYCLE));
},
'contrato: planeta do dia conta em dobro e só paga uma vez'(){
  S.planet=dayPlanet();contractStep(0);assert.equal(contract().n[0],2);contract().n=[250,25,2];assert.ok(claimContract());assert.equal(claimContract(),null);assert.equal(S.x.key,2);
},
'Boneco TNT: chance exata, sem depender do tamanho do pacote'(){
  assert.equal(TNT_CHANCE,1e-8);const r=Math.random;try{Math.random=()=>.99999e-8;S.x.tnt=0;assert.equal(rollTnt(1),true);assert.equal(S.x.tnt,1);S.x.skins=['operario'];Math.random=()=>1.0001e-8;assert.equal(rollTnt(1),false);
  Math.random=()=>9.999e-7;assert.equal(rollTnt(100),true);S.x.skins=['operario'];Math.random=()=>1.0001e-6;assert.equal(rollTnt(100),false)}finally{Math.random=r}
},
'Boneco TNT: guarda a arma e devolve ao trocar'(){S.x.xp.sismica=5000;const l=wl();gainSkin('tnt');wearSkin('tnt');assert.equal(has('sismica',10),false);S.tool=3;for(let i=0;i<6;i++)tntBlast(S.pos);assert.ok(S.st.blocks>0);wearSkin('operario');assert.equal(S.x.w,'sismica');assert.ok(wl()>=l);assert.ok(has('sismica',10))},
'quem já jogava recebe pets, armas e pontos do caminho feito'(){S.st.blocks=9;S.st.bosses=5;S.gal=1;S.planet=2;veteran();assert.equal(S.x.sp,10);assert.equal(S.x.frag,20);assert.ok(S.x.wOpen.length===6&&S.x.pets.baleia)},
'bomba: os blocos que ela abre não soltam poção'(){
  S.tool=3;S.lv.alquimia=10;measure();reset();const r=Math.random;Math.random=()=>.0101;try{bomb()}finally{Math.random=r}
  assert.ok(S.st.blocks>=14);assert.equal(events.filter(e=>e.k==='pot'&&e.c!==undefined).length,S.st.chests);assert.equal(bombing,false);
},
'forja: +1 a +5 nunca falha, e daí em diante a piedade garante'(){
  /* com a mão não há golpe automático, e a bota não teria o que acelerar */
  S.tool=1;const g=addGear(3);S.po=1e6;S.money=1e30;S.x.frag=1e4;const v=pLoot()+pDmg()+critP()+pHits()+bonus('me','fortuna')+bonus('me','matador')+bonus('me','eco');Math.random=()=>.9999;
  for(let i=1;i<=5;i++)assert.deepEqual(doUp(g.k),{ok:true,n:i});
  assert.ok(pLoot()+pDmg()+critP()+pHits()+bonus('me','fortuna')+bonus('me','matador')+bonus('me','eco')>v);
  let fails=0;for(let i=0;i<60&&upN(g.k)<15;i++){const n=upN(g.k),r=doUp(g.k);if(!r.ok)fails++;assert.ok(upN(g.k)>=n)}
  assert.equal(upN(g.k),15);assert.equal(fails,5*4+5*5);assert.equal(doUp(g.k),null);
},
'forja: sem a peça vestida não aprimora, e trocar de peça guarda o nível'(){
  S.po=1e3;S.money=1e30;assert.equal(doUp('capacete'),null);const it=addGear(0),k=it.k;doUp(k);doUp(k);
  const b={...it,id:999,r:2,on:false};S.gear.push(b);wear(999);assert.equal(gearOn(k).id,999);assert.equal(upN(k),2);
},
'forja: do +11 em diante pede fragmento ou pedra, e a pedra devolve o pó na falha'(){
  S.x.up.arma=10;S.po=1e4;S.money=1e30;S.x.frag=0;assert.equal(canUp('arma'),false);S.x.pedra=1;Math.random=()=>.9999;
  const p=S.po,r=doUp('arma',true);assert.equal(r.ok,false);assert.equal(S.po,p);assert.equal(S.x.pedra,0);S.x.frag=2;assert.ok(doUp('arma'));assert.equal(S.x.frag,0);assert.ok(S.po<p);
},
'forja: afixo trancado sobrevive à troca e custa o dobro'(){
  const g=addGear(6);assert.equal(g.a.length,3);assert.equal(new Set(g.a).size,3);const c=rerollCost(g);g.lk=g.a[1];assert.equal(rerollCost(g),c*2);S.po=1e9;
  for(let i=0;i<40;i++){reroll(g.id);assert.ok(g.a.includes(g.lk));assert.equal(new Set(g.a).size,3)}
},
'forja: nenhum bônus faz pó do nada ao subir e desmontar'(){
  S.x.skins.push('quantico');S.x.skin='quantico';S.rule='gravidade';S.buffs.po=99;S.gear=[{id:1,k:'mochila',r:6,on:true,a:['po']}];S.x.up.mochila=15;
  for(let r=0;r<6;r++)assert.ok(raiseCost({r})+Math.pow(3,r)*cutMul()*1.25>Math.pow(3,r+1)*cutMul()*1.25);
},
'alquimia: gasta pó e entrega a poção; a de pó dobra o que vem da mina'(){
  S.po=12;assert.ok(brew('po'));assert.equal(S.po,0);assert.equal(brew('po'),false);const a=gainDust(10);usePot('po');assert.equal(gainDust(10),a*2);
},
'gemas: missão do dia, meta da semana e conquista pagam; sem saldo não compra'(){
  assert.equal(buyStore(0),false);const m=today();m.blocks=300;m.bosses=2;m.pots=5;for(let i=0;i<3;i++)assert.ok(claimMission(i));assert.equal(S.x.gem,18);
  assert.equal(claimWeek(),null);week().n=12;assert.ok(claimWeek());assert.equal(claimWeek(),null);assert.equal(S.x.gem,118);S.st.blocks=500;claimAch(0);assert.equal(S.x.gem,138);
  assert.ok(buyStore(0));assert.equal(S.x.gem,108);assert.ok(S.po>0);
},
'loja: Boneco TNT nunca é vendido, e traje exclusivo só com gemas'(){
  S.x.gem=1e6;S.money=1e30;assert.equal(buySkin('tnt'),false);assert.ok(!SKIN.tnt.gem);S.x.gem=499;assert.equal(buySkin('aureo'),false);S.x.gem=500;const d=xD();assert.ok(buySkin('aureo'));assert.equal(S.x.gem,0);assert.ok(Math.abs(xD()/d-1.03)<1e-9);assert.equal(buySkin('aureo'),false);
},
'loja: pular tempo paga a produção de verdade e adianta a expedição'(){
  S.tool=3;S.x.gem=20;S.x.pets.toupeira=1;sendExp('toupeira',0);const g=skipGain(1);assert.ok(g>0);assert.ok(Math.abs(g/(without(income)*3600)-1)<1e-9);assert.equal(expReady(S.x.exp[0]),false);assert.ok(skipTime(0)>0);assert.ok(expReady(S.x.exp[0]));assert.equal(skipTime(0),0);
},
'evento chamado com gemas vale 25 minutos e não atropela a agenda'(){
  const t=Date.UTC(2026,0,5,1);NOW=()=>t;S.x.gem=30;assert.equal(calendar().on,null);const e=callEvent();assert.equal(calendar().on.id,e.id);assert.equal(calendar(t+26*60e3).on,null);assert.equal(callEvent(),null);assert.ok(quickGoal());NOW=()=>t+HOUR+1e3;assert.equal(typeof calendar().slot,'number');
},
'expedição: pet sai da equipe, volta com prêmio e não sai duas vezes'(){
  let t=1e12;NOW=()=>t;S.x.pets={toupeira:5};S.x.act=['toupeira'];assert.ok(sendExp('toupeira',2));assert.deepEqual(S.x.act,[]);assert.equal(sendExp('toupeira',0),false);togglePet('toupeira');assert.deepEqual(S.x.act,[]);
  assert.equal(claimExp(0),null);t+=8*HOUR;const o=claimExp(0);assert.ok(o.length>4);assert.ok(S.po>0&&S.x.pedra===1&&S.x.gem===5);assert.deepEqual(S.x.act,['toupeira']);assert.equal(S.x.exp.length,0);
},
'salas: três por planeta, fora das formações, e toda porta funciona'(){
  for(let s=0;s<200;s++){S.seed=s*37;S.planet=s%7;const a=rooms();assert.equal(a.length,3);for(const q of a){assert.ok(q.r<P().len&&q.c>=0&&q.c<7&&!formAt(q.c,q.r));assert.equal(special(q.c,q.r),0)}}
  S.seed=5;S.planet=0;reset();const q=rooms()[0];S.dep[q.c]=q.r;breakBlock(q.c,1);assert.deepEqual(S.x.salas,[q.k]);
  for(let k=0;k<3;k++)for(let j=0;j<3;j++){S.x.salas=[k];assert.ok(openRoom(j));assert.deepEqual(S.x.salas,[])}assert.equal(openRoom(0),null);
},
'habilidades automáticas: cada uma espera a sua hora'(){
  S.x.ab={0:1,1:1,2:1,3:1,4:1};assert.equal(autoPick(false),0);S.x.abOn[0]=false;S.x.pile.n=0;S.x.cal=0;S.crew=[];const near=rareNear();assert.equal(autoPick(false),near?3:-1);
  S.x.pile.n=20;assert.equal(autoPick(false),1);S.x.cd[1]=9;S.x.cal=75;assert.equal(autoPick(false),2);S.x.cd[2]=9;assert.equal(autoPick(true),3);S.x.cd[3]=9;S.crew=[{i:0,col:0}];assert.equal(autoPick(false),4);
},
'duplas: só lado a lado e acordados'(){
  S.crew=[{i:0,col:2},{i:1,col:3},{i:2,col:4}];assert.equal(duo(S.crew[0]),1.4);assert.equal(duo(S.crew[2]),1);S.crew[1].col=5;assert.equal(duo(S.crew[0]),1);S.crew[1].col=1;S.crew[1].out=5;assert.equal(duo(S.crew[0]),1);
},
'builds: guardam e devolvem traje, peças, pets, arma e automáticas, mesmo sem a peça antiga'(){
  S.x.pets={toupeira:1,sonda:1};S.x.act=['sonda'];const a=addGear(2);S.x.abOn[1]=false;saveBuild(0);
  S.x.act=['toupeira'];S.x.abOn[1]=true;a.on=false;assert.ok(useBuild(0));assert.deepEqual(S.x.act,['sonda']);assert.equal(S.x.abOn[1],false);assert.equal(a.on,true);
  S.gear=S.gear.filter(g=>g!==a);const b={...a,id:777,on:false};S.gear.push(b);useBuild(0);assert.equal(b.on,true);assert.equal(useBuild(1),false);
},
'trajes exclusivos: fissura e meteoro acontecem no tempo certo'(){
  S.tool=3;S.x.skins.push('vazio','meteoros');S.x.skin='vazio';S.x.pile={n:9,v:90};S.money=0;for(let i=0;i<15;i++)tickSkin(1);assert.ok(events.some(e=>e.k==='fissura'));assert.ok(S.money>90);
  events=[];S.x.skin='meteoros';S.x.skT=0;for(let i=0;i<30;i++)tickSkin(1);assert.ok(events.some(e=>e.k==='boom'));
},
'duelo: sair da faixa vermelha é desvio, ficar custa um coração'(){
  S.tool=2;S.queue=[{k:0,hp:1e9}];F=newDuel(S.queue[0]);F.phase='fight';F.next=99;hazard(F,'soco',[2,3]);const T=F.haz[0].T;
  while(F.haz.length&&F.haz[0].t>.3)duelTick(.02);duelMove(0);while(F.haz.length)duelTick(.02);assert.equal(F.guard,3);assert.equal(F.good,1);assert.equal(F.perf,1);assert.ok(F.brk>=20);
  F.lane=2;F.idle=0;hazard(F,'soco',[2]);F.haz[0].auto=false;while(F.haz.length)duelTick(.02);assert.equal(F.guard,2);assert.equal(F.combo,0);assert.equal(F.hits,1);assert.ok(T>1);
},
'duelo: três corações acabam, mas a luta não: você levanta'(){
  S.queue=[{k:0,hp:1e9}];F=newDuel(S.queue[0]);F.phase='fight';for(let i=0;i<3;i++){F.inv=0;takeHit(F)}assert.ok(F.ko>0);assert.equal(duelMove(0),false);F.next=99;for(let i=0;i<40;i++)duelTick(.1);assert.equal(F.guard,3);assert.equal(F.phase,'fight');
},
'duelo: rebater, calar o grito e quebrar a postura'(){
  S.queue=[{k:3,hp:1e9}];F=newDuel(S.queue[0]);F.phase='fight';F.next=99;rock(F,1);assert.ok(duelRock(F.rocks[0]));assert.equal(F.rocks.length,0);assert.ok(F.hp<F.max);
  F.shout={t:1.5,T:1.9,lock:0};assert.equal(duelTap(9,9),'cedo');assert.equal(duelTap(9,9),'golpe');F.shout={t:.4,T:1.9,lock:0};assert.equal(duelTap(9,9),'calou');
  F.brk=95;rock(F,1);duelRock(F.rocks[0]);assert.ok(F.broken>0);const h=F.hp;assert.equal(duelTap(F.weak.x,F.weak.y),'fraco');assert.ok(F.hp<h);assert.equal(duelTap(9,9),'golpe');
},
'duelo: sozinho vence quase sempre, sem nota alta, e vencer abre o veio'(){
  S.tool=3;S.lv.forca=15;S.crew=[{i:0,col:2},{i:1,col:4}];let win=0;
  for(let i=0;i<40;i++){S.queue=[{k:i%4,hp:bossHp(i%4)}];F=newDuel(S.queue[0]);F.idle=9;while(F.phase==='rise'||F.phase==='fight')duelTick(.05);if(F.phase==='die')win++;assert.ok('BC'.includes(duelRank()))}
  assert.ok(win>=32,win);F.phase='die';S.queue=[{k:0,hp:1}];const p=duelPrize();assert.ok(p.money>0&&p.rank);
  /* o prêmio pode vestir uma peça de minério: a conta do veio é com e sem ele, depois do prêmio */
  const v=pLoot();delete S.x.on.tesouro;assert.ok(Math.abs(v/pLoot()-2)<1e-9);
},
'duelo: quem foge volta ferido, nunca abaixo de 40%'(){S.queue=[{k:1,hp:1000}];F=newDuel(S.queue[0]);F.hp=700;duelLost();assert.equal(S.queue[0].hp,700);F=newDuel(S.queue[0]);assert.equal(F.max,1000);F.hp=10;duelLost();assert.equal(S.queue[0].hp,400)},
'baús: custam gemas, a chave vale antes, e sem nenhum dos dois não abre'(){
  assert.equal(openBau('ferro'),null);S.x.gem=30;assert.equal(openBau('ferro').length,2);assert.equal(S.x.gem,0);
  S.x.gem=500;S.x.bk.cosmico=1;assert.equal(openBau('cosmico').length,5);assert.equal(S.x.gem,500);assert.equal(S.x.bk.cosmico,0);assert.equal(events.length,0);
},
'baús: quanto mais caro, maior a chance de exclusivo'(){
  const got={};for(const k in BAUS){let n=0;for(let i=0;i<1500;i++){S.x.bk={[k]:1};S.x.bp=0;S.gear=[];S.items=[];S.x.skins=['operario'];if(openBau(k).some(p=>p.exc))n++}got[k]=n/1500;assert.ok(Math.abs(got[k]-BAUS[k].exc)<.045,k+got[k])}
  assert.ok(got.ferro<got.ouro&&got.ouro<got.estelar&&got.estelar<got.cosmico);
  const by=Object.values(BAUS).map(b=>b.exc/b.cost);assert.deepEqual([...by].sort((a,b)=>a-b),by);
},
'baús: a barra cheia garante, e nenhuma peça repete antes de ter as oito'(){
  Math.random=()=>.99;S.x.gem=1e6;let n=0;while(!bauFull()){assert.ok(!openBau('ferro').some(p=>p.exc));n++}assert.equal(n,25);
  assert.ok(openBau('ferro').some(p=>p.t==='uni'));assert.equal(S.x.bp,0);
  const seen=new Set(S.gear.filter(g=>g.u).map(g=>g.u));while(seen.size<8){S.x.bp=100;const p=openBau('ferro').find(p=>p.exc);assert.ok(!seen.has(p.u));seen.add(p.u)}
  S.x.bp=100;assert.ok(openBau('ferro').find(p=>p.exc).up);S.gear.forEach(g=>{if(g.u)g.r=TOP_R});S.x.bp=100;assert.equal(openBau('ferro').find(p=>p.exc).t,'po');
},
'baús: peça exclusiva não funde nem desmonta, e o conjunto completo soma'(){
  S.tool=3;for(const u in UNI)addUni(u);assert.equal(uniN(),8);assert.equal(uniSet(),1.6);assert.equal(hearts(),4);
  S.gear.forEach(g=>g.on=false);assert.equal(uniSet(),1);assert.equal(fuseAll(true),null);assert.equal(recycle(S.gear.map(g=>g.id)),0);assert.equal(S.gear.length,8);
  const it=S.gear[0],same={id:999,k:it.k,r:it.r,on:true};S.gear.push(same);wearBest();assert.equal(gearOn(it.k),it);
},
'baús: a primeira vitória do dia contra o Titã sempre dá chave'(){
  Math.random=()=>.95;assert.equal(titanKey(0),null);assert.equal(titanKey(1),'ferro');assert.equal(titanKey(4),null);
  NOW=()=>Date.now()+DAY;assert.equal(titanKey(4),'cosmico');assert.deepEqual(S.x.bk,{ferro:1,cosmico:1});
  for(const w of KEY_LV)assert.equal(Object.values(w).reduce((a,b)=>a+b),100);
},
'terreno: cada planeta tem sua mania'(){
  /* bloco raro explode e leva outros junto: aqui a coluna precisa ser só de pedra comum */
  const liso=()=>{while([0,1,2,3,4].some(r=>special(3,r)||formAt(3,r)))S.seed++};
  S.planet=0;reset();liso();S.hp=S.hp.map((_,c)=>maxHp(0));const h=S.hp[2];S.dep[3]=1;breakBlock(3,1);assert.ok(Math.abs(S.hp[2]/h-.92)<1e-9);
  S.planet=1;measure();reset();liso();Math.random=()=>.1;breakBlock(3,1);assert.equal(S.dep[3],2);Math.random=()=>.99;breakBlock(3,1);assert.equal(S.dep[3],3);
  S.planet=2;measure();reset();const v=armH();terrain(0,0,1);assert.ok(Math.abs(armH()/v-1.3)<1e-9);assert.equal(without(armH),v);
  S.planet=3;reset();for(let i=0;i<25;i++)tickLand(1);assert.ok(Math.abs(softRock()-1.4)<1e-9);S.pos=0;tickLand(1);assert.equal(softRock(),1);
  S.planet=5;measure();assert.ok(maxHp(3)<maxHp(4)&&maxHp(12)<maxHp(11));
  S.planet=6;measure();reset();events=[];for(let i=0;i<13;i++)tickLand(1);assert.ok(events.some(e=>e.k==='raio'));
},
'pagamento: nada é cobrado nem entregue'(){assert.equal(typeof pagamento,'object');assert.equal(pagamento.ativo,false);const g=S.x.gem;pagamento.comprar('g100');assert.equal(S.x.gem,g)},
'arcade: horários em UTC'(){
  const d=(...a)=>Date.UTC(...a);assert.ok(arcOpen('radar',d(2026,0,7,3,14)));assert.ok(!arcOpen('radar',d(2026,0,7,3,16)));assert.ok(arcOpen('defesa',d(2026,0,7,5)));assert.ok(!arcOpen('defesa',d(2026,0,8,5)));
  assert.ok(arcOpen('titan',d(2026,0,10)));assert.notEqual(arcOpen('expresso',d(2026,0,10,5)),arcOpen('expresso',d(2026,0,17,5)));assert.equal(arcOpen('expresso',d(2026,0,10,5)),arcOpen('expresso',d(2026,0,11,5)));for(let i=0;i<60;i++)assert.equal(arcOpen('mergulho',d(2026,0,1+i)),aligned(d(2026,0,1+i)));
},
'rotas: duas, uma de cada tipo, estáveis e sem repetir a atual'(){
  for(let s=0;s<300;s++)for(const r of['',...Object.keys(RULES)]){
    S.seed=s;S.rule=r;const a=routes();
    assert.equal(a.length,2);assert.deepEqual(a,routes());assert(!a.includes(r));
    assert.equal(RULES[a[0]].risk,false);assert.equal(RULES[a[1]].risk,true);
  }
},
'viajar aplica a regra e o destino escolhidos'(){
  S.planet=6;S.arrived=true;const r=routes(),n=system(1,1).name;
  assert(ascend(1));assert.equal(S.rule,r[1]);assert.equal(system(S.gal).name,n);assert.notEqual(system(1,0).name,n);
  assert.equal(S.gal,1);assert.equal(P().name,system(1,1).planets[0]);assert.equal(S.hp[0],maxHp(0));
},
'veios: raros dobram e blocos ficam 30% mais duros'(){
  const r=rare(),h=maxHp(5);S.rule='veios';assert.equal(rare(),r*2);assert(Math.abs(maxHp(5)/h-1.3)<1e-9);
},
'escuridão: cerca de 3x mais baús'(){
  const n=()=>{let k=0;for(let s=0;s<60;s++){S.seed=s*97;for(let c=0;c<7;c++)for(let r=0;r<140;r++)k+=special(c,r)===4}return k};
  const a=n();S.rule='escuridao';const x=n()/a;assert(x>2.5&&x<3.5,x);
},
'eco e gravidade: recarga e poções'(){
  S.crew=[{i:0,col:2}];S.rule='eco';useSkill(S.crew[0]);assert.equal(S.crew[0].cd,45*.75);
  const t=potTime();S.rule='gravidade';assert(Math.abs(potTime()/t-.6)<1e-9);
},
'ressonância: crítico atinge os lados'(){
  Math.random=()=>0;S.rule='ressonancia';S.lv.critico=0;const h=S.hp[2];S.hp=S.hp.map(()=>1e6);swingOnce();
  assert(S.hp[2]<1e6&&S.hp[4]<1e6&&S.hp[1]===1e6);
  S.rule='';S.hp=S.hp.map(()=>1e6);swingOnce();assert.equal(S.hp[2],1e6);
},
'ninho: 8 chefes, golem traz relíquia'(){
  S.rule='ninho';S.dep=S.dep.map(()=>139);spawnBosses();assert.equal(S.queue.length,8);
  assert.deepEqual(S.queue.map(q=>q.k),[0,0,1,1,2,2,3,3]);let n=0;while(S.queue.length)if(bossReward().relic!==undefined)n++;
  assert.equal(n,2);assert.equal(Object.values(S.rel).reduce((a,b)=>a+b,0),2);
},
'sem regra: 4 chefes'(){S.dep=S.dep.map(()=>139);spawnBosses();assert.deepEqual(S.queue.map(q=>q.k),[0,1,2,3])},
'febre: enche, dobra velocidade e minério, acaba'(){
  S.tool=1;const h=pHits(),l=pLoot();for(let i=0;i<400;i++)feverClick();
  assert.equal(S.fever.t,10);assert.equal(pHits(),h*2);assert.equal(pLoot(),l*2);
  feverClick();assert.equal(S.fever.n,0);tickFever(10.1);assert.equal(pHits(),h);assert.equal(S.fever.t,0);
},
'febre: blocos carregam no máximo 1 por segundo'(){
  for(let i=0;i<20;i++){tickFever(1);for(let k=0;k<9;k++)breakBlock(k%7,1)}assert(S.fever.n<=23&&S.fever.n>=19,S.fever.n);
},
'febre não endurece o próximo planeta'(){
  S.tool=3;S.arrived=true;const c=JSON.stringify(S);travel();const a=[S.ph,S.pv];
  S=JSON.parse(c);S.fever.t=9;travel();assert.deepEqual([S.ph,S.pv],a);
},
'forja: reciclar, subir e trocar'(){
  const a=addItem(2),b=addItem(2),g=addGear(0),g2=addGear(1);b.on='me';g.on=true;g2.on=false;
  assert.equal(recycle([a.id,b.id,g.id,g2.id]),12);assert(S.items.includes(b)&&S.gear.includes(g));assert.equal(S.items.length,1);
  assert.equal(raise(b.id),false);S.po=36+18;assert(raise(b.id));assert.equal(b.r,3);assert.equal(S.po,18);assert.equal(b.on,'me');
  assert.equal(reroll(b.id),false);S.po=54;const t=b.type;assert(reroll(b.id));assert.notEqual(b.type,t);assert.equal(S.po,0);
  b.r=6;S.po=1e9;assert.equal(raise(b.id),false);assert.equal(reroll(g.id),false);
},
'forja: gravidade rende 40% mais'(){S.rule='gravidade';const a=addItem(3);assert(Math.abs(recycle([a.id])-27*1.4)<1e-9)},
'forja: reciclar tudo e subir não cria pó do nada'(){for(let r=0;r<6;r++)assert(raiseCost({r})+Math.pow(3,r)>1.4*Math.pow(3,r+1))},
'compra até o próximo múltiplo de 10'(){
  const u=UPS[0];for(const[l,n]of[[0,10],[7,3],[10,10],[19,1]]){S.lv.forca=l;assert.equal(quote(u,'prox').n,n)}
  S.lv.sorte=30;assert.equal(quote(UPS[2],'prox').n,0);
},
'quadro do dano: a conta fecha'(){
  S.tool=8;S.lv.forca=23;S.lv.motor=4;S.lv.critico=12;S.gal=1;S.tal={braco:3,ritmo:2};S.rel={0:2,2:1};S.buffs={furia:9,forca:9};S.fever.t=5;
  const i=addItem(3);i.type='forca';i.on='me';S.crew=[{i:0,col:0},{i:4,col:1,act:5}];
  const d=dpsParts(),p=d.me.reduce((a,x)=>a*x[1],1);
  assert(Math.abs(p/d.mine-1)<1e-9);assert(Math.abs(d.total/(pDmg()*pHits()*tool().wide*meAvg()+S.crew.reduce((a,m)=>a+cDmg(m)*cHits(m)*avgCrit(m.i),0))-1)<1e-9);
},
'números: três formatos'(){
  const f=(n,v)=>{S.opts.not=n;return fmt(v)};
  assert.equal(f('padrao',1.2e6),'1,2 mi');assert.equal(f('cientifica',1.2e9),'1,20e9');assert.equal(f('cientifica',950),'950');
  assert.equal(f('letras',1.2e3),'1,2 K');assert.equal(f('letras',1.2e15),'1,2 aa');assert.equal(f('letras',3.4e18),'3,4 ab');
},
'cópias: idades diferentes'(){
  let c=[];const M=60e3;for(let t=0;t<=3*1440;t+=1)c=rotate(c,1e12+t*M,t);
  const now=1e12+3*1440*M,age=c.map(x=>(now-x.t)/M);assert.equal(c.length,3);
  assert(age[0]<=10,age);assert(age[1]>=10&&age[1]<=80,age);assert(age[2]>=60&&age[2]<=1530,age);
},
'código do save: volta igual e fica curto'(){
  S.money=4910030377.311417;S.tool=5;S.lv.forca=76;for(let i=0;i<12;i++){addItem(i%5);addGear(i%4)}S.x.gem=300;S.x.title='Ção “áé”';
  const c=packSave(),d=readSave(c);assert.ok(c.startsWith('MINA3-')&&c.endsWith('x'));assert.equal(typeof d,'object');
  assert.equal(enxuto(d),enxuto(S));assert.ok(Math.abs(d.money/S.money-1)<1e-5);assert.ok(c.length<1600,'tamanho '+c.length);
},
'código do save: acha o código no meio de outro texto'(){
  S.x.gem=77;const c=packSave();
  for(const t of['document:\n'+c,'save-de-teste.txt '+c+'\nEnviado do meu celular','https://exemplo.com/jogo/#save='+c,c.replace(/(.{60})/g,'$1\n'),'“'+c+'”.'])assert.equal(readSave(t).x.gem,77,t.slice(0,30));
  assert.match(readSave('save-de-teste.txt'),/Não achei/);assert.match(readSave(''),/Não achei/);
},
'código do save: os códigos antigos continuam abrindo'(){
  S.x.gem=55;const b=btoa(unescape(encodeURIComponent(JSON.stringify(S))));
  assert.equal(readSave('MINA1:'+b).x.gem,55);assert.equal(readSave('document: MINA2:'+checksum(b)+':'+b+' fim').x.gem,55);
  /* este MINA3 foi gerado na primeira versão do formato: se parar de abrir, os códigos dos jogadores também pararam */
  assert.equal(findCode('MINA3-8v5btg-AAA4CCEwHHktGhoiCiXsz3O-OiZCQ8xajnvOz8n65WetAQYx'),'{"v":3,"planeta":"Vênus","gemas":10299,"itens":[1,2,3]}');
},
'código do save: cortado, trocado ou inventado não abre'(){
  const c=packSave();assert.match(readSave(c.slice(0,-9)+'x'),/incompleto/);assert.match(readSave(c.slice(0,60)+(c[60]==='a'?'b':'a')+c.slice(61)),/incompleto/);
  const mau=o=>{const b=btoa(JSON.stringify(o));return readSave('MINA2:'+checksum(b)+':'+b)};
  assert.match(mau({v:3}),/danificado/);assert.match(mau({...S,items:[{type:'nada',r:1}]}),/danificado/);assert.match(mau({...S,bal:99}),/mais nova/);
}};
let bad=0;
for(const n in tests){
  const real=Math.random;
  try{new Function('assert',src+';reset();('+('function '+tests[n].toString().replace(/^'[^']*'/,''))+')()')(assert);console.log('ok   '+n)}
  catch(e){bad++;console.log('ERRO '+n+'\n     '+e.message)}
  Math.random=real;
}
console.log(bad?`${bad} com erro`:'Tudo certo');process.exit(bad?1:0);

// Confere as regras sem abrir o navegador. Uso: node ferramentas/testar.js
const fs=require('fs'),path=require('path'),assert=require('assert');
const ler=f=>fs.readFileSync(path.join(__dirname,'..','jogo',f),'utf8');
const src=ler('extras.js')+ler('regras.js');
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
}};
let bad=0;
for(const n in tests){
  const real=Math.random;
  try{new Function('assert',src+';reset();('+('function '+tests[n].toString().replace(/^'[^']*'/,''))+')()')(assert);console.log('ok   '+n)}
  catch(e){bad++;console.log('ERRO '+n+'\n     '+e.message)}
  Math.random=real;
}
console.log(bad?`${bad} com erro`:'Tudo certo');process.exit(bad?1:0);

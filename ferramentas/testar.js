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

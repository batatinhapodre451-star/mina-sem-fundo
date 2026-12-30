// Simula um jogador para conferir o ritmo. Uso: node lanchonete/ferramentas/simular.js [cidades] [toques por segundo]
const fs=require('fs'),path=require('path');const ler=f=>fs.readFileSync(path.join(__dirname,'..','js',f),'utf8');
const N=+process.argv[2]||5,TPS=+process.argv[3]||2;
eval(ler('dados.js')+ler('regras.js')+`
const mm=t=>(t/60).toFixed(1)+' min';let t=0,ini=0,ac=0,ab=1,perdidos=0,serv0=0;
ouvintes.push((n,d)=>{if(n==='embora')perdidos++;if(n==='abriu')console.log('   abriu',PROD[d.i].nome,'aos',mm(t-ini),'renda',fmt(R.renda))});
function gasta(){
  /* compra o que der mais retorno por real; guarda para o próximo lanche se estiver perto */
  let prox=PROD.findIndex((p,i)=>!S.prod[i].l);if(prox>0&&compra(prox))return;
  for(const i of abertos())if(!S.prod[i].c&&S.money>custoCoz(i)*1.3)cozinheiro(i);
  const guarda=prox>0&&PROD[prox].custo<R.renda*60;
  let best=null;for(const i of abertos()){const c=custoNiv(i),l=S.prod[i].l,g=(valor(i,l+1)-valor(i))*Math.pow(1.35,i)/c*(proxMarco(l)-l<6?1.8:1);if(!best||g>best.g)best={g,c,f:()=>compra(i)}}
  const gerais=[];for(const m of MELH)if(nv('up',m.id)<m.max)gerais.push([custo(MELH,'up',m.id),()=>melhora(MELH,'up',m.id)]);
  for(const m of FUNC)if(nv('func',m.id)<m.max)gerais.push([custo(FUNC,'func',m.id),()=>melhora(FUNC,'func',m.id)]);
  gerais.sort((a,b)=>a[0]-b[0]);if(gerais[0]&&gerais[0][0]<Math.max(R.renda*35,S.money*.35)&&S.money>=gerais[0][0])gerais[0][1]();
  if(!guarda)for(let k=0;k<20&&best&&S.money>=best.c;k++){best.f();break}
}
function joga(){
  if(R.ev){if(R.ev.k==='fiscal'){const j=R.ev.s.findIndex(s=>!s.ok);limpa(j);return}if(R.ev.k==='pombo'){xo();return}if(R.ev.k==='moedas'&&R.ev.c[0]){pegaChuva(R.ev.c[0]);return}}
  if(S.carga>=100&&pico())return;
  const c=melhorServir();if(c&&c.nasc>.5){serve(c,true);return}
  for(const i of abertos()){const e=R.est[i];if(e.t>=0&&!e.errou&&e.t/e.d>1-faixa()&&Math.random()<.6){toca(i);return}}
  const q={};for(const c of R.fila)for(const x of falta(c))q[x.i]=(q[x.i]||0)+x.n-x.ok;
  for(const i of abertos())if(R.est[i].t<0&&prontos(i)<Math.max(q[i]||0,1)){toca(i);return}
  if(R.moedas[0]){recolhe(R.moedas[0]);return}
  if(R.enc&&prontos(R.enc.i)>1)mandaEnc();
}
while(S.cid<N&&t<3600*20){
  tick(.05);t+=.05;ac+=.05*TPS;if(ac>=1){ac--;joga()}if(Math.random()<.05/1)gasta();if(Math.random()<.01)for(let j=0;j<3;j++)if(S.mis[j])pegaMis(j);if(S.cup>=3)raspa();S.franq.forEach((f,j)=>recolheRoy(j));
  if(estrelas()){console.log(cidade().nome,mm(t-ini),'renda',fmt(R.renda)+'/s','níveis',S.prod.map(p=>p.l).join(' '),'perdidos',perdidos,'servidos',S.stat.serv-serv0,'combo',S.stat.comboMax,'raros',Object.keys(S.raros).length);
    franquia();ini=t;perdidos=0;serv0=S.stat.serv;for(let k=0;k<200;k++){const o=PERK.filter(p=>nv('perk',p.id)<p.max&&p.id!=='geral').sort((a,b)=>custo(PERK,'perk',a.id)*(a.id==='receita'?.5:1)-custo(PERK,'perk',b.id)*(b.id==='receita'?.5:1))[0];if(!melhora(PERK,'perk',o.id))break}}
}
console.log('total',mm(t));`);

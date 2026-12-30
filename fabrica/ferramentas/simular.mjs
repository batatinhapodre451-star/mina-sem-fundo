// Joga sozinho para conferir o ritmo. Uso: node fabrica/ferramentas/simular.mjs [minutos]
import*as Q from'../js/regras.js';import{G,tickGente,visita}from'../js/gente.js';import{SALAS,LINHAS,ETAPAS}from'../js/dados.js';
const MIN=+process.argv[2]||120;let t=0;const mm=()=>(t/60).toFixed(1).padStart(6)+' min';
const{S,R}=Q;Q.ouvintes.push((n,d)=>{if(n==='ev'&&d.k==='visita')visita();if(['abriu','linha','sala'].includes(n))console.log(mm(),n,n==='sala'?d.s:LINHAS[d.i].item+(d.k!=null?' '+ETAPAS[d.k].nome:''),'| renda',Q.fmt(R.renda))});
function gasta(){
  const o=[],base=Q.rendaCheia(),prova=(c,f,x=1)=>{if(Number.isFinite(c))o.push({c,f,x})};
  const ganho=(muda,volta)=>{muda();const g=Q.rendaCheia()-base;volta();return g};
  S.lin.forEach((l,i)=>{if(!l.on){if(!i||S.lin[i-1].on)prova(LINHAS[i].custo,()=>Q.abreLinha(i),base*.8);return}
    l.e.forEach((e,k)=>{prova(Q.custoNivel(i,k),()=>Q.sobeEtapa(i,k),ganho(()=>e.l++,()=>e.l--)*(Q.proxMarco(e.l)-e.l<5?2:1));if(e.l&&e.o<3)prova(Q.custoOper(i,k),()=>Q.contrata(i,k),ganho(()=>e.o++,()=>e.o--))});
    if(l.v<Q.VELMAX)prova(Q.custoVel(i),()=>Q.sobeVel(i),ganho(()=>l.v++,()=>l.v--))});
  for(const s in SALAS){if(!S.sala[s])prova(SALAS[s].custo,()=>Q.abreSala(s),base*.12);else for(const d of SALAS[s].itens)if(Q.it(d.id)<d.max)prova(Q.custoItem(d.id),()=>Q.sobeItem(d.id),Math.max(base*.012,ganho(()=>S.it[d.id]=Q.it(d.id)+1,()=>S.it[d.id]--)))}
  for(const k in S.it)if(!S.it[k])delete S.it[k];
  const m=o.sort((a,b)=>b.x/b.c-a.x/a.c)[0];if(m&&S.din>=m.c)m.f();else{const b=o.filter(x=>x.c<S.din*.2).sort((a,b)=>b.x/b.c-a.x/a.c)[0];b&&b.f()}
}
let pg=0,mp=0,ult=-1;
while(t<MIN*60){Q.tick(.1);tickGente(.1);t+=.1;if(Math.random()<.04)gasta();if(Math.random()<.02){Q.pegaMissao();if(R.quebra)Q.bateQuebra(3);Q.religa();Q.pegaIdeia();Q.pegaCaixinha();const r=R.itens.find(x=>x.raro);if(r)Q.pegaRaro(r)}
  mp=Math.max(mp,G.length);if(Math.floor(t/600)>ult){ult=Math.floor(t/600);console.log(mm(),'== renda',Q.fmt(Q.rendaCheia())+'/s real',Q.fmt(R.renda),'níveis',S.lin.map(l=>l.e.map(e=>e.l).join('.')+' v'+l.v).join(' | '),'gente',G.length,'animo',R.animo.toFixed(0),'luz',Q.energiaTem()+'/'+Q.energiaUsa(),'mat',Q.materiaTem()+'/'+Q.materiaUsa(),'missão',S.mis,'itens',R.itens.length)}}
console.log('pico de gente',mp,'coleção',Object.keys(S.col).length);

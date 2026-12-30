// Joga sozinho para conferir o ritmo. Uso: node fabrica/ferramentas/simular.mjs [minutos] [mudar: 0 ou 1]
import*as Q from'../js/regras.js';import{SALAS,LINHAS,ETAPAS,PESQ,ARV,ANDARES}from'../js/dados.js';
const MIN=+process.argv[2]||120,MUDA=process.argv[3]!=='0';let t=0;const mm=()=>(t/60).toFixed(1).padStart(6)+' min';
const V=()=>[Q.S,Q.R],reg=(n,x)=>console.log(mm(),n,x,'| renda',Q.fmt(Q.R.renda));
Q.ouvintes.push((n,d)=>{if(n==='abriu')reg(n,LINHAS[d.i].item+' '+ETAPAS[d.k].nome);if(n==='linha')reg(n,LINHAS[d.i].item);if(n==='sala')reg(n,d.s);if(n==='andar')reg(n,d.a);if(n==='gerente')reg(n,d.s);if(n==='mudou'){reg('MUDOU +'+d.n,d.c)}});
/* compra o que rende mais por real, olhando de verdade o efeito na renda */
function gasta(){
  const[S]=V(),base=Q.rendaCheia(),o=[],p=(c,f,x)=>{if(Number.isFinite(c)&&x>0)o.push({c,f,x})},g=(a,b)=>{a();const v=Q.rendaCheia()-base;b();return v};
  for(const k of['T','E']){const n=S[k],m=Q.proxMarco(n)-n;p(Q.custoCad(k),()=>Q.sobeCad(k),g(()=>S[k]++,()=>S[k]--)*(m<4?2:1));if(!S.posto[k])p(Q.custoGer(k),()=>Q.contrataGer(k),base)}
  /* transporte e expedição limitam juntos */
  p(Q.custoCad('T')+Q.custoCad('E'),()=>{Q.sobeCad('T');Q.sobeCad('E')},g(()=>{S.T++;S.E++},()=>{S.T--;S.E--}));
  S.lin.forEach((l,i)=>{if(!l.on){if(Q.podeLinha(i))p(LINHAS[i].custo,()=>Q.abreLinha(i),base*.8);return}if(!S.posto['L'+i])p(Q.custoGer('L'+i),()=>Q.contrataGer('L'+i),base*.4);
    l.e.forEach((e,k)=>{const m=Q.proxMarco(e.l)-e.l;p(Q.custoNivel(i,k),()=>Q.sobeEtapa(i,k),g(()=>e.l++,()=>e.l--)*(m<4?2:1));if(e.l&&e.o<3)p(Q.custoOper(i,k),()=>Q.contrata(i,k),g(()=>e.o++,()=>e.o--))});if(l.v<25)p(Q.custoVel(i),()=>Q.sobeVel(i),g(()=>l.v++,()=>l.v--))});
  if(ANDARES[S.and])p(ANDARES[S.and].custo,()=>Q.abreAndar(),base*.5);
  for(const s in SALAS){if(!S.sala[s]){if(SALAS[s].a<S.and)p(SALAS[s].custo,()=>Q.abreSala(s),base*.12)}else for(const d of SALAS[s].itens)if(Q.it(d.id)<d.max){const n=Q.it(d.id);p(Q.custoItem(d.id),()=>Q.sobeItem(d.id),Math.max(base*.012,g(()=>S.it[d.id]=n+1,()=>{if(n)S.it[d.id]=n;else delete S.it[d.id]})))}}
  o.sort((a,b)=>b.x/b.c-a.x/a.c);const m=o[0];if(m&&S.din>=m.c)m.f();else{const b=o.find(x=>x.c<S.din*.2);b&&b.f()}
}
let ult=-1;
while(t<MIN*60){Q.tick(.1);t+=.1;const[S,R]=V();if(Math.random()<.06)gasta();
  if(Math.random()<.02){Q.pegaMissao();if(R.quebra)Q.bateQuebra(3);Q.religa();Q.pegaIdeia();Q.pegaCaixinha();Q.pegaDrone();Q.pegaTudo();for(const s of Q.habProntas())Q.habilita(s);const r=R.itens.find(x=>x.raro);if(r)Q.pegaRaro(r);for(const k of['estelar','ouro','ferro'])while(S.chaves[k]>0)Q.abreBau(k);if(S.gem>=110)Q.abreBau('ouro');
    for(const s of Q.setores())if(S.posto[s]){const g=Object.keys(S.ger).filter(id=>!Object.values(S.posto).includes(id)&&Q.serve(Q.gInfo(id),s)).sort((a,b)=>Q.gBonus(b)-Q.gBonus(a))[0];if(g&&Q.gBonus(g)>Q.gBonus(S.posto[s]))S.posto[s]=g}
    for(const p of PESQ)Q.pesquisa(p.id);for(const p of ARV)Q.compraArv(p.id);
    if(MUDA&&Q.podeMudar()&&Q.tokens()>=Math.max(12,S.tokT)&&S.foi-(globalThis.um||0)>1500){globalThis.um=S.foi;Q.muda([3,2,1,0].find(Q.cidadeAberta))}}
  if(Math.floor(t/600)>ult){ult=Math.floor(t/600);const g=Q.gargalo();console.log(mm(),'== renda',Q.fmt(Q.rendaCheia())+'/s','T'+S.T+' E'+S.E,S.lin.filter(l=>l.on).map(l=>l.e.map(e=>e.l).join('.')+'v'+l.v).join(' '),'gar',g.k,g.f.toFixed(2),'luz',Q.efEnergia().toFixed(2),'mat',Q.efMateria().toFixed(2),'mis',S.mis,'gem',S.gem,'pq',S.pq|0,'tok',Q.tokens(),'ger',Object.keys(S.ger).length)}}

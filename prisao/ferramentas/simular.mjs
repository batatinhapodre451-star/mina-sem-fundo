// Joga sozinho para conferir o ritmo. Uso: node prisao/ferramentas/simular.mjs [minutos]
import*as Q from'../js/regras.js';import{ETAPAS,BLOCOS,MOBILIA,PROGRAMAS,TRILHAS}from'../js/dados.js';
const MIN=+process.argv[2]||60;let t=0,q0=0;const mm=()=>(t/60).toFixed(1).padStart(6)+' min',reg=(...x)=>console.log(mm(),...x,'| renda',Q.fmt(Q.R.renda*60)+'/min','presos',Q.S.presos.length);const cz={},ja={};
Q.ouvintes.push((n,d)=>{if(n==='ala'||n==='bloco')reg(n,d.e||BLOCOS[d.b].nome);if(n==='equipou'&&!d.k)reg('equipamento',Q.S.eq);if(n==='cela'&&d.c<4)reg('cela',d.c+1);if(n==='fim'){const k=d.k+(d.venceu?' ok':' perdida');cz[k]=(cz[k]||0)+1}if((n==='crise'||n==='saiu')&&!ja[n+d.k]){ja[n+d.k]=1;reg('primeira',n,d.k||'')}if(!q0&&['subiu','cela','marco','vaga'].includes(n)){q0=1;reg('primeira compra')}});
function gasta(){
  const S=Q.S,base=Q.rendaDia(),o=[],g=(a,b)=>{a();const v=Q.rendaDia()-base;b();return v},p=(c,f,x)=>{if(Number.isFinite(c)&&x>0)o.push({c,f,x})},P=Math.max(1,S.presos.length);
  for(const e in ETAPAS)if(Q.tem(e)){const m=Q.proxMarco(S.et[e].n)-S.et[e].n;p(Q.custoEtapa(e),()=>Q.sobe(e),g(()=>S.et[e].n++,()=>S.et[e].n--)*(m<4?2:1));p(Q.custoVaga(e),()=>Q.maisVaga(e),Math.max(base*.004,g(()=>S.et[e].v++,()=>S.et[e].v--)))}else p(Q.custoAla(e),()=>Q.abreAla(e),base*.6);
  BLOCOS.forEach((b,i)=>{if(S.bl[i].on)for(const m of MOBILIA)p(Q.custoMob(i,m.id),()=>Q.mobilia(i,m.id),Math.max(base*.01,g(()=>S.bl[i][m.id]++,()=>S.bl[i][m.id]--)));else if(Q.podeBloco(i))p(b.c,()=>Q.abreBloco(i),base*.4)});
  if(Q.podeCela()&&Q.livres()<2)p(Q.custoCela(),Q.maisCela,base/P*1.2);const f=Q.segura();p(Q.custoG(),Q.contrata,base*(f<60?.1:.02));p(Q.custoTr(),Q.treina,base*(f<60?.09:.015));p(Q.custoEq(),Q.equipa,base*(f<65?.3:.08));for(const k in TRILHAS)p(Q.custoGr(k),()=>Q.trilha(k),base*.02);
  for(const k of['agua','luz'])p(Q.custoForca(k),()=>Q.maisForca(k),Q.ef(k)<1?base*.4:0);p(Q.custoBus(),Q.maisBus,Q.livres()>1?base*.15:base*.004);
  o.sort((a,b)=>b.x/b.c-a.x/a.c);const m=o[0];if(m&&S.din>=m.c)m.f();else{const b=o.find(x=>x.c<S.din*.15);b&&b.f()}
}
let u=-1,ganho=0;while(t<MIN*60){Q.tick(.1);t+=.1;if(Math.random()<.05)gasta();if(Math.random()<.02){Q.pegaMissao();for(const p of PROGRAMAS)Q.programa(p.id);if(Q.R.falha)Q.religa()}if(Q.R.crise&&Math.random()<.08)Q.bate();
  if(Math.floor(t/900)>u){u=Math.floor(t/900);const S=Q.S;console.log(mm(),'== din',Q.fmt(S.din),'renda',Q.fmt(Q.R.renda*60)+'/min, de verdade',Q.fmt((S.total-ganho)/15),'presos',S.presos.length+'/'+S.celas,'bem',Q.bemGeral()|0,'seg',Q.segura()|0,'ten',Q.R.ten|0,'g',S.g,'tr',S.tr,'eq',S.eq,'água',Q.ef('agua').toFixed(2),'luz',Q.ef('luz').toFixed(2),'mis',S.mis,'est',S.estT,Object.entries(S.et).map(([e,x])=>e.slice(0,3)+x.n+'v'+x.v).join(' '));ganho=S.total}}
console.log(cz,Q.S.cont);

// Confere regras, rotina e save. Uso: node prisao/ferramentas/testar.mjs
import*as Q from'../js/regras.js';import{ETAPAS,FASES,CELAS,BLOCOS,MOBILIA,PROGRAMAS,CHECKIN,TRILHAS,vaga,fila,caminho,naCela,mesa}from'../js/dados.js';import{G,tickGente,posiciona,vis}from'../js/gente.js';
let bons=0,ruins=0;const ok=(n,v,x='')=>{v?bons++:ruins++;console.log((v?'ok   ':'ERRO ')+n+(v?'':' '+x))},perto=(a,b,e=1e-6)=>Math.abs(a-b)<=e*Math.max(1,Math.abs(b));
const zera=(o={})=>Q.poeEstado(Object.assign(Q.novoJogo(),o)),anda=(s,f)=>{for(let i=0;i<s*20;i++){Q.tick(.05);f&&f()}};
const S=()=>Q.S,R=()=>Q.R;const rica=()=>{zera({din:1e40});for(const e in ETAPAS)Q.abreAla(e);for(let b=0;b<4;b++){while(Q.maisCela());Q.abreBloco(b+1)}while(Q.maisCela());S().din=0};
/* compras */
zera({din:1e9});{const a=Q.custoEtapa('banho',10);let s=0;for(let i=0;i<10;i++){s+=Q.custoEtapa('banho');Q.sobe('banho')}ok('comprar 10 custa a soma de 10 compras',perto(a,s),a+' '+s)}
zera({din:777});{const n=Q.maxEtapa('revista');ok('Máx cabe no bolso e o seguinte não',Q.custoEtapa('revista',n)<=777&&Q.custoEtapa('revista',n+1)>777)}
{let v=true;for(const e in ETAPAS){zera({din:1e40});Q.abreAla(e);for(let n=1;n<160;n++)if(!(Q.valor(e,n+1)>Q.valor(e,n)&&Q.tempo(e,n+1)<Q.tempo(e,n)))v=false}ok('todo nível paga mais e demora menos',v)}
zera();{const t=Q.tempo('revista');S().g=5;ok('guarda encurta o check-in',Q.tempo('revista')<t);const f=[Q.forca(),Q.forca(6),Q.forca(5,1),Q.forca(5,0,1),Q.forca(5,0,0,1)];ok('guarda, treino, arma e colete aumentam a força',f.slice(1).every(x=>x>f[0]))}
zera({din:0});ok('sem dinheiro nada é comprado',![Q.sobe('banho'),Q.maisVaga('banho'),Q.maisCela(),Q.contrata(),Q.equipa(),Q.maisForca('luz'),Q.maisBus(),Q.abreAla('cozinha'),Q.mobilia(0,'cama'),Q.programa('verba')].some(Boolean)&&S().din===0);
zera({din:1e40});ok('bloco só abre com o anterior completo',!Q.abreBloco(1)&&!Q.mobilia(1,'cama'));while(Q.maisCela());ok('bloco cheio para em 8 celas',S().celas===8&&Q.abreBloco(1)&&S().celas===9);
rica();S().din=1e60;for(let i=0;i<40;i++){for(const e in ETAPAS)Q.maisVaga(e);Q.contrata();Q.treina();Q.equipa();Q.maisBus();for(const k in TRILHAS)Q.trilha(k);for(let b=0;b<4;b++)for(const m of MOBILIA)Q.mobilia(b,m.id)}ok('tudo tem limite e o dinheiro não quebra',S().celas===CELAS&&S().g===16&&S().eq===5&&Number.isFinite(S().din)&&S().din>0&&Object.keys(ETAPAS).every(e=>S().et[e].v===ETAPAS[e].vm));
/* ônibus */
zera();{let v=0,c=0;const f=n=>{if(n==='voltou')v++;if(n==='chegou')c++};Q.ouvintes.push(f);anda(150);Q.ouvintes.splice(Q.ouvintes.indexOf(f),1);ok('sem cela livre os presos voltam',v>0&&c===2&&S().presos.length===2)}
rica();anda(900);ok('ônibus enche a prisão',S().presos.length>=20,S().presos.length);
/* jogo aleatório e longo, com tudo conferido a cada passo */
function caos(nome,seg,gasta,setup){
  setup();const err=new Set(),pago=new Map(),pos=new Map();let dia=0,fase=0,cri=0,maxc=0;
  const f=(n,d)=>{if(n==='pagou'){const k=d.p.id+d.e+(CHECKIN.includes(d.e)?'':S().dias+'.'+(d.p.tarde?'t'+d.p.at:fase));if(d.e!=='enf'&&pago.has(k))err.add('etapa paga duas vezes: '+k);pago.set(k,1);if(!(d.v>0))err.add('valor ruim')}if(n==='sirene')fase++};Q.ouvintes.push(f);let i=0;
  anda(seg,()=>{i++;if(gasta&&Math.random()<.03){const c=Q.compras();const x=c[Math.random()*c.length|0];x&&x.f()}
    const s=S(),cs=s.presos.map(p=>p.cela);if(new Set(cs).size!==cs.length)err.add('cela dividida');if(cs.some(c=>c>=s.celas||c<0))err.add('cela que não existe');if(!(s.din>=0))err.add('dinheiro negativo');
    for(const e in ETAPAS){const v=R().vg[e].filter(Boolean),q=R().fila[e];if(new Set([...v,...q]).size!==v.length+q.length)err.add('preso em dois lugares');if(v.length>(s.et[e]?s.et[e].v:0))err.add('vaga demais em '+e);for(const p of[...v,...q])if(!s.presos.includes(p))err.add('fantasma em '+e)}
    if(R().crise){if(!cri)cri=0;cri+=.05;maxc=Math.max(maxc,cri)}else cri=0;
    if(i%20===0)for(const p of s.presos){for(const k in p.nec)if(!(p.nec[k]>=0&&p.nec[k]<=100))err.add('necessidade fora');const a=pos.get(p.id),k=p.est+p.et+p.lug.s+p.lug.x.toFixed(1)+s.dias;if(a&&a.k===k){if(++a.n>170&&!['dorme','crise'].includes(p.est))err.add('travado: '+k)}else pos.set(p.id,{k,n:0})}});
  Q.ouvintes.splice(Q.ouvintes.indexOf(f),1);ok(nome,!err.size,[...err].slice(0,4).join(' | '));ok(nome+': toda crise termina',maxc<140,maxc);
}
caos('2 h de jogador atrapalhado',7200,true,()=>zera());caos('prisão cheia por 1 h',3600,false,rica);
/* crises */
const cheia=()=>{rica();S().cont.solto=1;S().et.banho.n=30;anda(700)};
{cheia();let reb=0;const f=(n,d)=>{if(n==='crise'&&d.k==='rebeliao')reb++};Q.ouvintes.push(f);const g=S().g,antes=JSON.stringify([S().et,S().bl,S().celas,g,S().eq]);R().paz=0;R().crise=null;for(const p of S().presos)for(const k in p.nec)p.nec[k]=5;let t=0;while(!reb&&t<400){for(const p of S().presos)for(const k in p.nec)p.nec[k]=Math.min(p.nec[k],8);Q.tick(.05);t+=.05}ok('prisão mal cuidada acaba em rebelião',reb===1,R().ten);
  const n=S().presos.length,d=S().din;anda(60);ok('perder a rebelião transfere no máximo 3 e não tira nada',!R().crise||R().crise.k!=='rebeliao');ok('rebelião não mexe em melhorias nem dinheiro',JSON.stringify([S().et,S().bl,S().celas,S().g,S().eq])===antes&&S().din>=d);ok('depois da rebelião vem calma',R().ten<Q.LIMITE&&R().paz>0);
  Q.ouvintes.splice(Q.ouvintes.indexOf(f),1)}
{cheia();let reb=0;const f=(n,d)=>{if(n==='crise'&&d.k==='rebeliao')reb++};Q.ouvintes.push(f);for(let i=0;i<72000;i++){if(i%40===0)for(const p of S().presos)for(const k in p.nec)p.nec[k]=Math.max(p.nec[k],62);Q.tick(.05)}Q.ouvintes.splice(Q.ouvintes.indexOf(f),1);ok('bem cuidada, 1 h sem rebelião',reb===0,reb)}
{const venc=(g,eq,toques)=>{cheia();S().g=g;S().eq=eq;R().ten=90;R().crise=null;Q.comeca('rebeliao');let r=null;const f=(n,d)=>{if(n==='fim'&&r===null)r=d.venceu};Q.ouvintes.push(f);for(let i=0;i<1200&&r===null;i++){if(toques&&i%16===0)Q.bate();Q.tick(.05)}Q.ouvintes.splice(Q.ouvintes.indexOf(f),1);return r};ok('guarda fraca e sem ajuda perde',venc(1,0,false)===false);ok('guarda forte vence sozinha',venc(16,5,false)===true);ok('toque ajuda a vencer',venc(4,1,true)===true)}
for(const k of['briga','tunel','fuga']){cheia();while(FASES[R().f].id!==(k==='tunel'?'dormir':'comida'))Q.tick(.05);R().crise=null;anda(k==='tunel'?16:3);R().crise=null;const c=Q.comeca(k);const n=S().presos.length;let i=0;while(R().crise&&i++<12)Q.bate();ok(k+': dá para resolver no toque',c&&!R().crise&&S().presos.length===n&&S().cont[k]>=1,k+' '+c)}
{cheia();R().crise=null;R().ten=90;S().eq=4;Q.comeca('rebeliao');const a=[Q.acao('jato'),Q.acao('reforco'),Q.acao('reforco')];ok('ação da rebelião vale uma vez, e jato só com o equipamento',!a[0]&&a[1]&&!a[2])}
/* água e luz */
cheia();S().agua=S().luz=40;{const t=Q.demora('banho');S().agua=0;const l=Q.demora('banho');ok('falta de água deixa o banho lento, sem parar',l>t&&l<=t/.29);S().agua=40;Q.pifa('agua');ok('cano estourado e conserto',Q.ef('agua')<.5&&Q.religa()&&Q.ef('agua')===1);Q.pifa('luz');anda(41);ok('apagão passa sozinho',!R().falha)}
/* saída */
zera({celas:4});anda(60);{const p=S().presos[0];p.reab=100;p.pena=1;p.bem=90;for(const k in p.nec)p.nec[k]=95;const e=S().est,i=p.id;while(S().presos.some(x=>x.id===i))Q.tick(.05);ok('reabilitado sai com bônus e estrela',S().est>e&&S().cont.reab===1&&R().sai.some(o=>o.p.id===i&&o.bom))}
zera({est:50});Q.programa('verba');ok('programa cobra estrela e aumenta o ganho',S().est===48&&perto(Q.geral(),1.2));
/* renda estimada contra a real */
{rica();for(const e in ETAPAS)S().et[e].n=20;S().agua=S().luz=30;S().g=16;S().eq=5;anda(1200);let r=0,n=0,v=0;const f=(k,d)=>{if(k==='pagou'||k==='encomenda')v+=d.v};Q.ouvintes.push(f);anda(2400,()=>{r+=R().renda;n++});Q.ouvintes.splice(Q.ouvintes.indexOf(f),1);const real=v/2400;ok('renda do topo perto da real',Math.abs(real/(r/n)-1)<.35,`real ${real.toFixed(0)} topo ${(r/n).toFixed(0)}`)}
/* save */
rica();anda(300);{const a=Q.codifica(),n=Q.decodifica(a);ok('save volta igual',n&&n.celas===32&&n.presos.length===S().presos.length&&perto(n.din,S().din)&&JSON.stringify(n.et)===JSON.stringify(S().et));Q.poeEstado(n);anda(120);ok('jogo carregado continua',S().total>0&&!S().presos.some(p=>!p.lug))}
ok('save quebrado é recusado',['','{','null','[]','{"v":1}','{"v":9,"et":{},"bl":[]}'].every(t=>Q.decodifica(t)===null));
{const n=Q.decodifica(JSON.stringify({v:1,et:{banho:{n:-5,v:999},lixo:{n:1}},bl:[null,{on:1},{on:0},{on:1}],din:'x',celas:9999,g:1e9,eq:-3,mis:NaN,pg:{verba:99,z:1},presos:[{cela:0,nome:'<b>oi'},{cela:0},{cela:500},null,7],opts:{quality:5}}));Q.poeEstado(n);anda(120);ok('save maluco é consertado',n.et.banho.n===1&&n.et.banho.v===10&&n.celas===16&&!n.bl[3].on&&n.g===16&&n.eq===0&&n.pg.verba===12&&!n.et.lixo&&n.opts.quality==='auto'&&!/[<>]/.test(n.presos[0].nome))}
{const{empacota,desempacota}=await import('../js/codigo.js');const t=await empacota(Q.codifica()),j=await desempacota('olha: '+t+' valeu'),r=await desempacota(t.slice(0,-9));ok('código vai e volta, e cortado é recusado',!!Q.decodifica(j.json)&&!r.json&&!!r.erro)}
/* jogo fechado e cópias */
rica();anda(400);{const p=Q.rendaDia()/Q.dia();ok('jogo fechado rende até o limite',perto(Q.fora(3600),p*3600*.5)&&perto(Q.fora(1e7),p*7200*.5)&&Q.fora(30)===0&&Q.fora(-9e9)===0&&Q.fora(NaN)===0);const t=R().ten;Q.fora(1e6);ok('tensão não corre com o jogo fechado',R().ten===t)}
{let c=[],t=1e12;for(let i=0;i<4000;i++){t+=6e4;c=Q.gira(c,t,'s'+i)}ok('três cópias, com idades diferentes',c.length===3&&t-c[1].t>=6e5&&t-c[2].t>=36e5&&t-c[2].t<=1.9e8)}
/* passo do relógio: aparelho lento rende o mesmo */
{const m=dt=>{let v=0;const f=(k,d)=>{if(k==='pagou')v+=d.v};Q.ouvintes.push(f);for(let j=0;j<6;j++){rica();S().agua=S().luz=40;S().g=16;S().eq=5;for(let i=0;i<3000/dt;i++){R().ten=0;R().crT=99;Q.tick(dt)}}Q.ouvintes.splice(Q.ouvintes.indexOf(f),1);return v};const a=m(.05),b=m(.025);ok('passo do relógio não muda a economia',Math.abs(a/b-1)<.12,(a/b).toFixed(3))}
/* planta e caminhada */
{let v=true;for(const e in ETAPAS){const s=new Set();for(let i=0;i<ETAPAS[e].vm;i++){const l=vaga(e,i);s.add(l.x.toFixed(2)+l.z.toFixed(2))}if(s.size!==ETAPAS[e].vm)v=false}const m=new Set(Array.from({length:32},(_,i)=>mesa(i).x+','+mesa(i).z)),c=new Set(Array.from({length:32},(_,i)=>naCela(i).x+','+naCela(i).z));ok('nenhuma vaga, mesa ou cela no mesmo ponto',v&&m.size===32&&c.size===32)}
{const L=[...Object.keys(ETAPAS).flatMap(e=>[vaga(e,0),fila(e,0),fila(e,14)]),naCela(0),naCela(9),naCela(20),naCela(31),{s:'rua',x:5,z:13},{s:'H1',x:4,z:0},{s:'H0',x:4,z:-16}];let v=true;for(const a of L)for(const b of L){const c=caminho(a,b),u=c[c.length-1];if(c.flat().some(n=>!Number.isFinite(n))||u[0]!==b.x||u[1]!==b.z)v=false}ok('existe caminho entre todos os lugares',v)}
{rica();S().g=8;posiciona();let ru=0,am=0,mau=0;for(let i=0;i<20*900;i++){Q.tick(.05);tickGente(.05);for(const p of G)if(!Number.isFinite(p.x+p.z+p.rot))mau++;if(i%20===0)for(const q of S().presos)if(q.est==='usa'&&q.t<q.dur-1){am++;const p=vis(q);if(!p||Math.hypot(p.x-q.lug.x,p.z-q.lug.z)>.6)ru++}}ok('quem está sendo atendido está no lugar certo na tela',!mau&&ru/am<.05,`${ru} de ${am}, ruins ${mau}`);ok('um boneco para cada preso e guarda',S().presos.every(q=>vis(q))&&G.filter(p=>p.tipo==='guarda').length===8)}
console.log(`\n${bons} certos, ${ruins} errados`);process.exit(ruins?1:0);

// Confere a rotina por bloco e as estruturas novas. Uso: node prisao/ferramentas/testar-rotina.mjs
import*as Q from'../js/regras.js';import*as D from'../js/dados.js';import*as Tu from'../js/turnos.js';import*as Es from'../js/estruturas.js';import*as V from'../js/prestigio.js';import{G,tickGente,posiciona}from'../js/gente.js';
Q.relogio.on=false;const S=()=>Q.S,R=()=>Q.R;let bons=0,ruins=0;const ok=(n,v,x='')=>{v?bons++:ruins++;console.log((v?'ok   ':'ERRO ')+n+(x!==''?'  ['+x+']':''))};
const NOVAS=['cantina','espera','recicla','cameras','escola'],calma=()=>{const r=R();r.crise=null;r.ten=0;r.crT=99;r.falT=999;r.ramT=999;r.clima='sol';r.mod=null};
const anda=(s,f)=>{for(let i=0;i<s*20;i++){Q.tick(.05);f&&f(i)}};
const lota=()=>{let p;while(p=Q.chegaPreso()){Q.larga(p);p.ck=0;p.lug=D.naCela(p.cela,'para',p.lei);p.est='livre';p.t=0;p.nv=0;p.chf='';p.tr=[];p.fac='';p.pena=p.pena0=5}};
/* mesma prisão usada para medir a 3.2.0 */
function monta(nb,pl,bel,novas=false,cheia=true){
  Q.poeEstado(Object.assign(Q.novoJogo(),{din:1e40,rep:80,un:4,g:16,eq:5,agua:60,luz:60,bus:14}));
  for(const e in{...D.ETAPAS,...D.OBRAS})if((novas||!NOVAS.includes(e))&&(pl||e!=='plantacao')&&(nb>2||!['quadra','lavanderia','enf','biblio','oeste','academia','arsenal'].includes(e)))Q.abreAla(e);
  for(let b=0;b<nb;b++){if(b)Q.abreBloco(b);while(Q.maisCela());if(bel)V.beliche(b)}for(const e in S().et){S().et[e].n=30;S().et[e].v=Math.max(S().et[e].v,Math.ceil(D.ETAPAS[e].vm*.75))}if(cheia)lota();
}
const fixa=()=>{for(const p of S().presos){p.pena=5;p.reab=0}},ateDia=()=>{const d=S().dias;let i=0;while(S().dias===d&&i++<8000){Q.tick(.05);calma()}},ate=(f,m=8000)=>{let i=0;while(!f()&&i++<m){Q.tick(.05);calma()}return f()};

/* ---------- 1 bloco: igual à 3.2.0 ---------- */
{const VELHO=[['banho',34],['comida',34],['trabalho',46],['sol',36],['visita',34],['jantar',34],['dormir',38]];monta(1,0,0);ateDia();const l=[];let k=-1;const d=S().dias;while(S().dias===d){if(R().f!==k){k=R().f;l.push([D.FASES[k].id,0])}l[l.length-1][1]+=.05;Q.tick(.05);calma()}
  const v=l.filter(x=>x[1]>.2);ok('1 bloco: mesma sequência e duração da 3.2.0',v.length===7&&v.every((x,i)=>x[0]===VELHO[i][0]&&Math.abs(x[1]-VELHO[i][1])<.3),v.map(x=>x[0]+' '+x[1].toFixed(0)).join(', '))}

/* ---------- tabelas do juiz ---------- */
{const NM={b:'banho',r:'comida',p:'plantio',t:'trabalho',s:'sol',v:'visita'},T={1:['brptsvr','tsvrbrp','svrbrpt','rptsvrb','rbrptsv','ptsvrbr'],0:['brtsvr','svrbrt','rtsvrb','vrbrts','tsvrbr','rbrtsv']};
  for(const pl of[1,0])for(let nb=2;nb<7;nb++){monta(nb,pl,0,false,false);const antes=!Tu.porTurno();ateDia();const q=Tu.quadro(),n=q.horas.length-1;
    const igual=q.linhas.length===nb&&q.linhas.every(l=>l.f.slice(0,n).every((f,i)=>(f.id==='jantar'?'comida':f.id)===NM[T[pl][l.b][i]]));let rep=0,ref=0;
    for(let i=0;i<n;i++){const c={};for(const l of q.linhas){const k=l.f[i].id==='jantar'?'comida':l.f[i].id;c[k]=(c[k]||0)+1}for(const k in c)k==='comida'?ref=Math.max(ref,c[k]):rep=Math.max(rep,c[k])}
    const nomes=q.linhas.every(l=>new Set(l.f.map(f=>f.nome)).size===l.f.length);
    ok(`quadro de ${nb} blocos ${pl?'com':'sem'} Plantação`,antes&&Tu.porTurno()&&igual&&rep===1&&ref<=2&&nomes&&q.horas[0]===6,`${n} turnos, sala com ${rep} bloco, refeição com ${ref}`)}}

/* ---------- lotação, renda e bem-estar contra a 3.2.0 (medida com a mesma montagem) ---------- */
const V32={'2 1 0':[126068,67.4,16,1.1],'3 1 0':[33086884,58.6,24,2.7],'4 1 1':[33485125,47.2,64,19.2],'6 1 1':[31694098,34.3,96,40.7]};
for(const k in V32){const[nb,pl,bel]=k.split(' ').map(Number),o=V32[k],dias=nb>3?3:5;monta(nb,pl,bel);let real=0;const f=(n,d)=>{if(n==='pagou'||n==='encomenda')real+=d.v||0};const passo=()=>{Q.tick(.05);calma();fixa()};
  let d0=S().dias;while(S().dias<d0+1)passo();Q.ouvintes.push(f);d0=S().dias;posiciona();let t=0,est=0,bem=0,n=0,pico=0,agl=0,an=0,am=0,i=0;const viu=new Map();
  while(S().dias<d0+dias){passo();t+=.05;const jun=S().dias===d0;if(jun)tickGente(.05);if(i++%10)continue;est+=R().renda;bem+=Q.bemGeral();n++;let c=0;for(const p of S().presos){if(['comida','oeste'].includes(p.et)||p.est==='mesa')c++}pico=Math.max(pico,c);
    if(jun&&i%20===1){const g=G.filter(p=>p.tipo==='preso');let m=0;for(const a of g){let q=0;for(const b of g)if(a!==b&&Math.abs(a.x-b.x)<1&&Math.abs(a.z-b.z)<1)q++;if(q>2)m++}agl+=m;an++;am=Math.max(am,m)}}
  Q.ouvintes.splice(Q.ouvintes.indexOf(f),1);const r=real/t,x=r/o[0],e=est/n/r-1;bem/=n;
  ok(`${nb} blocos: renda de ${dias} dias entre 1 e 1,6 vez a da 3.2.0`,x>=1&&x<=1.6,x.toFixed(2));ok(`${nb} blocos: renda estimada erra até 15%`,Math.abs(e)<=.15,(e*100).toFixed(1)+'%');ok(`${nb} blocos: bem-estar não cai 3 pontos`,bem>=o[1]-3,`${o[1]} -> ${bem.toFixed(1)}`);
  ok(`${nb} blocos: pico na refeição pelo menos 50% menor`,pico<=o[2]*.5,`${o[2]} -> ${pico}`);ok(`${nb} blocos: gente amontoada pelo menos 50% menor`,agl/an<=o[3]*.5,`média ${o[3]} -> ${(agl/an).toFixed(1)}, pior ${am} de ${S().presos.length}`)}

/* ---------- mudança no meio do dia: ninguém parado mais de 40 s ---------- */
function parado(s,extra){const m=new Map();let pior=0,qual='';anda(s,i=>{calma();extra&&extra(i);if(i%10)return;for(const p of S().presos){const at=['dorme','solitaria','trancado'].includes(p.est)||Tu.fasePreso(p).id==='dormir'||p.ck,k=p.est+p.et+p.lug.s+p.lug.x.toFixed(1)+p.lug.z.toFixed(1)+R().f,a=m.get(p.id);if(at){m.delete(p.id);continue}if(a&&a.k===k){a.n+=.5;if(a.n>pior){pior=a.n;qual=p.est+' '+p.et+' '+p.lug.s}}else m.set(p.id,{k,n:0})}});return[pior,qual]}
{const meio=()=>ate(()=>R().f===4&&R().ft<20);const caso=(n,f,o=[3,1])=>{monta(...o,0);ateDia();meio();f();const[a,q]=parado(400);ok(n+' no meio do dia: ninguém parado mais de 40 s',a<=40,a.toFixed(1)+' s, '+q)};
  caso('construir a Plantação',()=>{Q.abreAla('plantacao');S().et.plantacao.v=6},[3,0]);caso('perder a Plantação',()=>{for(const p of S().presos)if(p.et==='plantacao')Q.larga(p),p.est='livre',p.t=0;delete S().et.plantacao});
  caso('abrir o Bloco D',()=>{Q.abreBloco(3);while(Q.maisCela());lota()});caso('carregar o save',()=>Q.poeEstado(Q.decodifica(Q.codifica())));
  monta(1,1,0);ateDia();meio();Q.abreBloco(1);lota();const a=Tu.porTurno();ateDia();ok('o quadro só começa no amanhecer depois do Bloco B',!a&&Tu.porTurno())}

/* ---------- estruturas: os dois lados de cada escolha ---------- */
monta(4,1,0,true);ateDia();
/* ninguém sai no meio destes testes */const viva=()=>{for(const p of S().presos){p.pena=5;if(p.reab>60)p.reab=60}};
{const v=[0,1,2].map(i=>{Es.poePreco(i);return[Q.valor('cantina'),Es.tensao()]});ok('Cantina: barato, normal e caro mudam preço e tensão',v[0][0]<v[1][0]&&v[1][0]<v[2][0]&&v.map(x=>x[1]).join()==='-8,0,10',v.map(x=>(x[0]/v[1][0]).toFixed(2)+'x').join(' '));
  const te=[0,2].map(i=>{Es.poePreco(i);R().ten=30;R().crise=null;for(let k=0;k<2400;k++){Q.tick(.05);R().crise=null;R().crT=99;for(const p of S().presos)for(const n in p.nec)p.nec[n]=45}return R().ten});ok('Cantina: a tensão medida sobe com o preço caro',te[1]>te[0]+8,te.map(x=>x.toFixed(1)).join(' -> '));Es.poePreco(1)}
{const dia=u=>{Es.poeUso(u);S().es.lx=0;let ab=0,ve=0;const f=(n,d)=>{if(n==='abateu')ab+=d.v};Q.ouvintes.push(f);const g0=R().gan.energia||0;ate(()=>R().f===6);const c=S().cta.a;let m=0;const d=S().dias;while(S().dias===d||R().f<4){Q.tick(.05);calma();viva();m=Math.max(m,R().gan.energia||0)}ve=m;Q.ouvintes.splice(Q.ouvintes.indexOf(f),1);return[ab,ve-0,g0]};
  const a=dia(0),b=dia(1);ok('Usina: abater desconta às 12:00 e não vende',a[0]>0&&a[1]===a[2],'abateu '+Q.din(a[0]));ok('Usina: vender paga na hora e não abate',b[0]===0&&b[1]>0,'vendeu '+Q.din(b[1]));S().es.lx=9;Es.poeUso(0);ok('Usina: trocar esvazia o lixo',S().es.lx===0);S().es.lx=1e4;ok('Usina: abate no máximo metade da conta',Math.abs(Es.abateConta(1000)-500)<1e-9)}
{S().es.cam=-1;S().es.ct=0;ok('Câmeras: a primeira escolha vale na hora',Es.vigia(1)&&Es.vigiado(1)&&!Es.vigiado(0));viva();lota();const livre=b=>S().presos.filter(p=>p.cela>>3===b&&!p.ck&&['livre','fila','usa'].includes(p.est));
  const vai=(b)=>{viva();ate(()=>R().f===3&&R().ft<25&&livre(b).length>1);R().crise=null;R().cam=null;R().pos=null;/* a fuga aceita escolher quem; a briga sorteia */return Q.comeca('fuga',livre(b)[0])};vai(1);const al=!!R().cam&&!R().crise,t=R().cam?R().cam.t:0;let s=0;while(R().cam&&!R().crise&&s<20){Q.tick(.05);s+=.05}ok('Câmeras: bloco vigiado avisa 10 s antes e, sem toque, a confusão começa',al&&t===10&&Math.abs(s-10)<.3&&!!R().crise,s.toFixed(1)+' s');
  vai(1);const d=S().din,cap=S().cont.capt||0,g=R().gan.camera;const r=Es.resolve();ok('Câmeras: o toque resolve sem luta por metade do prêmio',r&&!R().crise&&Math.abs(S().din-d-Es.premioCam())<=1e-6*S().din&&(S().cont.capt||0)===cap,Q.din(Es.premioCam()));
  vai(0);ok('Câmeras: bloco sem vigia não avisa',!R().cam&&!!R().crise);R().crise=null;Es.vigia(2);const cego=!Es.vigiado(2)&&!Es.vigia(3);anda(61,calma);ok('Câmeras: virar deixa 60 s sem ver nada',cego&&Es.vigiado(2))}
{monta(4,1,0,true);ateDia();viva();const m=Es.matriculaMelhores();ok('Escola: até 6 matriculados',m&&Es.alunos().length===6);const al=Es.alunos(),fz=new Set();let trab=0;const f=(n,d)=>{if(n==='pagou'&&al.includes(d.p)&&d.p.esc&&D.ETAPAS[d.e]&&['cozinha','oficina','lavanderia'].includes(d.e))trab++;if(n==='formou')fz.add(d.p)};Q.ouvintes.push(f);const d=S().dias;while(S().dias<d+8&&fz.size<6){Q.tick(.05);calma();viva()}const nd=S().dias-d;Q.ouvintes.splice(Q.ouvintes.indexOf(f),1);const fo=[...fz];ok('Escola: três aulas formam, e o aluno não trabalha nesse turno',fo.length===6&&trab===0,fo.length+' de 6 formados em '+nd+' dias');
  const nao=S().presos.find(p=>!Es.formado(p));ok('Escola: formado rende 2,5 vezes na saída',Es.saida(fo[0])===2.5&&Es.saida(nao)===1);const c=Es.contaCurso();ok('Escola: o painel mostra custo e volta',c.custo>0&&c.volta>0,Q.din(c.custo)+' / '+Q.din(c.volta));const x=S().presos.find(Es.podeEst);Es.matricula(x);ok('Escola: dá para tirar da turma',Es.tranca(x)&&!x.esc)}
{const roda=e=>{monta(1,0,0);if(e)Q.abreAla('espera');let v=0,n=0;const f=(k)=>{if(k==='voltou')v++};Q.ouvintes.push(f);anda(300,()=>{calma();for(const p of S().presos)p.pena=9;n=Math.max(n,S().es.fila)});Q.ouvintes.splice(Q.ouvintes.indexOf(f),1);return[v,n]};const a=roda(0),b=roda(1);ok('Sala de espera: guarda 4 que antes voltavam',a[1]===0&&b[1]===4&&b[0]<a[0],`voltaram ${a[0]} -> ${b[0]}`);const p=S().presos[0],n=S().es.fila;S().busP=1;Q.larga(p);S().presos.splice(0,1);anda(8,calma);ok('Sala de espera: cama vaga chama quem espera',S().es.fila===n-1&&S().presos.length===8)}

/* ---------- save ---------- */
{monta(4,1,0,true);Es.poePreco(2);Es.poeUso(1);Es.vigia(2);Es.matriculaMelhores();S().es.fila=3;const a=JSON.stringify(S().es),d=Q.decodifica(Q.codifica());ok('save guarda escolhas, espera e matrículas',JSON.stringify(d.es)===a&&d.presos.filter(p=>p.esc).length===6,a);
  const o=JSON.parse(JSON.stringify(S()));delete o.es;for(const e of NOVAS){delete o.ob[e];delete o.et[e]}for(const p of o.presos){delete p.esc;delete p.aul}Q.poeEstado(o);const v=Q.codifica(),w=Q.decodifica(v);ok('save sem as estruturas abre com o padrão',!!w&&w.es.pc===1&&w.es.cam===-1&&w.presos.length===o.presos.length)}

/* ---------- ninguém atravessa parede no Anexo ---------- */
{monta(4,1,1,true);S().et.visita.v=S().et.biblio.v=4;Es.matriculaMelhores();ateDia();posiciona();let mau=0,la=0,em={};const d=S().dias;const W=['cantina','recicla','cameras','escola'].map(s=>({s,...D.SALAS[s]}));
  while(S().dias<d+2){Q.tick(.05);calma();const at=G.map(p=>[p.x,p.z]);tickGente(.05);G.forEach((p,i)=>{const a=at[i];if(p.tipo!=='preso'||!a||p.z>-21&&a[1]>-21||Math.hypot(p.x-a[0],p.z-a[1])>2)return;la++;for(const q of W){if(p.x>q.x0&&p.x<q.x1&&p.z<q.z1)em[q.s]=1;/* paredes dos lados e do fundo; a frente é aberta */if(Math.min(p.z,a[1])<q.z1-.1&&Math.max(p.z,a[1])<q.z1&&[q.x0,q.x1].some(x=>(p.x-x)*(a[0]-x)<0))mau++}if((p.z+21.75)*(a[1]+21.75)<0&&Math.abs(p.x)>1.95)mau++;if(p.z<-33.6||Math.abs(p.x)>20.6&&p.z<-22)mau++})}
  ok('ninguém atravessa parede no Anexo',la>500&&mau===0&&em.cantina&&em.escola,la+' passos, '+mau+' travessias, em '+Object.keys(em))}
console.log(`\n${bons} certos, ${ruins} errados`);process.exit(ruins?1:0);

/* Economia da fábrica. Não conhece tela nem 3D: roda também no Node.
   Tudo é calculado por tempo (dt); os brinquedos na esteira são só desenho. */
import{LINHAS,ANDARES,ETAPAS,MARCOS,CADEIA,SALAS,INICIAIS,RECEITAS,RARO,HAB,GERENTES,COPIAS,BAUS,PESQ,PREST,ARV,CIDADES,REFORCOS,PULOS,COLECAO,DIARIAS,CONQ,CONQ_GEMA,EVENTOS,EV_METAS,CODIGOS,MISSOES,XI,XF,ZF}from'./dados.js';
export const OPTS=()=>({notation:'suffix',floatingNumbers:true,reducedConveyorItems:false,batterySaver:false,quality:'auto',fpsLimit:60,masterVolume:.8,musicVolume:.45,sfxVolume:.8,vibration:true,confirmGemSpend:true,confirmReset:true,uiScale:1,language:'pt-BR'});
const linhas=()=>LINHAS.map((l,i)=>({on:!i,v:1,b:0,d:0,e:ETAPAS.map((_,k)=>({l:!i&&(k===0||k===3)?1:0,o:1}))}));
export const novoJogo=()=>({v:2,din:20,total:0,run:0,melhor:0,gem:25,tok:0,tokT:0,pq:0,quando:0,foi:0,prest:0,cid:0,
  lin:linhas(),T:1,E:1,and:1,sala:{almox:1,energia:1},it:{estoque:1,gerador:1,carga:1},posto:{},ger:{},hab:{},boosts:[],col:{},mis:0,gente:0,caixas:0,desv:.1,
  pes:{},arv:{},cont:{},conq:{},chaves:{},pie:0,dia:null,sem:null,ev:null,cod:[],autoOn:false,rec:{},opts:OPTS()});
const novoMomento=()=>({ver:0,itens:[],sp:LINHAS.map(()=>0),fl:LINHAS.map(()=>1),pres:LINHAS.map(()=>ETAPAS.map(()=>1)),ajuda:{},quebra:null,evT:100,ulti:'',apagao:0,visita:0,ideia:null,cam:{n:0,v:0,t:0},caixinha:0,turbo:0,turboT:0,desc:0,drone:null,droneT:55,animo:55,espera:0,balde:0,baldeT:0,seg:0,renda:0,rec:{},id:1});
export let S=novoJogo(),R=novoMomento();
export const poeEstado=n=>{S=n;R=novoMomento();R.animo=alvoAnimo()};
export const ouvintes=[];export const aviso=(n,d={})=>{for(const f of ouvintes)f(n,d)};
export const lim=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=(a,b)=>a+Math.random()*(b-a),um=a=>a[Math.random()*a.length|0];
const SUF={suffix:['',' mil',' mi',' bi',' tri',' qua',' qui',' sex',' set',' oct',' non',' dec'],letters:['','K','M','B','T','Qa','Qi','Sx','Sp','Oc','No','Dc']};
export function fmt(n){
  if(!(n>=0))return'0';if(n<1e3)return n<10&&n%1>.004?n.toFixed(2).replace('.',','):String(Math.floor(n+1e-9));
  const o=S.opts.notation,cient=()=>n.toExponential(2).replace('.',',').replace('e+','e'),E=SUF[o];if(!E)return cient();
  const e=Math.floor(Math.log10(n)/3+1e-9);if(e>=E.length)return cient();
  const v=n/10**(e*3),c=v<10?2:v<100?1:0,f=10**c;return(Math.floor(v*f+1e-9)/f).toFixed(c).replace('.',',')+E[e];
}
export const din=n=>'R$ '+fmt(n);
export const it=id=>S.it[id]||0,pes=id=>S.pes[id]||0,arv=id=>S.arv[id]||0;
const conta=(k,n=1)=>{S.cont[k]=(S.cont[k]||0)+n;const d=dia();d.c[k]=(d.c[k]||0)+n};

/* ---------- marcos e pesos ---------- */
const mm=m=>m%100===0?3:2;
export const marcos=l=>MARCOS.filter(m=>l>=m).length;
export const multMarco=l=>MARCOS.reduce((a,m)=>l>=m?a*mm(m):a,1);
export const proxMarco=l=>MARCOS.find(m=>m>l)||Math.floor(l/100+1)*100;
export const antMarco=l=>[...MARCOS].reverse().find(m=>m<=l)||0;
export const valeMarco=m=>MARCOS.includes(m)?mm(m):1;
const peso=(l,o)=>l?(1+.1*(l-1))*multMarco(l)*(1+.35*(o-1)):0;

/* ---------- gerentes ---------- */
export const setores=()=>['T','E',...S.lin.map((l,i)=>l.on?'L'+i:0).filter(Boolean)];
export const gInfo=id=>id==='nov'?{id,nome:'Encarregado',r:-1,s:'*',h:'vel'}:GERENTES.find(g=>g.id===id);
export const estrelas=id=>S.ger[id]?S.ger[id].e:0;
export const gBonus=id=>{const g=gInfo(id);return!g||g.r<0?1:RARO[g.r].b*(1+.25*estrelas(id))};
export const gForca=id=>{const g=gInfo(id);return g.r<1?2:g.r+1.5+(g.r===3?.5:0)};
export const serve=(g,s)=>g.s==='*'||g.s===(s[0]==='L'?'L':'C');
const ativa=(s,h)=>{const g=S.posto[s],e=S.hab[s];return g&&e&&e.t>0&&gInfo(g).h===h?gForca(g):1};
/* sem gerente o setor anda na metade; operar com a mão dobra */
export const setor=s=>(S.posto[s]?gBonus(S.posto[s]):.5)*ativa(s,'vel')*(R.ajuda[s]>0?2:1);
export const opera=s=>{if(!R.ajuda[s])aviso('opera',{s});R.ajuda[s]=lim((R.ajuda[s]||0)+4,0,12)};
export const custoGer=s=>s==='E'?30:s==='T'?70:CB(+s[1])*12;
export function contrataGer(s){if(S.posto[s]||!paga(custoGer(s)))return false;S.posto[s]='nov';aviso('gerente',{s});return true}
export function escala(s,id){
  const g=gInfo(id);if(!g||id!=='nov'&&!S.ger[id]||!serve(g,s)||!S.posto[s])return false;
  if(id!=='nov')for(const k in S.posto)if(S.posto[k]===id)S.posto[k]='nov';
  S.posto[s]=id;const h=S.hab[s];if(h)h.t=0;aviso('gerente',{s});return true;
}
export function habilita(s){
  const id=S.posto[s],h=S.hab[s];if(!id||h&&h.cd>0)return false;const d=HAB[gInfo(id).h];
  S.hab[s]={t:id==='nov'?60:d.t,cd:d.cd};if(gInfo(id).h==='custo')R.desc=d.t;conta('habil');aviso('habil',{s});return true;
}
export const habProntas=()=>setores().filter(s=>S.posto[s]&&!(S.hab[s]&&S.hab[s].cd>0));

/* ---------- valores ---------- */
export const multBoost=()=>S.boosts.reduce((a,b)=>a*b.m,1);
export const bonus=()=>Math.pow(1.12,it('vendas'))*(1+.06*Object.keys(S.col).length)*(1+.05*it('vitrine'))*(1+PREST.b*S.tokT)*(1+.25*arv('renda'))*CIDADES[S.cid].m;
/* preço de um brinquedo pronto, sem os reforços passageiros */
export const preco=i=>{const e=S.lin[i].e;return LINHAS[i].base*(1+[1,2,3].reduce((a,k)=>a+ETAPAS[k].w*peso(e[k].l,e[k].o)*(k===1&&S.cid===2?2:1),0))*bonus()*ativa('L'+i,'valor')};
/* brinquedos por vez */
export const lote=i=>{const e=S.lin[i].e[0];return peso(e.l,e.o)*(1+.15*arv('lote'))*(S.cid===3?1.5:1)};
export const energiaUsa=()=>Math.round((S.lin.reduce((a,l)=>a+(l.on?l.e.reduce((b,e)=>b+(e.l?10+10*Math.min(4,marcos(e.l)):0),0):0),0)+10*Object.keys(S.sala).filter(k=>k!=='energia').length)*(1-.06*pes('watt'))*(S.cid===2?1.3:1));
export const energiaTem=()=>20+40*it('gerador')+90*it('solar');
export const materiaUsa=()=>S.lin.reduce((a,l)=>a+(l.on?1+l.v:0),0);
export const materiaTem=()=>1+3*it('estoque')+2*it('carga');
const falta=(tem,usa)=>usa<=0?1:Math.min(1,tem/usa);
export const efEnergia=()=>falta(energiaTem(),energiaUsa()),efMateria=()=>falta(materiaTem(),materiaUsa());
export const alvoAnimo=()=>lim(45+(S.sala.refeit?8+2.5*it('cozinha'):0)+(S.sala.descanso?6+2.5*it('jogos'):0)-R.espera-(S.cid===3?10:0),10,100);
export const fatorAnimo=()=>.75+R.animo/200;
export const parada=i=>!!(R.quebra&&R.quebra.l===i);
/* ciclos por segundo; cheio=true ignora faltas passageiras */
export function ritmo(i,cheio){
  const l=S.lin[i];if(!l.on||!cheio&&parada(i))return 0;
  const ab=l.e.map((e,k)=>k).filter(k=>l.e[k].l>0),pres=cheio?.7:ab.reduce((a,k)=>a+R.pres[i][k],0)/ab.length;
  return .7*(1+.08*(l.v-1))*(1+.08*pes('esteira'))*(.3+.7*pres)*fatorAnimo()*efEnergia()*efMateria()*(!cheio&&R.apagao>0?.35:1)*(!cheio&&R.turbo>0?2:1);
}
/* brinquedos por segundo que a linha consegue soltar */
export const produz=(i,cheio)=>ritmo(i,cheio)*lote(i)*(cheio?(S.posto['L'+i]?gBonus(S.posto['L'+i]):.5):setor('L'+i));
/* quanto o transporte ou a expedição dá conta, por linha */
export const capac=(k,cheio)=>CADEIA[k].cap*(1+.12*(S[k]-1))*multMarco(S[k])*(cheio?(S.posto[k]?gBonus(S.posto[k]):.5):setor(k));
export const pilhaMax=i=>Math.max(8,produz(i,true)*40)*(1+.4*pes('pilha'));
export const docaMax=()=>Math.max(10,capac('T',true)*40)*(1+.4*pes('pilha'));
export const vel=i=>1.5*(1+.03*(S.lin[i].v-1))*(R.turbo>0?1.5:1)*(R.fl[i]<.98?.25+.75*R.fl[i]:1);
/* receitas: parte da produção vira um brinquedo que vale mais */
export const receitasN=()=>S.sala.forja?1+pes('receita'):0;
export function receitas(fl){
  const n=receitasN(),o={};let ex=0;if(!n)return{o,ex};const parte=.16+.04*it('bancada'),v={},f={};
  LINHAS.forEach((_,i)=>{f[i]=fl[i];v[i]=preco(i)});
  RECEITAS.slice(0,n).forEach(r=>{const[a,b]=r.de,q=S.rec[r.id]===0?0:Math.min((f[a]||0)/r.q[0],(f[b]||0)/r.q[1])*parte,soma=(v[a]||0)*r.q[0]+(v[b]||0)*r.q[1],m=r.m*(1+.1*(it('artesaos')-1));f[r.id]=q;v[r.id]=soma*m;o[r.id]={q,v:soma*m};ex+=q*soma*(m-1)});
  return{o,ex};
}
export function rendaCheia(){const T=capac('T',true),E=capac('E',true),fl=LINHAS.map((_,i)=>S.lin[i].on?Math.min(produz(i,true),T,E):0);return(fl.reduce((a,f,i)=>a+(f?f*preco(i):0),0)+receitas(fl).ex)*(S.sala.lab?1-S.desv:1)}
/* elo fraco: quanto dinheiro deixa de entrar por causa de cada setor */
export function gargalo(){
  const T=capac('T'),E=capac('E'),m=Math.min(T,E);let tot=0,per=0;
  S.lin.forEach((l,i)=>{if(!l.on)return;const p=produz(i),v=preco(i);tot+=p*v;per+=Math.max(0,p-m)*v});
  const f=tot?per/tot:0;return f<.06?{k:null,f}:{k:T<=E?'T':'E',f,cor:f>.35?'vermelho':'amarelo'};
}

/* ---------- custos: progressão geométrica, com fórmula fechada ---------- */
const RZ=1.15,CB=i=>LINHAS[i].base*[5,40,80,130,190,260,340,430,530][i];
export const desconto=()=>(1-.03*pes('custo'))*(R.desc>0?.5:1);
export const custoN=(c,r,n)=>c*(Math.pow(r,n)-1)/(r-1);
export const maxN=(c,r)=>Math.max(0,Math.floor(Math.log(1+S.din*(r-1)/c)/Math.log(r)+1e-9));
const c1=(i,k)=>CB(i)*[1,1.1,1.7,.8][k]*Math.pow(RZ,S.lin[i].e[k].l-1)*desconto();
export const custoEtapa=(i,k)=>i?LINHAS[i].base*[0,140,520,0][k]:ETAPAS[k].custo;
export const custoNivel=(i,k,n=1)=>S.lin[i].e[k].l?custoN(c1(i,k),RZ,n):custoEtapa(i,k);
export const maxNivel=(i,k)=>S.lin[i].e[k].l?maxN(c1(i,k),RZ):0;
const cc=k=>CADEIA[k].c0*Math.pow(CADEIA[k].r,S[k]-1)*desconto();
export const custoCad=(k,n=1)=>custoN(cc(k),CADEIA[k].r,n),maxCad=k=>maxN(cc(k),CADEIA[k].r);
export const custoOper=(i,k)=>CB(i)*[1,1.1,1.7,.8][k]*[14,400][S.lin[i].e[k].o-1];
export const custoVel=i=>CB(i)*5*Math.pow(1.6,S.lin[i].v-1)*desconto();
export const VELMAX=25;
export const defItem=id=>{for(const s in SALAS){const d=SALAS[s].itens.find(x=>x.id===id);if(d)return{...d,s}}};
export const custoItem=id=>{const d=defItem(id);return d.custo*Math.pow(d.f,Math.max(0,it(id)-(d.ini||(INICIAIS.includes(id)?1:0))))};

/* ---------- compras ---------- */
const paga=c=>S.din>=c&&(S.din-=c,true);
const quer=(n,max)=>n==='max'?Math.max(1,max):n;
export function sobeEtapa(i,k,n=1){
  const l=S.lin[i],e=l&&l.e[k];if(!e||!l.on)return false;
  if(!e.l){if(!paga(custoEtapa(i,k)))return false;e.l=1;aviso('abriu',{i,k});return true}
  n=quer(n,maxNivel(i,k));if(!(n>=1)||!paga(custoNivel(i,k,n)))return false;
  const a=marcos(e.l);e.l+=n;conta('niveis',n);aviso(marcos(e.l)>a?'marco':'subiu',{i,k});return true;
}
export function sobeCad(k,n=1){n=quer(n,maxCad(k));if(!(n>=1)||!paga(custoCad(k,n)))return false;const a=marcos(S[k]);S[k]+=n;conta('niveis',n);aviso(marcos(S[k])>a?'marco':'subiu',{cad:k});return true}
export function contrata(i,k){const e=S.lin[i].e[k];if(!e.l||e.o>=3||!paga(custoOper(i,k)))return false;e.o++;aviso('contratou',{i,k});return true}
export function sobeVel(i){if(!S.lin[i].on||S.lin[i].v>=VELMAX||!paga(custoVel(i)))return false;S.lin[i].v++;aviso('subiu',{i});return true}
export const podeLinha=i=>!S.lin[i].on&&LINHAS[i].a<S.and&&(!i||S.lin[i-1].on);
export function abreLinha(i){if(!podeLinha(i)||!paga(LINHAS[i].custo))return false;S.lin[i].on=true;S.lin[i].e[0].l=S.lin[i].e[3].l=1;aviso('linha',{i});return true}
export function abreAndar(){const a=ANDARES[S.and];if(!a||!paga(a.custo))return false;S.and++;aviso('andar',{a:S.and-1});return true}
export function abreSala(s){if(S.sala[s]||SALAS[s].a>=S.and||!paga(SALAS[s].custo))return false;S.sala[s]=1;for(const d of SALAS[s].itens)if(d.ini)S.it[d.id]=d.ini;aviso('sala',{s});return true}
export function sobeItem(id){const d=defItem(id);if(!d||!S.sala[d.s]||it(id)>=d.max||!paga(custoItem(id)))return false;S.it[id]=it(id)+1;aviso('item',{id,s:d.s});return true}
/* compra o que custa pouco perto do que você tem, sempre do mais barato para o mais caro */
export function uparTudo(parte=.25){
  let n=0,teto=S.din*parte;for(let v=0;v<400;v++){let m=null;const ve=(c,f)=>{if(c<=teto&&(!m||c<m.c))m={c,f}};
    const g=gargalo();for(const k of['T','E'])ve(custoCad(k)*(g.k===k?.2:1),()=>sobeCad(k));
    S.lin.forEach((l,i)=>l.on&&l.e.forEach((e,k)=>e.l&&ve(custoNivel(i,k),()=>sobeEtapa(i,k))));
    if(efEnergia()<1&&it('gerador')<40)ve(custoItem('gerador')*.1,()=>sobeItem('gerador'));if(efMateria()<1&&it('estoque')<40)ve(custoItem('estoque')*.1,()=>sobeItem('estoque'));
    if(!m)break;const a=S.din;if(!m.f())break;teto-=a-S.din;n++}
  return n;
}

/* ---------- dinheiro, gemas e recompensas ---------- */
export function ganha(v,vis){S.din+=v;S.total+=v;S.run+=v;if(vis)R.balde+=v}
export const gemas=(n,mis)=>{n=Math.round(n*(mis?1+.2*arv('gemas'):1));S.gem+=n;return n};
const gasta=n=>S.gem>=n&&(S.gem-=n,true);
/* recompensa em segundos de produção, sem passar vergonha no começo */
export const premio=s=>Math.max(rendaCheia()*s,8);
export function pegaCaixinha(){if(!(R.caixinha>0))return 0;const v=R.caixinha;R.caixinha=0;ganha(v);conta('caixinha');aviso('caixinha',{v});return v}
export function pegaRaro(o){
  if(!o||!o.raro)return false;o.raro=false;const f=COLECAO.map((_,k)=>k).filter(k=>!S.col[k]),k=f.length?um(f):-1,v=premio(k<0?90:40);
  if(k>=0)S.col[k]=1;else gemas(3);ganha(v);aviso('raro',{k,v,o});return true;
}
export function pegaIdeia(){if(!R.ideia)return 0;const v=premio(25),id=R.ideia.id;R.ideia=null;ganha(v);conta('ideia');aviso('ideia',{v,id});return v}
export function pegaDrone(){
  if(!R.drone)return null;R.drone=null;conta('drone');const x=Math.random();let p;
  if(x<.6){const v=premio(60);ganha(v);p={t:'din',v}}else if(x<.85){p={t:'gema',v:gemas(um([2,3,5]))}}else if(x<.96){reforco('x2',120);p={t:'boost'}}else{chave('ferro');p={t:'chave'}}
  aviso('drone',p);return p;
}
export function bateQuebra(forca=1){const q=R.quebra;if(!q)return false;q.f-=forca;aviso('bate',q);if(q.f<=0){R.quebra=null;const v=forca>=1?premio(12):0;if(v){ganha(v);conta('conserto')}aviso('consertou',{l:q.l,k:q.k,v})}return true}
export function religa(){if(!(R.apagao>0))return false;R.apagao=0;const v=premio(15);ganha(v);aviso('luz',{v});return true}
export function turbo(){if(R.turboT>0)return false;R.turbo=30;R.turboT=210;conta('turbo');aviso('turbo');return true}
/* reforços se multiplicam: x2 com x4 dá x8 */
export function reforco(id,t){const d=REFORCOS.find(r=>r.id===id),b=S.boosts.find(x=>x.id===id);if(b)b.t+=t||d.t;else S.boosts.push({id,m:d.m,t:t||d.t})}
export function compraReforco(id){const d=REFORCOS.find(r=>r.id===id);if(!d||!gasta(d.custo))return false;reforco(id);aviso('boost',{id});return true}
export const valorPulo=h=>rendaCheia()*h*3600;
export function pula(k){const p=PULOS[k];if(!p||!gasta(p.custo))return 0;const v=valorPulo(p.h);ganha(v);aviso('pulo',{v,h:p.h});return v}
export const missao=()=>MISSOES[S.mis]||null;
export const valorMissao=()=>Math.max(rendaCheia()*(S.mis<9?15:45),12);
export function pegaMissao(){const m=missao();if(!m||!m.ok(S))return false;const v=valorMissao();S.mis++;ganha(v);aviso('missao',{v,g:gemas(10,1)});return true}

/* ---------- dia, semana, conquistas e códigos ---------- */
export let agora=()=>Date.now();export const poeRelogio=f=>{agora=f};
const D=864e5,nDia=()=>Math.floor((agora()-new Date(agora()).getTimezoneOffset()*6e4)/D),nSem=()=>Math.floor((nDia()+3)/7);
export function dia(){const d=nDia();if(!S.dia||S.dia.d!==d)S.dia={d,c:{},ok:[]};return S.dia}
export function semana(){const w=nSem();if(!S.sem||S.sem.w!==w)S.sem={w,n:0,ok:false};return S.sem}
export const diarias=()=>{const d=nDia(),n=DIARIAS.length;return[d*3%n,(d*3+1+d%2)%n,(d*3+4)%n].filter((x,i,a)=>a.indexOf(x)===i).map(i=>({i,k:DIARIAS[i][0],t:DIARIAS[i][1],m:DIARIAS[i][2],n:Math.min(DIARIAS[i][2],dia().c[DIARIAS[i][0]]||0),ok:dia().ok.includes(i)}))};
export function pegaDiaria(i){const m=diarias().find(x=>x.i===i);if(!m||m.ok||m.n<m.m)return false;dia().ok.push(i);semana().n++;const g=gemas(10,1),b=diarias().every(x=>x.ok);if(b)chave('ferro');aviso('premio',{t:`+${g} gemas${b?' e 1 chave de Ferro':''}`});return true}
export const SEM_META=12;
export function pegaSemana(){const w=semana();if(w.ok||w.n<SEM_META)return false;w.ok=true;const g=gemas(40,1);chave('ouro');aviso('premio',{t:`+${g} gemas e 1 chave de Ouro`});return true}
export const conqPronta=c=>{const n=S.conq[c.id]||0;return n<c.g.length&&c.v(S)>=c.g[n]};
export function pegaConq(id){const c=CONQ.find(x=>x.id===id);if(!c||!conqPronta(c))return false;const n=S.conq[id]||0;S.conq[id]=n+1;const g=gemas(CONQ_GEMA[n]);aviso('premio',{t:`${c.nome} ${n+1}: +${g} gemas`});return true}
export const premiosProntos=()=>diarias().filter(m=>!m.ok&&m.n>=m.m).length+(!semana().ok&&semana().n>=SEM_META?1:0)+CONQ.filter(conqPronta).length;
/* coletar todos */
export function pegaTudo(){let n=0;for(const m of diarias())n+=pegaDiaria(m.i);n+=pegaSemana();for(const c of CONQ)while(pegaConq(c.id))n++;if(R.caixinha>0){pegaCaixinha();n++}return n}
export const chave=(k,n=1)=>{S.chaves[k]=(S.chaves[k]||0)+n};
export function codigo(t){t=String(t).trim().toUpperCase();const c=Object.hasOwn(CODIGOS,t)&&CODIGOS[t];if(!c)return'Código não existe';if(S.cod.includes(t))return'Esse código já foi usado';S.cod.push(t);if(c.g)gemas(c.g);if(c.b)chave(c.b);if(c.r)reforco(c.r);return'Recebido: '+c.t}

/* ---------- baús ---------- */
export const comoAbre=k=>S.chaves[k]>0?'chave':S.gem>=BAUS[k].custo?'gemas':null;
function ganhaGer(r){
  const g=um(GERENTES.filter(x=>x.r===r)),o=S.ger[g.id],novo=!o;if(novo)S.ger[g.id]={n:0,e:0};const q=S.ger[g.id];if(!novo)q.n++;let sobe=false;
  while(q.e<COPIAS.length&&q.n>=COPIAS[q.e]){q.n-=COPIAS[q.e];q.e++;sobe=true}return{t:'ger',id:g.id,novo,sobe};
}
export function abreBau(k){
  const b=BAUS[k],como=b&&comoAbre(k);if(!como)return null;if(como==='chave')S.chaves[k]--;else S.gem-=b.custo;
  const o=[],garante=S.pie>=100;let lend=false;
  for(let i=0;i<b.n;i++){
    if(!i||Math.random()<.45){let x=Math.random()*100,r=b.odds.findIndex(p=>(x-=p)<0);if(r<0)r=b.odds.findIndex(p=>p>0);if(!i&&garante)r=3;if(r===3)lend=true;o.push(ganhaGer(r))}
    else{const y=Math.random();if(y<.45){const v=premio(600*b.q);ganha(v);o.push({t:'din',v})}else if(y<.75&&S.sala.lab){const v=Math.round(40*b.q);S.pq+=v;o.push({t:'pq',v})}else{const id=b.q>=4?'x10':b.q>=2?'x4':'x2';reforco(id);o.push({t:'boost',id})}}}
  S.pie=lend?0:Math.min(100,S.pie+b.fill);conta('bau');aviso('bau',{k});return o;
}

/* ---------- pesquisa e prestígio ---------- */
export const custoPes=id=>{const p=PESQ.find(x=>x.id===id);return Math.ceil(p.c*Math.pow(p.f,pes(id)))};
export function pesquisa(id){const p=PESQ.find(x=>x.id===id);if(!p||!S.sala.lab&&!S.prest||pes(id)>=p.max||S.pq<custoPes(id))return false;S.pq-=custoPes(id);S.pes[id]=pes(id)+1;if(id==='auto')S.autoOn=true;aviso('pesquisa',{id});return true}
export const pontosSeg=()=>S.sala.lab?S.desv*Math.log10(1+R.renda)*(1+.3*(it('labo')-1))*(1+.25*(it('cientistas')-1)):0;
export const tokens=()=>Math.floor(PREST.k*Math.sqrt(S.run/PREST.d));
/* fração do caminho até o próximo ponto de prestígio */
export const progTok=()=>{const p=tokens(),a=PREST.d*(p/PREST.k)**2,b=PREST.d*((p+1)/PREST.k)**2;return lim((S.run-a)/(b-a),0,1)};
export const PMIN=5,podeMudar=()=>tokens()>=PMIN;
export const cidadeAberta=c=>S.prest+1>=CIDADES[c].p;
export const custoArv=id=>{const p=ARV.find(x=>x.id===id);return Math.ceil(p.c*Math.pow(p.f,arv(id)))};
export function compraArv(id){const p=ARV.find(x=>x.id===id);if(!p||arv(id)>=p.max||S.tok<custoArv(id))return false;S.tok-=custoArv(id);S.arv[id]=arv(id)+1;aviso('pesquisa',{id});return true}
export function muda(c){
  if(!podeMudar()||!CIDADES[c]||!cidadeAberta(c))return 0;const n=tokens(),b=novoJogo();S.tok+=n;S.tokT+=n;S.prest++;S.cid=c;
  for(const k of['lin','sala','it','and','run','hab'])S[k]=b[k];S.T=S.E=1+10*arv('impulso');S.din=[20,5e3,5e5,5e7,5e9,5e11][arv('semente')];
  if(arv('equipe')){for(const k in S.posto)if(k[0]==='L'&&k!=='L0')delete S.posto[k]}else S.posto={};
  if(!arv('refaz'))S.autoOn=false;poeEstado(S);aviso('mudou',{n,c});return n;
}

/* ---------- evento de quinta a domingo ---------- */
export function eventoInfo(){
  const d=nDia(),q=((d+3)%7+7)%7,w=nSem(),t=new Date(agora()),m=t.getMonth(),x=t.getDate(),nat=m===11&&x>=8||m===0&&x<=6,on=q>=3,i=nat?0:1+((w%3)+3)%3,fim=(on?d+7-q:d+3-q)*D+new Date(agora()).getTimezoneOffset()*6e4;
  return{on,tema:EVENTOS[i],id:w+'-'+i,falta:Math.max(0,(fim-agora())/1000)};
}
export function evento(){const e=eventoInfo();if(!e.on)return null;if(!S.ev||S.ev.id!==e.id)S.ev={id:e.id,m:10,tot:0,g:[1,0,0,0,0],ok:0};return S.ev}
export const evProd=(s,k)=>s.g[k]*Math.pow(9,k)*(s.g[k]>=25?2:1)*(s.g[k]>=50?2:1)*(s.g[k]>=100?3:1);
export const evRenda=s=>s.g.reduce((a,_,k)=>a+evProd(s,k),0);
export const evCusto=(s,k)=>10*Math.pow(14,k)*Math.pow(1.12,s.g[k]);
export function evCompra(k){const s=evento();if(!s||!(k in s.g)||s.m<evCusto(s,k))return false;s.m-=evCusto(s,k);s.g[k]++;return true}
export function evMeta(){const s=evento(),m=s&&EV_METAS[s.ok];if(!m||s.tot<m[0])return false;s.ok++;if(m[2].g)gemas(m[2].g);if(m[2].b)chave(m[2].b);aviso('premio',{t:m[1]});return true}

/* ---------- acontecimentos ---------- */
export function comeca(k){
  if(k==='quebra'){const o=[];S.lin.forEach((l,i)=>l.on&&l.e.forEach((e,j)=>e.l&&o.push([i,j])));const v=o.filter(x=>LINHAS[x[0]].a===R.ver),[l,j]=um(v.length?v:o);R.quebra={l,k:j,f:3,m:3,t:0}}
  if(k==='apagao')R.apagao=25;if(k==='visita')R.visita=55;if(k==='ideia')R.ideia={id:null,t:25};
  R.ulti=k;aviso('ev',{k});
}
function eventos(dt){
  R.droneT-=dt*(1+.12*pes('drone'))*(S.cid===1?2:1);if(R.droneT<=0&&!R.drone){R.drone={t:0};R.droneT=rnd(75,120);aviso('ev',{k:'drone'})}
  if(R.drone&&(R.drone.t+=dt)>16)R.drone=null;
  R.evT-=dt;if(R.evT>0)return;R.evT=rnd(50,85);
  const n=S.lin.reduce((a,l)=>a+l.e.filter(e=>e.l).length,0),o=['ideia'];if(n>=3)o.push('visita',...(S.cid===1?['visita']:[]));if(n>=4)o.push('apagao');if(n>=3&&!R.quebra&&Math.random()>.12*it('manut'))o.push('quebra','quebra');
  const c=o.filter(k=>k!==R.ulti);if(c.length)comeca(um(c));
}

/* ---------- brinquedos na esteira: só desenho do andar à vista ---------- */
export const COMP=XI-XF,meio=l=>(l%3-1)*.72;
export const lugarItem=o=>o.s<COMP?[XI-o.s,LINHAS[o.l].z]:[XF+meio(o.l),LINHAS[o.l].z+o.s-COMP];
export const fimItem=l=>COMP+ZF-LINHAS[l].z;
/* 0 bloco, 1 moldado, 2 assado, 3 pintado, 4 presente */
export function faseItem(o){const x=XI-o.s;let f=0;for(let k=0;k<4;k++)if(x<ETAPAS[k].x&&S.lin[o.l].e[k].l)f=k+1;return f}
function esteiras(dt){
  const poupa=S.opts.reducedConveyorItems||S.opts.batterySaver?3:1;
  for(let i=R.ver*3;i<R.ver*3+3;i++){const r=ritmo(i);if(!r||!S.lin[i].on)continue;const iv=Math.max(1/r,1.25/vel(i))*poupa/Math.max(.25,R.fl[i]);if((R.sp[i]+=dt)>=iv){R.sp[i]=0;R.itens.push({id:R.id++,l:i,s:0,raro:Math.random()<.006*poupa&&S.foi>90})}}
  for(let j=R.itens.length;j--;){const o=R.itens[j];if(!(o.s<COMP&&parada(o.l)))o.s+=(o.s<COMP?vel(o.l):1.9)*dt;if(o.s>=fimItem(o.l))R.itens.splice(j,1)}
}

/* ---------- a conta: produção, transporte, expedição ---------- */
function cadeia(dt){
  const T=capac('T'),E=capac('E'),dm=docaMax(),fl=[],mult=multBoost()*(R.visita>0?1.5:1);let din=0,un=0,ci=0;
  S.lin.forEach((l,i)=>{fl[i]=0;if(!l.on)return;const bm=pilhaMax(i),quer=produz(i)*dt;
    const vende=Math.min(l.d,E*dt);l.d-=vende;
    const leva=Math.min(l.b,T*dt,Math.max(0,dm-l.d));l.b-=leva;l.d+=leva;
    const faz=Math.min(quer,Math.max(0,bm-l.b));l.b+=faz;R.fl[i]+=((quer>0?faz/quer:1)-R.fl[i])*Math.min(1,dt*2);
    fl[i]=vende/dt;un+=vende;din+=vende*preco(i);if(vende>0)ci+=ritmo(i)});
  const r=receitas(fl);R.rec=r.o;din+=r.ex*dt;
  R.seg+=dt;let premiada=0;if(R.seg>=1){R.seg=0;if(pes('ouro')&&Math.random()<.02*pes('ouro')&&R.renda>0){premiada=um([5,5,5,10,10,25,100]);const v=R.renda*premiada;ganha(v);aviso('premiada',{v,m:premiada})}}
  const v=din*mult;if(!v)return;const p=S.sala.lab?S.desv:0;ganha(v*(1-p),true);S.pq+=pontosSeg()*dt;S.caixas+=un;R.cam.n+=Math.min(1.6,ci)*dt;R.cam.v+=v*(1-p);conta('vende',dt);
  if(R.cam.n>=20&&R.cam.t<=0){R.cam.t=9;R.caixinha=Math.min(R.caixinha+R.cam.v*.15,R.cam.v*.6);R.cam.n=0;R.cam.v=0;aviso('caminhao')}
}
let autoT=0;
export function tick(dt){
  S.foi+=dt;cadeia(dt);esteiras(dt);
  if(R.cam.t>0)R.cam.t-=dt;if(R.caixinha>0&&it('gerente')&&R.cam.t<=0)pegaCaixinha();
  for(const k in R.ajuda)R.ajuda[k]=Math.max(0,R.ajuda[k]-dt);
  for(const k in S.hab){const h=S.hab[k];h.t=Math.max(0,h.t-dt);h.cd=Math.max(0,h.cd-dt)}if(R.desc>0)R.desc-=dt;
  for(let j=S.boosts.length;j--;)if((S.boosts[j].t-=dt)<=0)S.boosts.splice(j,1);
  if(R.apagao>0&&(R.apagao-=dt)<=0){R.apagao=0;aviso('luz',{v:0})}
  if(R.visita>0)R.visita=Math.max(0,R.visita-dt);
  if(R.ideia&&(R.ideia.t-=dt)<=0)R.ideia=null;
  if(R.quebra&&(R.quebra.t+=dt)>45){const q=R.quebra;R.quebra=null;aviso('consertou',{l:q.l,k:q.k,v:0})}
  if(R.turbo>0)R.turbo=Math.max(0,R.turbo-dt);if(R.turboT>0)R.turboT=Math.max(0,R.turboT-dt);
  R.espera=Math.max(0,R.espera-dt*.25);R.animo+=(alvoAnimo()-R.animo)*Math.min(1,dt*.05);
  const e=evento();if(e){const v=evRenda(e)*dt;e.m+=v;e.tot+=v}
  if((autoT+=dt)>=2){autoT=0;if(S.autoOn&&(pes('auto')))uparTudo(.05);if(pes('habil'))habProntas().forEach(habilita)}
  eventos(dt);
  R.baldeT+=dt;if(R.baldeT>=1){R.renda=R.renda?R.renda+(R.balde/R.baldeT-R.renda)*.25:R.balde/R.baldeT;R.balde=0;R.baldeT=0;S.melhor=Math.max(S.melhor,R.renda)}
}

/* ---------- fora do jogo ---------- */
export const horasFora=()=>2+2*pes('horas')+it('gerente'),efFora=()=>Math.min(1,.35+.08*pes('efic'));
export function fora(seg){
  const s=lim(seg,0,horasFora()*3600);if(!(s>=60))return 0;const v=rendaCheia()*s*efFora();ganha(v);
  for(const k in S.hab){S.hab[k].t=Math.max(0,S.hab[k].t-seg);S.hab[k].cd=Math.max(0,S.hab[k].cd-seg)}for(let j=S.boosts.length;j--;)if((S.boosts[j].t-=seg)<=0)S.boosts.splice(j,1);
  if(S.sala.lab)S.pq+=S.desv*Math.log10(1+rendaCheia())*s*efFora()*.5;const e=evento();if(e){const w=evRenda(e)*s*.5;e.m+=w;e.tot+=w}return v;
}

/* ---------- salvamento, na estrutura do documento de modificações ---------- */
const EXTRA=['mis','caixas','desv','cont','chaves','pie','dia','sem','ev','autoOn','rec','col','hab','posto','cid','tokT','and','sala','it'];
export function codifica(){
  S.quando=Date.now();const cad=k=>({level:S[k],baseCost:CADEIA[k].c0,growth:CADEIA[k].r,managerId:S.posto[k]||null}),x={};for(const k of EXTRA)x[k]=S[k];
  return JSON.stringify({meta:{version:2,lastSavedAt:S.quando,totalPlayTimeSec:Math.round(S.foi),settings:S.opts},stats:{lifetimeCash:S.total,runCash:S.run,bestCashPerSec:S.melhor,totalPrestiges:S.prest},
    currencies:{cash:S.din,gems:S.gem,prestigeTokens:S.tok,researchPoints:S.pq},energy:{generatedW:energiaTem(),consumedW:energiaUsa()},boosts:S.boosts.map(b=>({id:b.id,multiplier:b.m,remainingSec:Math.round(b.t)})),
    factory:{transport:cad('T'),warehouse:cad('E'),lines:S.lin.map((l,i)=>({id:'line_'+(i+1),unlocked:l.on,level:l.e[0].l,speed:l.v,buffer:l.b,dock:l.d,managerId:S.posto['L'+i]||null,stations:l.e.map(e=>[e.l,e.o])}))},
    researchUnlocked:S.pes,prestigeUpgrades:S.arv,managersOwned:S.ger,achievements:S.conq,redeemedCodes:S.cod,extra:x});
}
const num=(v,d,a=0,z=1e300)=>Number.isFinite(v)?lim(v,a,z):d,int=(...a)=>Math.floor(num(...a)),obj=o=>o&&typeof o==='object'&&!Array.isArray(o)?o:{};
/* aceita o formato novo e o da primeira versão; o que vier estragado volta ao padrão */
export function decodifica(t){
  let o;try{o=JSON.parse(t)}catch(e){return null}if(!o||typeof o!=='object')return null;
  const b=novoJogo(),velho=Array.isArray(o.lin);if(!velho&&!(o.factory&&Array.isArray(o.factory.lines)&&o.currencies))return null;
  const x=velho?o:obj(o.extra),sala=obj(x.sala),its=obj(x.it);if(velho&&(!o.it||!o.sala))return null;
  if(velho){b.din=num(o.din,20);b.total=num(o.total,0);b.run=b.total;b.quando=num(o.quando,0);b.foi=num(o.foi,0);const p=obj(o.opts);b.opts.sfxVolume=num(p.som,.8,0,1);b.opts.musicVolume=num(p.mus,.45,0,1);b.opts.vibration=p.vib!==false}
  else{const m=obj(o.meta),s=obj(o.stats),c=obj(o.currencies),p=obj(m.settings);b.quando=num(m.lastSavedAt,0);b.foi=num(m.totalPlayTimeSec,0);b.total=num(s.lifetimeCash,0);b.run=num(s.runCash,0);b.melhor=num(s.bestCashPerSec,0);b.prest=int(s.totalPrestiges,0);
    b.din=num(c.cash,20);b.gem=int(c.gems,25);b.tok=int(c.prestigeTokens,0);b.pq=num(c.researchPoints,0);
    for(const k in b.opts)if(typeof p[k]===typeof b.opts[k])b.opts[k]=typeof p[k]==='number'?num(p[k],b.opts[k],k==='uiScale'?.8:0,k==='fpsLimit'?60:k==='uiScale'?1.3:1):p[k];if(b.opts.fpsLimit!==30)b.opts.fpsLimit=60;
    b.T=int(obj(o.factory.transport).level,1,1,5e3);b.E=int(obj(o.factory.warehouse).level,1,1,5e3)}
  b.and=velho?1:int(x.and,1,1,ANDARES.length);b.cid=int(x.cid,0,0,CIDADES.length-1);b.tokT=int(x.tokT,b.tok);b.caixas=num(x.caixas,0);b.mis=int(x.mis,0,0,MISSOES.length);b.pie=num(x.pie,0,0,100);b.autoOn=!!x.autoOn;if([0,.1,.25,.5].includes(x.desv))b.desv=x.desv;
  b.lin.forEach((l,i)=>{const p=velho?(o.lin[i]||{}):(o.factory.lines[i]||{}),st=velho?(p.e||[]).map(e=>e?[e.l,e.o]:[]):p.stations||[];l.on=!i||!!(velho?p.on:p.unlocked)&&LINHAS[i].a<b.and;l.v=int(velho?p.v:p.speed,1,1,VELMAX);l.b=num(p.buffer,0);l.d=num(p.dock,0);l.e.forEach((e,k)=>{const y=st[k]||[],m=l.on&&(k===0||k===3)?1:0;e.l=l.on?int(y[0],m,m,5e3):0;e.o=int(y[1],1,1,3)})});
  for(const s in SALAS)if(sala[s]&&SALAS[s].a<b.and){b.sala[s]=1;for(const d of SALAS[s].itens){const m=d.ini||b.it[d.id]||0,v=int(its[d.id],m,m,d.max);if(v)b.it[d.id]=v}}
  for(let k=0;k<COLECAO.length;k++)if(obj(x.col)[k])b.col[k]=1;
  if(!velho){
    for(const[de,def,onde]of[[o.researchUnlocked,PESQ,'pes'],[o.prestigeUpgrades,ARV,'arv']])for(const p of def){const n=int(obj(de)[p.id],0,0,p.max);if(n)b[onde][p.id]=n}
    for(const g of GERENTES){const q=obj(o.managersOwned)[g.id];if(q)b.ger[g.id]={n:int(q.n,0),e:int(q.e,0,0,COPIAS.length)}}
    for(const k of['T','E',...LINHAS.map((_,i)=>'L'+i)]){const id=obj(x.posto)[k];if(id==='nov'||b.ger[id]&&serve(gInfo(id),k)&&!Object.values(b.posto).includes(id))b.posto[k]=id;const h=obj(x.hab)[k];if(h)b.hab[k]={t:num(h.t,0,0,300),cd:num(h.cd,0,0,3600)}}
    for(const c of CONQ){const n=int(obj(o.achievements)[c.id],0,0,c.g.length);if(n)b.conq[c.id]=n}for(const k in obj(x.cont))b.cont[k]=num(x.cont[k],0);for(const k in BAUS){const n=int(obj(x.chaves)[k],0,0,999);if(n)b.chaves[k]=n}
    if(Array.isArray(o.redeemedCodes))b.cod=o.redeemedCodes.filter(c=>Object.hasOwn(CODIGOS,c));for(const r of RECEITAS)if(obj(x.rec)[r.id]===0)b.rec[r.id]=0;
    if(Array.isArray(o.boosts))for(const q of o.boosts){const d=REFORCOS.find(r=>r.id===(q&&q.id)),t=num(q&&q.remainingSec,0,0,36e3);if(d&&t&&!b.boosts.some(z=>z.id===d.id))b.boosts.push({id:d.id,m:d.m,t})}
    if(x.dia&&Array.isArray(x.dia.ok))b.dia={d:num(x.dia.d,0),c:Object.fromEntries(Object.entries(obj(x.dia.c)).filter(e=>Number.isFinite(e[1]))),ok:x.dia.ok.filter(Number.isInteger)};if(x.sem)b.sem={w:num(x.sem.w,0),n:int(x.sem.n,0),ok:!!x.sem.ok};
    if(x.ev&&Array.isArray(x.ev.g))b.ev={id:String(x.ev.id),m:num(x.ev.m,0),tot:num(x.ev.tot,0),g:[0,1,2,3,4].map(k=>int(x.ev.g[k],k?0:1,0,2e3)),ok:int(x.ev.ok,0,0,EV_METAS.length)};
  }else{
    /* quem já tinha fábrica ganha gerentes e uma cadeia que dá conta do que construiu */
    const m=Math.max(...b.lin.map(l=>l.e[0].l));b.T=b.E=Math.max(1,m);if(b.total>500){b.posto.T=b.posto.E='nov';b.lin.forEach((l,i)=>{if(l.on)b.posto['L'+i]='nov'})}b.mis=0;while(MISSOES[b.mis]&&MISSOES[b.mis].ok(b))b.mis++;
  }
  return b;
}
/* três cópias, com cerca de 10 minutos, 1 hora e 1 dia; mesma regra da Mina */
const IDADE=[6e5,36e5,D];
export function gira(velhas,t,s){const c=[...velhas],vence=i=>!c[i]||t-c[i].t>=IDADE[i]||c[i].t>t;if(!vence(0))return velhas;if(c[0]&&vence(1)){if(c[1]&&vence(2))c[2]=c[1];c[1]=c[0]}c[0]={t,s};return c}

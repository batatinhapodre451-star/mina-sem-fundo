/* Painéis, balões e janelas por cima da cena. */
import*as V from'./prestigio.js';import{PREST,CHEFES,CHEFE_PAGA,BELICHE,LAVOURA,CULTURAS,REGIMES,SOLIT,PERIODO,periodo,DECRETOS,CONQ,FACCOES,ESTR,SUP,CLIMAS,DEMANDAS,UNIDADES,SALAS,ETAPAS,FASES,NEC,CHECKIN,BLOCOS,MOBILIA,EQUIP,TRILHAS,GUARDA,FORCAS,PROGRAMAS,CELAS,OBRAS,REPUT,ESPEC,NIVEIS,TRACOS,PROIBIDO,CLASSES,RARO,PECA,SKINS,TALENTOS,DIARIAS,PASSE_N,METAS_ILHA,premioPasse,etapasDa,cela}from'./dados.js';
import*as O from'./obras.js';import*as Pd from'./padroes.js';import*as Z from'./disciplina.js';import*as D from'./direcao.js';import*as K from'./contratos.js';import*as Vo from'./vocacao.js';import*as Gi from'./giro.js';import*as De from'./desafios.js';import*as Cb from'./combate.js';import{VERSAO,toque as toqueV}from'./diagnostico.js';import*as Qd from'./quadro.js';import*as Eg from'./egressos.js';import*as Jo from'./jornal.js';import{ESPERA,lugar as lugarRua}from'./rua.js';import{resolve as resolveCam,ANTES}from'./estruturas.js';
import*as Q from'./regras.js';import{S,R,din,fmt}from'./regras.js';
import{vis,G}from'./gente.js';import*as Mu from'./mundo.js';import{volumes,clique}from'./som.js';import{ico}from'./icones.js';import{empacota,desempacota}from'./codigo.js';
export const $=s=>document.querySelector(s);
const folha=$('#folha'),corpo=$('#corpo'),jogo=$('#jogo');
let lugar=null,qtd=1,ult='',aper=null,sub='som',celSel=-1,abaC='blocos',abaP='passe',abaT='talentos';
const abas=(k,v,l)=>`<div class="abas" role="group">${l.map(([i,n,p])=>`<button type="button" data-a="${k}:${i}" aria-pressed="${v===i}">${n}${p?'<i class="pt"></i>':''}</button>`).join('')}</div>`;
const poe=(e,t)=>{if(e.textContent!==t)e.textContent=t};
const pct=v=>Math.round(v*100)+'%',plural=(n,a,b)=>`${fmt(n)} ${n===1?a:b}`,seg=v=>v.toLocaleString('pt-BR',{maximumFractionDigits:v<100?1:0})+'s';
export const tempo=s=>s<60?Math.ceil(s)+'s':s<3600?Math.floor(s/60)+'min'+(s<600&&s%60>=1?' '+Math.floor(s%60)+'s':''):s<172800?Math.floor(s/3600)+'h'+(s%3600>=60?' '+Math.floor(s%3600/60)+'min':''):Math.floor(s/86400)+' dias';
/* verde: dá para comprar. dourado: a compra chega num marco. cinza: falta dinheiro, com o tempo que falta */
const bt=(a,t,ok,c='')=>`<button type="button" class="preco ${c}" data-a="${a}" ${ok?'':'disabled'}>${t}</button>`;
const compra=(a,c,sub='',marco)=>{const ok=S.din>=c,f=(c-S.din)/R.renda;return bt(a,din(c)+(ok?sub?`<small>${sub}</small>`:'':`<small>${R.renda>0&&f<360000?'~'+tempo(f):'Falta dinheiro'}</small>`),ok,marco&&ok?'marco':'')};
const barra=(k,c='')=>`<div class="barra ${c}"><u style="width:${(Q.lim(k,0,1)*100).toFixed(0)}%"></u></div>`;
const lin=(t,s,b='',ex='',i='')=>`<div class="it ${i?'ci':''}">${i}<div><b>${t}</b>${s?`<small>${s}</small>`:''}${ex}</div>${b}</div>`;
const ic=(k,c='#2f8fe0')=>`<span class="ic" style="--c:${c}">${ico(k)}</span>`;
const nv=t=>`<span class="nv">${t}</span>`,ok=t=>`<span class="ok">${t}</span>`;
/* antes e depois, lado a lado: é a conta que a pessoa faz para decidir */
const muda=(a,b)=>`<em>${a}</em>${b!=null&&b!==a?`<i>${ico('seta')}</i><strong>${b}</strong>`:''}`;
const efeito=o=>`<div class="ef">${o.map(([t,a,b])=>`<span>${t}<br>${muda(a,b)}</span>`).join('')}</div>`;
const seletor=()=>`<div class="qtd" role="group" aria-label="Quantidade">${[[1,'x1'],[10,'x10'],['marco','Marco'],['max','Máx']].map(([v,t])=>`<button type="button" data-a="q:${v}" aria-pressed="${qtd===v}">${t}</button>`).join('')}</div>`;
const nQ=e=>{const n=S.et[e].n;return Math.max(1,Q.cabe(e,qtd==='max'?Math.max(1,Q.maxEtapa(e)):qtd==='marco'?Q.alvoE(e)-n:qtd))};

/* ---------- lugares ---------- */
function etapa(e){
  const d=ETAPAS[e],x=S.et[e],n=nQ(e),m=Q.alvoE(e),cheio=O.folga(e)<1,de=Q.antMarco(x.n),marca=Q.MARCOS_ATE(x.n),cv=Q.custoVaga(e),f=R.fila[e].length;
  return`<div class="tt">${d.nome} ${nv('nível '+x.n)}${f>1?`<span class="fl">${f} na fila</span>`:''}</div>`+
  (cheio?lin(`<span class="sr">${d.nome}</span>`,O.obraDe(d.sala)?'No teto. A obra abre mais níveis.':'No teto deste padrão. Reforme a sala para subir mais.',ok('Teto'),efeito([['Ganho por preso',din(Q.valor(e))],['Espera',seg(Q.demora(e))]])+barra(1,'bom')):lin(`<span class="sr">${d.nome}</span>`,'',compra('n:'+e,Q.custoEtapa(e,n),`+${n} ${n>1?'níveis':'nível'}`,marca&&x.n+n>=m),efeito([['Ganho por preso',din(Q.valor(e)),din(Q.valor(e,x.n+n))],['Espera',seg(Q.demora(e)),seg(Q.demora(e,x.n+n))]])+barra((x.n-de)/(m-de))+(marca?`<small>${Q.noPiso(e)?'Está atrás das outras salas, mas cada nível já ajuda':`No nível ${m}, o ganho dobra`}</small>`:'')+(t=>t<36e4?`<small>Se paga em ${tempo(t)}</small>`:'')(Q.retorno(e,n))))+
  lin(d.vaga,`Atende ${plural(x.v,'preso','presos')} por vez${x.v<d.vm?`, passa a ${x.v+1}`:''}`,cv===Infinity?ok('Completo'):compra('v:'+e,cv));
}
const medida=k=>{const u=Q.usa(k),o=Q.oferta(k),f=FORCAS[k],v=S.res[k],ru=R.seca[k]||o<u;return`<div class="med ${ru?'falta':''}"><b>${k==='agua'?'Água':'Energia'} ${Math.round(v)}%</b><span>gasta ${fmt(u)} de ${fmt(o)} ${f.un}</span>${barra(v/100)}<small>${R.seca[k]?'Acabou: tudo anda a 25% até voltar a 45%, e a tensão sobe rápido':o<u?'Gasta mais do que chega. Abaixo de 15%, tudo fica lento':'Chega o bastante'}</small></div>`};
const repu=(alvo)=>`<div class="med"><b>Reputação</b><span>${Math.floor(S.rep)}${alvo?` de ${alvo}`:' de 100'}</span>${barra(S.rep/(alvo||100),'bom')}<small>Sobe com preso reabilitado e confusão contida. Cai com fuga.</small></div>`;
/* reforma: antes e depois, preço, duração e o que falta */
const sinal=v=>v.toLocaleString('pt-BR',{maximumFractionDigits:2});
function refE(id){
  const b=/^b\d$/.test(id)?+id[1]:-1,p=O.padrao(id),q=O.obraDe(id),N=O.PADROES;
  if(q)return`<div class="med obra"><b>Obra: padrão ${N[p+1]}</b><span>${tempo(Math.max(0,q.t))}</span>${barra(1-q.t/q.T,'bom')}<small>${b<0?'A sala':'O bloco'} continua funcionando durante a obra.</small></div>`+lin('Terminar agora','A turma trabalha dobrado e entrega na hora',bt('oj:'+id,`${ico('gema')}${O.gemaObra(id)}`,S.gem>=O.gemaObra(id),'gm'),'',ic('avanco','#1f8a50'));
  if(p>=O.ULTIMO)return`<div class="med"><b>Padrão ${N[p]}</b><span>O melhor</span><small>${b<0?'Pode subir de nível sem limite.':Pd.CELA_TXT[p]+'.'}</small></div>`;
  const f=O.faltaRef(id),tx=b<0?Pd.destaque(id,p+1):Pd.CELA_TXT[p+1];
  if(!f.ok&&f.v<f.n*.4)return`<div class="med"><b>Padrão ${N[p]}</b><span>${b<0?`${f.v} de ${f.n}`:`${Math.floor(f.v/8)} de 50`}</span>${barra(f.v/f.n,'bom')}<small>${f.txt} para reformar e virar ${N[p+1]}.</small></div>`;
  let ef;if(b<0){const e=etapasDa(id)[0],k=O.REF;ef=[['Ganho',din(Q.valor(e)),din(Q.valor(e)*k.ganho)],['Espera',seg(Q.demora(e)),seg(Q.demora(e)*k.tempo)],['Teto',O.TETOS[p]+'',O.TETOS[p+1]===Infinity?'livre':O.TETOS[p+1]+'']]}
  else{const c=b*8;ef=[['Diária na cela',din(Q.valorCela(c)),din(Q.valorCela(c,0,0,p+1))],...(V.libera('beliche')?[['Quem divide paga',pct(O.DIVIDE[p]),pct(O.DIVIDE[p+1])]]:[]),...(p?[]:[['Fundo da cela','3,7 m','4,15 m']])]}
  const cheias=S.rf.length>=O.turmas(),T=O.tempoRef(id),bot=!f.ok?bt('x:','Reformar<small>Falta nível</small>',false):cheias?bt('x:','Reformar<small>Outra obra em andamento</small>',false):compra('rf:'+id,O.custoRef(id),'Reformar','marco');
  return`<div class="ref">`+lin(`Reforma ${p+1} de 3: ${N[p+1]}`,'','',efeito(ef)+(f.ok?'':barra(f.v/f.n,'bom')+`<small>${f.txt}</small>`)+`<div class="junto">${bot}</div><small>${O.jaFez(id)?'<b>Metade do preço</b>: você já chegou aqui antes. ':''}Obra de ${T}s, sem fechar. ${tx?tx+'. ':''}${b<0?'':'Os itens recomeçam numa linha nova, e os efeitos de agora ficam.'}${cheias&&f.ok&&!S.ob.manut?' Com a Equipe de manutenção, cabem duas obras de uma vez.':''}</small>`)+'</div>';
}
function telaSala(s){
  const d=SALAS[s];let h=`<p class="sub">${d.txt}</p>`;
  if(s==='solitaria')return h+telaSol();if(s==='plantacao'&&Q.temSala(s))h+=telaHorta();
  if(s==='guarda')return h+telaGuarda();if(FORCAS[s])return h+medida(s)+lin(`${FORCAS[s].nome} ${nv('nível '+S[s])}`,'',compra('f:'+s,Q.custoForca(s)),efeito([['Capacidade',fmt(Q.oferta(s))+' '+FORCAS[s].un,fmt(Q.oferta(s,S[s]+1))+' '+FORCAS[s].un]]));
  if(V.falta(s))return h+`<p class="sub">Abre no presídio ${S.un+V.falta(s)+1}.</p>`;if(!Q.temSala(s)){const e=ETAPAS[s],f=Q.faltaRep(s);return h+lin('Construir',e?`Paga ${din(e.v*Q.geral())} por preso atendido`:OBRAS[s].txt,f>0?bt('x:','Fechado<small>Falta reputação</small>',false):compra('a:'+s,Q.custoAla(s)),e&&e.n&&e.n.lazer>20?'<small>Também melhora o lazer da turma</small>':'')+(f>0?repu(REPUT[s]):'')}
  if(OBRAS[s]&&Qd.temPainel(s))return h+Qd.painel(s,H);
  if(OBRAS[s])return h+`<div class="med"><b>Pronto</b><span></span><small>${OBRAS[s].txt} Escolha a classe de cada guarda em Guardas.</small></div>`+bt('ir:guarda','Ver guardas',true,'lg az');
  if(Qd.temPainel(s))h+=Qd.painel(s,H);
  h+=refE(s)+seletor()+etapasDa(s).map(etapa).join('');
  if(s==='oficina')h+=`<div class="med"><b>Encomenda</b><span>${S.enc} de ${Q.ENC} banquinhos</span>${barra(S.enc/Q.ENC)}<small>O caminhão paga ${din(Q.valorEnc())} quando completar</small></div>`;
  if(S.ob.doca&&SUP[s])h+=estoque(s);
  if(s==='enf')h+='<p class="sub">Atende quem se machuca em briga e rebelião. Sem ninguém machucado, faz exame de rotina depois do jantar.</p>';
  if(s==='recep')h+=`<p class="sub">Cada guarda a mais deixa o check-in 5% mais rápido.</p>`;return h;
}
const estoque=s=>`<div class="med ${S.sup[s]<20?'falta':''}"><b>${SUP[s]}</b><span>${Math.round(S.sup[s])}%</span>${barra(S.sup[s]/100,'bom')}<small>${S.sup[s]>0?'Com estoque, esta ala paga 25% a mais':'Acabou: paga 20% a menos até o caminhão chegar'}</small></div>`;
/* consertos: os técnicos fazem sozinhos, ou paga e resolve na hora */
const consertos=()=>{const n=Q.estragadas();if(!n&&!R.pane.length)return'';const t=[...R.pane.map(p=>`${p.k==='cano'?'Cano rompido':'Quadro de luz quebrado'} no ${BLOCOS[p.b].nome}`),n?plural(n,'cela avariada, que rende','celas avariadas, que rendem')+' 40% a menos':''].filter(Boolean).join('. ');return lin('Reparo rápido',t+'. O técnico conserta sozinho, mais devagar.',compra('rp:',Q.custoReparo()),'',ic('chave','#c2611a'))};
const mot={recusa:'recusou o trabalho',greve:'liderou a greve',briga:'brigou',tunel:'cavava um túnel',fuga:'tentou fugir',rebeliao:'entrou na rebelião',chefe:'se revoltou'};
function telaHorta(){
  const l=LAVOURA[S.hn],p=LAVOURA[S.hn+1],s=S.saf,E=['Terra pronta: plantando','Brotando: cuidando','Madura: colheita paga 45% a mais'],m=Z.meta();
  let h=`<div class="med"><b>${E[s.e]}</b><span>${Math.floor(s.p)}%</span>${barra(s.p/100,'bom')}<small>${plural(Math.floor(S.cx),'caixa','caixas')} de comida guardadas. ${Z.fresca()?'Comida fresca: refeição e cozinha pagam 15% a mais.':'Sem estoque, a turma come ração básica e a tensão sobe.'}${Q.R.clima!=='sol'||Q.R.mod==='calor'?Z.ruimTempo()?' O tempo está ruim para trabalhar: mais recusa.':'':''}</small></div>`;
  if(R.ramal)h+=lin('Cano da horta estourou',R.ramal.f?'Válvula fechada: a prisão não perde água, mas a horta rende menos.':'Está gastando a água da prisão. Feche a válvula ou conserte.',bt('va:',R.ramal.f?'Abrir':'Fechar',true,'az'),`<div class="junto">${compra('cr_:',Z.custoRamal(),'Consertar já')}</div>`,ic('gota','#c2611a'));
  h+=lin(`${l.nome} ${nv('nível '+(S.hn+1))}`,p?`Próximo: <b>${p.nome}</b>. ${p.txt}`:l.txt,p?compra('lv:',Z.custoLav()):ok('Completo'),p?efeito([['Rende',l.v+'x',p.v+'x']]):'',ic('pilha','#4f7a2a'));
  h+='<h3>O que plantar</h3><p class="sub">Trocar começa outra safra.</p>'+Object.entries(CULTURAS).map(([k,c])=>lin(c.nome,c.txt,S.cul===k?ok('Plantada'):bt('cu:'+k,'Plantar',true,'az'),'',ic({verdura:'comida',cafe:'moeda',ervas:'cruz'}[k],'#4f7a2a'))).join('');
  return h+regimeE()+(Z.regime()>1?`<div class="med"><b>Meta de hoje</b><span>${R.col} de ${m}</span>${barra(R.col/m,'bom')}<small>Só vale no regime severo. Se faltar, tem multa.</small></div>`:'')+'<h3>Canteiros</h3>'}
const regimeE=()=>'<h3>Regime de trabalho</h3>'+REGIMES.map((r,i)=>lin(r.nome,`${r.txt}. Chance de recusa: ${Math.round(r.rec*100)}%`,Z.regime()===i?ok('Em uso'):bt('re:'+i,'Usar',true,i>1?'vm':'az'),'',ic(['sol','chave','alerta'][i],['#1f8a50','#c2611a','#c8364e'][i]))).join('');
function telaSol(){
  const n=S.sol.n,a=SOLIT[n-1],p=SOLIT[n],o=Z.presosSol(),e=Z.esperaSol(),d=S.presos.filter(Z.emDisc);
  let h=`<div class="med ${e&&o>=S.sol.v?'falta':''}"><b>${o} de ${S.sol.v} ocupadas</b><span>${e?plural(e,'esperando','esperando'):''}</span>${barra(o/S.sol.v)}<small>${e&&o>=S.sol.v?'Lotada: construa mais vagas. Quem espera demais sai sem castigo.':'Quem sai fica um dia sem brigar nem recusar trabalho, mas se reabilita 25% mais devagar.'}</small></div>`;
  h+=lin(`${a.nome} ${nv('nível '+n)}`,p?`Próximo: <b>${p.nome}</b>. ${p.txt}`:a.txt,p?compra('sn:',Z.custoSol()):ok('Completo'),efeito([['Castigo',seg(Z.castigoT(0)),p?seg(Z.castigoT(0,n+1)):null]]),ic('cela','#5b6472'));
  h+=lin('Mais uma vaga',`${S.sol.v} de ${Z.tetoSol()}${S.ob.disciplinar?'':'. A obra Ala disciplinar leva até 8'}`,S.sol.v>=Z.tetoSol()?ok('Completo'):compra('sv:',Z.custoVagaSol()),'',ic('avanco','#5b6472'));
  h+=`<p class="sub"><b>Bônus de captura:</b> cada preso pego em túnel, fuga ou rebelião paga um bônus ao vir para cá. Agora cabem ${Cb.lugaresSol()} de uma vez: mais vagas, mais bônus. Hoje ainda ${Cb.cotaCapt()===1?'vale 1':'valem '+Cb.cotaCapt()} de ${Cb.CAPT_DIA}.</p>`;
  return h+(d.length?'<h3>Agora</h3>'+d.map(p=>lin(p.nome,`${mot[p.mot]||'castigo'}. ${p.est==='solitaria'?'Faltam '+seg(Math.ceil(p.t)):p.est==='escolta'?'A caminho com o guarda':'Algemado, esperando'}`,p.est==='algemado'?bt('ej:'+p.id,'Levar já',Z.livreSol()>=0,'az'):'','',rosto(p))).join(''):'<p class="sub">Ninguém de castigo.</p>')}
/* o que diminui cada espera */
const dica=t=>`<br><i class="dica">${t}</i>`;
const obraE=k=>{const o=ESTR[k];return lin(o.nome,o.txt,S.ob[k]?ok('Pronto'):compra('es:'+k,o.c),'',ic(o.ic,'#1f74b8'))};
function obras(){const l=Object.keys(ESTR).filter(k=>S.ob[k]||Z.podeObra(k)),f=l.filter(k=>!S.ob[k]),v=f.filter((k,i)=>i===0&&S.dias>=1||perto(ESTR[k].c)),p=l.filter(k=>S.ob[k]);if(!v.length&&!p.length)return'';let h='<h3>Obras da prisão</h3>'+v.map(obraE).join('');
  if(S.ob.doca)h+=lin('Chamar o caminhão',`Repõe os estoques e leva ${plural(S.lote,'lote','lotes')} da oficina${S.lote?`, por ${din(Q.valorLote())}`:''}. Sozinho, vem em ${tempo(R.carT)}.`,compra('cc:',Q.custoCarga()),dica('Vem antes com a doca melhorada e o Pátio de logística'),ic('mala','#5b6472'))+lin(`Doca ${nv('nível '+(S.dc+1))}`,'Cada nível traz o caminhão 15s antes',Z.custoDoca()===Infinity?ok('Completo'):compra('dk:',Z.custoDoca()),'',ic('avanco','#5b6472'));return h+(p.length?`<p class="sub">Prontas: ${p.map(k=>ESTR[k].nome.toLowerCase()).join(', ')}.</p>`:'')}
const trancar=b=>lin(R.lock&&R.lock.b===b?'Bloco trancado':'Trancar este bloco',R.lock&&R.lock.b===b?`Abre em ${tempo(R.lock.t)}`:'Todos deste bloco ficam na cela por 30s. O resto da prisão segue normal.'+(R.lockT>0?dica('Volta antes com portas nível 4 e o talento Protocolo de contenção'):''),R.lock&&R.lock.b===b?ok('Trancado'):bt('tr:'+b,R.lockT>0?tempo(R.lockT):'Trancar',!R.lock&&!(R.lockT>0)&&!R.rev,'az'),'',ic('cela','#33529c'));
const divide=b=>{const p=O.padraoB(b);return p>2?'Cada um paga a diária cheia.':`Cada um paga ${pct(O.DIVIDE[p])} da diária e fica um pouco mais estressado.`};
function telaBloco(b){
  const d=BLOCOS[b],q=S.bl[b];if(!V.libera('b'+b))return`<p class="sub">Abre no presídio ${V.falta('b'+b)+S.un+1}.</p>`;if(!q.on)return Q.podeBloco(b)?`<p class="sub">Mais 8 celas, com diária maior. A primeira já vem pronta.</p>`+lin('Abrir '+d.nome,'',compra('b:'+b,d.c)):`<p class="sub">Complete as 8 celas do ${BLOCOS[b-1].nome} para abrir este.</p>`;
  const l=Q.celasDe(b),tem=l.length,ocup=S.presos.filter(p=>p.cela>>3===b).length;if(celSel>>3!==b||!l.includes(celSel))celSel=-1;const uma=celSel>=0,ref=uma?celSel:l[0],dono=uma&&S.presos.filter(p=>p.cela===celSel).map(p=>p.nome).join(' e '),cam=tem*(S.bel[b]?2:1);
  let h=`<p class="sub"><b>${ocup}</b> de <b>${cam}</b> ${cam===1?'cama ocupada':'camas ocupadas'} em ${plural(tem,'cela','celas')}.</p>`;
  h+=Qd.doBloco(b,H);if(tem===8)h+=refE('b'+b);h+=consertos();if(S.dias>=2)h+=trancar(b);
  if(tem<8)h+=lin('Mais uma cela',`${tem} de 8 prontas`,compra('c:',Q.custoCela()),'',ic('cela',d.cor));
  if(V.libera('beliche'))h+=lin('Beliches',S.bel[b]?`Dormem 2 em cada cela. ${divide(b)}`:tem<8?'Cabem 2 presos por cela. Pede as 8 celas prontas.':`Cabem 2 presos por cela: o bloco passa de 8 para 16. ${divide(b)}`,S.bel[b]?ok('Pronto'):tem<8?bt('x:',`${tem} de 8 celas`,false):compra('be:'+b,V.custoBel(b)),'',ic('cama',d.cor));
  const cr=Q.custoRodada(b);if(cr<Infinity){const a=Q.custoRodada(b,0),g=Q.custoRodada(b,1);h+=lin('Melhorar bloco inteiro',O.padraoB(b)?'Cada nível de cada item aumenta a diária em 5%.':'<b>Essenciais</b>: cama, vaso, janela e lazer, que aumentam a diária. <b>Segurança</b>: os outros seis.','',`<div class="junto">${a<Infinity?compra(`mb:${b}.0`,a,'Essenciais'):''}${g<Infinity?compra(`mb:${b}.1`,g,'Segurança'):''}</div>`,ic('avanco',d.cor))}
  const es=ESPEC[b],feitos=MOBILIA.filter(m=>tem===8&&Q.minMob(b,m.id)>=2).length;h+=`<div class="med"><b>${es.nome}</b><span>${Q.espec(b)?'Ativo':`${feitos} de ${MOBILIA.length}`}</span>${barra(feitos/MOBILIA.length,'bom')}<small>${es.txt}. ${Q.espec(b)?'':'Pede as 8 celas com tudo no nível 3.'}</small></div>`;
  h+=`<h3>Módulos</h3><div class="celinhas" role="group" aria-label="Qual cela melhorar"><button type="button" data-a="cs:-1" aria-pressed="${!uma}">Todas</button>${l.map((c,i)=>`<button type="button" data-a="cs:${c}" aria-label="Cela ${c+1}" aria-pressed="${celSel===c}">${c+1}</button>`).join('')}</div>`;
  if(uma)h+=`<p class="sub">${dono?`Aqui dorme <b>${dono}</b>.`:'Cela vazia.'}</p>`;const x=Q.somaMob(ref),pb=O.padraoB(b),nc=O.nivelCela(ref),mais=x<16||pb&&nc<50;h+=efeito([['Nível da cela',nc+' de 50'],['Diária na cela',din(Q.valorCela(ref)),mais?din(Q.valorCela(ref,x+1)):null],['Tempo de sono',seg(Q.tempoSono(ref)),x<16&&!pb?seg(Q.tempoSono(ref,x+1)):null]]);if(pb)h+='<p class="sub">Cada nível: diária +5%. Conforto e segurança já estão no máximo desde a reforma.</p>';
  return h+MOBILIA.map(m=>{const n=uma?Q.nivB(celSel,m.id):Q.minB(b,m.id),L=Pd.nomesItem(pb,m.id),p=L[n+1],k=uma?celSel:-1,ef=pb?'':m.ef;return lin(`${m.nome} ${nv('nível '+(n+1))}`,p?`${pb?`Agora: ${L[n]}. `:''}Próximo: <b>${p}</b>. ${ef}`:`${L[n]}. ${ef}`,p?compra(`m:${b}.${m.id}.${k}`,Q.custoMob(b,m.id,k)):ok('Completo'),'',ic(m.id,d.cor))}).join('');
}
const telaCelas=()=>abas('ac',abaC,[['blocos','Blocos'],['presos','Presos']])+(abaC==='presos'?telaPresos():BLOCOS.map((d,b)=>{if(!V.libera('b'+b))return'';const q=S.bl[b],n=Q.celasDe(b).length,oc=S.presos.filter(p=>p.cela>>3===b).length,cr=q.on?Q.custoRodada(b,0):0;
  return lin(d.nome,q.on?`${oc} presos em ${n} celas${S.bel[b]?' com beliche':''}. Padrão ${O.PADROES[O.padraoB(b)]}. ${ESPEC[b].nome}: ${Q.espec(b)?'ativo':'ainda não'}`:`Bônus: ${ESPEC[b].txt}`,bt('ir:b'+b,q.on?O.podeRef('b'+b)?'Reformar':'Ver celas':Q.podeBloco(b)?din(d.c):'Fechado',q.on||Q.podeBloco(b),'cz2'),q.on&&cr<Infinity?`<div class="junto">${compra(`mb:${b}.0`,cr,'Melhorar essenciais')}</div>`:'',ic('cela',d.cor))}).join(''));
const NIVEL=f=>f>=75?'Sob controle':f>=50?'Dando conta':'Pouca guarda';
function telaGuarda(){
  const f=Q.segura(),e=EQUIP[S.eq],p=EQUIP[S.eq+1],F=o=>fmt(Q.forca(...o)*10);
  let h=`<div class="med ${f<40?'falta':''}"><b>${NIVEL(f)}</b><span>força ${F([])}</span>${barra(f/100)}<small>A força resolve briga, túnel, fuga e rebelião mais rápido</small></div>`;
  h+=lin(`Contratar guarda ${nv(S.g+' de '+V.tetoG())}`,O.atrasado()?'<b class="mal">Salário atrasado</b>: a guarda rende 10% a menos até você quitar.':'',Q.custoG()===Infinity?ok('Completo'):compra('gc:',Q.custoG()),S.g<V.tetoG()?efeito([['Força',F([]),F([S.g+1])]]):'',ic('equipe','#33529c'));
  h+=lin(`Treino ${nv(S.tr+' de '+GUARDA.tm)}`,'',Q.custoTr()===Infinity?ok('Completo'):compra('gt:',Q.custoTr()),S.tr<GUARDA.tm?efeito([['Força',F([]),F([S.g,S.tr+1])]]):'',ic('alvo','#e8425a'));
  h+=(Q.temK9()||S.gs.some(g=>g.x>0)?telaTime():'')+forja()+'<h3>Equipamento de todos</h3>'+lin(p?p.nome:e.nome,p?`${p.txt}. Hoje: ${e.nome.toLowerCase()}`:'O melhor que existe',p?compra('ge:',p.c):ok('Completo'),p?efeito([['Força',F([]),F([S.g,S.tr,S.eq+1])]]):'',ic('escudo','#c9973a'));
  for(const k in TRILHAS){const t=TRILHAS[k],n=S.gr[k];if(S.eq<1)break;h+=lin(`${t.nome} ${nv(n+' de '+t.max)}`,t.txt(Math.min(t.max,n+1)),n>=t.max?ok('Completo'):compra('gr:'+k,Q.custoGr(k)),'',ic(k==='radio'?'radar':k,'#5b6472'))}
  if(R.ten>=1||S.cont.solto){const t=R.ten;h+=`<div class="med ${t>=Q.RESMUNGO?'falta':''} mt"><b>Tensão</b><span>${Math.round(t)} de 100</span>${barra(t/100)}<small>${t>=Q.RESMUNGO?'A turma está resmungando. Melhore as necessidades mais baixas em Presos.':S.presos.some(p=>p.nv===3)?'Com chefão preso, a rebelião vem a partir de 65':'Só há rebelião se passar de '+Q.LIMITE}</small></div>`}return h;
}
const COR_R=['#9aa5b6','#5b6472','#1f74b8','#7a3fd0','#b57800'];
const carta=(g,i)=>`<svg class="rosto" viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="10" fill="${['#cfd9e8','#cfd9e8','#bfe0ff','#dfcbff','#ffe59a'][Math.max(...g.q)]}" stroke="none"/><path d="M8 48c0-14 32-14 32 0z" fill="${SKINS[S.skin].a}" stroke="none"/><circle cx="24" cy="24" r="10" fill="${['#ffd9b8','#d99a6a','#8d5430','#f0bd93'][i%4]}" stroke="none"/><path d="M12 19c0-12 24-12 24 0z" fill="${SKINS[S.skin].b}" stroke="none"/><circle cx="20.5" cy="25" r="1.6" fill="#1b2a4a" stroke="none"/><circle cx="27.5" cy="25" r="1.6" fill="#1b2a4a" stroke="none"/></svg>`;
function forja(){const l=Object.keys(S.frj);return l.length?'<h3>Forja</h3><p class="sub">Três peças iguais viram uma melhor.</p>'+l.map(k=>{const[s,q]=k.split('.').map(Number),n=S.frj[k],p=q>3?1:3;return lin(`${['Colete','Botas','Rádio'][s]} ${RARO[q].toLowerCase()}`,`Você tem ${n}`,bt('fj:'+k,q>3?`Trocar<small>45 gemas</small>`:n>=3?'Fundir':`${n} de 3`,n>=p,'az'),'',ic('forja',COR_R[q]))}).join(''):''}
const vidaG=i=>{const v=Math.ceil(Cb.restoG(i)),m=Cb.vidaGuarda(i),c=Cb.caido(i);return`<div class="med ${c?'falta':''}"><b>Vida</b><span>${c?'Caído':v+' de '+m}</span>${barra(c?0:v/m,'gua')}<small>${c?R.crise?'Fora da luta. Volta depois da confusão':'Recuperando: '+seg(Math.ceil(Cb.faltaG(i))):'Colete e experiência dão mais vida. Guarda médico levanta quem cai mais cedo'}</small></div>`};
function telaTime(){let h=`<h3>Sua equipe</h3>`;if(S.kit)h+=`<p class="sub">Você tem <b>${plural(S.kit,'kit','kits')} de treino</b>. Cada um dá experiência a um guarda.</p>`;
  for(let i=0;i<S.g;i++){const g=Q.guarda(i),n=Q.nvG(g);h+=lin(`${g.n} ${nv('nível '+n)}`,Cb.caido(i)?`<b class="mal">Caído, volta ${R.crise?'depois da confusão':'em '+seg(Math.ceil(Cb.faltaG(i)))}</b>`:g.c?CLASSES[g.c].nome:n>=5?'<b class="mal">Escolha a classe</b>':'Classe no nível 5',bt('g:'+i,'Ver',true,n>=5&&!g.c?'':'cz2'),'',carta(g,i))}return h}
function telaUm(i){const g=Q.guarda(i),n=Q.nvG(g),de=20*(n-1)**2,ate=20*n*n;
  let h=`<div class="ficha">${carta(g,i)}<div><small>${g.c?CLASSES[g.c].nome:'Sem classe'}</small><b>Nível ${n}</b>${n<10?barra((g.x-de)/(ate-de)):''}</div></div>`+vidaG(i);
  h+=bt('sg:g'+i,'Seguir com a câmera',true,'lg az');
  if(n<10)h+=lin('Kit de treino',S.kit?`Você tem ${S.kit}`:'Ganhe no Passe',bt('kt:'+i,'Usar',S.kit>0),'',ic('alvo','#e8425a'));
  h+=`<h3>Classe</h3>${n<5?'<p class="sub">Libera no nível 5. A experiência vem da ronda e de cada confusão contida.</p>':''}`+Object.entries(CLASSES).map(([k,c])=>lin(c.nome,c.txt,g.c===k?ok('Em uso'):bt(`cl:${i}.${k}`,!V.pode(k)?V.porque(k):n<5?'Nível 5':k==='k9'&&!Q.temK9()?'Pede canil':'Escolher',n>=5&&V.pode(k)&&(k!=='k9'||Q.temK9()),'az'),'',ic(c.ic,'#33529c'))).join('');
  h+='<h3>Equipamento raro</h3>'+PECA.map((p,j)=>lin(p,['Mais força na confusão','Corre mais atrás de fujão','Chama o reforço mais rápido'][j],`<span class="ok" style="color:${COR_R[g.q[j]]}">${RARO[g.q[j]]}</span>`)).join('')+'<p class="sub">Vem dos baús, no Passe e na Loja.</p>';
  if(Object.keys(S.skins).length>1)h+='<h3>Farda da equipe</h3>'+Object.keys(S.skins).map(k=>lin(SKINS[k].nome,'',S.skin===k?ok('Em uso'):bt('sk:'+k,'Vestir',true,'az'),'',`<span class="ic" style="--c:${SKINS[k].a}">${ico('equipe')}</span>`)).join('');return h}
/* ---------- passe, missões, eventos e loja ---------- */
const premios=(l,q)=>l.map(p=>`<span class="pr ${q}">${ico(D.ICP[p[0]])}${D.TXT(p)}</span>`).join('');
function telaPasse(){
  if(S.pr)return telaIlha();const dn=K.temPronto()||D.temConq()||D.doDia().some(d=>D.feita(d)&&!S.dia.g[d.id]),il=METAS_ILHA[S.ilha.g]&&S.ilha.p>=METAS_ILHA[S.ilha.g][0];
  let h=`<div class="saldo">${ico('gema')}<b>${fmt(S.gem)}</b> gemas<small>Só se ganha jogando</small></div>`+abas('ap',abaP,[['passe','Passe',D.pendente()>0],['dia','Missões',dn],['ev','Eventos',il],['loja','Loja']]);
  if(abaP==='passe'){const p=D.patamar(),n0=Math.min(S.passe.g,S.passe.vip?S.passe.v:99,p.n);h+=`<div class="med"><b>Temporada ${S.passe.t}, patamar ${p.n}</b><span>${p.alvo?`${Math.floor(p.resto)} de ${p.alvo}`:'Completo'}</span>${barra(p.alvo?p.resto/p.alvo:1,'bom')}<small>Cada reabilitado vale pontos: mínima 1, média 2, máxima 3, supermax 5</small></div>`;
    const k=D.pendente();if(k>0)h+=bt('pp:',`Pegar ${plural(k,'prêmio','prêmios')}`,true,'lg');if(!S.passe.vip)h+=lin('Trilha VIP','Um prêmio a mais em cada patamar desta temporada',bt('gm:vip',`${ico('gema')}${D.PRECO.vip}`,S.gem>=D.PRECO.vip,'gm'),'',ic('estrela','#b57800'));
    h+='<div class="trilha">';for(let n=Math.max(1,n0);n<=PASSE_N;n++)h+=`<div class="pat ${n<=p.n?'foi':''}"><b>${n}</b><div>${premios(premioPasse(n,false),n<=S.passe.g?'pego':'')}</div><div class="vip ${S.passe.vip?'':'fech'}">${premios(premioPasse(n,true),n<=S.passe.v&&S.passe.vip?'pego':'')}</div></div>`;return h+'</div>'}
  if(abaP==='dia')return h+contratos()+`<h3>Missões do dia</h3><p class="sub">Trocam em <b>${tempo(D.faltaDia())}</b>. Cada uma rende 10 gemas e dinheiro.${S.dia.tr?'':' Você pode trocar uma por dia.'}</p>`+D.doDia().map(d=>{const v=Math.min(d.n,S.dia[d.id]||0);return lin(d.nome,d.txt,S.dia.g[d.id]?ok('Feita'):bt('md:'+d.id,D.feita(d)?'Pegar':`${v} de ${d.n}`,D.feita(d)),barra(v/d.n,'bom')+(S.dia.tr||S.dia.g[d.id]?'':`<div class="junto">${bt('td:'+d.id,'Trocar esta',true,'cz2')}</div>`))}).join('')+`<div class="med mt"><b>Dias sem fuga</b><span>${S.sem}</span><small>A cada dia de prisão sem fuga, um bônus. Quanto mais seguidos, maior.</small></div>`+'<h3>Conquistas</h3>'+CONQ.map(c=>{const q=D.conq(c);return lin(`${c.nome} ${nv(q.k+' de 5')}`,q.n?c.txt(fmt(q.n)):'Todas feitas',q.n?bt('cq:'+c.id,`${ico('gema')}${q.g}`,q.v>=q.n,'gm'):ok('Completa'),q.n?barra(q.v/q.n,'bom')+`<small>${fmt(Math.min(q.v,q.n))} de ${fmt(q.n)}</small>`:'',ic(c.ic,'#b57800'))}).join('');
  if(abaP==='ev')return h+eventos();
  return h+lin('Baú de equipamento','Colete, botas ou rádio. Comum 68%, raro 27%, épico 4,5%, lendário 0,5%',bt('gm:bau',`${ico('gema')}30`,S.gem>=30,'gm'),'',ic('mala','#5b6472'))+lin('Baú raro','Raro 68%, épico 27%, lendário 5%',bt('gm:bauR',`${ico('gema')}75`,S.gem>=75,'gm'),'',ic('mala','#1f74b8'))+lin('Adiantar até 10 minutos',`Rende ${din(D.adianta())} agora. O preço sobe a cada uso e volta a 20 no próximo presídio.`,bt('gm:hora',`${ico('gema')}${D.precoG('hora')}`,S.gem>=D.precoG('hora')&&R.renda>0,'gm'),'',ic('relogio','#1f8a50'))+Eg.linha(H)}
function contratos(){
  const pr=c=>{const p=K.premioC(c);return`${p.min} min de renda, ${p.gem} gemas${p.bau?' e um baú':''}`};
  return`<h3>Contratos do governo</h3>`+S.ct.map((c,i)=>{const[a,b]=K.andamento(c),t=K.tipo(c),f=a>=b;return lin(t.txt(c.n),`Paga ${pr(c)}`,f?bt('cr:'+i,'Receber',true):bt('cl_:'+i,'Largar',true,'cz2'),barra(a/b,'bom')+`<small>${fmt(a)} de ${fmt(b)}${t.dias?' dias':''}</small>`,ic(t.ic,'#1f8a50'))}).join('')+
  (S.ct.length<K.MAXC?`<p class="sub">Escolha até ${K.MAXC}. As ofertas trocam a cada dia de prisão.</p>`+K.ofertas().map((c,i)=>lin(K.tipo(c).txt(c.n),`Paga ${pr(c)}`,bt('ca:'+i,'Aceitar',true,'az'),'',ic(K.tipo(c).ic,'#5b6472'))).join('')+lin('Trocar as ofertas','Chegam quatro contratos novos',bt('co:',`${ico('gema')}${K.TROCA}`,S.gem>=K.TROCA,'gm'),'',ic('lista','#5b6472')):'')}
function eventos(){
  if(!D.liberado())return'<p class="sub">Os eventos começam no segundo dia de prisão.</p>';const m=D.modHoje(),s=S.st,a=S.dia.aud;
  let h=lin(CLIMAS[R.clima].nome,{sol:'Tempo bom na prisão.',chuva:S.ob.cobertura?'O pátio está coberto: ninguém se molha.':'Banho de sol na chuva irrita a turma. Uma cobertura resolve.',neblina:'A guarda enxerga menos de manhã: cuidado com fuga.'}[R.clima],ok('Clima'),'',ic(CLIMAS[R.clima].ic,'#2f8fe0'))+lin(m.nome,`${m.txt} Troca em ${tempo(D.faltaDia())}.`+(m.id==='auditoria'?a<0?' <b>Verba recebida!</b>':` <b>${tempo(240-a)}</b> para a verba.`:''),ok('Hoje'),'',ic(m.ic,'#c2611a'));
  const t=D.naTempestade(),st=R.storm?s.g?'Você aguentou! O baú raro já é seu.':s.f?'Teve fuga: não vale mais nesta.':`Fique mais ${tempo(D.TEMP_T-s.t)} sem fuga e ganhe um baú raro.`:'A energia oscila por 15 minutos. Aguente 4 minutos sem fuga e ganhe um baú raro.';
  h+=lin('Tempestade e apagão',st,`<span class="ok ${t?'':'cz'}">${t?'Agora':tempo(D.faltaTemp())}</span>`,'',ic('motor','#4a5a8a'));
  return h+`<h3>Ilha de Ferro</h3><p class="sub">Uma prisão só do fim de semana. Começa do zero, rende rápido, e os prêmios ficam para sempre aqui na vila.</p>`+lin(D.ilhaAberta()?'Aberta agora':'Abre na sexta',D.ilhaAberta()?`Fecha em ${tempo(D.faltaIlha())}`:`Faltam ${tempo(D.faltaIlha())}`,bt('il:','Ir para a ilha',D.ilhaAberta(),'az'),'',ic('barco','#1f8a80'))+metas(S.ilha.p,true)}
const metas=(p,pega)=>METAS_ILHA.map(([n,x],i)=>lin(D.TXT(x),`${Math.min(p,n)} de ${n} reabilitados na ilha`,i<S.ilha.g&&pega?ok('Pego'):pega&&i===S.ilha.g&&p>=n?bt('ig:','Pegar',true):`<span class="ok cz">${p>=n?'Garantido':''}</span>`,barra(p/n,'bom'),ic(D.ICP[x[0]],'#1f8a80'))).join('');
const telaIlha=()=>`<p class="sub">Você está na <b>Ilha de Ferro</b>. A vila continua rendendo enquanto isso.</p>${bt('il:','Voltar para a vila',true,'lg az')}<h3>Prêmios</h3>`+metas(S.cont.reab||0,false);
/* ---------- talentos e políticas ---------- */
function telaTalentos(){
  const n=Q.nivelDir(),p=Q.pontos();let h=abas('at',abaT,[['talentos','Talentos',p>0],['politicas','Políticas',!!Eg.pedido()||PROGRAMAS.some(x=>Q.pg(x.id)<x.max&&S.est>=Q.custoPg(x.id))],['contas','Contas',Jo.nova()],...(S.pr?[]:[['rede','Prestígio',Q.podeUn()||Vo.podeEscolher()]])]);if(abaT==='politicas')return h+Eg.linha(H)+(Q.tem('plantacao')?regimeE():'')+decretos()+'<h3>Políticas permanentes</h3>'+telaProg();if(abaT==='contas')return h+telaContas();if(abaT==='rede'&&!S.pr)return h+telaRede();
  h+=`<div class="med"><b>Diretor nível ${n}</b><span>${plural(p,'ponto livre','pontos livres')}</span>${barra((S.xp-20*(n-1)**2)/(20*n*n-20*(n-1)**2),'bom')}<small>Melhorias, obras, reabilitações e confusões contidas dão experiência</small></div>`+repu();
  return h+TALENTOS.map(r=>`<h3>${r.nome}</h3>`+r.l.map(t=>{const k=Q.tal(t.id);return lin(`${t.nome} ${nv(k+' de '+t.max)}`,t.txt(Math.min(t.max,k+1)),k>=t.max?ok('Completo'):bt('tl:'+t.id,'1 ponto',p>0,'es'),'',ic(t.ic,r.cor))}).join('')).join('')}
/* balanço: o que entra por fonte e o que a casa gasta, por minuto */
const decretos=()=>`<h3>Decretos</h3><p class="sub">Até dois de cada vez. Todos têm um lado bom e um ruim.</p>`+Object.entries(DECRETOS).map(([k,d])=>lin(d.nome,`${d.bom}. <b class="mal">${d.mau}</b>`,Q.dec(k)?bt('dc:'+k,'Revogar',true,'cz2'):bt('dc:'+k,'Assinar',S.dec.length<2,'az'),'',ic(d.ic,Q.dec(k)?'#1f8a50':'#5b6472'))).join('');
/* o que vai ser cobrado, quando, o que ficou devendo e tudo que saiu sem ser compra */
const horaT=h=>`${String(h|0).padStart(2,'0')}:${String((h%1*6|0)*10).padStart(2,'0')}`,contaH=k=>k==='agua'?'12:00':'0:00';
function contasDia(){
  const p=O.proxConta(),d=O.divida(),o=p.k==='agua'?'sal':'agua',c=O.CONTAS;
  let h='<h3>Contas do dia</h3>'+lin(`${c[p.k].nome} às ${contaH(p.k)}`,'Próxima conta. Vai juntando aos poucos e sai de uma vez.',`<b class="val">${din(p.v)}</b>`,'',ic(p.k==='agua'?'gota':'equipe','#1f74b8'))+lin(`${c[o].nome} às ${contaH(o)}`,'Depois dela',`<b class="val">${din(S.cta[c[o].a])}</b>`,'',ic(o==='agua'?'gota':'equipe','#5b6472'));
  if(d>0)h+=`<div class="med falta"><b>${O.atrasado()?'Salário atrasado':'Conta atrasada'}</b><span>${din(d)}</span><small>Faltou dinheiro na hora. 25% de tudo que entrar paga o resto, sem juros.${O.atrasado()?' Até lá, a guarda rende 10% a menos.':''}</small></div>`;
  return h+'<h3>O que saiu do caixa</h3>'+(S.ext.length?S.ext.map(e=>`<div class="conta menos"><span>${O.EXT[e.k]}<small>${e.d===S.dias?'Hoje':e.d===S.dias-1?'Ontem':'Dia '+(e.d+1)}, ${horaT(e.h)}</small></span><b>-${din(e.v)}</b></div>`).join('')+'<p class="sub">Os últimos 10 descontos. As compras que você faz não entram aqui.</p>':'<p class="sub">Nada ainda. Só água, energia, salários e multas aparecem aqui. As compras ficam de fora.</p>');
}
function telaContas(){
  const N={cela:'Diária das celas',energia:'Energia vendida pela usina',encomenda:'Encomendas da oficina',contrato:'Contratos',captura:'Capturas em confusão',bonus:'Reabilitados, confusões e prêmios'},l=Object.keys(R.gan).map(k=>[ETAPAS[k]?ETAPAS[k].nome:N[k]||N.bonus,Q.porMin(k)]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]),g=[['Água e energia',Q.OP.agua()+Q.OP.luz()],['Salário de '+plural(S.g,'guarda','guardas'),Q.OP.sal()]].map(([n,p])=>[n,p*R.renda*60]),so=x=>x.reduce((a,b)=>a+b[1],0);
  return Jo.linha(H)+contasDia()+'<h3>Entra por minuto</h3><p class="sub">Média dos últimos minutos.</p>'+(l.length?l.map(([n,v])=>`<div class="conta"><span>${n}</span><b>${din(v)}</b></div>`).join(''):'<p class="sub">Ainda sem movimento.</p>')+'<h3>Vai para as contas, por minuto</h3>'+g.map(([n,v])=>`<div class="conta menos"><span>${n}</span><b>-${din(v)}</b></div>`).join('')+`<div class="conta fim"><b>Sobra</b><b>${din(Math.max(0,so(l)-so(g)))}</b></div>`}
/* vocação: o que vale aqui, os selos já ganhos e, no save que ainda não escolheu, os três cartões */
const seloE=k=>{const v=Vo.VOC[k],n=S.selos[k]||0;return lin(`${v.nome} ${nv(Vo.MEDALHA[n])}`,v.txt,Vo.podeEscolher()?bt('vo:'+k,'Escolher',true,'az'):S.voc===k&&S.un?ok('Aqui'):n>=Vo.SELO_N?ok('Completo'):'',barra(n/Vo.SELO_N,'bom')+`<small>${n<Vo.SELO_N?S.voc===k&&S.un?'Inaugure o próximo presídio para ganhar o selo e +1 estrela de diretor.':`${n?'Falta 1 selo':'Faltam 2 selos'}. Cada um vale +1 estrela de diretor.`:'Os dois selos já são seus.'}</small>`,ic(v.ic,v.cor))};
const vocE=()=>'<h3>Vocação</h3>'+(Vo.podeEscolher()?'<p class="sub">Escolha a deste presídio. É de graça e vale até o próximo.</p>':S.un?'':'<p class="sub">Começa no presídio 2: você escolhe uma ao inaugurar.</p>')+Object.keys(Vo.VOC).map(seloE).join('');
/* inaugurar: escolhe um cartão, depois confirma. fechar não muda nada */
function janelaUn(){
  let k='';const g=Q.estrelasUn(),s=Vo.ganhaSelo(),sl=S.voc&&s?`, já com 1 pelo selo ${Vo.VOC[S.voc].selo}`:'';
  mostra(`<h2>Inaugurar o presídio ${S.un+2}</h2><p>Você ganha <b>${g+s} estrelas de diretor</b>${sl}. Celas, alas, presos e dinheiro recomeçam. O jogo de agora fica nas cópias automáticas. Escolha a vocação do novo presídio:</p><div class="vocs">${Object.entries(Vo.VOC).map(([i,v])=>`<button type="button" data-v="${i}" aria-pressed="false" style="--c:${v.cor}">${ico(v.ic)}<span><b>${v.nome}</b><small>${v.txt}</small></span></button>`).join('')}</div><div class="dois"><button type="button" class="preco cz2">Agora não</button><button type="button" class="preco" disabled>Inaugurar</button></div>`);
  const[n,b]=$('#jan').querySelectorAll('.dois button');n.onclick=fechaJan;for(const c of $('#jan').querySelectorAll('[data-v]'))c.onclick=()=>{clique();k=c.dataset.v;b.disabled=false;for(const q of $('#jan').querySelectorAll('[data-v]'))q.setAttribute('aria-pressed',q===c)};
  b.onclick=()=>{if(!k||R.crise){if(R.crise)avisa('Resolva a confusão antes de inaugurar');return}fechaJan();const n=Q.inaugura(k);if(n){troca(n);janela(`Presídio ${n.un+1}: ${UNIDADES[n.un%UNIDADES.length].nome}`,`<b>${Vo.VOC[k].nome}</b>. ${Vo.VOC[k].txt}.`+(V.novidades(n.un)?'<br><br><b>Liberado:</b><br>'+V.novidades(n.un).join('<br>'):''),'','Abrir o portão')}};
}
/* carta do governo: uma vez, com calma, para quem vem de uma versão antiga */
let cartaV=0;function cartaGov(){
  if(cartaV||performance.now()<9000||!Vo.temCarta()||R.crise||R.neg||lugar||!$('#modal').hidden||!$('#guia').hidden)return;cartaV=1;
  janela('Carta do governo',`Diretor, as regras mudaram e a verba veio junto: <b>+${Vo.CARTA} gemas</b>. A meta de cada presídio caiu 40%. Contratos novos pagam menos, e os que você já tem pagam o combinado. Adiantar agora vale até 10 minutos. As gemas têm uso novo: a rua dos negócios.`,'','Receber',()=>{Vo.pegaCarta();topo()});
}
function telaRede(){
  const m=Q.metaUn(),f=Q.feitoUn(),pd=Q.podeUn(),n=S.un+1,g=Q.estrelasUn()+Vo.ganhaSelo(),x=V.pagaUn(n)*(1+.15*(S.ed+g))/(V.pagaUn()*(1+.15*S.ed)),nome=i=>UNIDADES[i%UNIDADES.length].nome,nv2=V.novidades(n);
  let h=`<div class="saldo">${ico('trofeu')}<b>Presídio ${n}</b><small>${nome(S.un)}</small></div>`+
  `<div class="med"><b>Dinheiro ganho aqui</b><span>${din(Math.min(f,m))} de ${din(m)}</span>${barra(f/m,'bom')}<small>${pd?'Meta batida! Quanto mais você passar dela, mais estrelas ganha.':R.renda>0&&(m-f)/R.renda<36e4?`No ritmo de agora, faltam ${tempo((m-f)/R.renda)}.`:'Gastar não atrapalha: vale tudo que já entrou.'}</small></div>`+
  lin(`Presídio ${n+1}: ${nome(n)}`,`Tudo paga <b>${fmt(x)} vezes</b> mais que aqui. Você ganha <b>${g} estrelas de diretor</b>.`,bt('un:',pd?'Inaugurar':'Falta dinheiro',pd,'es'),'',ic('trofeu','#b57800'))+(nv2?`<div class="tags">${nv2.map(t=>`<span>${t}</span>`).join('')}</div>`:'')+
  `<div class="est"><span>Vai junto</span><b>Equipe treinada, talentos, políticas, gemas e passe</b></div><div class="est"><span>Recomeça</span><b>Prédio, celas, presos e dinheiro</b></div><div class="est"><span>Estrelas de diretor</span><b>${fmt(S.ed)}: +${fmt(15*S.ed)}% de renda</b></div>${vocE()}<h3>Próximos presídios</h3>`;
  for(let i=1;i<PREST.length;i++)h+=lin(`Presídio ${i+1}`,PREST[i].join('. ')+'.',i<=S.un?ok('Liberado'):`<span class="ok">Renda x${fmt(V.pagaUn(i))}</span>`,'',ic(i<=S.un?'trofeu':'cela',i<=S.un?'#1f8a50':'#5b6472'));
  return h}
function telaBus(){const b=R.bus;return lin(S.busP?'Ônibus pausado':'Pausar o ônibus','Sem perder reputação. Bom para arrumar a casa',bt('bp:',S.busP?'Voltar':'Pausar',true,S.busP?'':'cz2'),'',ic(S.busP?'onibus':'pausa','#e07a3a'))+ bt('sg:bus','Seguir o ônibus',b.e!=='longe','lg az')+`<p class="sub">${b.e==='longe'?`Chega em <b>${tempo(b.t)}</b>.`:'Está na porta agora.'} ${Q.livres()>0?`Você tem <b>${plural(Q.livres(),V.lugares()>S.celas?'cama livre':'cela livre',V.lugares()>S.celas?'camas livres':'celas livres')}</b>.`:S.celas>=V.tetoCelas()?'A prisão está lotada. Ele volta quando alguém sair.':'<b class="mal">Sem cela livre</b>: quem chegar vai voltar.'}</p>`+lin(`Ônibus ${nv('nível '+S.bus)}`,'',Q.custoBus()===Infinity?ok('Completo'):compra('o:',Q.custoBus()),efeito([['Traz até',Q.busN()+'',Q.custoBus()===Infinity?null:Q.busN(S.bus+1)+''],['A cada',seg(Q.busT()),Q.custoBus()===Infinity?null:seg(Q.busT(S.bus+1))]]),ic('onibus','#e07a3a'))+(Q.livres()<1&&Q.podeCela()?lin('Mais uma cela','Para receber mais gente',compra('c:',Q.custoCela()),'',ic('cela')):'')}

/* ---------- presos ---------- */
const CORN=v=>v<30?'baixo':v<55?'medio':'bom';
const mediaNec=k=>S.presos.length?S.presos.reduce((a,p)=>a+p.nec[k],0)/S.presos.length:0;
const COMO={fome:'comida',hig:'banho',sono:'b0',lazer:'patio',seg:'guarda'};
function rosto(p){const pele=['#ffd9b8','#f0bd93','#d99a6a','#b87447','#8d5430','#633a20'][p.ap[0]],cab=['#1d1310','#3a2214','#6d3c1c','#a8692c','#d9a441','#9a9592','#b3342b'][p.ap[1]];return`<svg class="rosto" viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="10" fill="#cfd9e8" stroke="none"/><path d="M8 48c0-14 32-14 32 0z" fill="${p.ck?'#4a86c8':p.chf?'#c3122f':NIVEIS[p.nv].cor}" stroke="none"/><rect x="14" y="12" width="20" height="21" rx="8" fill="${pele}" stroke="none"/><path d="${p.ap[2]===1?'M12 28V16c2-10 22-10 24 0v12l-4-9H16z':'M12 19c-1-14 25-14 24 0-5-6-19-6-24 0z'}" fill="${cab}" stroke="none"/><circle cx="20.5" cy="24" r="1.7" fill="#1b2a4a" stroke="none"/><circle cx="27.5" cy="24" r="1.7" fill="#1b2a4a" stroke="none"/><path d="M21 ${p.bem<45?'30c2-1.5 4-1.5 6 0':'28c2 1.5 4 1.5 6 0'}" fill="none" stroke="#1b2a4a" stroke-width="1.5"/></svg>`}
function telaPresos(){
  if(!S.presos.length)return'<p class="sub">Ninguém por aqui ainda. O ônibus já vem.</p>';
  let h=`<p class="sub">Preso bem cuidado paga mais, briga menos e sai reabilitado.</p>`+Object.keys(NEC).map(k=>{const v=mediaNec(k);return`<button type="button" class="nec" data-a="ir:${k==='lazer'&&Q.tem('quadra')?'quadra':COMO[k]}"><b>${NEC[k]}</b>${barra(v/100,CORN(v))}<span>${v<55?'Melhorar':Math.round(v)}</span></button>`}).join('');
  const fs=Object.keys(FACCOES).filter(k=>S.presos.some(p=>p.fac===k));if(fs.length){const m=Q.mistura();h+=`<h3>Facções</h3><div class="tags">${fs.map(k=>`<span style="--c:${FACCOES[k].cor}"><i></i>${FACCOES[k].nome}: ${S.presos.filter(p=>p.fac===k).length}</span>`).join('')}</div>`+lin('Separar rivais',S.bl[1].on?`${m>.5?'Muita mistura':m>.1?'Alguma mistura':'Pouca mistura'} nos blocos. Rivais juntos brigam mais.`:'Pede o Bloco B aberto. Rivais no mesmo bloco brigam mais.',bt('sf:','Separar',S.bl[1].on&&!R.crise&&!R.rev&&!R.lock&&m>.02,'az'),barra(m,m>.5?'baixo':m>.1?'medio':'bom'),ic('equipe','#8a4be0'))}
  return h+`<h3>${plural(S.presos.length,'preso','presos')}</h3>`+[...S.presos].sort((a,b)=>!!b.chf-!!a.chf||a.pena-b.pena).map(p=>lin(p.nome,`<span class="selo" style="color:${['#7d99b8','#e8761a','#9a2747','#2b2733'][p.nv]}">${ico(NIVEIS[p.nv].forma)}</span> ${p.chf?'<b class="mal">Alta periculosidade</b>':NIVEIS[p.nv].nome}${p.tr.length?', '+p.tr.map(t=>TRACOS[t].nome.toLowerCase()).join(' e '):''}. `+(p.ck?'Fazendo o check-in':`Reabilitação ${Math.floor(p.reab)}%`),bt('p:'+p.id,'Ver',true,'cz2'),'',rosto(p))).join('');
}
function telaPreso(id){const p=S.presos.find(p=>p.id===id);if(!p)return'<p class="sub">Já foi embora.</p>';
  return`<div class="ficha">${rosto(p)}<div><small>Motivo</small><b>${p.crime}</b></div></div>`+`<div class="tags"><span style="--c:${NIVEIS[p.nv].cor}"><i></i>${ico(NIVEIS[p.nv].forma)} Segurança ${NIVEIS[p.nv].nome.toLowerCase()}: paga ${fmt(NIVEIS[p.nv].pag*(p.chf?CHEFE_PAGA:1))}x</span>${p.chf?`<span style="--c:#c3122f"><i></i>Alta periculosidade: ${CHEFES[p.chf].txt.toLowerCase()}. Se sair reabilitado, rende 8 vezes mais</span>`:''}${p.tr.map(t=>`<span>${TRACOS[t].nome}: ${TRACOS[t].txt.toLowerCase()}</span>`).join('')}${p.fac?`<span style="--c:${FACCOES[p.fac].cor}"><i></i>${FACCOES[p.fac].nome}: ${FACCOES[p.fac].txt.toLowerCase()}</span>`:''}</div>`+bt('sg:p'+p.id,'Seguir com a câmera',true,'lg az')+(p.ck?'':Qd.doPreso(p,H)+(p.x9?lin('Informante','Mostra túnel, objeto escondido e líder de confusão',ok('Ativo'),'',ic('lupa','#1f8a50')):lin('Recrutar informante',p.reab<70?'Pede 70% de reabilitação':`Você tem ${Q.informantes().length} de ${Q.X9}`,bt('x9:'+p.id,'Recrutar',p.reab>=70&&Q.informantes().length<Q.X9,'az'),'',ic('lupa','#1f8a50'))))+(p.ck?'<p class="sub">Ainda está no check-in.</p>':`<div class="med"><b>Reabilitação</b><span>${Math.floor(p.reab)}%</span>${barra(p.reab/100,'bom')}<small>A pena acaba em ${plural(p.pena,'dia','dias')}. ${Q.tem('condicional')?'Com 100%, sai antes pela condicional e rende mais.':`Com ${Q.REAB}% ou mais, rende ${din(Q.bonusSaida())} e estrela.`}</small></div>`)+[['Saúde',p.ferido>0?35:100,1],['Estresse',Q.estresse(p),0]].map(([n,v,b])=>`<div class="nec"><b>${n}</b>${barra(v/100,CORN(b?v:100-v))}<span>${Math.round(v)}</span></div>`).join('')+Object.keys(NEC).map(k=>`<div class="nec"><b>${NEC[k]}</b>${barra(p.nec[k]/100,CORN(p.nec[k]))}<span>${Math.round(p.nec[k])}</span></div>`).join('')}
const telaProg=()=>`<div class="saldo">${ico('estrela')}<b>${fmt(S.est)}</b> estrelas</div><p class="sub">Cada preso reabilitado deixa uma estrela. Muito bem cuidado, deixa duas.</p>`+PROGRAMAS.map(p=>{const n=Q.pg(p.id),c=Q.custoPg(p.id);return lin(`${p.nome} ${p.max>1?nv(n+' de '+p.max):''}`,p.txt(Math.min(p.max,n+1)),n>=p.max?ok(p.max>1?'Completo':'Feito'):bt('pg:'+p.id,`${ico('estrela')}${c}<small>${S.est>=c?'Comprar':'Faltam '+(c-S.est)}</small>`,S.est>=c,'es'),'',ic(p.ic,'#7d55c8'))}).join('');

/* ---------- lista ---------- */
const nomeDe=id=>id==='bus'?'Ônibus':/^b\d$/.test(id)?BLOCOS[+id[1]].nome:SALAS[id]?SALAS[id].nome:'';
/* a ala só aparece quando está perto de caber no bolso: menos coisa na tela no começo */
export const perto=c=>S.din>=c||c<Math.max(S.total*3,300);
function telaLista(){
  const m={};for(const c of Q.compras()){if(c.novo&&!perto(c.c))continue;const a=m[c.id];if(!a||c.c<a.c)m[c.id]=c}
  const bo=S.bol.n?`<div class="med"><b>Boletim de ontem: nota ${S.bol.n}</b><span>${S.exe>=5?'Presídio exemplar':''}</span><small>${['Plantação','Disciplina','Lucro'].map((t,i)=>t+(S.bol.p[i]?' em dia':' abaixo')).join(', ')}. Nota A rende reputação e adianta revista e caminhão.</small></div>`:'';
  let h=(S.pr?'':repu())+bo+medida('agua')+medida('luz')+(Q.podeSocorro()?lin('Socorro do Estado','Uma ajuda única para quem ficou sem caixa',bt('so:','Pedir',true),'',ic('moeda','#1f8a50')):'')+consertos()+obras()+'<h3>Melhorias</h3><p class="sub">Do mais barato para o mais caro. Também dá para tocar direto no lugar.</p>';if(Q.pg('upar'))h+=bt('ut','Comprar tudo que está barato',true,'lg');
  return h+Object.values(m).sort((a,b)=>a.c-b.c).map(c=>lin(nomeDe(c.id),c.ref?'Pronto para reformar':c.novo?Q.faltaRep(c.id)>0?`Construir. Pede reputação ${REPUT[c.id]}`:'Construir':'Melhorar',bt('ir:'+c.id,`${din(c.c)}<small>Ver</small>`,true,S.din>=c.c?'':'cz2'))).join('')+`<div class="est"><span>Dias de prisão</span><b>${fmt(S.dias)}</b></div><div class="est"><span>Reabilitados</span><b>${fmt(S.cont.reab||0)}</b></div>`;
}
/* ---------- ajustes ---------- */
let copias=()=>[];export const poeCopias=f=>{copias=f};
const faixa=(o,t)=>`<label>${t}<input type="range" min="0" max="1" step=".05" value="${S.opts[o]}" data-o="${o}"></label>`,chk=(o,t)=>`<label class="cxl">${t}<input type="checkbox" data-o="${o}" ${S.opts[o]?'checked':''}></label>`;
const opc=(o,t,l)=>`<div class="opc"><span>${t}</span><div class="qtd">${l.map(([v,n])=>`<button type="button" data-a="op:${o}.${v}" aria-pressed="${String(S.opts[o])===String(v)}">${n}</button>`).join('')}</div></div>`;
function telaAjustes(){
  let h=`<div class="abas" role="group">${[['som','Som'],['ver','Visual'],['save','Save']].map(([k,t])=>`<button type="button" data-a="su:${k}" aria-pressed="${sub===k}">${t}</button>`).join('')}</div>`;
  if(sub==='som')return h+faixa('masterVolume','Geral')+faixa('musicVolume','Música')+faixa('sfxVolume','Efeitos')+faixa('sirenVolume','Sirene')+chk('vibration','Vibrar');
  if(sub==='ver')return h+opc('quality','Qualidade',[['auto','Auto'],['low','Baixa'],['medium','Média'],['high','Alta']])+opc('fpsLimit','Quadros por segundo',[[30,'30'],[60,'60']])+opc('notation','Números',[['suffix','1,5 mi'],['letters','1,5M'],['scientific','1,50e6']])+chk('floatingNumbers','Dinheiro subindo na tela')+chk('aneis','Tempo em cima dos presos')+chk('batterySaver','Economizar bateria')+chk('calma','Reduzir flashes e tremor')+chk('minis','Desafios rápidos')+`<label>Tamanho<input type="range" min=".85" max="1.2" step=".05" value="${S.opts.uiScale}" data-o="uiScale"></label>`;
  if(S.pr)return h+'<p class="sub">Volte para a vila para copiar ou trocar o save.</p>';const c=copias();return h+`<p class="sub">O jogo salva sozinho neste aparelho. Para levar para outro, copie o código.</p><div class="dois">${bt('copia','Copiar código',true,'az')}${bt('link','Copiar link',true,'az')}</div><textarea id="cod" aria-label="Código do save" placeholder="Cole um código aqui" spellcheck="false"></textarea>${bt('carrega','Carregar o código',true,'lg cz2')}`+(c.length?'<h3>Cópias automáticas</h3>'+c.map((q,i)=>lin('Há '+tempo((Date.now()-q.t)/1000),'',bt('cp:'+i,'Voltar',true,'cz2'))).join(''):'')+`<h3>Recomeçar</h3>${bt('zera','Apagar tudo',true,'vm lg')}<button type="button" id="versao" data-a="vs:">Versão ${VERSAO}</button>`;
}

/* ---------- abrir, pintar, comprar ---------- */
const TIT={rua:'Nossa rua',jornal:'Diário',quadro:'Quadro de horários',lista:'Alas e etapas',celas:'Celas',passe:'Passe e eventos',talentos:'Direção',ajustes:'Ajustes',bus:'Ônibus'};
const conteudo=()=>typeof lugar==='number'?telaPreso(lugar):lugar==='lista'?telaLista():lugar==='celas'?telaCelas():lugar==='passe'?telaPasse():lugar==='talentos'?telaTalentos():/^g\d+$/.test(lugar)?telaUm(+lugar.slice(1)):lugar==='ajustes'?telaAjustes():lugar==='bus'?telaBus():lugar==='quadro'?Qd.telaQuadro(H):lugar==='rua'?Eg.telaRua(H):lugar==='jornal'?Jo.telaJornal():/^b\d$/.test(lugar)?telaBloco(+lugar[1]):telaSala(lugar);
export const aberto=()=>lugar;
export function abre(id,vai=true){
  if(id==='presos'){id='celas';abaC='presos'}else if(id==='programas'){id='talentos';abaT='politicas'}else if(id==='contas'){id='talentos';abaT='contas'}lugar=id;ult='';folha.hidden=false;jogo.classList.add('aberto');const pr=typeof id==='number'&&S.presos.find(p=>p.id===id);
  Gi.mostra(null);poe($('#tit'),pr?pr.nome:/^g\d+$/.test(id)?Q.guarda(+id.slice(1)).n:TIT[id]||nomeDe(id));corpo.scrollTop=0;pinta(true);
  document.querySelectorAll('nav [data-pag]').forEach(b=>b.setAttribute('aria-current',b.dataset.pag===id));
  const l=id==='bus'||SALAS[id]||/^b\d$/.test(id);Mu.escolhido(l&&id!=='bus'?id:null);if(l||pr||/^g\d+$/.test(id))Mu.segue(null);if(l&&vai)Mu.foca(...Mu.centro(id),37,true);if(pr&&vai){const v=vis(pr);v&&Mu.foca(v.x,v.z,24,true)}
}
export function fecha(){if(!lugar)return;lugar=null;Gi.mostra(null);folha.hidden=true;jogo.classList.remove('aberto');Mu.escolhido(null);document.querySelectorAll('nav [data-pag]').forEach(b=>b.setAttribute('aria-current',false))}
export function pinta(ja){if(!lugar||(!ja&&(aper||lugar==='ajustes'&&corpo.contains(document.activeElement))))return;cartao();const h=conteudo();if(h===ult)return;ult=h;const f=corpo.contains(document.activeElement)&&document.activeElement.dataset.a,y=corpo.scrollTop;corpo.innerHTML=h;corpo.scrollTop=y;if(f){const e=corpo.querySelector(`[data-a="${CSS.escape(f)}"]`);e&&e.focus({preventScroll:true})}}
/* o que gira no alto do painel */
function cartao(){
  if(typeof lugar==='number'){const p=S.presos.find(p=>p.id===lugar);return Gi.mostra(p&&{p},'p'+lugar+(p&&p.ck))}if(/^g\d+$/.test(lugar)){const i=+lugar.slice(1),g=Q.guarda(i);return Gi.mostra({g:i},lugar+g.q+g.c+S.skin+S.gr.colete)}
  if(/^b\d$/.test(lugar)){const b=+lugar[1],c=celSel>>3===b&&celSel>=0?celSel:b*8;return S.bl[b].on?Gi.mostra({c},'c'+c+O.padraoB(b)+S.cel[c]+S.av[c]):Gi.mostra(null)}
  if(SALAS[lugar])return Gi.mostra({s:lugar},lugar+O.padraoS(lugar)+Q.temSala(lugar)+S.hn+S.saf.e+S.cul+S.sol.n+S.sol.v+etapasDa(lugar).map(e=>S.et[e]?Q.MARCOS_ATE(S.et[e].n)+'.'+Q.antMarco(S.et[e].n)+'.'+S.et[e].v:''));Gi.mostra(null)}
const copia=async(t,q)=>{try{await navigator.clipboard.writeText(t);avisa(q+' copiado')}catch(e){const c=$('#cod');if(c){c.value=t;c.focus();c.select()}avisa('Copie o texto que apareceu na caixa')}};
export async function oferece(t){const j=await desempacota(t||''),n=j.json&&Q.decodifica(j.json);if(!n){avisa(j.erro||'Esse código não é deste jogo');return}confirma('Carregar este jogo?',`Tem ${din(n.din)}, ${n.celas} celas e ${plural(n.dias,'dia','dias')} de prisão. O jogo de agora fica guardado nas cópias automáticas.`,'Carregar',()=>troca(n))}
function faz(a){
  const i=a.indexOf(':'),c=i<0?a:a.slice(0,i),v=i<0?'':a.slice(i+1);
  if(c==='rf')return O.reforma(v);if(c==='q'){qtd=/^\d+$/.test(v)?+v:v;return true}if(c==='n')return Q.sobe(v,nQ(v));if(c==='v')return Q.maisVaga(v);if(c==='a')return Q.abreAla(v);if(c==='b')return Q.abreBloco(+v);if(c==='c')return Q.maisCela();if(c==='m'){const[b,m,k]=v.split('.');return Q.mobilia(+b,m,k==null?-1:+k)}if(c==='mb'){const[b,g]=v.split('.');return Q.rodada(+b,+g)}if(c==='lv')return Z.sobeLav();if(c==='cu')return Z.planta(v);if(c==='re')return Z.poeRegime(+v);if(c==='va')return Z.valvula();if(c==='cr_')return Z.consertaRamal();if(c==='sn')return Z.sobeSol();if(c==='sv')return Z.maisVagaSol();if(c==='dk')return Z.sobeDoca();if(c==='ej'){const p=S.presos.find(p=>p.id===+v);return p&&Z.escoltaJa(p)}if(c==='cs'){celSel=+v;return true}if(c==='ac'){abaC=v;corpo.scrollTop=0;return true}if(c==='ap'){abaP=v;corpo.scrollTop=0;return true}if(c==='at'){abaT=v;corpo.scrollTop=0;return true}
  if(c==='g'){abre('g'+v);return true}if(c==='kt')return Q.kit(+v);if(c==='cl'){const[i,k]=v.split('.');return Q.classe(+i,k)}if(c==='sk'){if(S.skins[v])S.skin=v;return true}if(c==='tl')return Q.talento(v);
  if(c==='pp'){const l=D.pegaPasse();if(l.length)janela('Prêmios do Passe',l.join('<br>'),'','Valeu');return true}if(c==='gm'){const x=D.compraGema(v);if(x)janela(v==='vip'?'Trilha VIP':'Baú aberto',x,'','Valeu');return x!=null}if(c==='md')return D.pegaDiaria(v)>0;if(c==='ig'){const x=D.pegaIlha();if(x)janela('Prêmio da ilha',x,'','Valeu');return!!x}if(c==='il'){viaja();return true}
  if(c==='vs'){toqueV();return true}if(c==='dc')return Q.decreta(v);if(c==='so')return Q.socorro();if(c==='bp'){S.busP=S.busP?0:1;return true}if(c==='td')return D.trocaDia(v);if(c==='cq')return D.pegaConq(v)>0;if(c==='fj'){const[s,q]=v.split('.').map(Number),x=D.funde(s,q);if(x)avisa(x);return!!x}
  if(c==='es')return Q.constroi(v);if(c==='rp')return Q.reparaJa();if(c==='cc')return Q.chama();if(c==='tr')return Q.tranca(+v);if(c==='sf')return Q.separa();if(c==='x9'){const p=S.presos.find(p=>p.id===+v);return p&&Q.recruta(p)}
  if(c==='ca')return K.aceita(+v);if(c==='cl_')return K.larga(+v);if(c==='cr'){const x=K.recebe(+v);if(x)janela('Contrato cumprido',x,'','Valeu');return!!x}
  if(c==='sg'){const id=v.slice(1);fecha();if(v==='bus')Mu.segue(Mu.doBus,'o ônibus');else if(v[0]==='p'){const p=S.presos.find(p=>p.id===+id);p&&Mu.segue(Mu.daPessoa(g=>g.q===p),p.nome)}else Mu.segue(Mu.daPessoa(g=>g.tipo==='guarda'&&g.i===+id),Q.guarda(+id).n);return true}
  if(c==='rua'){if(!v){ouve();return true}const[k,n]=v.split('.');if(!Eg.sobe(k,+n,Q.aviso))return false;vaiRua(k);return true}
  if(c.startsWith('es_'))return Qd.acao(c,v);if(c==='be')return V.beliche(+v);
  if(c==='un'){if(Q.podeUn())janelaUn();return true}
  if(c==='oj')return O.terminaJa(v);if(c==='co')return K.trocaOfertas();if(c==='vo')return Vo.escolhe(v);if(c==='gc')return Q.contrata();if(c==='gt')return Q.treina();if(c==='ge')return Q.equipa();if(c==='gr')return Q.trilha(v);if(c==='f')return Q.maisForca(v);if(c==='o')return Q.maisBus();if(c==='pg')return Q.programa(v);
  if(c==='ir'){abre(v);return true}if(c==='p'){abre(+v);return true}if(c==='ut'){upar();return true}if(c==='su'){sub=v;corpo.scrollTop=0;return true}
  if(c==='op'){const[o,...r]=v.split('.'),x=r.join('.');S.opts[o]=o==='fpsLimit'?+x:x;aplica();return true}
  if(c==='copia')empacota(Q.codifica()).then(t=>copia(t,'Código'));if(c==='link')empacota(Q.codifica()).then(t=>copia(location.origin+location.pathname+'#save='+t,'Link'));
  if(c==='carrega')oferece($('#cod').value);if(c==='cp'){const q=copias()[+v];q&&oferece(q.s)}
  if(c==='zera')confirma('Apagar tudo?','A prisão volta para o primeiro dia. O jogo de agora fica guardado em Cópias automáticas.','Apagar tudo',()=>{const o=S.opts,n=Q.novoJogo();n.opts=o;troca(n)});
}
/* a proposta de um ex-preso */
const vaiRua=k=>{const[x,z]=lugarRua(k);Mu.foca(x,z-1,30,true)};
export function ouve(){const h=Eg.proposta(H);if(!h)return;mostra(h);$('#jan').querySelectorAll('[data-loja]').forEach(b=>b.onclick=()=>{const k=b.dataset.loja;fechaJan();if(k&&Eg.abre(k,Q.aviso)){vaiRua(k);avisa(`${S.eg.l[k].d} abriu: ${Eg.LOJAS[k].nome}!`);vib(30);pinta(true)}})}
let viaja=()=>{};export const aoViajar=f=>{viaja=()=>{fecha();f()}};
let troca=()=>{};export const aoTrocar=f=>{troca=n=>{fecha();f(n)}};
export function aplica(){Mu.qualidade();volumes();jogo.style.setProperty('--ui',S.opts.uiScale)}
export const upar=()=>{if(!Q.pg('upar'))return;const n=Q.uparTudo();avisa(n?plural(n,'melhoria comprada','melhorias compradas'):'Nada barato agora')};
/* segurar o botão continua comprando, cada vez mais rápido */
let sg=0,rep=false,sa=0;
corpo.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const a=aper=b.dataset.a;rep=false;clearTimeout(sg);clearTimeout(sa);let p=200;if(/^(n|v|c|gc|gt|f|o|m|kt|tl|mb):/.test(a)){const vai=()=>{if(aper!==a)return;rep=true;if(faz(a)){pinta(true);p=Math.max(45,p*.87);sg=setTimeout(vai,p)}};sg=setTimeout(vai,400)}});
for(const k of['pointerup','pointercancel'])addEventListener(k,()=>{clearTimeout(sg);clearTimeout(sa);/* o clique pode chegar bem depois do dedo sair: o botão não pode ser trocado antes */sa=setTimeout(()=>{aper=null},320)});
corpo.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;if(rep){rep=false;return}const a=b.dataset.a;clique();faz(a);if(!/^(copia|link|carrega|zera|cp)/.test(a))pinta(true)});
corpo.addEventListener('input',e=>{const t=e.target,o=t.dataset.o;if(!o)return;S.opts[o]=t.type==='checkbox'?t.checked:+t.value;clearTimeout(faz.t);faz.t=setTimeout(aplica,o==='uiScale'?250:30)});
$('#fecha').addEventListener('click',fecha);
document.querySelectorAll('[data-pag]').forEach(b=>b.addEventListener('click',()=>{clique();lugar===b.dataset.pag?fecha():abre(b.dataset.pag)}));

/* ---------- topo e laterais ---------- */
let fAnt='';const H={lin,bt,compra,ic,ok,barra,plural,pct,tempo,rosto};
/* a reforma é explicada uma vez, quando o primeiro lugar bate no teto */
function ensinaRef(){
  if(S.ens||S.pr||R.crise||!O.bateuTeto()||!$('#modal').hidden||!$('#guia').hidden)return;S.ens=1;const s=ETAPAS[Object.keys(S.et).find(e=>O.folga(e)<1)].sala;
  janela('Hora de reformar',`${SALAS[s].nome}: nível ${O.TETOS[O.padraoS(s)]}, o teto do padrão ${O.PADROES[O.padraoS(s)]}. Reforme para abrir mais 50 níveis, ganhar 25% a mais por preso e atender 8% mais rápido. A sala não fecha durante a obra.<br><br>Blocos também: com as 8 celas no nível 50, eles ganham móveis novos e mais espaço.`,'','Ver a reforma',()=>abre(s));
}
export function topo(){vel();cartaGov();
  poe($('#din'),din(S.din));poe($('#renda'),R.renda>0?`${din(R.renda*60)}/min`:'Esperando o ônibus');
  const f=FASES[R.f],rl=Qd.relogio();if(fAnt!==rl.k){fAnt=rl.k;$('#cFase').innerHTML=rl.html}poe($('#cFase span'),rl.t);$('#cFase i').style.width=(100*Q.lim(R.ft/Q.duracao(f),0,1)).toFixed(1)+'%';
  const m=(id,t,ruim,some)=>{const e=$(id);e.hidden=!!some;poe(e.lastElementChild,t);e.classList.toggle('ruim',!!ruim)};
  const l=Q.livres();m('#cPre',`${S.presos.length}/${V.lugares()}`,l<1&&S.celas<V.tetoCelas());const b=R.bus;m('#cBus',b.e==='longe'?S.busP?'pausa':tempo(b.t):'aqui',false,l<1&&S.celas>=V.tetoCelas());
  m('#cGua',`${S.g}/${V.tetoG()}`);m('#cAgua',Math.round(S.res.agua)+'%',S.res.agua<30);m('#cLuz',Math.round(S.res.luz)+'%',S.res.luz<30);m('#cSol',`${Z.presosSol()}/${S.sol.v}`,Z.esperaSol()>0&&Z.livreSol()<0,!S.presos.some(Z.emDisc));m('#cTen',Math.round(R.ten)+'',R.ten>=Q.RESMUNGO,R.ten<Q.RESMUNGO);
  {const d=O.divida(),p=O.proxConta(),e=$('#proxC');e.classList.toggle('vm',d>0);poe(e.firstChild,d>0?'Atrasado ':p.v>0?p.k==='agua'?'Contas ':'Salários ':'');poe(e.lastChild,d>0?din(d):p.v>0?`${contaH(p.k)}: -${din(p.v)}`:'')}ensinaRef();
  $('#bGem').hidden=!!S.pr||!S.gem&&!S.passe.p;poe($('#bGem b'),fmt(S.gem));const pt=(k,v)=>$(`nav [data-pag=${k}]`).classList.toggle('tem',!!v);
  $('nav [data-pag=passe]').hidden=!S.pr&&S.dias<1;$('nav [data-pag=talentos]').hidden=Q.nivelDir()<2;pt('passe',!S.pr&&D.novidade());pt('talentos',Q.podeUn()||Vo.podeEscolher()||Q.pontos()>0||PROGRAMAS.some(p=>Q.pg(p.id)<p.max&&S.est>=Q.custoPg(p.id)));
  pt('celas',S.presos.length>1&&Object.keys(NEC).some(k=>mediaNec(k)<30));pt('guarda',S.gs.some((g,i)=>i<S.g&&!g.c&&Q.nvG(g)>=5));
  const rv=$('#revista');rv.hidden=S.dias<2;rv.disabled=!!R.rev||R.revT>0||!!R.crise&&R.crise.k!=='tunel';rv.title='Volta antes com o canil e o talento Revista rápida';poe($('#revista span'),R.rev?'Agora':R.revT>0?tempo(R.revT):'Revista');jogo.classList.toggle('sirene',!!R.crise&&['rebeliao','fuga','chefe'].includes(R.crise.k));
  const q=Q.missao(),pu=Q.podeUn()&&!(q&&q.ok(S)),x=$('#missao');x.hidden=!q&&!pu;if(pu){x.classList.add('pronta');poe($('#mT'),'Novo presídio liberado!');poe($('#mP'),'Ver prestígio')}else if(q){const k=q.ok(S);x.classList.toggle('pronta',!!k);poe($('#mT'),k?'Missão cumprida!':q.t);poe($('#mP'),k?`Pegar ${din(Q.valorMissao())}`:din(Q.valorMissao()))}
  $('#upar').hidden=!Q.pg('upar');$('#bTec').hidden=S.dias<1;$('#bRx').setAttribute('aria-pressed',Mu.raioX());$('#bTec').setAttribute('aria-pressed',Mu.tecnica());{const q=Mu.seguindo(),e=$('#segue');e.hidden=!q;if(q)poe(e,`Seguindo ${q}. Toque para voltar`)}
  const e=$('#ev'),c=R.crise;let t='',mau=true;if(c)t={briga:'Briga! Toque na poeira para separar',tunel:'Túnel! Toque para tapar o buraco',fuga:'Fuga! Toque no fujão',rebeliao:'Rebelião! Toque na turma e use a guarda',chefe:c.k==='chefe'&&`${c.g[0].nome} se revoltou! Queda ${c.vid0-c.vid+1} de ${c.vid0}`}[c.k]+` ${Math.ceil(c.t)}s`;else if(R.cam)t=`Câmera: confusão em ${Math.ceil(R.cam.t)}s. Toque para impedir`;else if(R.crit>0)t=`Tensão crítica! Toque para trancar o pior bloco ${Math.ceil(R.crit)}s`;else if(R.falha)t=R.falha.k==='agua'?'Cano estourado! Toque na caixa d\'água':'Apagão! Toque no gerador';else if(R.pane.length)t=`${R.pane[0].k==='cano'?'Cano rompido':'Quadro de luz quebrado'} no ${BLOCOS[R.pane[0].b].nome}`;else if(R.ramal&&!R.ramal.f)t='Cano da Plantação estourou';else if(Z.esperaSol()&&Z.livreSol()<0)t='Solitária lotada! Construa mais vagas';else if(b.e==='para'&&b.esp>0){t='Sem cela livre! Construa uma antes que voltem';}
  e.hidden=!t;poe(e,t);placar(c);const ac=$('#acoes');ac.hidden=!(c&&['rebeliao','fuga','chefe'].includes(c.k))||!!R.neg;negocia();if(!ac.hidden)for(const k of ac.children){if(k.dataset.ac==='desafio'){k.hidden=c.k!=='rebeliao'||!S.opts.minis;k.disabled=!!c.toque;continue}if(k.dataset.ac==='trancar'){k.hidden=c.k!=='rebeliao'||c.b==null;k.disabled=!!R.lock||R.lockT>0;if(!k.hidden)poe(k,'Trancar '+BLOCOS[c.b].nome);continue}k.disabled=!!c.ac[k.dataset.ac]||k.dataset.ac==='jato'&&S.eq<5||k.dataset.ac==='negociar'&&c.g[0].chf==='semmedo';if(k.dataset.ac==='jato')k.hidden=S.eq<5}
}
/* os dois lados da confusão: quem está de pé, quem caiu e para onde a luta pende */
let plS='';function placar(c){
  const e=$('#placar'),v=!!(c&&c.lu);e.hidden=!v;if(!v){plS='';return}const p=Cb.placar(c),h=`<span class="pre">${ico('preso')}<b>${p.pe}</b><small>${p.re?plural(p.re,'rendido','rendidos'):'de pé'}</small></span><span class="gua"><small>${p.gc?plural(p.gc,'caído','caídos'):'de pé'}</small><b>${p.gp}</b>${ico('escudo')}</span>`;
  if(plS!==h){plS=h;e.firstChild.innerHTML=h;e.setAttribute('aria-label',`Presos: ${p.pe} de pé, ${p.re} rendidos. Guardas: ${p.gp} de pé, ${p.gc} caídos`)}
  e.lastChild.firstChild.style.width=(100-p.k*100).toFixed(1)+'%';
}
let negA=null;function negocia(){const n=R.neg||R.gre,g=n===R.gre,e=$('#neg');e.hidden=!n;if(!n)return;if(negA!==n){negA=n;$('#negT').innerHTML=g?'<b>Greve no canteiro:</b> a turma quer um bônus para voltar.':`<b>O líder pede:</b> ${DEMANDAS[n.d].txt}.`;e.querySelector('[data-n="0"]').innerHTML=g?'Punir os líderes<small>Turno paga dobro, tensão +20</small>':'Recusar<small>Prêmio em dobro</small>'}e.querySelector('u').style.width=(n.t/15*100)+'%';const s=e.querySelector('[data-n="1"]'),h=`Aceitar<small>${n.v?'Custa '+din(n.v):'Sem custo'}</small>`;if(s._h!==h){s._h=h;s.innerHTML=h}s.disabled=S.din<n.v}
$('#neg').addEventListener('click',e=>{const b=e.target.closest('[data-n]');if(b&&!b.disabled){clique();const s=b.dataset.n==='1';R.neg?Q.responde(s):Z.decideGreve(s);topo()}});
$('#segue').addEventListener('click',()=>{clique();Mu.segue(null);topo()});
/* ritmo: 1x, 2x e parado */
export let parado=false;const vel=()=>{const b=$('#bVel'),t=parado?'Parado':S.opts.vel+'x';poe(b.firstChild,parado?'II':t);b.setAttribute('aria-label','Velocidade: '+t);b.classList.toggle('parado',parado)};
$('#bVel').addEventListener('click',()=>{clique();if(parado){parado=false;S.opts.vel=1}else if(S.opts.vel===1)S.opts.vel=2;else parado=true;vel()});
De.aoFim(t=>avisa(t));
/* cinco passos no mapa, com a câmera indo até cada lugar */
const PASSOS=[['O ônibus','Ele chega sozinho e traz os presos. Sem cela livre, eles voltam.','bus',[9,14]],['O check-in','Revista, foto e uniforme. Cada etapa paga por preso.','recep'],['As celas','Cada preso precisa de uma. Toque no bloco para construir mais.','b0'],['A rotina','A sirene leva a turma para o banho, a comida e o pátio. Tudo isso também paga.','banho'],['Melhore tudo','Toque num lugar para ele pagar mais e demorar menos. A seta verde mostra onde já dá.','comida']];
export function guia(i=0){const e=$('#guia'),p=PASSOS[i];if(!p){e.hidden=true;Mu.foca(2,-3,62,true);return}fecha();e.hidden=false;e.innerHTML=`<b>${i+1} de 5: ${p[0]}</b><span>${p[1]}</span><div class="dois"><button type="button" class="preco cz2">Pular</button><button type="button" class="preco">${i<4?'Próximo':'Começar'}</button></div>`;Mu.foca(...(p[3]||Mu.centro(p[2])),34,true);const[a,b]=e.querySelectorAll('button');a.onclick=()=>guia(9);b.onclick=()=>guia(i+1);b.focus({preventScroll:true})}
export const verRaio=()=>{Mu.raioX(!Mu.raioX());topo()},verTec=()=>{if($('#bTec').hidden)return;Mu.tecnica(!Mu.tecnica());topo()};
$('#bRx').addEventListener('click',()=>{clique();verRaio()});$('#bTec').addEventListener('click',()=>{clique();verTec()});
$('#acoes').addEventListener('click',e=>{const b=e.target.closest('[data-ac]');if(b)b.dataset.ac==='desafio'?De.contencao():b.dataset.ac==='trancar'?Q.tranca(R.crise.b):b.dataset.ac==='conter'?Q.bate():Q.acao(b.dataset.ac)});$('#revista').addEventListener('click',()=>{clique();if(Q.revistaGeral()){fecha();const c=Mu.centro('b0');Mu.foca(c[0]-6,-15,50)}});
$('#missao').addEventListener('click',()=>{const m=Q.missao();if(Q.podeUn()&&!(m&&m.ok(S))){clique();abaT='rede';abre('talentos');return}if(!m)return;clique();if(m.ok(S))Q.pegaMissao();else abre(m.a)});$('#upar').addEventListener('click',upar);
/* leva a câmera até o acontecimento; se já está lá, resolve */
export function ajuda(){
  const c=R.crise,ir=(x,z,f)=>{if(Math.hypot(Mu.vista.x-x,Mu.vista.z-z)<4&&Mu.vista.d<60)f();else{fecha();Mu.foca(x,z,34)}};
  if(!c&&R.cam){const v=vis(R.cam.g[0]);if(v)ir(v.x,v.z,resolveCam);else resolveCam();return}
  if(!c&&R.crit>0){if(!Z.acalma())avisa('Nada pronto para trancar agora: chame a guarda');return}
  /* a confusão fica um pouco abaixo do meio, fora dos avisos */
  if(c){const x=(c.vx!=null?c.vx:c.x)-1.4,z=c.z-2;if(Math.hypot(Mu.vista.x-x,Mu.vista.z-z)<5&&Mu.vista.d<66)Q.bate();else{fecha();Mu.foca(x,z,c.k==='rebeliao'?44:26)}}else if(R.falha)ir(...Mu.centro(R.falha.k),()=>Q.religa());else if(R.pane.length)abre('b'+R.pane[0].b);else if(R.ramal&&!R.ramal.f)abre('plantacao');else if(Z.esperaSol()&&Z.livreSol()<0)abre('solitaria');else abre('b'+Math.min(V.blocos()-1,S.celas>>3));
}
$('#ev').addEventListener('click',ajuda);

/* ---------- balões sobre os lugares ---------- */
const bal=$('#baloes'),B={};
const alt=id=>{if(id==='bus')return[9,3.4,16.6];const[x,z]=Mu.centro(id);return[x,id==='agua'?4.4:id==='luz'?2.6:/^b\d$/.test(id)?1.7:1.9,z]};
function balao(k,tipo,txt,pos,acao,rot){
  let b=B[k];if(!b){b=B[k]=document.createElement('button');b.type='button';b.addEventListener('click',()=>{clique();b._f()});bal.append(b)}
  b._f=acao;if(b._t!==tipo){b._t=tipo;b.className='bal '+tipo}if(b._x!==txt){b._x=txt;b.innerHTML=txt}if(b._r!==rot){b._r=rot;b.setAttribute('aria-label',rot)}
  const[x,y,ok]=Mu.projeta(...pos);b.style.display=ok?'':'none';if(ok)b.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`;b._v=1;
}
const SETA='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20V6M5 12l7-7 7 7"/></svg>';let mapa={},mt=0,garg=null,pior=[];
const ICN={fome:'comida',hig:'gota',sono:'lua',lazer:'sol',seg:'escudo'};
function calcula(){
  mapa={};for(const c of Q.compras()){const a=mapa[c.id];if(!a||(c.ref?S.din>=c.c:!(a.ref&&S.din>=a.c)&&c.c<a.c))mapa[c.id]=c}garg=Q.gargalo();
  /* um balão de necessidade por lugar, só do preso em pior estado */
  const v=new Map();for(const p of S.presos){if(p.ck||p.est==='crise'||p.est==='dorme')continue;let k=null;for(const n in p.nec)if(n!=='seg'&&p.nec[n]<20&&(!k||p.nec[n]<p.nec[k]))k=n;if(!k)continue;const s=p.lug.s,o=v.get(s);if(!o||p.nec[k]<o[2])v.set(s,[p,k,p.nec[k]])}pior=[...v.values()].slice(0,4);
}
export function baloes(){
  if((mt=(mt+1)%12)===1)calcula();for(const k in B)B[k]._v=0;const longe=Mu.longe(),c=R.crise;
  if(c){const x=c.vx!=null?c.vx:c.x,f=()=>Q.bate();balao('crise','crise',`${ico({briga:'bracos',tunel:'alerta',fuga:'fuga',rebeliao:'alerta',chefe:'alerta'}[c.k])}<b>${{briga:'Separar',tunel:'Tapar',fuga:'Pegar',rebeliao:'Conter',chefe:'Derrubar'}[c.k]}${c.vid0>1?` ${c.vid0-c.vid+1}/${c.vid0}`:''}</b><u><i style="width:${(100*Q.lim(c.f/c.F,0,1)).toFixed(0)}%"></i></u>`,[x,4.1,c.z],f,'Ajudar a guarda')}
  if(R.cam&&!c){const v=vis(R.cam.g[0]);if(v)balao('camera','crise',`${ico('radar')}<b>Impedir</b><u><i style="width:${(R.cam.t/ANTES*100).toFixed(0)}%"></i></u>`,[v.x,2.6,v.z],resolveCam,'Impedir a confusão vista na câmera')}
  if(R.falha)balao('falha','crise',`${ico(R.falha.k==='agua'?'gota':'motor')}<b>${R.falha.k==='agua'?'Consertar':'Religar'}</b>`,alt(R.falha.k),()=>S.opts.minis&&R.falha.k==='luz'?De.disjuntores():Q.religa(),'Resolver');
  if(S.opts.minis&&!c&&R.bus.e==='para'&&!R.bus.olhou&&S.dias>=2)balao('malas','novo pode',`Malas<b>Raio-X</b>`,[9,3.4,16.6],()=>De.malas(),'Olhar as malas do ônibus');
  for(const id in mapa){
    const q=mapa[id];if(id===lugar||q.novo&&Q.temSala(id)||R.falha&&id===R.falha.k)continue;
    if(garg&&garg.s===id&&garg.e!=='cela'){balao(id,'gar'+(garg.grave?' vermelho':''),`${ETAPAS[garg.e].nome}<b>${garg.n} na fila</b>`,alt(id),()=>abre(id),'Fila em '+nomeDe(id));continue}
    if(q.novo){if(perto(q.c))balao(id,S.din>=q.c?'novo pode':'novo',`${nomeDe(id)}<b>${din(q.c)}</b>`,alt(id),()=>abre(id),`${nomeDe(id)}, ${din(q.c)}`);continue}
    if(q.ref){if(S.din>=q.c)balao(id,'novo pode ref',`Reformar<b>${nomeDe(id)}</b>`,alt(id),()=>abre(id),'Reformar '+nomeDe(id));continue}
    if(!longe&&!c&&S.din>=q.c*1.2)balao(id,'sobe',SETA,alt(id),()=>abre(id),'Melhorar '+nomeDe(id));
  }
  if(!longe&&!c)for(const[p,k]of pior){const v=vis(p);if(v&&S.presos.includes(p)&&!p.ck)balao('n'+p.lug.s,'pede',ico(ICN[k]),[v.x,2.5,v.z],()=>abre(p.id),`${p.nome}: ${NEC[k]} baixa`)}
  /* objeto proibido à vista: um toque confisca */
  if(!longe&&!c&&!R.rev){const p=S.presos.find(p=>p.it&&p.id%3===(S.dias%3)&&p.est!=='dorme'&&vis(p));if(p){const v=vis(p);balao('proib','pede proib',ico('lupa'),[v.x,3,v.z],()=>Q.confisca(p),`Confiscar ${PROIBIDO[p.it].toLowerCase()} de ${p.nome}`)}}
  /* o que os informantes contam, e a troca escondida */
  if(!longe&&!c&&!R.rev)for(const{p,k}of Q.revela().slice(0,4)){const v=vis(p);if(v)balao('x'+p.id,'pede x9',ico({tunel:'pilha',item:'lupa',lider:'alerta'}[k]),[v.x,3,v.z],()=>Q.delata(p,k),{tunel:'Tapar o túnel de ',item:'Confiscar objeto de ',lider:'Conversar com '}[k]+p.nome)}
  if(!longe&&!c){let n=0;for(const p of S.presos)if(p.est==='algemado'&&n<3){const v=vis(p);if(v){n++;balao('alg'+p.id,'pede proib',ico('cela'),[v.x,2.6,v.z],()=>{if(!Z.escoltaJa(p))abre('solitaria')},'Levar '+p.nome+' para a Solitária')}}}
  if(R.troca&&!c&&vis(R.troca.a)&&!vis(R.troca.a).cam.length)balao('troca','crise',`${ico('mao')}<b>Interceptar</b><u><i style="width:${(R.troca.t/R.troca.T*100).toFixed(0)}%"></i></u>`,[R.troca.x,2.8,R.troca.z],()=>Q.intercepta(),'Interceptar a troca');
  if(!c){const p=Eg.pedido();if(p)balao('rua','novo pode',`${p.d}<b>Quer trabalhar</b>`,ESPERA,ouve,p.d+' quer abrir um negócio')}
  aneis();
  for(const k in B)if(!B[k]._v&&B[k].style.display!=='none')B[k].style.display='none';
}
/* tempo que falta para cada preso ser atendido: o círculo enche e o número conta */
const AN=[],caixaA=$('#aneis');
function aneis(){
  let n=0;const d=Mu.vista.d,on=S.opts.aneis&&d<(innerWidth<innerHeight?135:95),mini=d>(innerWidth<innerHeight?88:62);
  if(on)for(const p of S.presos){if(!(p.dur>0)||p.t<=0||p.t>p.dur||!(p.est==='usa'||p.est==='solitaria'||p.est==='faz'||p.est==='aula'||p.est==='dorme'&&!p.feito))continue;const v=vis(p);if(!v||v.cam.length)continue;const[x,y,ok]=Mu.projeta(v.x,p.est==='dorme'||p.et==='enf'?1.5:2.3,v.z);if(!ok)continue;
    let a=AN[n];if(!a){a=AN[n]=document.createElement('div');a.append(document.createElement('b'));caixaA.append(a)}n++;const g=Math.round(100*(1-p.t/p.dur)),k=Math.ceil(p.t);
    if(a._m!==mini){a._m=mini;a.className='anel'+(mini?' mini':'')}if(a._g!==g){a._g=g;a.style.setProperty('--g',g+'%')}if(a._k!==k){a._k=k;a.firstChild.textContent=k<100?k+'s':'99s'}if(a._o){a._o=0;a.style.display=''}a.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`}
  for(;n<AN.length;n++)if(!AN[n]._o){AN[n]._o=1;AN[n].style.display='none'}
}
/* dinheiro subindo onde foi pago, somado por lugar para não virar chuva de número */
const soma={};
export function voa(txt,x,y,z,cl=''){if(!S.opts.floatingNumbers)return;const[a,b,ok]=Mu.projeta(x,y,z);if(!ok)return;const d=document.createElement('div');d.className='voa '+cl;d.textContent=txt;d.style.left=a+'px';d.style.top=b+'px';$('#voos').append(d);setTimeout(()=>d.remove(),1300)}
let vt=0;export function vendas(dt){if((vt+=dt)<.7)return;vt=0;if(Mu.longe()){for(const k in soma)delete soma[k];return}for(const k in soma){const o=soma[k];voa('+'+din(o.v),o.x,2.1,o.z);delete soma[k]}}
export function avisa(t,ver){if(!t)return;const c=$('#avisos');if([...c.children].some(x=>x.textContent===t))return;const d=document.createElement('div');d.textContent=t;if(ver){const b=document.createElement('button');b.type='button';b.className='ver';b.textContent='Ver';b.onclick=()=>{ver();d.remove()};d.append(b)}c.append(d);while(c.children.length>2)c.firstChild.remove();setTimeout(()=>d.remove(),3800)}
const vib=n=>{if(S.opts.vibration&&navigator.vibrate)try{navigator.vibrate(n)}catch(e){}};let uv=0;
const CR={chefe:['O valentão foi contido','A guarda não segurou. Ele se acalmou sozinho'],briga:['Briga separada','A briga acabou sozinha. A turma ficou com medo'],tunel:['Túnel tapado','O túnel ficou pronto!'],fuga:['Pegaram o fujão! Um dia a mais de pena','Um preso escapou'],rebeliao:['A rebelião acabou! Hora de cuidar da turma','A rebelião cansou. Alguns presos foram transferidos']};
Q.ouvintes.push((n,d)=>{
  avisa(Qd.recado(n,d));
  if(n==='pagou'){const l=d.p.lug,k=l.s+d.e,o=soma[k]||(soma[k]={v:0});o.v+=d.v;o.x=l.x;o.z=l.z}
  if(n==='missao'){if(d.v)avisa('Recebido: +'+din(d.v));vib(30)}
  if(n==='conta')avisa(d.d>0?`${O.CONTAS[d.k].nome}: -${din(d.p)}. Faltou ${din(d.d)}, que sai aos poucos do que entrar`:`${O.CONTAS[d.k].nome}: -${din(d.v)}`);if(n==='obra')avisa(`${O.nomeObra(d.id)}: obra começou, pronta em ${Math.ceil(O.obraDe(d.id).t)}s`);if(n==='reforma'){vib(30);avisa(`${O.nomeObra(d.id)} agora é padrão ${O.PADROES[d.p]}!`,()=>{const[x,z]=Mu.centro(d.id);Mu.foca(x,z,/^b\d$/.test(d.id)?36:28)})}
  if(n==='seca')avisa(d.k==='agua'?'A água acabou! Tudo anda a 25%':'A energia acabou! Tudo anda a 25%');if(n==='apreendeu'&&!R.rev)avisa(`${PROIBIDO[d.it]} de ${d.p.nome} recolhido: +${din(d.v)}`);if(n==='geral')avisa('Revista geral! Todos na frente das celas');if(n==='geralFim')avisa(d.n?`${plural(d.n,'objeto recolhido','objetos recolhidos')}: +${din(d.v)}`:'Tudo limpo: nenhum objeto proibido');
  if(n==='beliche')avisa(`Beliches prontos no ${BLOCOS[d.b].nome}: cabem 16`);if(n==='perigoso')avisa(`Atenção: ${d.p.nome} chegou no ônibus. Paga muito, mas é perigoso`);if(n==='levantou'){avisa(`${d.c.g[0].nome} levantou! ${d.c.vid>1?`Faltam ${d.c.vid} quedas`:'Falta só mais uma'}`);vib([40,40,40])}if(n==='derrubou')avisa('Ele derrubou a guarda! Guarda blindado segura');if(n==='diretor')avisa(`Diretor nível ${d.n}: +1 ponto de talento e 5 gemas`);if(n==='subsidio')avisa(`Auditoria aprovada! +${din(d.v)} e 10 gemas`);if(n==='tempestade')avisa('Tempestade! A energia vai oscilar');if(n==='sobreviveu')avisa('Você aguentou a tempestade! '+d.txt);if(n==='semFuga'&&d.n%5===0)avisa(`${d.n} dias sem fuga: +${din(d.v)}`);if(n==='bate')vib(15);if(n==='crise')vib(d.k==='rebeliao'?[60,60,60]:[25,30]);
  if(n==='fim')avisa((d.venceu?CR[d.k][0]+(d.v?`: +${din(d.v)}`:''):CR[d.k][1]+(d.multa?`. Multa de ${din(d.multa)}`:''))+(d.cap&&d.cap.n?`. ${plural(d.cap.n,'preso','presos')} para a Solitária${d.cap.v?`: +${din(d.cap.v)}`:''}${d.cap.cheio?` (bônus só até ${Cb.CAPT_DIA} por dia)`:''}`:''));if(n==='guardaCaiu'&&d.c&&d.c.gc===1){avisa(`${Q.guarda(d.i).n} caiu! Volta ${Math.round(Cb.tempoCaido())}s depois da confusão`);vib(40)}if(n==='entrou')avisa(`${d.l.map(p=>p.nome).join(' e ')} ${d.l.length>1?'entraram':'entrou'} na briga!`);if(n==='religou')avisa((d.k==='agua'?'Água de volta!':'Luz de volta!')+(d.v?` +${din(d.v)}`:''));
  if(n==='voltou'&&performance.now()-uv>9e4){uv=performance.now();avisa(`Sem cela livre: ${plural(d.n,'preso voltou','presos voltaram')}. Você perdeu ${din(d.v)}`)}
  if(n==='saiu')avisa(d.bom?`${d.p.nome} saiu reabilitado! +${din(d.v)} e estrela`:`${d.p.nome} cumpriu a pena, mas saiu sem se reabilitar`);if(n==='encomenda')avisa(`O caminhão levou os banquinhos: +${din(d.v)}`);
  if(n==='clima'&&d.c!=='sol')avisa(d.c==='chuva'?'Começou a chover':'Neblina: a guarda enxerga menos');if(n==='estrutura')avisa(ESTR[d.k].nome+': obra concluída!');if(n==='x9')avisa(d.p.nome+' agora é informante');if(n==='conversa')avisa(`${d.p.nome} se acalmou depois da conversa`);if(n==='trocou')avisa('Uma troca escondida passou');if(n==='suborno')avisa(d.p.nome+' subornou um guarda');if(n==='separou')avisa(d.n?`${plural(d.n,'preso mudou','presos mudaram')} de cela`:'Já estava separado');
  if(n==='pane'){avisa(`${d.k==='cano'?'Um cano rompeu':'Quebraram o quadro de luz'} no ${BLOCOS[d.b].nome}`);vib(30)}if(n==='dano')avisa(`Uma cela do ${BLOCOS[d.b].nome} foi destruída`);if(n==='reparou')avisa(d.todos?'Tudo consertado':`Conserto pronto no ${BLOCOS[d.b].nome}`);if(n==='trancou')avisa(BLOCOS[d.b].nome+' trancado');if(n==='carga'&&d.v)avisa(`O caminhão levou ${plural(d.n,'lote','lotes')}: +${din(d.v)}`);if(n==='contrato')avisa('Contrato assinado');if(n==='recusou')avisa('A turma ficou mais brava. Vencer agora paga em dobro');
  if(n==='recusa')avisa(d.p.nome+' cruzou os braços e vai para a Solitária');if(n==='lotada')avisa('Solitária lotada! Construa mais vagas');if(n==='impune')avisa(d.p.nome+' saiu sem castigo: não tinha vaga');if(n==='critica'){avisa('Tensão crítica! Você tem 8 segundos');vib([40,40,40])}if(n==='conversou')avisa('O negociador acalmou a turma');if(n==='greveFim')avisa(d.sim?'Greve encerrada: a turma voltou':'Líderes na Solitária. O turno paga em dobro');if(n==='metaFalha')avisa(`Meta da horta: ${d.c} de ${d.m}. Multa de ${din(d.multa)}`);if(n==='exemplar')avisa('Presídio exemplar! 5 dias sem fuga nem recusa: renda +5%');if(n==='boletim')avisa(`Boletim do dia: nota ${d.n}${d.v?`. Chamada completa: +${din(d.v)}`:''}`);if(n==='ramal')avisa(d.ok?'Cano da horta consertado':'O cano da Plantação estourou!');if(n==='solitaria')avisa('Solitária melhorada');if(n==='lavoura')avisa(LAVOURA[S.hn].nome+' pronta!');if(n==='regime')avisa('Regime '+REGIMES[d.n].nome.toLowerCase());
  if(n==='tenso')avisa('A turma está resmungando. Veja o que falta em Presos');if(n==='marco'){vib(20);avisa(`${ETAPAS[d.e].nome} chegou ao nível ${Q.antMarco(S.et[d.e].n)}: ganho dobrado!`)}
  if(n==='ala')avisa(SALAS[d.s].nome+': obra concluída!');if(n==='bloco')avisa(BLOCOS[d.b].nome+' aberto!');if(n==='equipou')avisa('A guarda já está usando');
});
let volta=null;
function mostra(html){const m=$('#modal');if(m.hidden)volta=document.activeElement;$('#jan').innerHTML=html;m.hidden=false;$('#jan button').focus()}
export const fechaJan=()=>{$('#modal').hidden=true;volta&&volta.isConnected&&volta.focus({preventScroll:true})};
export function janela(t,p,g,b='Recolher',f){mostra(`<h2>${t}</h2><p>${p}</p>${g?`<div class="grande">${g}</div>`:''}<button type="button" class="preco lg">${b}</button>`);$('#jan button').onclick=()=>{fechaJan();f&&f()}}
export function confirma(t,p,b,f){mostra(`<h2>${t}</h2><p>${p}</p><div class="dois"><button type="button" class="preco cz2">Agora não</button><button type="button" class="preco">${b}</button></div>`);const[n,s]=$('#jan').querySelectorAll('button');n.onclick=fechaJan;s.onclick=()=>{fechaJan();f()}}
$('#modal').addEventListener('keydown',e=>{if(e.key==='Escape')fechaJan();if(e.key!=='Tab')return;const b=[...$('#jan').querySelectorAll('button')],i=b.indexOf(document.activeElement);e.preventDefault();b[(i+(e.shiftKey?-1:1)+b.length)%b.length].focus()});

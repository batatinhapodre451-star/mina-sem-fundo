/* Telas da rotina e das estruturas: quadro de horários, relógio do topo e painel de cada estrutura. As peças de tela chegam em H. */
import*as Tu from'./turnos.js';import*as Es from'./estruturas.js';
import*as Q from'./regras.js';import{S,R,din}from'./regras.js';
import{BLOCOS,FASES,PERIODO,periodo}from'./dados.js';import{ico}from'./icones.js';
export const IC={plantio:'pilha',banho:'gota',comida:'comida',jantar:'comida',trabalho:'chave',sol:'sol',folga:'sol',visita:'equipe',dormir:'lua'};
const COR={plantio:'#4f7a2a',banho:'#1f87a8',comida:'#c2501f',jantar:'#c2501f',trabalho:'#6d5030',sol:'#a86a00',folga:'#a86a00',visita:'#b0426f',dormir:'#3a4a86'};
const NM={plantio:'Plantação',banho:'Banho',comida:'Refeição',trabalho:'Trabalho',sol:'Banho de sol',visita:'Visita',dormir:'Cela'};
/* relógio do topo: com o quadro valendo, um ícone por lugar e quantos blocos estão nele */
export function relogio(){
  const f=FASES[R.f],h=Tu.relogioTxt(Math.floor(Q.hora()*6+1e-6)/6);
  if(!Tu.porTurno()||f.id==='dormir')return{k:f.id+Tu.porTurno(),html:`${ico(IC[f.id])}<b>${f.nome}</b><span></span><i></i>`,t:`${PERIODO[periodo(f.id)]} ${h}`};
  const n=new Map();for(const b of Tu.blocosOn_()){const i=Tu.faseBloco(b).id,k=i==='jantar'?'comida':i;n.set(k,(n.get(k)||0)+1)}
  return{k:'q'+[...n].join(),html:`<span></span><em>${[...n].map(([k,v])=>`<u title="${v} em ${NM[k]||'Folga'}">${ico(IC[k])}${v}</u>`).join('')}</em><i></i>`,t:h};
}
const agora=b=>{const q=Tu.quadro(),l=q.linhas.find(x=>x.b===b),i=q.agora,p=l&&l.f[i+1];return l?{a:l.f[i].nome,p:p&&p.nome,h:p&&Tu.relogioTxt(q.horas[i+1])}:null};
/* linha do painel do bloco: onde a turma está e para onde vai */
export const doBloco=(b,H)=>{const x=agora(b);return x?H.lin(`Agora: ${x.a}`,x.p?`Depois: ${x.p}, às ${x.h}`:'Amanhã o dia recomeça às 06:00',H.bt('ir:quadro','Horários',true,'cz2'),'',H.ic(IC[Tu.faseBloco(b).id],COR[Tu.faseBloco(b).id])):''};
export function telaQuadro(H){
  const q=Tu.quadro(),v=Tu.porTurno(),mais=S.bl[1].on;
  let h=`<p class="sub">${v?'Cada bloco sai numa hora diferente, para ninguém se amontoar. No máximo dois blocos comem juntos.':mais?'<b>O quadro por blocos começa no próximo amanhecer.</b> Hoje todos ainda andam juntos.':'Com um bloco só, todos andam juntos. Quando o Bloco B abrir, cada bloco ganha o próprio horário.'}</p>`;
  h+=`<div class="quadro" style="--n:${q.horas.length}"><table><thead><tr><th><span class="sr">Bloco</span></th>${q.horas.map((x,i)=>`<th${i===q.agora?' class="ja"':''}>${Tu.relogioTxt(x)}</th>`).join('')}</tr></thead><tbody>${q.linhas.map(l=>`<tr><th style="--c:${BLOCOS[l.b].cor}">${v||mais?BLOCOS[l.b].nome.slice(-1):'Todos'}</th>${l.f.map((f,i)=>`<td class="${i===q.agora?'ja':''}" style="--c:${COR[f.id]}" title="${f.nome}">${ico(IC[f.id])}<span class="sr">${f.nome}</span></td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const ids=[...new Set(q.linhas.flatMap(l=>l.f.map(f=>f.id==='jantar'?'comida':f.id)))];
  h+=`<div class="tags leg">${ids.map(k=>`<span style="--c:${COR[k]}"><i></i>${ico(IC[k])}${NM[k]||'Folga'}</span>`).join('')}</div>`;
  h+='<h3>Agora</h3>'+q.linhas.map(l=>{const x=agora(l.b);return H.lin(BLOCOS[l.b].nome,`<b>${x.a}</b>${x.p?`. Depois, ${x.p} às ${x.h}`:'. O dia recomeça às 06:00'}`,H.bt('ir:b'+l.b,'Ver',true,'cz2'),'',H.ic(IC[l.f[q.agora].id],BLOCOS[l.b].cor))}).join('');
  if(v)h+='<p class="sub">Como a mesma sala agora atende um bloco de cada vez, várias vezes por dia, cada atendimento paga menos. No total do dia, a sala rende o mesmo de antes ou até 15% a mais.</p>';return h;
}

/* ---------- painel das estruturas ---------- */
const PAINEL={
  cantina(H){return'<h3>Preço do lanche</h3>'+Es.PRECO.map((p,i)=>H.lin(p.nome,p.txt,S.es.pc===i?H.ok('Em uso'):H.bt('es_pc:'+i,'Usar',true,i>1?'vm':'az'),'',H.ic('moeda',['#1f8a50','#1f74b8','#c8364e'][i]))).join('')+'<p class="sub">Atende no turno de Visita: primeiro quem ficou sem vaga, depois quem sai da visita ou da leitura com tempo sobrando.</p>'},
  recicla(H){const f=Es.fracao(),v=Es.contaDia(),u=S.es.uso;return`<div class="med"><b>Lixo do dia</b><span>${H.pct(f)}</span>${H.barra(f,'bom')}<small>${S.es.lx} de ${Es.cheiaDe()} refeições recicladas. Recomeça às 12:00.</small></div>`+
    H.lin('Abater da conta',`Tira até ${H.pct(Es.ABATER)} da conta de água e energia das 12:00. Agora: ${din(S.cta.a*Es.ABATER*(u?0:f))}`,u===0?H.ok('Em uso'):H.bt('es_us:0','Usar',true,'az'),'',H.ic('gota','#1f74b8'))+
    H.lin('Vender energia',`Paga na hora ${din(Es.porRef())} por refeição, até ${din(v*Es.ABATER*Es.VENDER)} por dia. É 60% do que abateria.`,u===1?H.ok('Em uso'):H.bt('es_us:1','Usar',true,'az'),'',H.ic('moeda','#1f8a50'))+'<p class="sub">Trocar esvazia a usina: o lixo de hoje não rende duas vezes.</p>'},
  cameras(H){const c=S.es.cam,t=S.es.ct;return`<div class="med ${c<0||t>0?'falta':''}"><b>${c<0?'Nenhum bloco nas telas':t>0?`Virando para o ${BLOCOS[c].nome}`:`Vigiando o ${BLOCOS[c].nome}`}</b><span>${t>0?H.tempo(t):''}</span><small>Briga, túnel ou fuga desse bloco avisa ${Es.ANTES}s antes. O toque resolve sem luta, por metade do prêmio e sem bônus de captura.</small></div><h3>Bloco vigiado</h3>`+
    Tu.blocosOn_().map(b=>H.lin(BLOCOS[b].nome,H.plural(S.presos.filter(p=>p.cela>>3===b).length,'preso','presos'),c===b?H.ok(t>0?'Virando':'Nas telas'):H.bt('es_cm:'+b,t>0?H.tempo(t):'Vigiar',!(t>0),'az'),'',H.ic('radar',BLOCOS[b].cor))).join('')+(c<0?'':`<p class="sub">Trocar de bloco deixa a central ${Es.VIRAR}s sem ver nada.</p>`)},
  escola(H){const l=Es.alunos(),c=Es.candidatos(),x=Es.contaCurso(),fo=S.presos.filter(Es.formado).length;
    let h=`<div class="med"><b>${l.length} de ${Es.CARTEIRAS} carteiras</b><span>${H.plural(fo,'formado','formados')}</span>${H.barra(l.length/Es.CARTEIRAS,'bom')}<small>Uma aula por dia, no turno de Trabalho. ${Es.AULAS} aulas formam. Cada aluno deixa de ganhar cerca de ${din(x.custo)} no curso e rende ${din(x.volta)} a mais se sair reabilitado.</small></div>`;
    if(l.length)h+='<h3>Na turma</h3>'+l.map(p=>H.lin(p.nome,`${p.aul||0} de ${Es.AULAS} aulas. Reabilitação ${Math.floor(p.reab)}%. Pena: ${H.plural(p.pena,'dia','dias')}`,H.bt('es_tr:'+p.id,'Tirar',true,'cz2'),'',H.rosto(p))).join('');
    if(l.length<Es.CARTEIRAS)h+='<h3>Quem pode entrar</h3>'+(c.length?H.bt('es_mm:','Matricular os mais reabilitados',true,'lg')+c.slice(0,8).map(p=>H.lin(p.nome,`Reabilitação ${Math.floor(p.reab)}%. Pena: ${H.plural(p.pena,'dia','dias')}`,H.bt('es_ma:'+p.id,'Matricular',true,'az'),'',H.rosto(p))).join(''):'<p class="sub">Ninguém agora: precisa ter dias de pena para terminar as aulas.</p>');return h},
  espera(H){const n=S.es.fila;return`<div class="med"><b>${n?H.plural(n,'pessoa esperando','pessoas esperando'):'Bancos livres'}</b><span>${n} de ${Es.BANCOS}</span>${H.barra(n/Es.BANCOS)}<small>Assim que uma cama vaga, a próxima pessoa entra para a revista. Quem espera ainda não paga nada.</small></div>`+(Q.livres()<1&&Q.podeCela()?H.lin('Mais uma cela','Para chamar quem está esperando',H.compra('c:',Q.custoCela()),'',H.ic('cela')):'')}};
export const temPainel=s=>!!PAINEL[s];
export const painel=(s,H)=>PAINEL[s](H);
/* linha no painel do preso */
export const doPreso=(p,H)=>!S.ob.escola||p.ck?'':Es.formado(p)?H.lin('Formado na Escola técnica','Se sair reabilitado, rende 2,5 vezes mais',H.ok('Pronto'),'',H.ic('livro','#c2611a')):p.esc?H.lin('Na Escola técnica',`${p.aul||0} de ${Es.AULAS} aulas`,H.bt('es_tr:'+p.id,'Tirar',true,'cz2'),'',H.ic('livro','#c2611a')):Es.podeEst(p)?H.lin('Escola técnica',`${Es.AULAS} aulas no lugar do Trabalho. ${Es.alunos().length} de ${Es.CARTEIRAS} carteiras ocupadas`,H.bt('es_ma:'+p.id,'Matricular',Es.alunos().length<Es.CARTEIRAS,'az'),'',H.ic('livro','#c2611a')):'';
export function acao(c,v){
  const p=S.presos.find(p=>p.id===+v);
  return c==='es_pc'?Es.poePreco(+v):c==='es_us'?Es.poeUso(+v):c==='es_cm'?Es.vigia(+v):c==='es_mm'?Es.matriculaMelhores():p&&(c==='es_ma'?Es.matricula(p):c==='es_tr'&&Es.tranca(p));
}
/* recados na tela */
export function recado(n,d){
  if(n==='bloco'&&!Tu.porTurno())return'Amanhã cada bloco começa a sair no seu próprio horário';if(n==='quadro')return Tu.porTurno()?'Quadro novo: cada bloco no seu horário. Toque no relógio para ver':'';
  if(n==='abateu')return`A usina tirou ${din(d.v)} da conta`;if(n==='camera')return`Câmera: ${{briga:'briga',tunel:'túnel',fuga:'fuga'}[d.k]} se armando no ${BLOCOS[S.es.cam].nome}`;if(n==='camOk')return`Resolvido sem luta: +${din(d.v)}`;
  if(n==='formou')return`${d.p.nome} se formou na Escola técnica`;if(n==='espera'&&d.n===1)return'Sem cela livre: a pessoa ficou na Sala de espera';if(n==='vigia')return`Câmeras no ${BLOCOS[d.b].nome}`;return'';
}

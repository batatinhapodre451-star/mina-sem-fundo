/* Diário do Xilindró: uma edição por dia de prisão, com o que houve e para onde foi o dinheiro. */
import*as Q from'./regras.js';import{S,R,din,fmt}from'./regras.js';import*as O from'./obras.js';import{ETAPAS,SALAS,BLOCOS,PROIBIDO,ESTR}from'./dados.js';import{LOJAS}from'./egressos.js';import{ico}from'./icones.js';
/* t: tipo do fato. p: peso, do mais forte para o mais fraco. ic: ícone. l: manchetes, com o fato em f */
export const MAN=[
  {t:'fuga',p:95,ic:'fuga',l:[f=>`${f.n} sai sem se despedir e deixa a cama arrumada`,f=>`Procura-se: ${f.n}, visto correndo e de chinelo`,f=>`${f.n} confunde portão com saída e acerta`,f=>`Guarda jura que só piscou: ${f.n} fugiu`]},
  {t:'chefeP',p:94,ic:'alerta',l:[f=>`${f.n} vence a queda de braço contra a guarda inteira`,f=>`Dia de ${f.n}: a guarda pede gelo e um banco`,f=>`${f.n} bagunça tudo e ainda reclama do barulho`]},
  {t:'chefe',p:93,ic:'escudo',l:[f=>`${f.n} foi ao chão, e a guarda foi tomar água`,f=>`Guarda segura ${f.n} e pede aumento`,f=>`${f.n} se revolta, cai e pede desculpa ao piso`]},
  {t:'rebP',p:92,ic:'alerta',l:[()=>'Rebelião só acaba quando a turma cansa',()=>'Prisão vira do avesso e a vassoura pede férias',()=>'Rebelião termina com plateia e sem vencedor']},
  {t:'reb',p:91,ic:'escudo',l:[()=>'Rebelião acaba e todos fingem que era ensaio',()=>'Guarda apaga o fogo antes do jantar esfriar',()=>'Turma desiste da rebelião e pergunta do lanche']},
  {t:'loja',p:88,ic:'loja',l:[f=>f.v>1?`${f.k} de ${f.n} cresce e já fala em filial`:`${f.n} abre ${f.k} e o primeiro cliente é a guarda`,f=>f.v>1?`Obra na rua: ${f.k} de ${f.n} está maior`:`De preso a patrão: ${f.n} inaugura ${f.k}`,f=>f.v>1?`${f.n} reforma ${f.k} e capricha na placa`:`${f.k} de ${f.n} abre as portas sem grade nenhuma`]},
  {t:'reforma',p:84,ic:'chave',l:[f=>`${f.n} fica de cara nova e ninguém quer pisar`,f=>`Obra entregue: ${f.n} agora é padrão ${f.q}`,f=>`${f.n} reabre com cheiro de tinta e orgulho`,f=>`Pedreiro some, mas ${f.n} fica pronto`]},
  {t:'obra',p:82,ic:'forja',l:[f=>`${f.n}: obra pronta e fila na porta`,f=>`Prisão cresce e ganha ${f.n}`,f=>`${f.n} é a novidade. Fita cortada com tesoura sem ponta`]},
  {t:'greve',p:78,ic:'bracos',l:[()=>'Enxadas cruzam os braços na Plantação',()=>'Greve na horta: até a alface parou',()=>'Turma da horta descobre a palavra greve']},
  {t:'captura',p:74,ic:'cela',l:[f=>`${f.n} tenta fugir e volta de carona com a guarda`,f=>`Fuga de ${f.n} termina no abraço do guarda`,f=>`${f.n} testou o muro. O muro ganhou`,f=>`Corrida do dia: guarda em primeiro, ${f.n} em segundo`]},
  {t:'formou',p:70,ic:'livro',l:[f=>`${f.n} se forma e pede para usar o capelo no banho`,f=>`Diploma na mão: ${f.n} termina a Escola técnica`,f=>`${f.n} aprende um ofício e ensina o professor a sambar`]},
  {t:'solto',p:60,ic:'estrela',l:[f=>`${f.n} sai de cabeça erguida e com a ficha em dia`,f=>`Pena cumprida: ${f.n} troca a cela pela rua`,f=>`${f.n} é solto. Motivo antigo: "${f.c}"`,f=>`Família faz festa: ${f.n} voltou para casa`,f=>`${f.n} se despede de todos, até do cadeado`,f=>`Reabilitado, ${f.n} promete voltar só de visita`,f=>`${f.n} devolve o uniforme passado e dobrado`]},
  {t:'tunel',p:52,ic:'pilha',l:[()=>'Túnel tapado: era fundo, mas não tinha saída',()=>'Escavação cancelada por falta de licença',()=>'Guarda tapa buraco e reclama da poeira']},
  {t:'luz',p:48,ic:'motor',l:[()=>'Apagão: a lanterna apareceu, a pilha não',()=>'Gerador tira um cochilo no meio do expediente',()=>'Faltou luz e sobrou história de terror']},
  {t:'agua',p:47,ic:'gota',l:[()=>'Cano estoura e o corredor vira piscina',()=>'Cano estourado: banho grátis no lugar errado',()=>'Encanador vira herói da vez']},
  {t:'apre',p:42,ic:'lupa',l:[f=>`${f.i} de ${f.n} vai para a gaveta da guarda`,f=>`${f.n} jura que o objeto era decoração. ${f.i}, no caso`,f=>`Revista encontra o que ${f.n} "nem sabia que tinha"`,f=>`${f.i} recolhido. ${f.n} diz que estava guardando para um amigo`,f=>`Faro fino: guarda acha objeto escondido por ${f.n}`]},
  {t:'briga',p:36,ic:'bracos',l:[f=>`Briga de ${f.n} acaba em aperto de mão obrigatório`,f=>`${f.n} arruma confusão e a guarda desarruma`,()=>'Briga separada: ninguém lembra como começou']},
  {t:'calmo',p:20,ic:'sol',l:[()=>'Nenhuma confusão, e o repórter foi para casa cedo',()=>'Dia tão calmo que deu para ouvir o relógio',()=>'Paz no pátio: até a bola ficou quieta',()=>'Guarda termina a palavra cruzada pela primeira vez',()=>'Silêncio suspeito era só silêncio mesmo']},
  /* sempre verdade: só números do dia */
  {t:'dia',p:5,ic:'lista',l:[f=>`${f.p} no presídio e feijão para todos`,f=>`Diretor faz as contas do dia ${f.d}`,f=>`Mais um dia no Xilindró: o número ${f.d}`,f=>`Chamada do dia: ${f.p} na lista`,f=>`Dia ${f.d} termina, e o cadeado agradece`,()=>'Colchão continua sendo assunto na cela',f=>`${f.a} no dia, sem pedir senha`,()=>'Sirene toca na hora certa e ninguém agradece',()=>'Feijão do dia divide opiniões',()=>'Previsão: amanhã tem banho de novo']}];
let ini=0;for(const m of MAN){m.i=ini;ini+=m.l.length}
export const TOTAL=ini;export const novoJn=()=>({e:null,u:[]});
/* o que juntou desde que o dia abriu */
let D=null;const abre=parc=>{D={S,din:S.din,total:S.total,renda:R.renda,parc,ct:0,at:0,ganho:{},f:{}}},fato=(t,x={})=>{D.f[t]=x};
/* chamado uma vez, por quem liga o jogo */
export const ligar=()=>Q.ouvintes.push((n,d)=>{
  if(!D||D.S!==S)abre(S.dias||S.foi>5?1:0);
  if(n==='caixa')D.ct+=d.v;else if(n==='pagou'){D.at++;D.ganho[d.e]=(D.ganho[d.e]||0)+d.v}
  else if(n==='fim'){const p=d.c.g[0].nome;D.mal=1;if(d.k==='fuga')fato(d.venceu?'captura':'fuga',{n:p});else if(d.k==='chefe')fato(d.venceu?'chefe':'chefeP',{n:p});else if(d.k==='rebeliao')fato(d.venceu?'reb':'rebP');else if(d.venceu)fato(d.k,{n:p})}
  else if(n==='crise')D.mal=1;else if(n==='loja')fato('loja',{n:d.d,k:LOJAS[d.k].nome,v:d.n});else if(n==='reforma')fato('reforma',{n:O.nomeObra(d.id),q:O.PADROES[d.p]});
  else if(n==='ala')fato('obra',{n:SALAS[d.s].nome});else if(n==='bloco')fato('obra',{n:BLOCOS[d.b].nome});else if(n==='estrutura'&&ESTR[d.k])fato('obra',{n:ESTR[d.k].nome});
  else if(n==='greve'){D.mal=1;fato('greve')}else if(n==='formou')fato('formou',{n:d.p.nome});else if(n==='saiu'&&d.bom)fato('solto',{n:d.p.nome,c:d.p.crime});else if(n==='falha'){D.mal=1;fato(d.k)}
  else if(n==='apreendeu')fato('apre',{n:d.p.nome,i:PROIBIDO[d.it]});else if(['recusa','tenso','pane','dano','critica'].includes(n))D.mal=1;
  else if(n==='diaNovo'){fecha();abre(0)}
});
const conta=(n,a,b)=>`${fmt(n)} ${n===1?a:b}`;
function fecha(){
  const J=S.jn;if(!D.mal&&!D.parc)fato('calmo');fato('dia',{d:S.dias,p:conta(S.presos.length,'preso','presos'),a:conta(D.at,'atendimento','atendimentos')});
  let m=null;for(const q of MAN){if(!D.f[q.t])continue;const l=q.l.map((_,i)=>q.i+i).filter(i=>!J.u.includes(i));if(!l.length)continue;m={q,i:l[Math.random()*l.length|0]};break}
  J.u=[...J.u,m.i].slice(-8);
  const en=S.total-D.total,dd=S.din-D.din,sala=Object.entries(D.ganho).sort((a,b)=>b[1]-a[1])[0];
  J.e={d:S.dias,m:m.q.l[m.i-m.q.i](D.f[m.q.t]).slice(0,120),i:m.i,en,ct:D.ct,iv:Math.max(0,en-D.ct-dd),din:S.din,dd,r0:D.renda,r1:R.renda,s:sala?sala[0]:'',sv:sala?sala[1]:0,pa:D.parc?1:0,n:1};
}
export const nova=()=>!!(S.jn.e&&S.jn.e.n),leu=()=>{if(S.jn.e)S.jn.e.n=0};
/* por que o caixa subiu ou desceu, em uma frase */
export function porque(e){
  if(e.dd>=0)return e.iv>0&&e.r1>e.r0*1.01&&e.r0>0?`O caixa cresceu ${din(e.dd)}, e a renda subiu ${fmt(Math.round((e.r1/e.r0-1)*100))}%.`:`O caixa cresceu ${din(e.dd)}.`;
  if(e.iv<=0||e.ct>e.en)return'O caixa baixou por causa das contas.';
  const r=e.r0>0&&e.r1>e.r0*1.01?` A renda subiu ${fmt(Math.round((e.r1/e.r0-1)*100))}%.`:' Não é perda: virou melhoria na prisão.';
  return(e.iv>e.en?'O caixa baixou porque você investiu mais do que entrou.':'O caixa baixou porque investimentos e contas, juntos, passaram do que entrou.')+r;
}
/* próximo passo: o que trava primeiro, depois a compra que se paga mais rápido */
let pq=null,pt=0;const tempoT=s=>s<60?'menos de 1 min':s<3600?Math.round(s/60)+' min':s<172800?Math.round(s/3600)+' h':'mais de 2 dias';
export function passo(){const a=performance.now();if(pq&&pq.S===S&&a-pt<3000)return pq.t;pt=a;pq={S,t:calcula()};return pq.t}
function calcula(){
  const l=Q.compras(),junta=c=>S.din>=c?'':` Falta juntar ${din(c-S.din)}.`;
  if(Q.podeCela()&&Q.livres()<1)return`Construa mais uma cela: o ônibus chega e não acha lugar.${junta(Q.custoCela())}`;
  for(const[k,t]of[['agua',"Aumente a caixa d'água: a água não dá conta."],['luz','Aumente o gerador: a energia não dá conta.']])if(!R.falha&&Q.ef(k)<.95)return t+junta(Q.custoForca(k));
  const o=l.filter(x=>x.ref&&S.din>=x.c)[0];if(o)return`Reforme: ${O.nomeObra(o.id)}. O dinheiro já dá.`;
  let m=null;for(const e in S.et){const t=Q.retorno(e,1);if(Number.isFinite(t)&&(!m||t<m.t))m={e,t}}
  if(!m){const x=l.filter(x=>!x.novo).sort((a,b)=>a.c-b.c)[0];return x?`Junte ${din(x.c)} para a próxima melhoria.`:'Está tudo no máximo por aqui.'}
  return`Suba ${ETAPAS[m.e].nome} para o nível ${S.et[m.e].n+1}: se paga em ${tempoT(m.t)}.${junta(Q.custoEtapa(m.e))}`;
}
/* ---------- telas ---------- */
const cab=t=>`<span class="jn-c"><b>Diário do Xilindró</b><small>${t}</small></span>`,li=(a,b,c='',s='')=>`<span class="jn-l ${c}"><span>${a}${s?`<small>${s}</small>`:''}</span><b>${b}</b></span>`,rod=()=>`<span class="jn-p">${ico('seta')}<span><b>Próximo passo</b>${passo()}</span></span>`;
export function telaJornal(){
  const e=S.jn.e;if(!e)return'<p class="sub">A primeira edição sai quando o dia terminar, às 06:00. Ela conta o que aconteceu e para onde foi o dinheiro.</p>';leu();
  return`<div class="jornal">${cab(`Dia ${e.d}${e.pa?', desde que você abriu o jogo':''}`)}<span class="jn-m">${ico((MAN.filter(m=>m.i<=e.i).pop()||MAN[0]).ic)}<b>${e.m}</b></span><span class="jn-h">Para onde foi o dinheiro</span>`+
  li('Entrou',din(e.en),'mais')+li('Você investiu',din(e.iv),'','em melhorias e consertos')+li('Contas',din(e.ct),'','água e energia às 12:00, salários à 0:00, e multas')+li('Sobrou no caixa',din(e.din),'fim')+`<span class="jn-q">${porque(e)}</span>`+
  (ETAPAS[e.s]||e.s==='cela'?li('Melhor do dia',din(e.sv),'',e.s==='cela'?'Diária das celas':ETAPAS[e.s].nome):'')+rod()+'</div>';
}
export const linha=H=>H.lin('Diário do Xilindró',S.jn.e?`Edição do dia ${S.jn.e.d}: ${S.jn.e.m}`:'A primeira edição sai às 06:00',`<span class="jn-b">${nova()?'<i class="jn-n">Novo</i>':''}${H.bt('ir:jornal','Ler',true,'az')}</span>`,'',H.ic('jornal','#1b2a4a'));
/* a mesma capa quando a pessoa volta ao jogo */
export const capaVolta=(tempo,max,v,obras)=>`<span class="jornal">${cab('Enquanto você esteve fora')}<span class="jn-m">${ico('lua')}<b>A equipe cuidou de tudo por ${tempo}</b></span>${li('Rendeu',din(v),'fim',max?`A prisão rende por até ${max} com o jogo fechado`:'')}${obras.length?li('Obra pronta',obras.map(O.nomeObra).join(', ')):''}${rod()}</span>`;
/* ---------- save ---------- */
export function leSave(b,o,{ob,num,int,txt}){
  const j=ob(o.jn),e=ob(j.e);b.jn=novoJn();b.jn.u=(Array.isArray(j.u)?j.u:[]).filter(i=>Number.isInteger(i)&&i>=0&&i<TOTAL).slice(-8);const m=typeof e.m==='string'?e.m.slice(0,120).replace(/[<>&]/g,''):'';if(!m)return;
  b.jn.e={d:int(e.d,1,0,1e9),m,i:int(e.i,0,0,TOTAL-1),s:e.s==='cela'||typeof e.s==='string'&&Object.hasOwn(ETAPAS,e.s)?e.s:'',pa:e.pa?1:0,n:e.n?1:0};for(const k of['en','ct','iv','din','r0','r1','sv'])b.jn.e[k]=num(e[k],0);b.jn.e.dd=num(e.dd,0,-1e300);
}

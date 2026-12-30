/* Estruturas da 3.3.0: Sala de espera, Cantina, Usina de reciclagem, Central de câmeras e Escola técnica. Só regras: sem tela e sem 3D.
   Tudo que muda aqui fica em S.es e, no preso, em esc (matriculado) e aul (aulas feitas). */
import{S,R,comeca,aviso,premio,ganha,conta,tem,dia,rnd,lim,bemGeral,larga,rumo,vaiPara,livres,chegaPreso,OP,porFase,quota,semRod,bonusSaida,fama,atende,demora}from'./regras.js';
import{emDisc}from'./disciplina.js';
import{naCela,ehCela}from'./dados.js';
export const novoEs=()=>({pc:1,uso:0,lx:0,cam:-1,ct:0,fila:0});

/* ---------- Anexo Norte: aparece com a primeira obra dele ---------- */
export const ANEXO=['cantina','recicla','cameras','escola'];
export const anexo=()=>tem('cantina')||ANEXO.some(s=>S.ob[s]);
/* lote que ainda não deve aparecer no mapa */
export const oculta=s=>s==='espera'?!S.ob.espera:ANEXO.includes(s)&&!anexo();

/* ---------- Cantina ---------- */
export const PRECO=[{nome:'Barato',pag:.6,ten:-8,txt:'Paga 60% do normal e a tensão cai 8'},{nome:'Normal',pag:1,ten:0,txt:'Preço justo, sem mexer na tensão'},{nome:'Caro',pag:1.5,ten:10,txt:'Paga 150% do normal e a tensão sobe 10'}];
export const pagaCant=()=>PRECO[S.es.pc].pag,tensao=()=>tem('cantina')?PRECO[S.es.pc].ten:0;
export function poePreco(i){if(!PRECO[i]||S.es.pc===i)return false;S.es.pc=i;aviso('preco',{i});return true}

/* depois da visita ou da leitura, um lanche por dia, se ainda houver tempo e balcão */
export function querLanche(p,f){if(f.id!=='visita'||!p.feito||!tem('cantina')||p.lan===S.dias||R.ft<13||R.fila.cantina.length>=S.et.cantina.v)return false;p.lan=S.dias;return true}
/* quantos lanches cabem numa turma de n, para a renda estimada. usa.cantina: quem já foi direto para lá */
export function lanches(n,T,usa){
  if(!tem('cantina'))return 0;const e=['visita','biblio'].filter(tem);if(!e.length)return 0;
  const j=usa.cantina||0,k=lim(atende('cantina',T-2-Math.min(...e.map(demora)))-j,0,Math.min(n-j,S.et.cantina.v));usa.cantina=j+k;return k;
}

/* ---------- Usina de reciclagem ---------- */
export const ABATER=.5,VENDER=.6;
/* duas refeições por preso enchem a usina do dia */
export const cheiaDe=()=>Math.max(1,S.presos.length*2),fracao=()=>lim(S.es.lx/cheiaDe(),0,1);
/* água e energia de um dia inteiro no ritmo de agora */
export const contaDia=()=>R.renda*(OP.agua()+OP.luz())*dia();
export const porRef=()=>VENDER*ABATER*contaDia()/cheiaDe();
export function refeicao(){if(!S.ob.recicla)return;const vale=S.es.lx<cheiaDe();S.es.lx++;if(vale&&S.es.uso)ganha(porRef(),'energia')}
/* às 12:00: devolve quanto a usina tira da conta, e o lixo do dia recomeça */
export function abateConta(v){if(!S.ob.recicla)return 0;const d=S.es.uso?0:v*ABATER*fracao();S.es.lx=0;if(d>0)aviso('abateu',{v:d});return d}
/* trocar esvazia a usina: o mesmo lixo não rende duas vezes */
export function poeUso(u){if(!S.ob.recicla||S.es.uso===u||u!==0&&u!==1)return false;S.es.uso=u;S.es.lx=0;aviso('uso',{u});return true}

/* ---------- Central de câmeras ---------- */
export const ANTES=10,VIRAR=60,VISTAS=['briga','tunel','fuga'];
export const vigiado=b=>!!S.ob.cameras&&S.es.cam===b&&!(S.es.ct>0);
/* a primeira escolha vale na hora; virar para outro bloco deixa a central cega por um minuto */
export function vigia(b){if(!S.ob.cameras||S.es.cam===b||S.es.ct>0||!S.bl[b]||!S.bl[b].on)return false;S.es.ct=S.es.cam<0?0:VIRAR;S.es.cam=b;R.cam=null;aviso('vigia',{b});return true}
/* chamada quando uma confusão vai começar: se for do bloco vigiado, vira alerta */
export function viu(k,g){
  if(!VISTAS.includes(k)||!g.some(p=>vigiado(p.cela>>3))||R.pos&&R.pos.c.g.includes(g[0]))return false;
  R.cam={k,g,t:ANTES};aviso('camera',R.cam);return true;
}
const solto=p=>S.presos.includes(p)&&!p.ck&&!emDisc(p)&&p.est!=='trancado'&&p.est!=='revista';
const lugarDe=(k,a)=>k==='tunel'?naCela(a.cela):k==='fuga'?{s:'rua',x:rnd(-6,-2),z:12.4}:ehCela(a.lug.s)?{s:'H0',x:lim(a.lug.x,-24,24),z:-16}:{s:a.lug.s,x:a.lug.x,z:a.lug.z};
export const premioCam=()=>premio(14)*.5;
export function resolve(){
  const a=R.cam;if(!a)return false;R.cam=null;const v=premioCam();ganha(v);conta(a.k);fama(.2);
  for(const p of a.g)if(solto(p)){p.tun=0;p.it='';larga(p);vaiPara(p,naCela(p.cela,'para',p.lei),'livre');p.t+=6}
  R.crT=rnd(65,120)*(.55+bemGeral()/100);aviso('camOk',{k:a.k,v});return true;
}

/* ---------- Escola técnica ---------- */
export const CARTEIRAS=6,AULAS=3,FORMADO=2.5,AULA_T=14;
export const alunos=()=>S.presos.filter(p=>p.esc),formado=p=>(p.aul||0)>=AULAS;
/* quem ainda tem dias de pena para terminar o curso */
export const podeEst=p=>!!S.ob.escola&&!p.ck&&!p.esc&&!formado(p)&&p.pena>AULAS-(p.aul||0);
export function matricula(p){if(!podeEst(p)||alunos().length>=CARTEIRAS)return false;p.esc=1;aviso('matricula',{p});return true}
export function tranca(p){if(!p.esc)return false;p.esc=0;return true}
export const candidatos=()=>S.presos.filter(podeEst).sort((a,b)=>b.reab-a.reab||a.id-b.id);
export function matriculaMelhores(){let n=0;for(const p of candidatos())if(matricula(p))n++;else break;return n>0}
export const carteira=i=>({s:'escola',x:14.2+(i%3)*2.1,z:i<3?-29.9:-27.7,rot:Math.PI,pose:'le'});
/* no turno de Trabalho, o matriculado vai para a aula. true se foi */
export function vaiAula(p,f){if(f.id!=='trabalho'||!p.esc||p.feito||!S.ob.escola||R.ft<18)return false;vaiPara(p,carteira(alunos().indexOf(p)%CARTEIRAS),'aula');p.dur=AULA_T;p.t+=AULA_T;return true}
export function aula(p){p.feito=true;p.aul=(p.aul||0)+1;p.reab=Math.min(100,p.reab+2.5);if(formado(p)){p.esc=0;conta('formou');aviso('formou',{p})}rumo(p)}
export const saida=p=>formado(p)?FORMADO:1;
/* parte dos presos já formados, para a renda estimada */
export const extraSaida=()=>S.presos.length?1+(FORMADO-1)*S.presos.filter(formado).length/S.presos.length:1;
/* o que o curso inteiro custa em trabalho e o que devolve na saída */
export function contaCurso(){const x=semRod(porFase),n=S.presos.filter(p=>!p.esc).length;return{custo:n&&x.novo.trabalho?AULAS*x.novo.trabalho*(R.qd?quota(x,'trabalho'):1)/n:0,volta:(FORMADO-1)*bonusSaida()}}

/* ---------- Sala de espera ---------- */
export const BANCOS=4,vagasEsp=()=>S.ob.espera?BANCOS-S.es.fila:0;
export const banco=i=>({x:30.4+i*1.35,z:12.55});
export function espera(){if(vagasEsp()<1)return false;S.es.fila++;aviso('espera',{n:S.es.fila});return true}

/* ---------- relógio ---------- */
export function tique(dt){
  const e=S.es;if(e.ct>0)e.ct=Math.max(0,e.ct-dt);
  if(e.fila>0&&livres()>0&&!R.rev&&(R.esT=(R.esT||0)-dt)<=0){R.esT=1.5;if(chegaPreso(banco(e.fila-1)))e.fila--}
  const a=R.cam;if(!a)return;if(R.crise){R.cam=null;return}if(R.rev||(a.t-=dt)>0)return;
  R.cam=null;if(a.g.every(solto))comeca(a.k,a.g[0],{g:a.g,o:lugarDe(a.k,a.g[0])});else R.crT=5;
}

/* ---------- save ---------- */
export function leEs(b,o,{ob,num,int}){
  const e=ob(o.es),c=int(e.cam,-1,-1,b.bl.length-1);b.es={pc:int(e.pc,1,0,2),uso:int(e.uso,0,0,1),lx:num(e.lx,0,0,1e4),cam:c>=0&&b.ob.cameras&&b.bl[c].on?c:-1,ct:num(e.ct,0,0,VIRAR),fila:b.ob.espera?int(e.fila,0,0,BANCOS):0};
}

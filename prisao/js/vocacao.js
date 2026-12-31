/* Vocação do presídio: um lado bom por unidade, escolhido ao inaugurar, e o selo por concluir. Só regras; a placa do portão fica em arte.js. */
import{S,aviso}from'./regras.js';
export const VOC={
  colonia:{nome:'Colônia agrícola',selo:'Colônia',cor:'#2f9a55',ic:'pilha',txt:'A Plantação já vem aberta, e a horta paga 30% a mais',horta:1.3},
  recomeco:{nome:'Casa de recomeço',selo:'Recomeço',cor:'#2f7fd6',ic:'livro',txt:'Reabilitação 20% mais rápida, e o bônus de saída sobe 20%',reab:1.2,saida:1.2},
  maxima:{nome:'Segurança máxima',selo:'Máxima',cor:'#c8364e',ic:'escudo',txt:'Chegam presos mais perigosos, que pagam mais, e cada captura rende 50% a mais',rep:11,capt:1.5}};
export const SELO_N=2,MEDALHA=['Sem selo','Prata','Ouro'];
/* a Ilha de Ferro não tem vocação, e o primeiro presídio ainda não escolheu */
export const voc=()=>!S.pr&&S.un>0&&VOC[S.voc]||null;
const b=(k,d=1)=>{const v=voc();return v&&v[k]||d};
export const horta=()=>b('horta'),reab=()=>b('reab'),saida=()=>b('saida'),capt=()=>b('capt'),rep=()=>b('rep',0);
/* quem já estava no segundo presídio ou além escolhe uma vez, quando quiser */
export const podeEscolher=()=>!S.pr&&S.un>0&&!VOC[S.voc];
export function abre(n){if(n.voc==='colonia'&&!n.et.plantacao)n.et.plantacao={n:1,v:2}}
export function escolhe(k){if(!podeEscolher()||!Object.hasOwn(VOC,k))return false;const nova=!S.et.plantacao;S.voc=k;abre(S);aviso('vocacao',{k});aviso('missao',{v:0});if(nova&&S.et.plantacao)aviso('ala',{e:'plantacao',s:'plantacao'});return true}
/* estrela a mais que o próximo presídio traz: só na primeira e na segunda vez de cada vocação */
export const ganhaSelo=(o=S)=>o.un>0&&VOC[o.voc]&&(o.selos[o.voc]||0)<SELO_N?1:0;
export function leSave(n,o,{ob,int}){n.voc=typeof o.voc==='string'&&Object.hasOwn(VOC,o.voc)&&n.un>0&&!n.pr?o.voc:'';n.selos={};for(const k in VOC){const v=int(ob(o.selos)[k],0,0,SELO_N);if(v)n.selos[k]=v}}
/* carta do governo: uma vez, para quem vem de antes da 3.4.0 */
export const CARTA=100,temCarta=()=>!S.v34&&!S.pr&&S.dias>0;
export function pegaCarta(){if(!temCarta())return false;S.v34=1;S.gem+=CARTA;aviso('missao',{v:0});return true}

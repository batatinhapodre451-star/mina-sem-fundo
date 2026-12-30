/* Números, textos e a planta. Sem 3D. */
export const PRISOES=[{id:'vila',nome:'Xilindró da Vila',m:1,ceu:'#a9dcf6'}];
export const VEL=3.6; /* passo dos presos */
/* fases do dia, trocadas pela sirene. et: etapas que atendem; resto: o que faz quem sobra */
export const FASES=[
  {id:'acordar',nome:'Acordar',t:9,et:[]},
  {id:'banho',nome:'Banho',t:40,et:['banho']},
  {id:'comida',nome:'Refeição',t:44,et:['comida']},
  {id:'trabalho',nome:'Trabalho',t:44,et:['cozinha','oficina','lavanderia'],resto:'faxina'},
  {id:'sol',nome:'Banho de sol',t:42,et:['patio','quadra'],resto:'patio'},
  {id:'visita',nome:'Visita',t:38,et:['visita','biblio'],resto:'livre'},
  {id:'dormir',nome:'Dormir',t:36,et:['cela']}];
export const NEC={fome:'Fome',hig:'Higiene',sono:'Sono',lazer:'Lazer',seg:'Segurança'};
/* v: ganho no nível 1, t: segundos, c: custo do nível 2, r: aumento, vm: vagas máximas, cv e fv: custo da vaga e aumento, a e l: água e luz por vaga */
const E=(sala,nome,vaga,v,t,c,r,vm,cv,fv,x={})=>({sala,nome,vaga,v,t,c,r,vm,cv,fv,a:0,l:1,...x});
export const ETAPAS={
  revista:E('recep','Revista','Mais um guichê de revista',6,6,9,1.1,3,260,60),
  foto:E('recep','Foto','Mais uma câmera',6,4.5,12,1.1,3,320,60),
  uniforme:E('recep','Uniforme','Mais um balcão de uniforme',8,5.5,16,1.1,3,380,60),
  banho:E('banho','Banho','Mais um chuveiro',8,8,22,1.105,10,60,2.6,{a:2,n:{hig:62},ini:2}),
  comida:E('comida','Refeição','Mais um balcão',11,6,34,1.105,4,220,14,{a:1,l:2,n:{fome:66}}),
  patio:E('patio','Banho de sol','Mais um aparelho',9,12,45,1.105,8,120,2.7,{l:0,n:{lazer:52},ini:2}),
  cozinha:E('cozinha','Cozinha','Mais um fogão',45,15,300,1.11,4,800,7,{a:2,l:3,n:{lazer:6},ini:1,ala:280}),
  visita:E('visita','Visita','Mais uma cabine',130,12,3200,1.11,6,6e3,3.4,{n:{lazer:46},ini:2,ala:5e3}),
  oficina:E('oficina','Oficina','Mais uma bancada',600,15,22e3,1.11,6,5e4,3.6,{l:3,n:{lazer:8},ini:2,ala:4e4}),
  quadra:E('quadra','Quadra','Mais um jogador',3200,13,13e4,1.112,8,3e5,2.6,{l:1,n:{lazer:62},ini:4,ala:25e4}),
  lavanderia:E('lavanderia','Lavanderia','Mais uma máquina',15e3,14,8e5,1.112,6,14e5,3.6,{a:3,l:3,n:{hig:14},ini:2,ala:12e5}),
  enf:E('enf','Enfermaria','Mais uma maca',9e4,14,4e6,1.112,5,14e6,4.5,{a:1,l:2,n:{},ini:2,ala:5e6}),
  biblio:E('biblio','Biblioteca','Mais uma mesa',26e4,13,25e6,1.112,6,4e7,3.6,{l:1,n:{lazer:44},ini:3,ala:13e6})};
export const CHECKIN=['revista','foto','uniforme'];
/* nível em que o ganho dobra */
export const MARCOS=[10,25,50,75,100,150,200];
/* blocos de cela: o primeiro já vem com duas */
export const BLOCOS=[{nome:'Bloco A',c:0,cor:'#ff9a3d'},{nome:'Bloco B',c:12e3,cor:'#4aa8e8'},{nome:'Bloco C',c:25e5,cor:'#4dbb6e'},{nome:'Bloco D',c:6e7,cor:'#a071e0'}];
export const CELAS=32,CELA={c:40,r:1.7};
/* cada bloco tem mobília própria; tudo aparece dentro da cela */
export const MOBILIA=[
  {id:'cama',nome:'Cama',nv:['Colchão no chão','Cama de ferro','Cama com cobertor','Cama de madeira','Cama macia'],c:60},
  {id:'vaso',nome:'Vaso e pia',nv:['Balde','Vaso','Vaso e pia','Banheiro com espelho'],c:150},
  {id:'janela',nome:'Janela',nv:['Parede lisa','Janelinha','Janela grande','Janelão com cortina'],c:420},
  {id:'tv',nome:'Lazer na cela',nv:['Nada','Livros','Rádio','TV'],c:1600}];
export const SONO={v:14,t:20};
/* guarda: tudo aparece no boneco */
export const EQUIP=[
  {nome:'Apito',f:1,c:0,txt:'Só assusta'},{nome:'Cassetete',f:1.7,c:900,txt:'Impõe respeito'},{nome:'Escudo',f:2.8,c:4e4,txt:'Segura empurrão'},
  {nome:'Spray de pimenta',f:4.6,c:8e5,txt:'Ninguém fica perto'},{nome:'Arma de choque',f:7.5,c:15e6,txt:'Para o mais nervosinho'},{nome:"Jato d'água",f:12,c:3e8,txt:'Esfria qualquer rebelião'}];
export const TRILHAS={colete:{nome:'Colete',txt:n=>`Força +${n*15}%`,c:900,r:60,max:4},bota:{nome:'Botas',txt:n=>`Pega fujão ${n*40}% mais fácil`,c:2500,r:70,max:3},radio:{nome:'Rádio',txt:n=>`Guardas chegam ${n*22}% antes`,c:6e3,r:80,max:3}};
export const GUARDA={max:16,c:70,r:2.05,tm:20,tc:140,tr:2.15};
export const FORCAS={agua:{nome:"Caixa d'água",un:'L',base:10,mais:6,c:80,r:1.62},luz:{nome:'Gerador',un:'kW',base:12,mais:7,c:70,r:1.62}};
export const ONIBUS={nome:'Ônibus',c:55,r:1.95,max:14,t0:46,q0:2};
/* pagos com estrelas, uma por preso reabilitado */
export const PROGRAMAS=[
  {id:'verba',nome:'Verba do governo',max:12,c:2,f:1.5,ic:'moeda',txt:n=>`Tudo paga +${n*20}%`},
  {id:'upar',nome:'Encarregado de obras',max:1,c:3,f:1,ic:'avanco',txt:()=>'Libera o botão que compra o que está barato'},
  {id:'escola',nome:'Escola',max:5,c:4,f:1.8,ic:'livro',txt:n=>`Reabilitação ${n*15}% mais rápida`},
  {id:'psico',nome:'Psicóloga',max:5,c:5,f:1.8,ic:'escudo',txt:n=>`${n*12}% menos confusão`},
  {id:'noite',nome:'Turno da noite',max:6,c:4,f:1.7,ic:'relogio',txt:n=>`Rende ${2+n} horas com o jogo fechado`},
  {id:'plantao',nome:'Plantão reforçado',max:5,c:6,f:1.8,ic:'pilha',txt:n=>`Rende ${50+n*10}% com o jogo fechado`},
  {id:'fama',nome:'Formatura',max:8,c:6,f:1.6,ic:'trofeu',txt:n=>`Bônus de saída +${n*40}%`}];

/* ---------- planta ---------- */
/* dois corredores deitados (H0 nas celas, H1 nas salas) e um em pé no meio */
export const H0=-16,H1=0,LARG=3.25;
const s=(nome,x0,x1,z0,z1,porta,cor,txt)=>({nome,x0,x1,z0,z1,porta,cor,txt,cima:z1<0});
export const SALAS={
  recep:s('Recepção',2,11,2,11,2.9,'#3a8fd8','Todo preso novo passa por aqui.'),
  banho:s('Banheiro',-9.5,-2,-10,-2,-3.2,'#39b6c9','Banho da turma. Chuveiro usa água.'),
  comida:s('Refeitório',2,11,-10,-2,3.2,'#e0603a','Fila, bandeja e mesa.'),
  patio:s('Pátio',-10,-2,2,11,-3.2,'#6bab50','Sol, banco e musculação.'),
  guarda:s('Sala da guarda',18.5,28,2,11,19.8,'#2f4a8c','Contrate, treine e equipe a guarda.'),
  agua:s("Caixa d'água",-23.5,-19.5,2,11,-20.4,'#2f9be0','Abastece chuveiro, cozinha e celas.'),
  luz:s('Gerador',-28,-24,2,11,-24.9,'#f0a000','Abastece luz e máquinas.'),
  cozinha:s('Cozinha',11.5,16,-10,-2,12.6,'#e8a13a','Presos cozinham e aprendem uma profissão.'),
  visita:s('Sala de visita',11.5,18,2,11,12.7,'#d9699a','A família vem conversar.'),
  oficina:s('Oficina',16.5,22.5,-10,-2,17.6,'#8a6b4a','Fabricam banquinhos. Um caminhão leva cada encomenda.'),
  quadra:s('Quadra',-19,-10.5,2,11,-11.6,'#e07a3a','Uma pelada por dia faz milagre.'),
  lavanderia:s('Lavanderia',-17,-10,-10,-2,-11.2,'#5a86d8','Lavam o uniforme de todo mundo.'),
  enf:s('Enfermaria',-28,-17.5,-10,-2,-18.8,'#48b58a','Quem se machuca volta logo para a rotina.'),
  biblio:s('Biblioteca',23,28,-10,-2,24,'#7d55c8','Quem lê se reabilita mais rápido.')};
export const DE_INICIO=['recep','banho','comida','patio','guarda','agua','luz'];
export const etapasDa=s=>Object.keys(ETAPAS).filter(e=>ETAPAS[e].sala===s);
/* A e C à direita, B e D à esquerda; a contagem parte do meio */
export function cela(c){const b=c>>3,k=c%8,l=b%2?-1:1,x=l*(2+LARG*(k+.5)),cima=b<2;return{x,z:cima?-19.6:-12.4,z0:cima?-21.4:-14.3,z1:cima?-17.7:-10.6,cima}}
export const MESAS=[];for(const z of[-5.9,-3.5])for(const x of[3.5,5.6,7.7,9.8])MESAS.push([x,z]);
/* onde fica cada vaga, e a pose de quem está nela */
const V={
  revista:i=>[4.6+i*2.3,8.5,Math.PI,'bracos'],foto:i=>[4.6+i*2.3,5.9,Math.PI/2,'para'],uniforme:i=>[4.6+i*2.3,3.6,Math.PI,'pega'],
  banho:i=>i<5?[-8.7+i*1.42,-9,0,'banho']:[-8.7+(i-5)*1.42,-6.1,0,'banho'],
  comida:i=>[3.6+i*1.95,-7.7,Math.PI,'pega'],
  cozinha:i=>[12.4+(i%2)*2.7,i<2?-8.1:-5.2,Math.PI,'trab'],
  oficina:i=>[17.6+(i%3)*1.95,i<3?-7.6:-4.6,Math.PI,'trab'],
  lavanderia:i=>[-16.1+(i%3)*1.75,i<3?-8.1:-5.1,Math.PI,'trab'],
  biblio:i=>[24+(i%3)*1.5,i<3?-6.9:-4.4,0,'le'],
  enf:i=>[-26.4+i*1.95,-7.6,0,'deita'],
  visita:i=>[12.4+i*.98,5.2,0,'senta'],
  patio:i=>[[-8.7,3.9,0,'peso'],[-6.7,3.9,0,'peso'],[-8.9,9.7,Math.PI,'senta'],[-7.9,9.7,Math.PI,'senta'],[-4.9,9.7,Math.PI,'senta'],[-3.9,9.7,Math.PI,'senta'],[-4.8,3.9,0,'peso'],[-6.1,6.9,0,'peso']][i],
  quadra:i=>[-17.6+(i%4)*1.9,i<4?4.6:8.6,i<4?0:Math.PI,'joga']};
export const vaga=(e,i)=>{const[x,z,rot,pose]=V[e](i);return{s:ETAPAS[e].sala,x,z,rot,pose}};
/* fila: começa na boca do serviço e, se crescer, sai pela porta */
const F={revista:[6.9,10.2,0,.85,4],banho:[-3.2,-4.6,0,.8,3],comida:[3.2,-6.9,.75,0,0],cozinha:[12.6,-3.4,0,.7,1],oficina:[17.6,-3.2,0,.7,1],lavanderia:[-11.2,-3.6,0,.7,2],biblio:[24,-3,0,.7,1],enf:[-18.8,-5,0,.8,3],visita:[12.7,3.6,0,-.7,2],patio:[-3.2,5.5,-.8,0,0],quadra:[-11.6,3.6,0,-.7,2]};
export function fila(e,i){
  if(e==='foto'||e==='uniforme')return{s:'recep',x:4.2+Math.min(i,8)*.75,z:e==='foto'?7.2:4.75,rot:Math.PI,pose:'para'};
  const[x,z,dx,dz,n]=F[e],q=SALAS[ETAPAS[e].sala];
  if(e==='revista')return i<n?{s:'recep',x,z:z+i*dz,rot:Math.PI,pose:'para'}:{s:'recep',x:x+(i-n+1)*.85,z:13,rot:-Math.PI/2,pose:'para'};
  if(i<n)return{s:ETAPAS[e].sala,x:x+i*dx,z:z+i*dz,rot:q.cima?Math.PI:0,pose:'para'};
  const j=i-n,l=x>0?1:-1;return{s:'H1',x:q.porta+l*(j%16)*.8,z:q.cima?-1+(j>>4)*.7:1-(j>>4)*.7,rot:-l*Math.PI/2,pose:'para'};
}
export const mesa=i=>{const[x,z]=MESAS[(i>>2)%8],k=i%4;return{s:'comida',x:x+(k%2?.48:-.48),z:z+(k<2?-.72:.72),rot:k<2?0:Math.PI,pose:'come'}};
export const naCela=(c,pose='para')=>{const q=cela(c);return pose==='dorme'?{s:'c'+c,x:q.x-.85,z:q.z-.35,rot:0,pose}:{s:'c'+c,x:q.x+.55,z:q.z+.5,rot:q.cima?0:Math.PI,pose}};
export const ehCela=s=>/^c\d/.test(s);
/* saída de um lugar até o corredor */
function saida(s,x){
  if(s==='rua')return{H:H1,via:[[2.9,12.6],[2.9,H1]]};
  if(s==='H1'||s==='H0')return{H:s==='H1'?H1:H0,via:[]};
  if(ehCela(s)){const q=cela(+s.slice(1));return{H:H0,via:[[q.x+.55,H0]]}}
  const q=SALAS[s];return{H:H1,via:[[q.porta,q.cima?q.z1-.7:q.z0+.7],[q.porta,H1]]};
}
/* pontos por onde passar de a até b; j desvia um pouco cada pessoa no corredor */
export function caminho(a,b,j=0){
  if(a.s===b.s)return[[b.x,b.z]];
  /* da rua para a recepção entra direto pela frente; o mesmo na visita */
  if(a.s==='rua'&&b.s==='recep')return[[6.9,13],[b.x,b.z]];if(b.s==='rua'&&a.s==='recep')return[[2.9,a.z],[2.9,12.6],[b.x,b.z]];
  if(a.s==='rua2'||b.s==='rua2'){const v=[[14.7,12.4],[14.7,10.4]];return a.s==='rua2'?[...v,[b.x,b.z]]:[...v.reverse(),[b.x,b.z]]}
  const p=saida(a.s,a.x),q=saida(b.s,b.x),d=([x,z])=>z===H0||z===H1?[x+j*.4,z+j]:[x+j*.25,z],c=p.via.map(d);
  if(p.H!==q.H)c.push([j,p.H+j],[j,q.H+j]);
  return[...c,...q.via.slice().reverse().map(d),[b.x,b.z]];
}
export const comprimento=(a,b)=>{let d=0,x=a.x,z=a.z;for(const[u,v]of caminho(a,b)){d+=Math.hypot(u-x,v-z);x=u;z=v}return d};

/* ---------- textos ---------- */
export const NOMES=['Zé Pequi','Tião Bala','Carlão','Mindinho','Beto Curió','Seu Osmar','Paçoca','Tonho','Bigode','Pastel','Jamelão','Vavá','Quinzim','Chico Doce','Farofa','Nando','Tatu','Rapadura','Dedé','Lambari','Pipoca','Marreco','Juca','Tuta','Picolé','Cabeça','Dudu Truco','Magrão','Bolinha','Fumaça','Ditinho','Caju','Pardal','Azeitona','Neco'];
export const CRIMES=['Roubou o pão de queijo da firma','Furou a fila do banco sete vezes','Contou o final da novela','Vendeu terreno na Lua','Pegou o Wi-Fi do vizinho por 4 anos','Tocou corneta às 5 da manhã','Falsificou carteirinha de estudante','Fugiu sem pagar o rodízio','Clonou o controle do portão','Sumiu com a taça do campeonato','Vendeu guarda-chuva furado','Botou uva-passa na farofa de todos','Apostou o carro da sogra','Trocou o sal pelo açúcar da padaria','Passou nota de 3 reais','Escondeu a bola do juiz'];
/* em ordem. a: lugar para onde o botão leva */
const n=(s,e)=>s.et[e]?s.et[e].n:0;
export const MISSOES=[
  {t:'Suba a Revista para o nível 3',ok:s=>n(s,'revista')>=3,a:'recep'},{t:'Construa a 3ª cela',ok:s=>s.celas>=3,a:'b0'},{t:'Suba o Banho para o nível 3',ok:s=>n(s,'banho')>=3,a:'banho'},
  {t:'Tenha 4 celas',ok:s=>s.celas>=4,a:'b0'},{t:'Suba a Refeição para o nível 5',ok:s=>n(s,'comida')>=5,a:'comida'},{t:'Contrate mais um guarda',ok:s=>s.g>=2,a:'guarda'},
  {t:'Troque o colchão por uma cama',ok:s=>s.bl[0].cama>=1,a:'b0'},{t:'Melhore o ônibus',ok:s=>s.bus>=1,a:'bus'},{t:'Leve a Revista ao nível 10: o ganho dobra',ok:s=>n(s,'revista')>=10,a:'recep'},
  {t:'Construa a Cozinha',ok:s=>s.et.cozinha,a:'cozinha'},{t:"Aumente a caixa d'água",ok:s=>s.agua>=1,a:'agua'},{t:'Aumente o gerador',ok:s=>s.luz>=1,a:'luz'},{t:'Dê cassetete para a guarda',ok:s=>s.eq>=1,a:'guarda'},
  {t:'Acabe com uma briga',ok:s=>s.cont.briga>0,a:'guarda'},{t:'Tenha 8 celas',ok:s=>s.celas>=8,a:'b0'},{t:'Construa a Sala de visita',ok:s=>s.et.visita,a:'visita'},{t:'Solte um preso reabilitado',ok:s=>s.cont.reab>0,a:'presos'},
  {t:'Compre um programa com estrelas',ok:s=>Object.keys(s.pg).length>0,a:'programas'},{t:'Abra o Bloco B',ok:s=>s.bl[1].on,a:'b1'},{t:'Construa a Oficina',ok:s=>s.et.oficina,a:'oficina'},{t:'Dê escudo para a guarda',ok:s=>s.eq>=2,a:'guarda'},
  {t:'Treine a guarda até o nível 5',ok:s=>s.tr>=5,a:'guarda'},{t:'Tenha 16 celas',ok:s=>s.celas>=16,a:'b1'},{t:'Construa a Quadra',ok:s=>s.et.quadra,a:'quadra'},{t:'Leve o Banho ao nível 50',ok:s=>n(s,'banho')>=50,a:'banho'},
  {t:'Construa a Lavanderia',ok:s=>s.et.lavanderia,a:'lavanderia'},{t:'Dê spray de pimenta para a guarda',ok:s=>s.eq>=3,a:'guarda'},{t:'Abra o Bloco C',ok:s=>s.bl[2].on,a:'b2'},{t:'Construa a Enfermaria',ok:s=>s.et.enf,a:'enf'},
  {t:'Reabilite 25 presos',ok:s=>s.cont.reab>=25,a:'presos'},{t:'Construa a Biblioteca',ok:s=>s.et.biblio,a:'biblio'},{t:'Dê arma de choque para a guarda',ok:s=>s.eq>=4,a:'guarda'},{t:'Abra o Bloco D',ok:s=>s.bl[3].on,a:'b3'},
  {t:"Dê jato d'água para a guarda",ok:s=>s.eq>=5,a:'guarda'},{t:'Encha as 32 celas',ok:s=>s.presos.length>=32,a:'b3'}];

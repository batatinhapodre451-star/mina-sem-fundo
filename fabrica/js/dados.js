/* Números, nomes e a planta da fábrica. Medidas em metros: x cresce para a direita, z para a frente. */
const L=(a,p,nome,item,base,custo,cor)=>({id:a*3+p,a,nome:'Linha '+nome,item,z:-10+p*5,base,custo,cor});
export const LINHAS=[
  L(0,0,'do Patinho','Patinho',1,0,'#e8425a'),L(0,1,'do Carrinho','Carrinho',22,4e4,'#2f8fe0'),L(0,2,'do Robô','Robô',450,1.5e7,'#7d55d8'),
  L(1,0,'da Boneca','Boneca',9e3,2e9,'#f06aa0'),L(1,1,'do Trem','Trem',1.9e5,4e11,'#35b56a'),L(1,2,'do Foguete','Foguete',4e6,8e13,'#ff8a2b'),
  L(2,0,'do Dinossauro','Dinossauro',8.5e7,4e16,'#5fb040'),L(2,1,'do Drone','Drone',1.8e9,8e18,'#2bb8c4'),L(2,2,'da Nave','Nave',4e10,2e21,'#c94fd8')];
export const ANDARES=[{nome:'Térreo',custo:0},{nome:'1º andar',custo:1.5e8},{nome:'2º andar',custo:1e15}];
/* a prensa define quantos brinquedos saem; as outras são túneis que aumentam o valor */
export const ETAPAS=[
  {id:'prensa',nome:'Prensa',x:.5,w:1,custo:0,txt:'Solta mais brinquedos por vez'},
  {id:'forno',nome:'Forno',x:-4.5,w:1,custo:30,txt:'Endurece a peça e aumenta o valor'},
  {id:'pintura',nome:'Pintura',x:-9.5,w:1.8,custo:260,txt:'Dá cor e aumenta o valor'},
  {id:'embala',nome:'Embalagem',x:-14,w:.7,custo:0,txt:'Põe na caixa e aumenta o valor'}];
export const MARCOS=[10,25,50,100,150,200,300,400,500];
export const CADEIA={
  T:{nome:'Transporte',txt:'A esteira amarela leva a pilha de cada linha até a doca.',c0:14,r:1.12,cap:.5,cor:'#ffc61a'},
  E:{nome:'Expedição',txt:'A doca carrega o caminhão. É aqui que o brinquedo vira dinheiro.',c0:18,r:1.12,cap:.55,cor:'#35b56a'}};
export const XI=5.4,XF=-18,ZF=14.6,ALT=5.2,ELEV=[8,-12.2];
/* salas: a é o andar; porta é o ponto de entrada */
export const SALAS={
  almox:{a:0,nome:'Almoxarifado',txt:'De onde sai a matéria de todas as linhas.',custo:0,x0:-3.4,x1:6,z0:5.4,z1:13,porta:[4.6,5.4],cor:'#e9a23b',itens:[
    {id:'estoque',nome:'Prateleiras',txt:'Mais 3 de matéria',custo:45,f:1.75,max:40},
    {id:'carga',nome:'Carregadores',txt:'Mais um carregador e 2 de matéria',custo:160,f:4.6,max:8}]},
  energia:{a:0,nome:'Casa de força',txt:'Cada máquina gasta energia. Faltou, tudo desacelera, mas nada para.',custo:0,x0:-16.4,x1:-10.2,z0:5.4,z1:13,porta:[-11.4,5.4],cor:'#f2c81e',itens:[
    {id:'gerador',nome:'Gerador',txt:'Mais 40 W',custo:55,f:1.75,max:40},
    {id:'solar',nome:'Placas solares',txt:'Mais 90 W',custo:2500,f:4,max:6}]},
  refeit:{a:0,nome:'Refeitório',txt:'Quem come bem volta animado.',custo:220,x0:9.6,x1:20,z0:-13,z1:-5.6,porta:[9.6,-9],cor:'#35b56a',itens:[
    {id:'mesas',nome:'Mesas',txt:'Mais 4 lugares',custo:130,f:4,max:6,ini:1},
    {id:'cozinha',nome:'Cozinha',txt:'Mais ânimo e comida mais rápida',custo:240,f:3.2,max:10,ini:1}]},
  descanso:{a:0,nome:'Sala de descanso',txt:'Sofá, TV e fliperama.',custo:2600,x0:9.6,x1:20,z0:-5,z1:1,porta:[9.6,-2],cor:'#e8425a',itens:[
    {id:'sofas',nome:'Sofás',txt:'Mais 3 lugares',custo:1500,f:5,max:4,ini:1},
    {id:'jogos',nome:'Fliperama',txt:'Mais ânimo e um lugar para jogar',custo:2200,f:3.6,max:6}]},
  oficina:{a:0,nome:'Oficina',txt:'Mecânicos correm sozinhos até a máquina quebrada.',custo:45e3,x0:-9.6,x1:-4,z0:5.4,z1:13,porta:[-5.2,5.4],cor:'#2f8fe0',itens:[
    {id:'mecanicos',nome:'Mecânicos',txt:'Mais um mecânico',custo:4e4,f:12,max:3,ini:1},
    {id:'manut',nome:'Manutenção',txt:'Máquinas quebram 12% menos',custo:5e4,f:4,max:6}]},
  escrit:{a:0,nome:'Escritório',txt:'Onde a fábrica vira empresa.',custo:35e4,x0:9.6,x1:20,z0:1.6,z1:7,porta:[9.6,4],cor:'#7d55d8',itens:[
    {id:'vendas',nome:'Vendas',txt:'Todo brinquedo vale 12% a mais',custo:25e4,f:4,max:20,ini:1},
    {id:'gerente',nome:'Plantão',txt:'Mais 1 hora rendendo com o jogo fechado. O primeiro recolhe a caixinha',custo:35e4,f:6,max:6}]},
  lab:{a:1,nome:'Laboratório',txt:'Transforma parte da renda em pontos de pesquisa.',custo:2.5e8,x0:9.6,x1:20,z0:-13,z1:-4,porta:[9.6,-8],cor:'#2bb8c4',itens:[
    {id:'labo',nome:'Equipamento',txt:'+30% de pontos',custo:3e8,f:6,max:12,ini:1},
    {id:'cientistas',nome:'Cientistas',txt:'Mais um cientista e +25% de pontos',custo:9e8,f:14,max:5,ini:1}]},
  forja:{a:1,nome:'Forja de brinquedos',txt:'Junta dois brinquedos e faz um terceiro que vale mais.',custo:3e10,x0:-9.6,x1:4,z0:5.4,z1:13,porta:[2.6,5.4],cor:'#ff8a2b',itens:[
    {id:'bancada',nome:'Bancada',txt:'Usa mais 4% da produção em receitas',custo:5e10,f:7,max:10,ini:1},
    {id:'artesaos',nome:'Artesãos',txt:'Mais um artesão e +10% no valor das receitas',custo:9e10,f:16,max:4,ini:1}]},
  trofeus:{a:2,nome:'Sala de troféus',txt:'Sua coleção dourada em exposição.',custo:5e15,x0:9.6,x1:20,z0:-13,z1:-4,porta:[9.6,-8],cor:'#ffc61a',itens:[
    {id:'vitrine',nome:'Vitrines',txt:'+5% em tudo',custo:8e15,f:5,max:12,ini:1}]}};
export const INICIAIS=['estoque','gerador','carga'];
/* de: linha ou outra receita. m: quanto o resultado vale sobre a soma das partes */
export const RECEITAS=[
  {id:'r0',nome:'Pato Piloto',de:[0,1],q:[1,1],m:3,cor:'#ffc61a'},{id:'r1',nome:'Robô Corredor',de:[1,2],q:[2,1],m:3.5,cor:'#2f8fe0'},
  {id:'r2',nome:'Casa da Boneca',de:[2,3],q:[1,1],m:4,cor:'#f06aa0'},{id:'r3',nome:'Trem Espacial',de:[4,5],q:[3,1],m:4.5,cor:'#ff8a2b'},
  {id:'r4',nome:'Parque Completo',de:['r2','r3'],q:[2,1],m:6,cor:'#7d55d8'},{id:'r5',nome:'Frota Jurássica',de:[6,8],q:[3,1],m:5,cor:'#5fb040'}];

/* ---------- gerentes ---------- */
export const RARO=[{nome:'Comum',c:'#7f8ea6',b:1.25},{nome:'Raro',c:'#2f8fe0',b:1.6},{nome:'Épico',c:'#9a4fe0',b:2.3},{nome:'Lendário',c:'#f0a000',b:3.6}];
export const HAB={vel:{nome:'Acelerar',txt:m=>`Setor ${m}x mais rápido`,t:120,cd:600},valor:{nome:'Capricho',txt:m=>`Brinquedos da linha valem ${m}x`,t:90,cd:600},custo:{nome:'Pechincha',txt:()=>'Melhorias pela metade do preço',t:60,cd:900}};
/* s: L linha, C transporte ou expedição, * qualquer lugar */
export const GERENTES=[
  {id:'dora',nome:'Dora Rolamento',r:0,s:'L',h:'vel'},{id:'nilo',nome:'Nilo Parafuso',r:0,s:'C',h:'vel'},{id:'bia',nome:'Bia Etiqueta',r:0,s:'L',h:'valor'},{id:'teco',nome:'Teco Carretel',r:0,s:'C',h:'vel'},{id:'lia',nome:'Lia Troco',r:0,s:'*',h:'custo'},
  {id:'gil',nome:'Gil Turbina',r:1,s:'L',h:'vel'},{id:'rosa',nome:'Rosa Pincel',r:1,s:'L',h:'valor'},{id:'caco',nome:'Caco Empilhadeira',r:1,s:'C',h:'vel'},{id:'zeca',nome:'Zeca Pechincha',r:1,s:'*',h:'custo'},
  {id:'iris',nome:'Íris Prisma',r:2,s:'L',h:'valor'},{id:'bento',nome:'Bento Trovão',r:2,s:'L',h:'vel'},{id:'mara',nome:'Mara Maré',r:2,s:'C',h:'vel'},{id:'otto',nome:'Otto Contador',r:2,s:'*',h:'custo'},
  {id:'vovo',nome:'Vovó Engrenagem',r:3,s:'L',h:'vel'},{id:'midas',nome:'Midas Dourado',r:3,s:'L',h:'valor'},{id:'cometa',nome:'Capitã Cometa',r:3,s:'C',h:'vel'}];
export const COPIAS=[2,4,8,16,32];
/* ---------- baús: mesma ideia dos da Mina sem fundo, com a chance à vista ---------- */
export const BAUS={
  ferro:{nome:'Baú de Ferro',custo:30,n:2,odds:[78,20,1.9,.1],fill:4,q:.5,c:'#6f84a0'},ouro:{nome:'Baú de Ouro',custo:80,n:3,odds:[50,42,7.4,.6],fill:12,q:1,c:'#c98a10'},
  estelar:{nome:'Baú Estelar',custo:200,n:4,odds:[0,68,29,3],fill:34,q:2,c:'#2a6fc8'},cosmico:{nome:'Baú Cósmico',custo:500,n:5,odds:[0,30,58,12],fill:80,q:4,c:'#7a3fd0'}};

/* ---------- pesquisa, compartilhada entre as cidades ---------- */
export const PESQ=[
  {id:'upar',nome:'Upar tudo',txt:()=>'Libera o botão que compra o que está barato',max:1,c:40,f:1,ic:'avanco'},
  {id:'esteira',nome:'Esteiras rápidas',txt:l=>`Linhas +${8*l}% de velocidade`,max:10,c:60,f:1.7,ic:'motor'},
  {id:'custo',nome:'Compra no atacado',txt:l=>`Melhorias -${3*l}% de preço`,max:10,c:90,f:1.8,ic:'moeda'},
  {id:'ouro',nome:'Venda premiada',txt:l=>`${2*l}% por segundo de uma venda sair de 5x a 100x`,max:8,c:120,f:1.9,ic:'estrela'},
  {id:'pilha',nome:'Pilhas maiores',txt:l=>`+${40*l}% de espaço na saída e na doca`,max:6,c:70,f:1.8,ic:'mochila'},
  {id:'watt',nome:'Máquina econômica',txt:l=>`-${6*l}% de energia`,max:8,c:80,f:1.7,ic:'pilha'},
  {id:'horas',nome:'Turno da noite',txt:l=>`+${2*l} h rendendo com o jogo fechado`,max:8,c:100,f:1.75,ic:'relogio'},
  {id:'efic',nome:'Fábrica automática',txt:l=>`+${8*l}% da renda com o jogo fechado`,max:8,c:140,f:1.8,ic:'foguete'},
  {id:'drone',nome:'Rota dos drones',txt:l=>`Drone de presente ${12*l}% mais frequente`,max:5,c:110,f:1.9,ic:'radar'},
  {id:'receita',nome:'Receitas novas',txt:l=>`${1+l} receitas na Forja`,max:5,c:150,f:2.3,ic:'livro'},
  {id:'habil',nome:'Gerentes proativos',txt:()=>'Usam a habilidade sozinhos',max:1,c:900,f:1,ic:'equipe'},
  {id:'auto',nome:'Compra automática',txt:()=>'Compra melhorias baratas sozinha. Liga em Fábrica',max:1,c:1600,f:1,ic:'modulo'}];
/* ---------- prestígio ---------- */
export const PREST={k:2,d:6e7,b:.03};
export const ARV=[
  {id:'renda',nome:'Marca famosa',txt:l=>`+${25*l}% em toda a renda`,max:20,c:3,f:1.55,ic:'estrela'},
  {id:'semente',nome:'Dinheiro guardado',txt:l=>`Começa com ${['R$ 20','R$ 5 mil','R$ 500 mil','R$ 50 mi','R$ 5 bi','R$ 500 bi'][l]}`,max:5,c:4,f:3.2,ic:'moeda'},
  {id:'equipe',nome:'Equipe fiel',txt:()=>'Os gerentes continuam no posto',max:1,c:8,f:1,ic:'equipe'},
  {id:'impulso',nome:'Mudança rápida',txt:l=>`Transporte e expedição começam no nível ${1+10*l}`,max:5,c:6,f:2.2,ic:'avanco'},
  {id:'gemas',nome:'Mina de gemas',txt:l=>`+${20*l}% de gemas em missões`,max:5,c:10,f:2.4,ic:'gema'},
  {id:'lote',nome:'Prensas gêmeas',txt:l=>`+${15*l}% de brinquedos por vez`,max:10,c:7,f:1.8,ic:'pilha'},
  {id:'refaz',nome:'Fábrica pronta',txt:()=>'Compra automática já ligada depois de mudar',max:1,c:30,f:1,ic:'modulo'}];
export const CIDADES=[
  {nome:'Vila Brinquedo',p:0,m:1,txt:'Onde tudo começou',ceu:'#a9dcf6'},{nome:'Praia do Patinho',p:1,m:1.5,txt:'Drones e visitas aparecem o dobro',ceu:'#9fe3f2'},
  {nome:'Serra Gelada',p:3,m:2.5,txt:'O forno vale o dobro, mas a energia custa 30% a mais',ceu:'#cfe2f2'},{nome:'Base Lunar',p:6,m:5,txt:'Prensa solta 50% a mais; o ânimo cai 10',ceu:'#0d1230'}];

/* ---------- reforços, tempo e conquistas ---------- */
export const REFORCOS=[{id:'x2',m:2,t:600,custo:15,nome:'Renda em dobro'},{id:'x4',m:4,t:300,custo:40,nome:'Renda x4'},{id:'x10',m:10,t:120,custo:90,nome:'Renda x10'}];
export const PULOS=[{h:1,custo:20},{h:4,custo:60},{h:24,custo:250}];
export const COLECAO=[['Patinho de Ouro','#ffc61a'],['Pião Encantado','#e8425a'],['Ioiô Cósmico','#2f8fe0'],['Boneca de Pano','#f08ab0'],['Trenzinho Expresso','#35b56a'],['Bilboquê Real','#a8692c'],['Dinossauro Verde','#5fb040'],['Foguete Lunar','#c9d1dc'],['Urso Remendado','#b87447'],['Cubo Impossível','#7d55d8'],['Pipa Furacão','#ff8a2b'],['Robô Zero','#3bc4c4']];
export const DIARIAS=[['niveis','Suba 40 níveis',40],['caixinha','Recolha 4 caixinhas',4],['conserto','Conserte 2 máquinas',2],['drone','Pegue 3 drones',3],['habil','Use 4 habilidades de gerente',4],['turbo','Use a hora extra 3 vezes',3],['ideia','Aproveite 2 ideias da equipe',2],['vende','Venda por 15 minutos',900]];
export const CONQ=[
  {id:'vida',nome:'Fortuna',un:'ganhos na vida',din:1,g:[1e4,1e7,1e11,1e15,1e20],v:s=>s.total},{id:'niveis',nome:'Mão na massa',un:'níveis comprados',g:[50,300,1e3,4e3,12e3],v:s=>s.cont.niveis||0},
  {id:'conserto',nome:'Quebra-galho',un:'máquinas consertadas',g:[3,15,50,150,400],v:s=>s.cont.conserto||0},{id:'drone',nome:'Olho no céu',un:'drones pegos',g:[3,20,80,250,700],v:s=>s.cont.drone||0},
  {id:'ger',nome:'Caça-talentos',un:'gerentes diferentes',g:[1,4,8,12,16],v:s=>Object.keys(s.ger).length},{id:'col',nome:'Colecionador',un:'brinquedos dourados',g:[1,4,7,10,12],v:s=>Object.keys(s.col).length},
  {id:'prest',nome:'Pé na estrada',un:'mudanças de cidade',g:[1,3,6,12,25],v:s=>s.prest},{id:'hora',nome:'Hora extra',un:'horas de jogo',g:[1,5,15,40,100],v:s=>s.foi/3600}];
export const CONQ_GEMA=[5,10,15,25,40];
export const EVENTOS=[
  {id:'natal',nome:'Oficina de Natal',moeda:'biscoitos',c:'#d62f45',g:['Gorro','Pinheiro','Trenó','Rena','Presente gigante']},{id:'espaco',nome:'Estação Orbital',moeda:'estrelas',c:'#3f55d8',g:['Satélite','Capacete','Cápsula','Robô lunar','Nave-mãe']},
  {id:'zumbi',nome:'Noite dos Zumbis',moeda:'cérebros de goma',c:'#4c9a3f',g:['Caveira','Abóbora','Morcego','Zumbi de corda','Castelo']},{id:'ouro',nome:'Corrida do Ouro',moeda:'pepitas',c:'#c98a10',g:['Bateia','Picareta','Vagonete','Cofre','Mina']}];
export const EV_METAS=[[2e3,'10 gemas',{g:10}],[2e5,'Chave de Ferro',{b:'ferro'}],[3e7,'20 gemas',{g:20}],[1e10,'Chave de Ouro',{b:'ouro'}],[1e13,'Chave Estelar',{b:'estelar'}]];
export const CODIGOS={BRINQUEDO:{g:50,t:'50 gemas'},MINASEMFUNDO:{b:'ouro',t:'1 chave de Ouro'},CRAUDETE:{r:'x4',t:'Renda x4 por 5 minutos'}};
/* em ordem: cada missão aponta para o lugar onde se resolve */
const l1=(s,i,k)=>s.lin[i].e[k].l,todas=(s,i,n)=>s.lin[i].e.every(e=>e.l>=n);
export const MISSOES=[
  {t:'Suba a prensa para o nível 3',ok:s=>l1(s,0,0)>=3,a:'0.0'},{t:'Contrate o gerente da expedição',ok:s=>s.posto.E,a:'E'},{t:'Abra o forno do patinho',ok:s=>l1(s,0,1)>0,a:'0.1'},{t:'Suba o transporte para o nível 5',ok:s=>s.T>=5,a:'T'},
  {t:'Contrate os gerentes da linha e do transporte',ok:s=>s.posto.L0&&s.posto.T,a:'0.0'},{t:'Construa o refeitório',ok:s=>s.sala.refeit,a:'refeit'},{t:'Abra a pintura do patinho',ok:s=>l1(s,0,2)>0,a:'0.2'},{t:'Leve a prensa ao nível 10',ok:s=>l1(s,0,0)>=10,a:'0.0'},
  {t:'Use a habilidade de um gerente',ok:s=>s.cont.habil>0,a:'gerentes'},{t:'Abra um baú',ok:s=>s.cont.bau>0,a:'loja'},{t:'Contrate mais um operador na prensa',ok:s=>s.lin[0].e[0].o>=2,a:'0.0'},{t:'Construa a sala de descanso',ok:s=>s.sala.descanso,a:'descanso'},
  {t:'Abra a Linha do Carrinho',ok:s=>s.lin[1].on,a:'L1'},{t:'Leve as 4 máquinas do patinho ao nível 25',ok:s=>todas(s,0,25),a:'0.1'},{t:'Construa a oficina',ok:s=>s.sala.oficina,a:'oficina'},{t:'Tenha 3 carregadores',ok:s=>s.it.carga>=3,a:'almox'},
  {t:'Construa o escritório',ok:s=>s.sala.escrit,a:'escrit'},{t:'Abra a Linha do Robô',ok:s=>s.lin[2].on,a:'L2'},{t:'Suba para o 1º andar',ok:s=>s.and>1,a:'A1'},{t:'Construa o laboratório',ok:s=>s.sala.lab,a:'lab'},{t:'Faça a primeira pesquisa',ok:s=>Object.keys(s.pes).length>0,a:'pesquisa'},
  {t:'Abra a Linha da Boneca',ok:s=>s.lin[3].on,a:'L3'},{t:'Construa a Forja',ok:s=>s.sala.forja,a:'forja'},{t:'Mude de cidade pela primeira vez',ok:s=>s.prest>0,a:'prestigio'},{t:'Abra a Linha do Foguete',ok:s=>s.lin[5].on,a:'L5'},{t:'Suba para o 2º andar',ok:s=>s.and>2,a:'A2'},
  {t:'Abra a Linha do Dinossauro',ok:s=>s.lin[6].on,a:'L6'},{t:'Complete a coleção dourada',ok:s=>Object.keys(s.col).length>=12,a:'metas'},{t:'Chegue à Base Lunar',ok:s=>s.cid===3,a:'prestigio'},{t:'Abra a Linha da Nave',ok:s=>s.lin[8].on,a:'L8'}];

/* Números, nomes e a planta da fábrica. Medidas em metros: x cresce para a direita, z para a frente. */
export const LINHAS=[
  {id:0,nome:'Linha do Patinho',item:'Patinho',z:-10,base:1,custo:0,cor:'#e8425a'},
  {id:1,nome:'Linha do Carrinho',item:'Carrinho',z:-5,base:50,custo:3e4,cor:'#2f8fe0'},
  {id:2,nome:'Linha do Robô',item:'Robô',z:0,base:2600,custo:4e6,cor:'#7d55d8'}];
/* w: quanto a etapa soma no valor do brinquedo */
export const ETAPAS=[
  {id:'prensa',nome:'Prensa',x:.5,w:1,custo:0,txt:'Dá forma ao brinquedo'},
  {id:'forno',nome:'Forno',x:-4.5,w:1.6,custo:40,txt:'Endurece a peça'},
  {id:'pintura',nome:'Pintura',x:-9.5,w:2.6,custo:320,txt:'Dá cor e deixa mais caro'},
  {id:'embala',nome:'Embalagem',x:-14,w:1.2,custo:0,txt:'Põe na caixa de presente'}];
export const MARCOS=[10,25,50,75,100,150,200,250,300,400,500];
export const XI=5.4,XF=-18,ZF=14.6; /* começo da esteira, coletora e caminhão */
/* salas: x e z do canto e tamanho; porta é o ponto de entrada */
export const SALAS={
  almox:{nome:'Almoxarifado',txt:'De onde sai a matéria das três linhas.',custo:0,x0:-3.4,x1:6,z0:5.4,z1:13,porta:[4.6,5.4],cor:'#e9a23b',itens:[
    {id:'estoque',nome:'Prateleiras',txt:'Mais 3 de matéria',custo:45,f:1.6,max:25},
    {id:'carga',nome:'Carregadores',txt:'Mais um carregador e 2 de matéria',custo:160,f:4.2,max:6}]},
  energia:{nome:'Casa de força',txt:'Cada máquina gasta energia. Faltou, tudo desacelera.',custo:0,x0:-16.4,x1:-10.2,z0:5.4,z1:13,porta:[-11.4,5.4],cor:'#f2c81e',itens:[
    {id:'gerador',nome:'Gerador',txt:'Mais 4 de energia',custo:55,f:1.62,max:20},
    {id:'solar',nome:'Placas solares',txt:'Mais 9 de energia',custo:2500,f:3.1,max:6}]},
  refeit:{nome:'Refeitório',txt:'Quem come bem volta animado.',custo:220,x0:9.6,x1:20,z0:-13,z1:-5.6,porta:[9.6,-9],cor:'#35b56a',itens:[
    {id:'mesas',nome:'Mesas',txt:'Mais 4 lugares',custo:130,f:3.1,max:6,ini:1},
    {id:'cozinha',nome:'Cozinha',txt:'Mais ânimo e comida mais rápida',custo:240,f:2.5,max:10,ini:1}]},
  descanso:{nome:'Sala de descanso',txt:'Sofá, TV e fliperama.',custo:2600,x0:9.6,x1:20,z0:-5,z1:1,porta:[9.6,-2],cor:'#e8425a',itens:[
    {id:'sofas',nome:'Sofás',txt:'Mais 3 lugares',custo:1500,f:3.3,max:4,ini:1},
    {id:'jogos',nome:'Fliperama',txt:'Mais ânimo e um lugar para jogar',custo:2200,f:2.7,max:6}]},
  oficina:{nome:'Oficina',txt:'Mecânicos correm sozinhos até a máquina quebrada.',custo:45e3,x0:-9.6,x1:-4,z0:5.4,z1:13,porta:[-5.2,5.4],cor:'#2f8fe0',itens:[
    {id:'mecanicos',nome:'Mecânicos',txt:'Mais um mecânico',custo:4e4,f:6,max:3,ini:1},
    {id:'manut',nome:'Manutenção',txt:'Máquinas quebram 12% menos',custo:5e4,f:2.8,max:6}]},
  escrit:{nome:'Escritório',txt:'Onde a fábrica vira empresa.',custo:35e4,x0:9.6,x1:20,z0:1.6,z1:7,porta:[9.6,4],cor:'#7d55d8',itens:[
    {id:'vendas',nome:'Vendas',txt:'Todo brinquedo vale 12% a mais',custo:25e4,f:2.6,max:15,ini:1},
    {id:'gerente',nome:'Gerentes',txt:'Mais 1 hora rendendo com o jogo fechado. O primeiro recolhe a caixinha',custo:35e4,f:3.4,max:6}]}};
export const COLECAO=[['Patinho de Ouro','#ffc61a'],['Pião Encantado','#e8425a'],['Ioiô Cósmico','#2f8fe0'],['Boneca de Pano','#f08ab0'],['Trenzinho Expresso','#35b56a'],['Bilboquê Real','#a8692c'],['Dinossauro Verde','#5fb040'],['Foguete Lunar','#c9d1dc'],['Urso Remendado','#b87447'],['Cubo Impossível','#7d55d8'],['Pipa Furacão','#ff8a2b'],['Robô Zero','#3bc4c4']];
/* em ordem: cada missão aponta para o lugar onde se resolve */
export const MISSOES=[
  {t:'Suba a prensa para o nível 3',ok:s=>s.lin[0].e[0].l>=3,a:'0.0'},{t:'Abra o forno do patinho',ok:s=>s.lin[0].e[1].l>0,a:'0.1'},{t:'Suba a embalagem para o nível 5',ok:s=>s.lin[0].e[3].l>=5,a:'0.3'},
  {t:'Construa o refeitório',ok:s=>s.sala.refeit,a:'refeit'},{t:'Abra a pintura do patinho',ok:s=>s.lin[0].e[2].l>0,a:'0.2'},{t:'Leve a prensa ao nível 10',ok:s=>s.lin[0].e[0].l>=10,a:'0.0'},
  {t:'Contrate um segundo operador na prensa',ok:s=>s.lin[0].e[0].o>=2,a:'0.0'},{t:'Tenha 2 mesas no refeitório',ok:s=>s.it.mesas>=2,a:'refeit'},{t:'Suba a esteira do patinho para o nível 5',ok:s=>s.lin[0].v>=5,a:'0.0'},
  {t:'Construa a sala de descanso',ok:s=>s.sala.descanso,a:'descanso'},{t:'Abra a Linha do Carrinho',ok:s=>s.lin[1].on,a:'L1'},{t:'Leve as 4 máquinas do patinho ao nível 25',ok:s=>s.lin[0].e.every(e=>e.l>=25),a:'0.1'},
  {t:'Construa a oficina',ok:s=>s.sala.oficina,a:'oficina'},{t:'Abra a pintura do carrinho',ok:s=>s.lin[1].e[2].l>0,a:'1.2'},{t:'Tenha 3 carregadores',ok:s=>s.it.carga>=3,a:'almox'},
  {t:'Construa o escritório',ok:s=>s.sala.escrit,a:'escrit'},{t:'Leve as 4 máquinas do carrinho ao nível 25',ok:s=>s.lin[1].e.every(e=>e.l>=25),a:'1.0'},{t:'Contrate 3 operadores na pintura do carrinho',ok:s=>s.lin[1].e[2].o>=3,a:'1.2'},
  {t:'Abra a Linha do Robô',ok:s=>s.lin[2].on,a:'L2'},{t:'Instale 2 placas solares',ok:s=>s.it.solar>=2,a:'energia'},{t:'Tenha 40 pessoas trabalhando',ok:s=>s.gente>=40,a:'2.0'},
  {t:'Abra as 4 etapas do robô',ok:s=>s.lin[2].e.every(e=>e.l>0),a:'2.1'},{t:'Leve as 4 máquinas do robô ao nível 50',ok:s=>s.lin[2].e.every(e=>e.l>=50),a:'2.0'},{t:'Complete a coleção dourada',ok:s=>Object.keys(s.col).length>=12,a:null},{t:'Leve todas as máquinas ao nível 100',ok:s=>s.lin.every(l=>l.e.every(e=>e.l>=100)),a:'2.0'}];

/* Tudo que é número ou nome do jogo mora aqui. */
const PROD=[
  {id:'dog',nome:'Cachorro-quente',base:3,t:1.9,custo:0,tipo:'chapa'},
  {id:'caldo',nome:'Caldo de cana',base:7,t:1.6,custo:120,tipo:'copo'},
  {id:'pastel',nome:'Pastel de feira',base:20,t:2.4,custo:2200,tipo:'oleo'},
  {id:'coxinha',nome:'Coxinha',base:62,t:2.7,custo:26e3,tipo:'oleo'},
  {id:'espeto',nome:'Churrasquinho',base:200,t:3.2,custo:3e5,tipo:'chapa'},
  {id:'acaraje',nome:'Acarajé',base:680,t:3.5,custo:36e5,tipo:'oleo'},
  {id:'acai',nome:'Açaí',base:2400,t:2.9,custo:45e6,tipo:'copo'},
  {id:'xtudo',nome:'X-Tudo',base:9000,t:4.2,custo:6e8,tipo:'chapa'}];
const MARCOS=[10,25,50,75,100,150,200,250,300,400,500];
/* melhorias da cidade: recomeçam a cada franquia */
const MELH=[
  {id:'chapa',nome:'Fogão industrial',txt:'Preparo 10% mais rápido',custo:300,f:3.1,max:15},
  {id:'letreiro',nome:'Letreiro de LED',txt:'12% mais fregueses',custo:600,f:3.6,max:18},
  {id:'balcao',nome:'Balcão maior',txt:'Mais um lugar na fila',custo:900,f:22,max:3},
  {id:'banco',nome:'Banquinho e ventilador',txt:'Paciência 12% maior',custo:400,f:4,max:10},
  {id:'bandeja',nome:'Estufa',txt:'Guarda mais 2 lanches prontos por estação',custo:800,f:7,max:8},
  {id:'caixinha',nome:'Caixinha de gorjeta',txt:'Gorjetas 25% maiores',custo:600,f:3.6,max:15},
  {id:'molho',nome:'Molho da casa',txt:'Tudo vale 15% a mais',custo:4e3,f:5,max:20}];
const FUNC=[
  {id:'garcom',nome:'Garçom',txt:'Entrega pedidos prontos sozinho. Cada nível deixa mais rápido',custo:6e3,f:8,max:10},
  {id:'caixa',nome:'Caixa',txt:'Recolhe as gorjetas do balcão',custo:15e3,f:1,max:1},
  {id:'motoboy',nome:'Motoboy fixo',txt:'Enche as encomendas sozinho',custo:5e5,f:1,max:1},
  {id:'locutor',nome:'Locutor de porta',txt:'Chama a Hora do Pico quando ela carrega',custo:6e6,f:1,max:1}];
/* permanentes: pagos com estrelas */
const PERK=[
  {id:'receita',nome:'Receita de família',txt:'Lucro +30%',custo:2,f:1.45,max:40},
  {id:'capital',nome:'Capital de giro',txt:'Começa a cidade com mais dinheiro',custo:2,f:1.9,max:8},
  {id:'fiel',nome:'Equipe fiel',txt:'Mais um cozinheiro já vem contratado',custo:3,f:1.6,max:8},
  {id:'fogo',nome:'Mão rápida',txt:'Preparo 8% mais rápido',custo:2,f:1.6,max:10},
  {id:'fama',nome:'Fama na internet',txt:'8% mais fregueses',custo:2,f:1.6,max:10},
  {id:'ponto',nome:'Olho no ponto',txt:'Faixa dourada maior',custo:3,f:1.8,max:5},
  {id:'pico',nome:'Pico esticado',txt:'Hora do Pico dura mais 3 segundos',custo:3,f:1.7,max:5},
  {id:'ima',nome:'Ponto turístico',txt:'Fregueses raros 20% mais comuns',custo:3,f:1.6,max:8},
  {id:'noite',nome:'Turno da noite',txt:'Rende por mais 2 horas com o jogo fechado',custo:3,f:1.6,max:5},
  {id:'geral',nome:'Gerente geral',txt:'Recolhe os royalties das franquias',custo:12,f:1,max:1}];
/* lon e lat servem para o mapa */
const CID=[
  {nome:'São Paulo',esp:0,regra:'Selva de pedra: 20% mais fregueses',lon:-46.6,lat:-23.5},
  {nome:'Rio de Janeiro',esp:1,regra:'Turista generoso: gorjetas 60% maiores',lon:-43.2,lat:-22.4},
  {nome:'Belo Horizonte',esp:3,regra:'Trem sem pressa: paciência 40% maior',lon:-43.9,lat:-19.4},
  {nome:'Salvador',esp:5,regra:'Axé: o combo dura 60% mais',lon:-38.9,lat:-12.9},
  {nome:'Recife',esp:4,regra:'Frevo: a Hora do Pico carrega 60% mais rápido',lon:-35.6,lat:-8},
  {nome:'Belém',esp:6,regra:'Terra de lenda: o dobro de fregueses raros',lon:-48.5,lat:-1.8},
  {nome:'Curitiba',esp:2,regra:'Frio dá fome: um lanche a mais por pedido',lon:-49.6,lat:-25.6},
  {nome:'Brasília',esp:7,regra:'Reunião sem fim: encomendas pagam o dobro',lon:-47.9,lat:-15.8}];
const RARO=[
  {id:'caramelo',nome:'Vira-lata Caramelo',txt:'Paga com carinho. E com o dinheiro que achou no chão.'},
  {id:'vovo',nome:'Dona Zefa',txt:'Diz que o dela é melhor. Repete três vezes.'},
  {id:'motoca',nome:'Motoca',txt:'Nunca tirou o capacete. Ninguém sabe como come.'},
  {id:'capivara',nome:'Capivara Zen',txt:'Não tem pressa. Não tem boleto.'},
  {id:'palhaco',nome:'Palhaço Pitoco',txt:'Pede sem cebola e chora mesmo assim.'},
  {id:'saci',nome:'Saci',txt:'Some com o guardanapo e volta para rir.'},
  {id:'et',nome:'ET de Varginha',txt:'Veio de longe só pelo molho verde.'},
  {id:'cangaceiro',nome:'Cangaceiro',txt:'Pede com educação. Você atende rapidinho.'},
  {id:'boto',nome:'Boto de Chapéu',txt:'Charmoso, cheiroso e um pouco molhado.'},
  {id:'lobis',nome:'Lobisomem',txt:'Só aparece com fome. Sempre está com fome.'},
  {id:'robo',nome:'Robô Fiscal 3000',txt:'Avaliou o tempero: 9,87 de 10.'},
  {id:'rei',nome:'Rei do Podrão',txt:'O dono da receita original. Uma lenda.'}];
const CONQ=[
  {id:'s1',nome:'Primeira fila',txt:'Atenda 50 fregueses',k:'serv',n:50},
  {id:'s2',nome:'Casa cheia',txt:'Atenda 1.000 fregueses',k:'serv',n:1e3},
  {id:'s3',nome:'Fila dobrando a esquina',txt:'Atenda 10.000 fregueses',k:'serv',n:1e4},
  {id:'p1',nome:'No ponto',txt:'Acerte 50 preparos na faixa dourada',k:'perf',n:50},
  {id:'p2',nome:'Mestre da chapa',txt:'Acerte 1.000 preparos na faixa dourada',k:'perf',n:1e3},
  {id:'c1',nome:'Mão nervosa',txt:'Chegue a um combo de 25',k:'comboMax',n:25},
  {id:'c2',nome:'Polvo',txt:'Chegue a um combo de 100',k:'comboMax',n:100},
  {id:'r1',nome:'Aguenta o tranco',txt:'Passe por 10 Horas do Pico',k:'picos',n:10},
  {id:'e1',nome:'Entrega garantida',txt:'Complete 25 encomendas',k:'encs',n:25},
  {id:'b1',nome:'Xô, pombo',txt:'Espante 20 pombos',k:'pombos',n:20},
  {id:'f1',nome:'Cozinha limpa',txt:'Passe em 10 fiscalizações',k:'fisc',n:10},
  {id:'a1',nome:'Dono de franquia',txt:'Abra a primeira franquia',k:'franq',n:1},
  {id:'a2',nome:'Império do Podrão',txt:'Abra 8 franquias',k:'franq',n:8}];
const MISS=[
  {k:'serv',txt:n=>`Atenda ${n} fregueses`,n:q=>20+10*Math.min(q,18)},
  {k:'perf',txt:n=>`Acerte ${n} na faixa dourada`,n:q=>8+3*Math.min(q,14)},
  {k:'moedas',txt:n=>`Recolha ${n} gorjetas`,n:q=>15+7*Math.min(q,15)},
  {k:'niveis',txt:n=>`Compre ${n} níveis de lanche`,n:q=>10+4*Math.min(q,15)},
  {k:'picos',txt:n=>n>1?`Passe por ${n} Horas do Pico`:'Passe por uma Hora do Pico',n:q=>q>5?2:1},
  {k:'encs',txt:n=>n>1?`Complete ${n} encomendas`:'Complete uma encomenda',n:q=>q>5?2:1}];

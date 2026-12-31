/* Números, textos e a planta. Sem 3D. */
export const PRISOES=[{id:'vila',nome:'Xilindró da Vila',m:1,ceu:'#a9dcf6'},{id:'ilha',nome:'Ilha de Ferro',m:6,ceu:'#8fd3ea'}];
export const VEL=3.6; /* passo dos presos */
/* fases do dia, trocadas pela sirene. et: etapas que atendem; resto: o que faz quem sobra */
export const FASES=[
  {id:'banho',nome:'Banho',t:34,h:6,d:1.5,et:['banho']},
  {id:'comida',nome:'Café',t:34,h:7.5,d:1,et:['comida','oeste']},
  {id:'plantio',nome:'Plantação',t:48,h:8.5,d:2.5,et:['plantacao'],resto:'faxina'},
  {id:'trabalho',nome:'Trabalho',t:46,h:11,d:3,et:['cozinha','oficina','lavanderia'],resto:'faxina'},
  {id:'sol',nome:'Banho de sol',t:36,h:14,d:1.5,et:['patio','quadra','academia'],resto:'patio'},
  {id:'visita',nome:'Visita',t:34,h:15.5,d:2,et:['visita','biblio','cantina'],resto:'livre'},
  {id:'jantar',nome:'Jantar',t:34,h:17.5,d:1.5,et:['comida','oeste']},
  {id:'dormir',nome:'Cela',t:38,h:19,d:11,et:['cela']}];
/* 0 dia, 1 tarde, 2 noite */
export const PERIODO=['Dia','Tarde','Noite'],periodo=id=>id==='sol'||id==='visita'?1:id==='jantar'||id==='dormir'?2:0;
export const TRAB=['cozinha','oficina','lavanderia'];
export const NEC={fome:'Fome',hig:'Higiene',sono:'Sono',lazer:'Lazer',seg:'Segurança'};
/* v: ganho no nível 1, t: segundos, c: custo do nível 2, r: aumento, vm: vagas máximas, cv e fv: custo da vaga e aumento, a e l: água e luz por vaga */
const E=(sala,nome,vaga,v,t,c,r,vm,cv,fv,x={})=>({sala,nome,vaga,v,t,c,r,vm,cv,fv,a:0,l:1,...x});
export const ETAPAS={
  revista:E('recep','Revista','Mais um guichê de revista',6,6,9,1.112,3,260,60),
  foto:E('recep','Foto','Mais uma câmera',6,4.5,12,1.112,3,320,60),
  uniforme:E('recep','Uniforme','Mais um balcão de uniforme',8,5.5,16,1.112,3,380,60),
  banho:E('banho','Banho','Mais um chuveiro',8,8,22,1.114,10,60,2.6,{a:2,n:{hig:62},ini:2}),
  comida:E('comida','Refeição','Mais um balcão',11,6,34,1.114,4,220,14,{a:1,l:2,n:{fome:66}}),
  patio:E('patio','Banho de sol','Mais um aparelho',9,12,45,1.114,8,120,2.7,{l:0,n:{lazer:52},ini:2}),
  cozinha:E('cozinha','Cozinha','Mais um fogão',45,15,340,1.116,4,800,7,{a:2,l:3,n:{lazer:6},ini:1,ala:280}),
  visita:E('visita','Visita','Mais uma cabine',130,12,4200,1.116,6,8e3,3.4,{n:{lazer:46},ini:2,ala:7e3}),
  plantacao:E('plantacao','Plantação','Mais um canteiro',300,13,16e3,1.116,8,4e4,3.3,{a:3,n:{lazer:4},ini:2,ala:22e3}),
  oficina:E('oficina','Oficina','Mais uma bancada',600,15,5e4,1.116,6,12e4,3.6,{l:3,n:{lazer:8},ini:2,ala:7e4}),
  quadra:E('quadra','Quadra','Mais um jogador',3200,13,6e5,1.117,8,14e5,2.6,{l:1,n:{lazer:62},ini:4,ala:8e5}),
  lavanderia:E('lavanderia','Lavanderia','Mais uma máquina',15e3,14,8e6,1.117,6,14e6,3.6,{a:3,l:3,n:{hig:14},ini:2,ala:12e6}),
  oeste:E('oeste','Refeitório Oeste','Mais um balcão',2600,6,45e4,1.116,4,9e5,5,{a:1,l:2,n:{fome:66},ini:2,ala:3e5}),
  academia:E('academia','Academia','Mais um aparelho',36e3,13,24e6,1.117,8,4e7,2.8,{l:2,n:{lazer:58},ini:3,ala:3e7}),
  enf:E('enf','Enfermaria','Mais uma maca',9e4,14,8e7,1.117,5,2e8,4.5,{a:1,l:2,n:{},ini:2,ala:6e7}),
  biblio:E('biblio','Biblioteca','Mais uma mesa',26e4,13,8e8,1.117,6,12e8,3.6,{l:1,n:{lazer:44},ini:3,ala:2e8}),
  cantina:E('cantina','Cantina','Mais um balcão de venda',900,8,3e4,1.116,4,12e4,4,{a:1,l:1,n:{lazer:30,fome:12},ini:2,ala:9e4}),
  condicional:E('condicional','Audiência','Mais uma mesa de audiência',40,9,700,1.11,3,2e4,8,{n:{},ini:1,ala:1100})};
/* reputação que cada obra pede */
export const REPUT={visita:4,oficina:9,quadra:16,canil:20,lavanderia:26,enf:34,biblio:42};
/* obras que não atendem preso */
export const OBRAS={arsenal:{c:2e7,txt:'Libera o guarda blindado e o atirador de elite, para segurar preso de alta periculosidade.'},canil:{c:35e5,txt:'Libera a patrulha com cachorro e faz a guarda chegar 20% antes.'},
  espera:{c:6e3,txt:'Quem chega sem cela livre espera sentado aqui, até 4 pessoas, em vez de voltar no ônibus.'},
  recicla:{c:45e4,txt:'Cada refeição servida deixa lixo, e o lixo vira energia: abate até metade da conta das 12:00 ou é vendido na hora.'},
  cameras:{c:25e5,txt:'Vigia um bloco. Briga, túnel ou fuga de lá aparece 10 segundos antes, e um toque resolve sem luta.'},
  escola:{c:4e7,txt:'Até 6 matriculados trocam o Trabalho pela aula. Depois de 3 aulas, quem sai reabilitado rende 2,5 vezes mais.'}};
/* plantação: cinco níveis da lavoura, três culturas e três regimes. v: ganho, t: tempo, rec: recusa */
export const LAVOURA=[{nome:'Horta simples',txt:'Rega na mão',v:1,t:1,rec:0},{nome:'Aspersores',txt:'Metade do braço, mais ritmo',v:1.4,t:.8,rec:.02,c:9e4},{nome:'Adubo orgânico',txt:'Cresce 35% mais rápido',v:2.2,t:.7,rec:.03,c:25e5},{nome:'Estufa',txt:'Chuva e calor não atrapalham',v:5,t:.7,rec:.05,c:8e7},{nome:'Hidroponia',txt:'Produção altíssima com menos recusa',v:12,t:.55,rec:.1,c:45e7}];
export const CULTURAS={verdura:{nome:'Verduras',txt:'Rápida. Enche a cozinha de comida fresca',v:1,t:1,rec:0,cx:3},cafe:{nome:'Café',txt:'Paga 60% a mais e exporta em dobro. Trabalho pesado: +6% de recusa',v:1.6,t:1.35,rec:.06,cx:1.5},ervas:{nome:'Ervas medicinais',txt:'Abastece a enfermaria e cura machucado na metade do tempo',v:1.1,t:1.1,rec:0,cx:0}};
export const REGIMES=[{nome:'Padrão',pag:1,rec:.08,ten:0,des:1,txt:'Pagamento normal e pouca recusa'},{nome:'Duro',pag:1.45,rec:.18,ten:8,des:1.15,txt:'Trabalho paga 45% a mais. Menos banho de sol e mais recusa'},{nome:'Severo',pag:2.1,rec:.3,ten:16,des:1.3,txt:'Trabalho paga 110% a mais. Tem meta diária na horta: falhar dá multa'}];
/* solitária: cinco níveis. t: castigo em segundos */
export const SOLIT=[{nome:'Concreto cru',t:60,c:0,txt:'O preso sai mais estressado'},{nome:'Porta de aço e ventilação',t:52,c:9e3,txt:'O preso não sai mais estressado'},{nome:'Cama, vaso e câmera',t:45,c:12e4,txt:'Quem entra machucado sai curado'},{nome:'Isolamento e luz',t:38,c:6e6,txt:'Às vezes o preso sai mais perto da reabilitação'},{nome:'Triagem psicológica',t:30,c:16e7,txt:'Reabilita durante o castigo e diminui a recusa'}];
export const CHECKIN=['revista','foto','uniforme'];
/* nível em que o ganho dobra */
export const MARCOS=[10,25,50,75,100,150,200];
/* blocos de cela: o primeiro já vem com duas */
export const BLOCOS=[{nome:'Bloco A',c:0,cor:'#ff9a3d'},{nome:'Bloco B',c:18e3,cor:'#4aa8e8'},{nome:'Bloco C',c:16e6,cor:'#4dbb6e'},{nome:'Bloco D',c:15e8,cor:'#a071e0'},{nome:'Bloco E',c:3e10,cor:'#e8557a'},{nome:'Bloco F',c:15e11,cor:'#2bb3a3'}];
export const CELAS=48,CELA={c:40,r:1.7};
/* ---------- prestígio ---------- */
/* renda de cada presídio da rede; depois do último, 2,2 vezes por unidade */
export const PAGA_UN=[1,3,8,20,50];
/* meta: dinheiro ganho no presídio atual. f: quanto a meta cresce a cada um */
export const META_UN={t:1.2e8,f:25};
/* a partir de qual presídio (0 é o primeiro) cada coisa aparece */
export const LIBERA={beliche:1,oeste:1,g_medico:1,academia:2,arsenal:2,chefes:2,g_blindado:2,g_atirador:2,b4:3,g_comandante:3,b5:4};
export const PREST=[null,
  ['Beliches: 2 presos por cela','Ala oeste com o Refeitório Oeste','Guarda médico'],
  ['Presos de alta periculosidade','Academia','Arsenal, com guarda blindado e atirador de elite'],
  ['Bloco E, com mais 8 celas','Guarda comandante','Até 3 presos perigosos de uma vez'],
  ['Bloco F, com mais 8 celas','Até 4 presos perigosos de uma vez']];
/* por bloco: custo, e quanto cada um paga quando divide a cela */
export const BELICHE={c:[4e3,15e4,6e7,5e9,2e11,8e12],paga:.75};
/* alta periculosidade. vid: quantas vezes levanta; f: resistência */
export const CHEFES={
  muralha:{nome:'Zé Muralha',vid:3,f:1.25,txt:'Aguenta pancada como ninguém: levanta duas vezes'},
  ligeiro:{nome:'Ligeirinho',vid:2,f:.9,txt:'O mais rápido da prisão: tenta fugir muito mais'},
  toupeira:{nome:'Mestre Toupeira',vid:2,f:1,txt:'Cava duas vezes e meia mais rápido'},
  semmedo:{nome:'Nonato Sem Medo',vid:4,f:.8,txt:'Não teme guarda: levanta três vezes e não aceita conversa'},
  chefao:{nome:'Dom Baltazar',vid:2,f:1.1,txt:'Nunca vem sozinho: chama quatro capangas'}},CHEFE_PAGA=2.8;
/* cada bloco tem mobília própria; tudo aparece dentro da cela */
export const MOBILIA=[
  {id:'cama',nome:'Cama',nv:['Colchonete','Beliche de ferro','Cama ortopédica','Cama ergonômica','Cápsula de sono'],c:60,ef:'Dorme melhor e a diária sobe'},
  {id:'vaso',nome:'Vaso e pia',nv:['Vaso simples','Vaso de inox','Vaso e pia','Vaso automático','Sanitário ecológico'],c:150,ef:'Mais higiene. No último, a cela gasta 30% menos água'},
  {id:'janela',nome:'Janela',nv:['Parede fechada','Grade estreita','Vidro blindado','Claraboia','Climatizador solar'],c:420,ef:'Menos estresse e menos gasto de energia'},
  {id:'tv',nome:'Lazer na cela',nv:['Baralho','Rádio','TV de tubo','TV com videogame','Tablet educativo'],c:1600,ef:'Mais lazer. O tablet ajuda a reabilitar'},
  {id:'porta',nome:'Porta da cela',nv:['Grade enferrujada','Porta de ferro','Blindada com visor','Eletromagnética','Biométrica'],c:500,ef:'A rebelião demora até 5 vezes mais para vencer a guarda'},
  {id:'piso',nome:'Piso antitúnel',nv:['Cimento rachado','Concreto liso','Epóxi','Malha de aço','Sensor sísmico'],c:700,ef:'Cavar demora mais. O sensor avisa no começo do túnel'},
  {id:'luz',nome:'Luz e câmera',nv:['Lâmpada piscando','Luminária','LED','LED com câmera','Sensor térmico'],c:900,ef:'Evita briga dentro da cela'},
  {id:'armario',nome:'Armário',nv:['Caixote','Prateleira','Armário de metal','Cofre transparente','Raio X'],c:1200,ef:'Acha objeto proibido quando o preso entra'},
  {id:'mesa',nome:'Mesa de estudo',nv:['Jornais','Banquinho','Mesa dobrável','Escrivaninha','Terminal de estudo'],c:1500,ef:'Reabilitação até 2,5 vezes mais rápida'},
  {id:'fone',nome:'Interfone',nv:['Sem botão','Campainha','Interfone','Painel digital','Triagem inteligente'],c:2500,ef:'Atende quem está nervoso antes da briga'}];
export const MI=Object.fromEntries(MOBILIA.map((m,i)=>[m.id,i]));
/* prêmio do bloco com as 8 celas no nível 3 em tudo */
export const ESPEC=[{nome:'Reabilitação',txt:'+30% de pontos no Passe'},{nome:'Trabalho pesado',txt:'+40% no trabalho'},{nome:'Segurança máxima',txt:'60% menos túnel e fuga'},{nome:'Ala VIP',txt:'+50% no check-in'},{nome:'Cozinha própria',txt:'+40% nas refeições'},{nome:'Ala modelo',txt:'+20% em todo o dinheiro'}];
/* presos: o uniforme mostra a periculosidade */
export const NIVEIS=[{nome:'Mínima',pag:1,pts:1,re:1.15,cor:'#b3cbe2',forma:'quadrado',cal:'#8fabc8',li:'#ffffff'},{nome:'Média',pag:2.5,pts:2,re:1,cor:'#ff8a2b',forma:'triangulo',cal:'#ef7a1a',li:'#ffffff'},{nome:'Máxima',pag:6,pts:3,re:.8,cor:'#9a2747',forma:'losango',cal:'#7c1c38',li:'#ffd9e0'},{nome:'Supermax',pag:15,pts:5,re:.6,cor:'#2b2733',forma:'astro',cal:'#211e28',li:'#a56be0'}];
export const TRACOS={estudioso:{nome:'Estudioso',txt:'Reabilita 40% mais rápido'},brigao:{nome:'Brigão',txt:'Briga dá mais trabalho'},escapista:{nome:'Escapista',txt:'Cava 60% mais rápido'},magnata:{nome:'Magnata',txt:'Paga o dobro no check-in e na visita'},calmo:{nome:'Calmo',txt:'Nunca entra em rebelião'},reincidente:{nome:'Reincidente',txt:'Voltou: paga o dobro e é mais perigoso'}};
/* facções: rivais no mesmo bloco brigam mais */
export const FACCOES={ferro:{nome:'Ferro-Velho',cor:'#ff7a1a',txt:'Trabalho paga 30% a mais, mas some com ferramenta'},sombra:{nome:'Sombra',cor:'#8a4be0',txt:'Cava 40% mais rápido e esconde melhor'},colar:{nome:'Colarinho',cor:'#ffc61a',txt:'Paga 50% a mais em tudo, mas suborna guarda'}};
/* obras sem sala: aparecem na cena e valem para a prisão toda */
export const ESTR={
  cobertura:{nome:'Cobertura do pátio',c:1500,ic:'agenda',txt:'Ninguém se irrita no banho de sol em dia de chuva'},
  doca:{nome:'Doca de carga',c:9e3,ic:'mala',txt:'Caminhão abastece cozinha, enfermaria, biblioteca e oficina: com estoque, elas pagam 25% a mais. E as encomendas saem por 60% a mais'},
  eclusa:{nome:'Portão duplo',c:25e3,ic:'cela',txt:'Um portão só abre com o outro fechado: 40% menos fuga'},
  passarela:{nome:'Passarela dos guardas',c:4e5,ic:'andar',txt:'Guardas vigiam do alto e agem de cima: força +20%'},
  terapia:{nome:'Capela e terapia',c:12e4,ic:'balao',txt:'Conversa toda semana: a tensão da prisão cai 25%'},
  solar:{nome:'Painéis solares',c:15e5,ic:'sol',txt:'Energia +20%'},
  uniforme:{nome:'Uniforme de trabalho',c:28e3,ic:'bota',se:'plantacao',txt:'Bota e luva para todos: 5% menos recusa na Plantação'},
  sombrite:{nome:'Cerca e sombrite',c:35e3,ic:'sol',se:'plantacao',txt:'Chuva e calor não atrapalham a horta: 8% menos recusa'},
  capataz:{nome:'Capataz',c:55e3,ic:'equipe',se:'plantacao',txt:'Um guarda fixo na horta: 7% menos recusa'},
  manut:{nome:'Equipe de manutenção',c:6e4,ic:'chave',txt:'Mais um técnico: consertos 60% mais rápidos'},
  cisterna:{nome:'Cisterna da chuva',c:11e4,ic:'gota',se:'plantacao',txt:'Com chuva, a horta não gasta água e a reserva enche mais rápido'},
  detector:{nome:'Detector de metais',c:3e5,ic:'radar',se:'plantacao',txt:'Recolhe 85% dos objetos na saída da horta e da oficina'},
  disciplinar:{nome:'Ala disciplinar',c:45e4,ic:'cela',txt:'A Solitária passa a caber 8, com um guarda fixo na escolta'},
  patio2:{nome:'Pátio de logística',c:9e5,ic:'mala',se:'doca',txt:'Dois caminhões: a doca é atendida na metade do tempo'},
  expresso:{nome:'Portão expresso',c:3e6,ic:'avanco',txt:'Check-in 30% mais rápido'},
  agro:{nome:'Centro de logística agrícola',c:25e7,ic:'pilha',se:'plantacao',txt:'A horta exporta safra premium: a sobra rende quase 4 vezes mais'},
  drone:{nome:'Drone de vigilância',c:9e6,ic:'radar',txt:'Patrulha o muro: 35% menos fuga e fujão pego mais rápido'}};
/* salas que gastam estoque quando há doca */
export const SUP={cozinha:'Alimentos',oficina:'Madeira e aço',enf:'Remédios',biblio:'Livros'};
export const CLIMAS={sol:{nome:'Céu limpo',ic:'sol'},chuva:{nome:'Chuva',ic:'gota'},neblina:{nome:'Neblina',ic:'andar'}};
/* o que o líder da rebelião pede */
export const DEMANDAS={refeicao:{txt:'Queremos refeição melhor hoje',m:40},folga:{txt:'Pular o próximo turno de trabalho',m:0},dinheiro:{txt:'Queremos uma ajuda em dinheiro',m:60}};
/* cenário de cada unidade da rede */
export const UNIDADES=[{id:'vila',nome:'Xilindró da Vila',ceu:'#a9dcf6'},{id:'deserto',nome:'Complexo do Deserto',ceu:'#ffd9a0'},{id:'neve',nome:'Presídio da Montanha',ceu:'#cfe4f5'},{id:'ilha',nome:'Ilha de Segurança Máxima',ceu:'#8fd3ea'}];
export const CONTRATOS=[
  {id:'reab',ic:'livro',txt:n=>`Reabilite ${n} presos`,n:[8,15,25],k:['reab']},
  {id:'at',ic:'comida',txt:n=>`Atenda ${n} presos nas etapas`,n:[150,300,600],k:['at']},
  {id:'apre',ic:'lupa',txt:n=>`Recolha ${n} objetos proibidos`,n:[4,8,14],k:['apre']},
  {id:'ordem',ic:'escudo',txt:n=>`Contenha ${n} confusões`,n:[4,8,14],k:['briga','tunel','fuga','rebeliao','chefe']},
  {id:'enc',ic:'mala',txt:n=>`Produza ${n} encomendas na Oficina`,n:[6,15,30],k:['enc'],se:s=>s.et.oficina},
  {id:'max',ic:'cela',txt:n=>`Aloje ${n} presos de Máxima ou acima por 3 dias sem fuga`,n:[2,5,10],dias:3,se:s=>s.rep>=45}];
export const PROIBIDO={colher:'Colher',chave:'Chave de fenda',espeto:'Espeto improvisado',celular:'Celular',remedio:'Remédio escondido',dinheiro:'Rolo de dinheiro',enxada:'Lâmina de enxada'};
export const CLASSES={choque:{nome:'Tropa de choque',ic:'escudo',txt:'25% mais força, e as confusões acabam antes'},k9:{nome:'Patrulha K9',ic:'pata',txt:'Cachorro, 40% mais veloz e acha 85% dos túneis'},negociador:{nome:'Negociador',ic:'balao',txt:'Acalma a turma e encerra rebelião na conversa'},inspetor:{nome:'Inspetor',ic:'lupa',txt:'Acha objeto proibido e dobra o prêmio'},medico:{nome:'Médico',ic:'cama',txt:'Machucado sara em metade do tempo. Guarda caído se recupera 25% mais cedo por médico'},blindado:{nome:'Blindado',ic:'colete',ars:1,txt:'35% mais força contra preso perigoso. Com dois, ninguém derruba a guarda'},atirador:{nome:'Atirador de elite',ic:'alvo',ars:1,txt:'Dardo tranquilizante: age antes dos outros chegarem'},comandante:{nome:'Comandante',ic:'estrela',txt:'A equipe toda fica 15% mais forte. Só um conta'}};
export const RARO=['Nenhum','Comum','Raro','Épico','Lendário'],PECA=['Colete','Botas','Rádio'];
export const NOMESG=['Moura','Dirce','Tavares','Neide','Rocha','Ivone','Barbosa','Cida','Peixoto','Lurdes','Farias','Zuleide','Bastos','Marlene','Pires','Odete'];
export const SKINS={azul:{nome:'Farda azul',a:'#33529c',b:'#26407e'},swat:{nome:'Tropa preta',a:'#2b303b',b:'#1b1e26'},ilha:{nome:'Guarda da ilha',a:'#1f8a80',b:'#145c56'},ouro:{nome:'Farda dourada',a:'#e0a51f',b:'#8a5a10'}};
/* direção: três ramos */
const t=(id,nome,max,ic,txt)=>({id,nome,max,ic,txt});
export const TALENTOS=[
  {nome:'Linha-dura',cor:'#c8364e',l:[t('conten','Contenção',10,'escudo',n=>`Força da guarda +${n*10}%`),t('torre','Torres de vigia',3,'radar',n=>`${n*12}% menos fuga e tensão`),t('revista','Revista rápida',4,'lupa',n=>`Revista geral volta ${n*35}s antes`),t('protocolo','Protocolo de contenção',4,'cela',n=>`Trancar bloco volta ${n*25}s antes`),t('ferro','Disciplina de ferro',5,'escudo',n=>`Castigo ${n*12}% mais rápido e a turma sente mais`)]},
  {nome:'Humanista',cor:'#1f8a50',l:[t('reab','Acolhimento',10,'livro',n=>`Reabilitação +${n*12}%`),t('curso','Cursos',5,'chave',n=>`Trabalho paga +${n*10}%`),t('escuta','Escuta',5,'balao',n=>`${n*8}% menos briga`)]},
  {nome:'Engenharia',cor:'#1f74b8',l:[t('gasto','Economia',8,'motor',n=>`Gasta ${n*8}% menos água e energia`),t('reparo','Autorreparo',3,'engrenagem',n=>`Conserto sozinho em ${75-n*12}s`),t('mecan','Mecanização da lavoura',5,'motor',n=>`Horta ${n*6}% mais rápida, com ${n*8}% menos água`),t('expresso','Check-in expresso',5,'avanco',n=>`Check-in ${n*10}% mais rápido`)]}];
/* um por dia do calendário */
export const MODS=[{id:'calor',nome:'Onda de calor',ic:'sol',txt:'Tudo paga 35% a mais. A água acaba mais rápido.'},{id:'massa',nome:'Visita em massa',ic:'equipe',txt:'Visita paga 3 vezes mais. Entra mais objeto proibido.'},{id:'auditoria',nome:'Auditoria',ic:'lupa',txt:'Fique 4 minutos sem fuga nem apagão e ganhe a verba federal.'},{id:'transf',nome:'Transferência',ic:'onibus',txt:'Ônibus chega na metade do tempo, com presos mais perigosos.'}];
export const DIARIAS=[{id:'ordem',nome:'Ordem na casa',txt:'Contenha 3 confusões seguidas sem fuga',n:3},{id:'reab',nome:'Reinserção social',txt:'Reabilite 12 presos hoje',n:12},{id:'gestao',nome:'Gestão impecável',txt:'3 dias de prisão com água e energia acima de 85%',n:3},{id:'at',nome:'Casa cheia',txt:'Atenda 400 presos nas etapas',n:400},{id:'apre',nome:'Olho vivo',txt:'Recolha 8 objetos proibidos',n:8},{id:'geral',nome:'Pente-fino',txt:'Faça 3 revistas gerais',n:3}];
/* 25 conquistas: cinco linhas com cinco degraus */
export const CONQ=[{id:'reab',nome:'Segunda chance',txt:n=>`Reabilite ${n} presos`,n:[1,10,50,150,400],ic:'livro'},{id:'ordem',nome:'Mão firme',txt:n=>`Contenha ${n} confusões`,n:[1,10,40,120,300],ic:'escudo'},{id:'at',nome:'Casa cheia',txt:n=>`Atenda ${n} presos nas etapas`,n:[100,1e3,5e3,2e4,8e4],ic:'comida'},{id:'apre',nome:'Olho vivo',txt:n=>`Recolha ${n} objetos proibidos`,n:[3,20,60,150,400],ic:'lupa'},{id:'dias',nome:'Tempo de casa',txt:n=>`Dirija por ${n} dias de prisão`,n:[5,25,75,200,500],ic:'agenda'}],CONQ_G=[5,10,15,25,40];
/* decretos: até dois de cada vez, cada um com um lado bom e um ruim */
export const DECRETOS={racao:{nome:'Ração reforçada',ic:'comida',bom:'Tensão 30% menor',mau:'Tudo paga 8% a menos'},extra:{nome:'Hora extra',ic:'chave',bom:'Trabalho paga 40% a mais',mau:'Tensão +10'},visita:{nome:'Visita ampliada',ic:'equipe',bom:'Reabilitação 25% mais rápida',mau:'50% mais objetos proibidos'},toque:{nome:'Toque de recolher',ic:'lua',bom:'40% menos confusão',mau:'Reabilitação 25% mais lenta'},enxada:{nome:'Turno de enxada',ic:'pilha',bom:'Plantação paga 60% a mais e dobra as caixas',mau:'Recusa +15% e tensão +10'},racional:{nome:'Racionamento',ic:'gota',bom:'Gasta 25% menos água e energia',mau:'Tensão +7'},triagem:{nome:'Triagem rápida',ic:'relogio',bom:'Check-in 25% mais rápido',mau:'50% mais objetos proibidos'}};
/* passe: 30 patamares por temporada. os pontos vêm dos presos reabilitados */
export const passo=n=>5+Math.floor(1.5*(n-1)),PASSE_N=30;
/* junto do dinheiro vai sempre um kit de treino */
const G1=[['din',4],['kit',1],['gem',5],['din',6],['bau',1]],V1=[['gem',15],['din',8],['kit',2],['gem',20],['bau',2]];
const G2={1:[['din',2],['kit',2]],5:[['porta',4]],10:[['k9']],20:[['canhao']],30:[['estatua']]},V2={1:[['gem',50]],5:[['skin','swat']],10:[['renda']],20:[['lenda']],30:[['skin','ouro']]};
export const premioPasse=(n,vip)=>(vip?V2:G2)[n]||(p=>p[0]==='din'?[p,['kit',1]]:[p])((vip?V1:G1)[n%5]);
export const METAS_ILHA=[[3,['gem',20]],[8,['bau',2]],[15,['ilha']],[25,['skin','ilha']],[40,['lenda']]];
export const SONO={v:14,t:20};
/* guarda: tudo aparece no boneco */
export const EQUIP=[
  {nome:'Apito',f:1,c:0,txt:'Só assusta'},{nome:'Cassetete',f:1.7,c:900,txt:'Impõe respeito'},{nome:'Escudo',f:2.8,c:8e4,txt:'Segura empurrão'},
  {nome:'Spray de pimenta',f:4.6,c:8e6,txt:'Ninguém fica perto'},{nome:'Arma de choque',f:7.5,c:3e8,txt:'Para o mais nervosinho'},{nome:"Jato d'água",f:12,c:12e9,txt:'Esfria qualquer rebelião'}];
export const TRILHAS={colete:{nome:'Colete',txt:n=>`Força +${n*15}% e +${n*15} de vida para cada guarda`,c:900,r:60,max:4},bota:{nome:'Botas',txt:n=>`Pega fujão ${n*40}% mais fácil`,c:2500,r:70,max:3},radio:{nome:'Rádio',txt:n=>`Guardas chegam ${n*22}% antes`,c:6e3,r:80,max:3}};
export const GUARDA={max:16,lim:24,c:70,r:2.05,tm:20,tc:140,tr:2.15};
export const FORCAS={agua:{nome:"Caixa d'água",un:'L',base:10,mais:6,c:80,r:1.62},luz:{nome:'Gerador',un:'kW',base:12,mais:7,c:70,r:1.62}};
export const ONIBUS={nome:'Ônibus',c:55,r:1.95,max:14,t0:46,q0:2};
/* pagos com estrelas, uma por preso reabilitado */
export const PROGRAMAS=[
  {id:'verba',nome:'Verba do governo',max:12,c:2,f:1.5,ic:'moeda',txt:n=>`Tudo paga +${n*20}%`},
  {id:'upar',nome:'Encarregado de obras',max:1,c:3,f:1,ic:'avanco',txt:()=>'Libera o botão que compra o que está barato'},
  {id:'escola',nome:'Escola',max:5,c:4,f:1.8,ic:'livro',txt:n=>`Reabilitação ${n*15}% mais rápida`},
  {id:'peculio',nome:'Trabalho remunerado',max:5,c:4,f:1.7,ic:'moeda',txt:n=>`Recusa ${n*10}% menor, e a horta reabilita mais`},
  {id:'psico',nome:'Psicóloga',max:5,c:5,f:1.8,ic:'escudo',txt:n=>`${n*12}% menos confusão`},
  {id:'noite',nome:'Turno da noite',max:6,c:4,f:1.7,ic:'relogio',txt:n=>`Rende ${8+n} horas com o jogo fechado`},
  {id:'plantao',nome:'Plantão reforçado',max:5,c:6,f:1.8,ic:'pilha',txt:n=>`Rende ${60+n*8}% com o jogo fechado`},
  {id:'fama',nome:'Formatura',max:8,c:6,f:1.6,ic:'trofeu',txt:n=>`Bônus de saída +${n*40}%`}];

/* ---------- planta ---------- */
/* dois corredores deitados (H0 nas celas, H1 nas salas) e um em pé no meio */
/* H2 é o corredor do Anexo Norte, atrás do muro */
export const H0=-16,H1=0,H2=-23.6,LARG=3.25;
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
  canil:s('Guarita e canil',29,35.6,-10,-2,30,'#c98a3a','O reforço sai daqui, com cachorro e tudo.'),
  condicional:s('Sala de condicional',29,35.6,2,11,29.9,'#3f9a7a','Quem chega a 100% de reabilitação ganha audiência e sai mais cedo.'),
  plantacao:{...s('Plantação',37,47.8,-8.6,8.6,37,'#6a9a3a','Trabalho duro no campo. Quem se recusa vai para a Solitária.'),lat:1,H:0},
  solitaria:{...s('Solitária',28.8,35.8,-21.3,-10.6,29.6,'#5b6472','Quem briga ou se recusa a trabalhar cumpre castigo aqui.'),lat:1,H:-16},
  oeste:s('Refeitório Oeste',-49,-40,-10,-2,-47.8,'#d98a2b','Mais mesas e mais balcões, para ninguém comer em pé.'),
  academia:s('Academia',-38.5,-30,-10,-2,-31.2,'#d6455a','Esteira, peso e saco de pancada: a turma gasta energia aqui, não brigando.'),
  arsenal:s('Arsenal',-38.5,-30,2,11,-31.2,'#3d4a63','Equipamento pesado e treino de tiro com dardo.'),
  biblio:s('Biblioteca',23,28,-10,-2,24,'#7d55c8','Quem lê se reabilita mais rápido.'),
  /* Anexo Norte: aberto para o corredor H2. a Sala de espera fica na calçada */
  cantina:{...s('Cantina',2.5,11.5,-33.5,-25.5,4,'#e0603a','Lanche no turno de Visita. Quem define o preço é você.'),H:H2},
  recicla:{...s('Usina de reciclagem',-20,-11,-33.5,-25.5,-12.2,'#35b56a','O lixo do refeitório vira energia.'),H:H2},
  cameras:{...s('Central de câmeras',-10.3,-3,-33.5,-25.5,-4.4,'#3a5a9a','Um bloco inteiro nas telas, dia e noite.'),H:H2},
  escola:{...s('Escola técnica',12.2,20,-33.5,-25.5,13.2,'#c2611a','Quem aprende uma profissão sai valendo mais.'),H:H2},
  espera:{...s('Sala de espera',29,35.6,11.5,14,30,'#2fa0a0','Ninguém volta para casa por falta de cela.'),lat:1,H:H1}};
export const DE_INICIO=['recep','banho','comida','patio','guarda','agua','luz','solitaria'];
export const etapasDa=s=>Object.keys(ETAPAS).filter(e=>ETAPAS[e].sala===s);
/* A e C à direita, B e D à esquerda; a contagem parte do meio */
/* E e F ficam na ala oeste, depois do B e do D */
export const ladoB=b=>b===0||b===2?1:-1;
/* quanto a frente de cada bloco avança sobre o corredor: bloco reformado fica mais fundo */
export const AVANCO=BLOCOS.map(()=>0);
export function cela(c){const b=c>>3,k=c%8,l=ladoB(b),x=l*((b>3?30:2)+LARG*(k+.5)),cima=b<2||b===4,v=AVANCO[b]||0;return{x,z:cima?-19.6:-12.4,z0:cima?-21.4:-14.3-v,z1:cima?-17.7+v:-10.6,cima}}
export const MESAS=[];for(const z of[-5.9,-3.5])for(const x of[3.5,5.6,7.7,9.8])MESAS.push([x,z]);
export const MESASO=MESAS.map(([x,z])=>[x-51,z]);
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
  condicional:i=>[31.6+i*1.6,6.9,Math.PI,'para'],
  plantacao:i=>[39.7+(i%4)*2.1,i<4?-4.1:4.1,i<4?Math.PI:0,'enxada'],
  oeste:i=>[-47.4+i*1.95,-7.7,Math.PI,'pega'],
  academia:i=>i<3?[-37.2+i*2,-8.1,Math.PI,'corre']:i<6?[-37.2+(i-3)*2,-5,0,'peso']:[-31.2+(i-6)*-.01,i<7?-8.3:-6.2,Math.PI/2,'soco'],
  visita:i=>[12.4+i*.98,5.2,0,'senta'],
  cantina:i=>[4+i*2,-30.6,Math.PI,'pega'],
  patio:i=>[[-8.7,3.9,0,'peso'],[-6.7,3.9,0,'peso'],[-8.9,9.7,Math.PI,'senta'],[-7.9,9.7,Math.PI,'senta'],[-4.9,9.7,Math.PI,'senta'],[-3.9,9.7,Math.PI,'senta'],[-4.8,3.9,0,'peso'],[-6.1,6.9,0,'peso']][i],
  quadra:i=>[-17.6+(i%4)*1.9,i<4?4.6:8.6,i<4?0:Math.PI,'joga']};
export const vaga=(e,i)=>{const[x,z,rot,pose]=V[e](i);return{s:ETAPAS[e].sala,x,z,rot,pose}};
export const vagaSol=i=>({s:'solitaria',x:30.2+(i%4)*1.6,z:i<4?-19.6:-12.4,rot:i<4?0:Math.PI,pose:'castigo'});
/* fila: começa na boca do serviço e, se crescer, sai pela porta */
const F={condicional:[29.9,3.7,0,.8,8],revista:[6.9,10.2,0,.85,4],banho:[-3.2,-4.6,0,.8,3],comida:[3.2,-6.9,.75,0,0],cozinha:[12.6,-3.4,0,.7,1],oficina:[17.6,-3.2,0,.7,1],lavanderia:[-11.2,-3.6,0,.7,2],biblio:[24,-3,0,.7,1],enf:[-18.8,-5,0,.8,3],visita:[12.7,3.6,0,-.7,2],oeste:[-47.8,-6.9,.75,0,0],academia:[-31.2,-3.6,0,.7,2],patio:[-3.2,5.5,-.8,0,0],quadra:[-11.6,3.6,0,-.7,2],cantina:[4,-29.4,0,.8,3]};
export function fila(e,i){
  if(e==='foto'||e==='uniforme')return{s:'recep',x:4.2+Math.min(i,8)*.75,z:e==='foto'?7.2:4.75,rot:Math.PI,pose:'para'};
  if(e==='plantacao')return i<5?{s:'plantacao',x:42-i*.9,z:.8,rot:Math.PI/2,pose:'para'}:{s:'H1',x:35.4-((i-5)%16)*.8,z:.9-((i-5)>>4)*.7,rot:Math.PI/2,pose:'para'};
  const[x,z,dx,dz,n]=F[e],q=SALAS[ETAPAS[e].sala];
  if(e==='revista')return i<n?{s:'recep',x,z:z+i*dz,rot:Math.PI,pose:'para'}:{s:'recep',x:x+(i-n+1)*.85,z:13,rot:-Math.PI/2,pose:'para'};
  if(i<n)return{s:ETAPAS[e].sala,x:x+i*dx,z:z+i*dz,rot:q.cima?Math.PI:0,pose:'para'};
  if(q.H===H2)return{s:'H2',x:q.porta+(i-n)%14*.8,z:-24.4+((i-n)/14|0)*.7,rot:-Math.PI/2,pose:'para'};
  const j=i-n,l=x>0||x<-29?1:-1;return{s:'H1',x:q.porta+l*(j%16)*.8,z:q.cima?-1+(j>>4)*.7:1-(j>>4)*.7,rot:-l*Math.PI/2,pose:'para'};
}
/* a partir de 100 é o Refeitório Oeste; sem lugar, come em pé */
export const mesa=i=>{const o=i>=100;if(o)i-=100;if(i>=32){const j=i-32;return{s:o?'oeste':'comida',x:(o?-51:0)+4.6+(j%10)*.62,z:-2.55-(j/10|0)*.02,rot:Math.PI,pose:'pega'}}const p=mesaDe(i);if(o){p.s='oeste';p.x-=51}return p};
const mesaDe=i=>{const[x,z]=MESAS[(i>>2)%8],k=i%4;return{s:'comida',x:x+(k%2?.48:-.48),z:z+(k<2?-.72:.72),rot:k<2?0:Math.PI,pose:'come'}};
export const naCela=(c,pose='para',lei=0)=>{const q=cela(c);if(lei)return pose==='dorme'?{s:'c'+c,x:q.x-.85,z:q.z-.35,rot:0,pose,alto:.98}:{s:'c'+c,x:q.x+.1,z:q.z+1.02,rot:q.cima?0:Math.PI,pose};return pose==='dorme'?{s:'c'+c,x:q.x-.85,z:q.z-.35,rot:0,pose}:{s:'c'+c,x:q.x+.55,z:q.z+.5,rot:q.cima?0:Math.PI,pose}};
export const ehCela=s=>/^c\d/.test(s);
/* saída de um lugar até o corredor */
function saida(s,x){
  if(s==='rua')return{H:H1,via:[[2.9,12.6],[2.9,H1]]};
  if(s==='H1'||s==='H0'||s==='H2')return{H:s==='H1'?H1:s==='H2'?H2:H0,via:[]};
  if(ehCela(s)){const q=cela(+s.slice(1));return{H:H0,via:[[q.x+.55,H0]]}}
  const q=SALAS[s];if(q.lat)return{H:q.H,via:s==='solitaria'?[[x,H0],[q.porta,H0]]:[[q.porta,H1]]};return{H:q.H||H1,via:[[q.porta,q.cima?q.z1-.7:q.z0+.7],[q.porta,q.H||H1]]};
}
/* pontos por onde passar de a até b; j desvia um pouco cada pessoa no corredor */
export function caminho(a,b,j=0){
  if(a.s===b.s)return[[b.x,b.z]];
  /* da rua para a recepção entra direto pela frente; o mesmo na visita */
  if(a.s==='rua'&&b.s==='recep')return[[6.9,13],[b.x,b.z]];if(b.s==='rua'&&a.s==='recep')return[[2.9,a.z],[2.9,12.6],[b.x,b.z]];
  if(a.s==='rua2'||b.s==='rua2'){const v=[[14.7,12.4],[14.7,10.4]];return a.s==='rua2'?[...v,[b.x,b.z]]:[...v.reverse(),[b.x,b.z]]}
  const p=saida(a.s,a.x),q=saida(b.s,b.x),/* o corredor das salas é mais largo: a turma se espalha por ele */la=h=>j*(h===H1?2.15:1.75),d=([x,z])=>z===H0||z===H1||z===H2?[x+j*.4,z+la(z)]:[x+j*.25,z],c=p.via.map(d);
  if(p.H!==q.H)c.push([j*1.9,p.H+la(p.H)],[j*1.9,q.H+la(q.H)]);
  return[...c,...q.via.slice().reverse().map(d),[b.x,b.z]];
}
export const comprimento=(a,b)=>{let d=0,x=a.x,z=a.z;for(const[u,v]of caminho(a,b)){d+=Math.hypot(u-x,v-z);x=u;z=v}return d};

/* ---------- textos ---------- */
export const NOMES=['Zé Pequi','Tião Bala','Carlão','Mindinho','Beto Curió','Seu Osmar','Paçoca','Tonho','Bigode','Pastel','Jamelão','Vavá','Quinzim','Chico Doce','Farofa','Nando','Tatu','Rapadura','Dedé','Lambari','Pipoca','Marreco','Juca','Tuta','Picolé','Cabeça','Dudu Truco','Magrão','Bolinha','Fumaça','Ditinho','Caju','Pardal','Azeitona','Neco'];
export const CRIMES=['Roubou o pão de queijo da firma','Furou a fila do banco sete vezes','Contou o final da novela','Vendeu terreno na Lua','Pegou o Wi-Fi do vizinho por 4 anos','Tocou corneta às 5 da manhã','Falsificou carteirinha de estudante','Fugiu sem pagar o rodízio','Clonou o controle do portão','Sumiu com a taça do campeonato','Vendeu guarda-chuva furado','Botou uva-passa na farofa de todos','Apostou o carro da sogra','Trocou o sal pelo açúcar da padaria','Passou nota de 3 reais','Escondeu a bola do juiz'];
/* em ordem. a: lugar para onde o botão leva */
const n=(s,e)=>s.et[e]?s.et[e].n:0;
/* posição das missões de reforma, que entraram na 3.3.0 */
export const MIS_REF=[28,29];
export const MISSOES=[
  {t:'Suba a Revista para o nível 3',ok:s=>n(s,'revista')>=3,a:'recep'},{t:'Construa a 3ª cela',ok:s=>s.celas>=3,a:'b0'},{t:'Suba o Banho para o nível 3',ok:s=>n(s,'banho')>=3,a:'banho'},
  {t:'Tenha 4 celas',ok:s=>s.celas>=4,a:'b0'},{t:'Suba a Refeição para o nível 5',ok:s=>n(s,'comida')>=5,a:'comida'},{t:'Contrate mais um guarda',ok:s=>s.g>=2,a:'guarda'},
  {t:'Troque o colchão por uma cama',ok:s=>s.cel[0][0]>=1,a:'b0'},{t:'Melhore o ônibus',ok:s=>s.bus>=1,a:'bus'},{t:'Leve a Revista ao nível 10: o ganho dobra',ok:s=>n(s,'revista')>=10,a:'recep'},
  {t:'Construa a Cozinha',ok:s=>s.et.cozinha,a:'cozinha'},{t:"Aumente a caixa d'água",ok:s=>s.agua>=1,a:'agua'},{t:'Aumente o gerador',ok:s=>s.luz>=1,a:'luz'},{t:'Dê cassetete para a guarda',ok:s=>s.eq>=1,a:'guarda'},
  {t:'Acabe com uma briga',ok:s=>s.cont.briga>0,a:'guarda'},{t:'Tenha 8 celas',ok:s=>s.celas>=8,a:'b0'},{t:'Construa a Sala de visita',ok:s=>s.et.visita,a:'visita'},{t:'Solte um preso reabilitado',ok:s=>s.cont.reab>0,a:'presos'},
  {t:'Compre uma política com estrelas',ok:s=>Object.keys(s.pg).length>0,a:'talentos'},{t:'Construa a Sala de condicional',ok:s=>s.et.condicional,a:'condicional'},{t:'Use um ponto de talento',ok:s=>Object.keys(s.tal).length>0,a:'talentos'},{t:'Faça uma Revista geral',ok:s=>s.cont.geral>0,a:'guarda'},{t:'Abra o Bloco B',ok:s=>s.bl[1].on,a:'b1'},{t:'Construa a Oficina',ok:s=>s.et.oficina,a:'oficina'},{t:'Dê escudo para a guarda',ok:s=>s.eq>=2,a:'guarda'},
  {t:'Treine a guarda até o nível 5',ok:s=>s.tr>=5,a:'guarda'},{t:'Tenha 16 celas',ok:s=>s.celas>=16,a:'b1'},{t:'Construa a Quadra',ok:s=>s.et.quadra,a:'quadra'},{t:'Leve o Banho ao nível 50',ok:s=>n(s,'banho')>=50,a:'banho'},
  {t:'Reforme uma sala',ok:s=>Object.keys(s.pm).some(k=>k[1]>'9'),a:'banho'},{t:'Reforme o Bloco A',ok:s=>s.pm.b0>=1,a:'b0'},
  {t:'Construa a Guarita e canil',ok:s=>s.ob.canil,a:'canil'},{t:'Escolha a classe de um guarda',ok:s=>s.gs.some(g=>g.c),a:'guarda'},{t:'Construa a Lavanderia',ok:s=>s.et.lavanderia,a:'lavanderia'},{t:'Dê spray de pimenta para a guarda',ok:s=>s.eq>=3,a:'guarda'},{t:'Abra o Bloco C',ok:s=>s.bl[2].on,a:'b2'},{t:'Construa a Enfermaria',ok:s=>s.et.enf,a:'enf'},
  {t:'Reabilite 25 presos',ok:s=>s.cont.reab>=25,a:'presos'},{t:'Construa a Biblioteca',ok:s=>s.et.biblio,a:'biblio'},{t:'Dê arma de choque para a guarda',ok:s=>s.eq>=4,a:'guarda'},{t:'Abra o Bloco D',ok:s=>s.bl[3].on,a:'b3'},
  {t:"Dê jato d'água para a guarda",ok:s=>s.eq>=5,a:'guarda'},{t:'Encha as 32 celas',ok:s=>s.presos.length>=32,a:'b3'},{t:'Construa a Plantação',ok:s=>s.et.plantacao,a:'plantacao'},{t:'Leve a Solitária ao nível 3',ok:s=>s.sol.n>=3,a:'solitaria'},{t:'Construa a Estufa na Plantação',ok:s=>s.hn>=3,a:'plantacao'}];

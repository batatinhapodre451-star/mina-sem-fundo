/* Padrões de acabamento, sem nada de 3D: nomes dos itens de cada padrão, espaço da cela e peça de destaque das salas.
   Quem desenha é o js/acabamento.js. Padrão: 0 Básico, 1 Reformado, 2 Moderno, 3 Modelo. */
import{MOBILIA,MI,cela,AVANCO}from'./dados.js';
/* uma linha de itens por padrão; cada item tem 5 níveis e a cela mostra os cinco */
export const ITENS=[null,
  {cama:['Cama de madeira','Cama com gavetas','Colchão de molas','Cabeceira estofada','Cama com edredom'],
   vaso:['Vaso de louça','Pia com gabinete','Espelho com prateleira','Torneira de sensor','Parede de azulejo'],
   janela:['Janela de correr','Cortina de tecido','Persiana branca','Toldo colorido','Janela com floreira'],
   tv:['Rádio de mesa','TV de tela plana','Videogame','Caixa de som','Estante de jogos'],
   porta:['Porta de aço pintada','Porta com visor','Fechadura dupla','Trava com senha','Leitor de digital'],
   piso:['Porcelanato claro','Rodapé de aço','Tapete de borracha','Faixa antiderrapante','Placa com sensor'],
   luz:['Plafon branco','Arandela','Luz de leitura','Câmera discreta','Luz com sensor'],
   armario:['Guarda-roupa simples','Armário de duas portas','Armário com nicho','Armário com chave','Armário com alarme'],
   mesa:['Mesa de parede','Mesa com cadeira','Mesa com luminária','Prateleira de livros','Mesa com notebook'],
   fone:['Interfone de parede','Interfone com luz','Interfone com câmera','Interfone com tela','Botão de ajuda']},
  {cama:['Cama suspensa','Cama com luz embaixo','Colchão de espuma alta','Painel estofado','Cama inteligente'],
   vaso:['Vaso suspenso','Bancada de pedra','Espelho com luz','Cuba de vidro','Box com chuveiro'],
   janela:['Vidro panorâmico','Moldura de aço','Película solar','Persiana elétrica','Vidro que muda de cor'],
   tv:['TV na parede','Barra de som','Painel ripado escuro','Óculos de realidade virtual','Telão fino'],
   porta:['Porta de vidro blindado','Trilho silencioso','Moldura iluminada','Trava magnética dupla','Leitura de rosto'],
   piso:['Piso vinílico grafite','Faixa de luz no rodapé','Manta acústica','Malha de sensores','Piso aquecido'],
   luz:['Fita de LED','Trilho de luz','Spots direcionais','Câmera de 360 graus','Luz que segue o dia'],
   armario:['Armário embutido','Portas de correr','Nicho iluminado','Gaveta com digital','Armário com scanner'],
   mesa:['Bancada suspensa','Cadeira giratória','Monitor fino','Segunda tela','Estação de estudo'],
   fone:['Painel de toque','Painel com vídeo','Painel com alto-falante','Assistente de voz','Central da cela']},
  {cama:['Cama de carvalho','Cabeceira ripada','Manta de tricô','Criado-mudo com abajur','Cama de hotel'],
   vaso:['Louça preta fosca','Bancada de mármore','Espelho redondo','Metais dourados','Banheiro de spa'],
   janela:['Janela grande com vista','Cortina de linho','Banco na janela','Jardineira de ervas','Jardim de inverno'],
   tv:['Rack com livros','Toca-discos','TV com moldura','Violão','Cinema particular'],
   porta:['Porta de madeira com vidro','Puxador de latão','Arandelas na entrada','Fechadura invisível','Pórtico de madeira'],
   piso:['Tábua corrida','Tapete de sisal','Tapete felpudo','Borda de latão','Tapete persa'],
   luz:['Pendente de palha','Arandela de latão','Abajur de piso','Cordão de luzes','Lustre de latão'],
   armario:['Armário de carvalho','Portas de palhinha','Cabideiro de latão','Baú aos pés da cama','Closet aberto'],
   mesa:['Escrivaninha de carvalho','Cadeira estofada','Luminária de latão','Quadro com diploma','Ateliê de estudo'],
   fone:['Interfone de madeira','Campainha suave','Tela de recados','Chamada com a família','Central de atendimento']}];
/* lista dos 5 nomes do item no padrão p */
export const nomesItem=(p,id)=>p&&ITENS[p]?ITENS[p][id]:MOBILIA[MI[id]].nv;
export const nomeItem=(p,id,n)=>nomesItem(p,id)[Math.max(0,Math.min(4,n))];
/* o que a cela inteira ganha em cada reforma */
export const CELA_TXT=['Parede crua e grade de ferro','Parede pintada, porcelanato claro e a cela 12% mais funda','Divisória de vidro, móveis presos à parede e luz embutida','Madeira clara, janela grande, jardim vertical e luz quente'];
/* peça de destaque de cada sala, nos padrões 1, 2 e 3 */
export const DESTAQUE={
  recep:['Balcão curvo com fila organizada','Pórticos de vidro com scanner','Lustre e painel de madeira com o brasão'],
  banho:['Boxes de alvenaria com azulejo novo','Boxes de vidro com ducha de teto','Ofurô de madeira com pedras'],
  comida:['Bufê com protetor de vidro','Esteira de pratos iluminada','Cozinha aberta com forno de pedra'],
  oeste:['Banca de frutas com toldo listrado','Balcão de sucos iluminado','Churrasqueira com chaminé de tijolo'],
  cozinha:['Coifas de aço','Ilha de indução com painel','Forno de barro e panelas de cobre'],
  patio:['Aparelhos novos e bancos pintados','Pergolado com telhado de vidro','Coreto com fonte e canteiros'],
  visita:['Cabines pintadas com brinquedoteca','Cabines de vidro com videochamada','Lareira e poltronas para a família'],
  plantacao:['Canteiros com moldura e caixa de ferramentas','Torre de irrigação com painel','Moinho de vento e pomar'],
  oficina:['Bancadas de aço e painel de ferramentas','Braço robô montador','Ateliê com barco de madeira em obra'],
  quadra:['Piso azul e arquibancada','Placar eletrônico e refletores','Arquibancada coberta com troféu gigante'],
  lavanderia:['Máquinas novas e varal de aço','Túnel de lavagem automático','Caldeira de cobre e cestos de vime'],
  academia:['Espelho grande e piso de borracha','Ringue com luz de LED','Parede de escalada'],
  enf:['Biombos e carrinho de remédios','Tomógrafo','Jardim de recuperação com fonte'],
  biblio:['Estantes brancas e poltronas','Terminais de leitura e mezanino','Globo gigante e estante com escada'],
  condicional:['Bancada do juiz com bandeiras','Telão de audiência','Balança dourada e colunas'],
  cantina:['Balcão novo com vitrine','Máquinas de lanche iluminadas','Quiosque com toldo e carrinho de pipoca']};
export const destaque=(s,p)=>p&&DESTAQUE[s]?DESTAQUE[s][p-1]:'';
/* mais espaço: do padrão 1 em diante a frente do bloco avança sobre o corredor */
export const AVANCA=.45;
export const avanca=(b,p)=>{AVANCO[b]=p?AVANCA:0};
export const fundo=c=>{const o=cela(c);return o.z1-o.z0};

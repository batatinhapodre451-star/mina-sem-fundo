# Xilindró: descritivo técnico completo

Versão 3.2.0, de 30 de dezembro de 2026.
Jogar: https://batatinhapodre451-star.github.io/mina-sem-fundo/prisao/

## 1. Resumo

Xilindró é um jogo de administrar uma prisão em 3D, no estilo tycoon. O ônibus traz presos, cada etapa da rotina paga por preso atendido, e o dinheiro compra melhorias que aparecem na cena.

| Item | Valor |
|---|---|
| Plataforma | Navegador de celular ou computador, por link. Pode ser instalado na tela inicial |
| Idioma | Português do Brasil |
| Motor 3D | Three.js 0.188.0 |
| Linguagem | JavaScript puro, em módulos, sem etapa de montagem |
| Tamanho | Cerca de 0,95 MB sem compressão, dos quais 0,58 MB são o Three.js |
| Código próprio | 15 módulos e 599 funções |
| Servidor | Nenhum. O save fica no aparelho |
| Pagamento real, anúncio e login | Não tem |
| Testes automáticos | 156 verificações |

## 2. Motores e tecnologias

### No jogo

| Parte | O que usa | Origem |
|---|---|---|
| Gráficos 3D | **Three.js 0.188.0**, desenhando com WebGL | Biblioteca de terceiros, licença MIT |
| Regras e economia | Motor próprio, em `js/regras.js` | Feito para o jogo |
| Movimento das pessoas | Rotas próprias por portas e corredores, em `js/dados.js` e `js/gente.js` | Feito para o jogo |
| Animação | Cálculo por código, sem arquivos de animação | Feito para o jogo |
| Modelos 3D | Formas simples juntadas por código, em `js/arte.js` | Feito para o jogo |
| Texturas | Desenhadas em Canvas 2D ao abrir | Feito para o jogo |
| Som e música | **Web Audio API**, tudo sintetizado, sem arquivo de áudio | Recurso do navegador |
| Painéis e botões | HTML, CSS e SVG, sem React nem outra biblioteca | Feito para o jogo |
| Fontes | Lilita One e Nunito, guardadas no projeto | Licenças incluídas na pasta `fontes/` |
| Save | localStorage e Compression Streams | Recursos do navegador |
| Abrir sem internet | Service Worker e manifesto de aplicativo | Recursos do navegador |

**Não usa:** Unity, Unreal, Godot, motor de física (como Cannon ou Rapier), modelos `.glb`, texturas PBR baixadas, banco de dados ou inteligência artificial.

### Fora do jogo

| Ferramenta | Para quê |
|---|---|
| esbuild 0.28.2 | Reduzir o Three.js às partes usadas. Só roda quando a biblioteca muda |
| Node.js | Rodar os testes e o simulador de ritmo |
| Playwright com Chromium | Abrir o jogo, tocar nos botões e tirar fotos nos testes |
| Git e GitHub | Guardar o código |
| GitHub Pages | Hospedar o jogo |
| GitHub Actions | Conferir arquivos e rodar os testes a cada envio |

### Recursos do Three.js em uso
- **Câmera e luz:** câmera em perspectiva, luz direcional com sombra, luz de ambiente e reflexo de estúdio.
- **Desenho em lote (`InstancedMesh`):** todas as pessoas, partículas e luzes de chão. Cada tipo de peça sai numa chamada só.
- **Junção de geometria (`mergeGeometries`):** cada sala ou bloco vira poucas peças.
- **Plano de corte:** abaixa as paredes no Raio-X.
- **Raycaster:** descobre o que foi tocado.

## 3. Organização

```
prisao/
  index.html              página e botões fixos
  estilo.css              visual dos painéis
  manifest.webmanifest    instalação como aplicativo
  sw.js                   cópia para abrir sem internet
  data/version.json       novidades da versão
  js/                     os 15 módulos (seção 15)
  lib/three.min.js        Three.js
  fontes/  icones/        fontes, licenças e ícones
  ferramentas/            testes e simulador
```

**Como as partes conversam:** as regras não conhecem a tela nem o 3D. Quando algo acontece, elas chamam `aviso('nome', dados)`, e som, tela, cena, passe, contratos e save escutam. Por isso dá para testar a economia inteira sem abrir o navegador.

**Laço principal (`quadro`, em `js/jogo.js`):**
1. Mede o tempo desde o último quadro, limitado a 0,25 s.
2. Multiplica pelo ritmo (parado, 1x ou 2x).
3. Avança as regras e as pessoas em passos de até 0,05 s, para a velocidade do aparelho não mudar a economia.
4. Desenha a cena, os balões e o cartão 3D.
5. Atualiza a barra e o painel a cada 0,2 s e salva a cada 5 s.

## 4. Ciclo do jogo

1. O ônibus chega. Sem cela livre, ele espera 14 segundos e leva embora quem sobrou, com perda de reputação.
2. O preso passa por revista, foto e uniforme, e vai para a cela.
3. A sirene muda a fase, e a turma muda de lugar.
4. Cada atendimento paga e enche uma necessidade.
5. A cada manhã a pena diminui e a reabilitação sobe.
6. Quem termina a pena com 60% ou mais de reabilitação rende bônus, estrela e reputação. Abaixo disso, pode voltar como reincidente.
7. Com 100% de reabilitação e a Sala de condicional, sai antes, com bônus 50% maior.

### Rotina
Um dia dura 278 segundos no ritmo 1x.

| Fase | Duração | Relógio do jogo | O que acontece |
|---|---|---|---|
| Banho | 34 s | 06:00 a 07:30 | Banho |
| Café | 34 s | 07:30 a 08:30 | Refeição |
| Plantação | 48 s | 08:30 a 11:00 | Plantação, com escolta de quem se recusa |
| Trabalho | 46 s | 11:00 a 14:00 | Cozinha, Oficina e Lavanderia. Quem sobra faz faxina |
| Banho de sol | 36 s | 14:00 a 15:30 | Pátio e Quadra |
| Visita | 34 s | 15:30 a 17:30 | Visita e Biblioteca. Dura 14 s se nenhuma das duas existir |
| Jantar | 34 s | 17:30 a 19:00 | Refeição |
| Cela | 38 s | 19:00 a 06:00 | Sono na cela, que paga a diária |

## 5. Etapas e alas

| Etapa | Paga no nível 1 | Tempo | Vagas (início → máximo) | 1º nível | Aumento por nível | Preço da ala | Reputação | Usa água / luz |
|---|---|---|---|---|---|---|---|---|
| Revista | R$ 6 | 6 s | 1 → 3 | R$ 9 | ×1,112 | já vem pronta | – | 0 / 1 |
| Foto | R$ 6 | 4,5 s | 1 → 3 | R$ 12 | ×1,112 | já vem pronta | – | 0 / 1 |
| Uniforme | R$ 8 | 5,5 s | 1 → 3 | R$ 16 | ×1,112 | já vem pronta | – | 0 / 1 |
| Banho | R$ 8 | 8 s | 2 → 10 | R$ 22 | ×1,114 | já vem pronta | – | 2 / 1 |
| Refeição | R$ 11 | 6 s | 1 → 4 | R$ 34 | ×1,114 | já vem pronta | – | 1 / 2 |
| Banho de sol | R$ 9 | 12 s | 2 → 8 | R$ 45 | ×1,114 | já vem pronta | – | 0 / 0 |
| Cozinha | R$ 45 | 15 s | 1 → 4 | R$ 340 | ×1,116 | R$ 280 | – | 2 / 3 |
| Visita | R$ 130 | 12 s | 2 → 6 | R$ 4,20 mil | ×1,116 | R$ 7,00 mil | 4 | 0 / 1 |
| Plantação | R$ 300 | 13 s | 2 → 8 | R$ 16,0 mil | ×1,116 | R$ 22,0 mil | – | 3 / 1 |
| Oficina | R$ 600 | 15 s | 2 → 6 | R$ 50,0 mil | ×1,116 | R$ 70,0 mil | 9 | 0 / 3 |
| Quadra | R$ 3,20 mil | 13 s | 4 → 8 | R$ 600 mil | ×1,117 | R$ 800 mil | 16 | 0 / 1 |
| Lavanderia | R$ 15,0 mil | 14 s | 2 → 6 | R$ 8,00 mi | ×1,117 | R$ 12,0 mi | 26 | 3 / 3 |
| Refeitório Oeste | R$ 2,60 mil | 6 s | 2 → 4 | R$ 450 mil | ×1,116 | R$ 300 mil | – | 1 / 2 |
| Academia | R$ 36,0 mil | 13 s | 3 → 8 | R$ 24,0 mi | ×1,117 | R$ 30,0 mi | – | 0 / 2 |
| Enfermaria | R$ 90,0 mil | 14 s | 2 → 5 | R$ 80,0 mi | ×1,117 | R$ 60,0 mi | 34 | 1 / 2 |
| Biblioteca | R$ 260 mil | 13 s | 3 → 6 | R$ 800 mi | ×1,117 | R$ 200 mi | 42 | 0 / 1 |
| Audiência | R$ 40 | 9 s | 1 → 3 | R$ 700 | ×1,11 | R$ 1,10 mil | – | 0 / 1 |

Marcos nos níveis 10, 25, 50, 75, 100, 150 e 200: cada um **dobra** o ganho. A compra pode ser x1, x10, Marco ou Máx, e o painel mostra o antes, o depois e em quanto tempo se paga.

## 6. Celas

São 32 celas em quatro blocos de 8 nos três primeiros presídios, 40 no quarto e 48 a partir do quinto. Com beliches, cabem até 96 presos. A primeira cela extra custa R$ 40, e cada uma custa 1,7 vez a anterior.

| Bloco | Abre por | Bônus de bloco completo |
|---|---|---|
| Bloco A | já vem aberto | Reabilitação: +30% de pontos no Passe |
| Bloco B | R$ 18,0 mil | Trabalho pesado: +40% no trabalho |
| Bloco C | R$ 16,0 mi | Segurança máxima: 60% menos túnel e fuga |
| Bloco D | R$ 1,50 bi | Ala VIP: +50% no check-in |
| Bloco E | R$ 30,0 bi | Cozinha própria: +40% nas refeições |
| Bloco F | R$ 1,50 tri | Ala modelo: +20% em todo o dinheiro |

O bônus pede as 8 celas prontas, com os dez itens no nível 3 ou acima.

| Item | 5 níveis, do pior ao melhor | Para que serve |
|---|---|---|
| Cama | Colchonete, Beliche de ferro, Cama ortopédica, Cama ergonômica, Cápsula de sono | Dorme melhor e a diária sobe |
| Vaso e pia | Vaso simples, Vaso de inox, Vaso e pia, Vaso automático, Sanitário ecológico | Mais higiene. No último, a cela gasta 30% menos água |
| Janela | Parede fechada, Grade estreita, Vidro blindado, Claraboia, Climatizador solar | Menos estresse e menos gasto de energia |
| Lazer na cela | Baralho, Rádio, TV de tubo, TV com videogame, Tablet educativo | Mais lazer. O tablet ajuda a reabilitar |
| Porta da cela | Grade enferrujada, Porta de ferro, Blindada com visor, Eletromagnética, Biométrica | A rebelião demora até 5 vezes mais para vencer a guarda |
| Piso antitúnel | Cimento rachado, Concreto liso, Epóxi, Malha de aço, Sensor sísmico | Cavar demora mais. O sensor avisa no começo do túnel |
| Luz e câmera | Lâmpada piscando, Luminária, LED, LED com câmera, Sensor térmico | Evita briga dentro da cela |
| Armário | Caixote, Prateleira, Armário de metal, Cofre transparente, Raio X | Acha objeto proibido quando o preso entra |
| Mesa de estudo | Jornais, Banquinho, Mesa dobrável, Escrivaninha, Terminal de estudo | Reabilitação até 2,5 vezes mais rápida |
| Interfone | Sem botão, Campainha, Interfone, Painel digital, Triagem inteligente | Atende quem está nervoso antes da briga |

Dá para melhorar uma cela, um item do bloco ou o bloco inteiro. Cela avariada paga 40% menos até ser consertada.

## 7. Presos

Cada preso tem nome (35 possíveis), motivo da pena (16 possíveis), pena de 3 a 7 dias, aparência, segurança, traços, facção e cinco necessidades: fome, higiene, sono, lazer e segurança.

**Nível de segurança** (a chance dos mais altos cresce com a reputação):

| Segurança | Símbolo | Paga | Reabilita | Pontos no Passe |
|---|---|---|---|---|
| Mínima | Quadrado | ×1 | ×1,15 | 1 |
| Média | Triângulo | ×2,5 | ×1 | 2 |
| Máxima | Losango | ×6 | ×0,8 | 3 |
| Supermax | Estrela | ×15 | ×0,6 | 5 |

**Traços** (até dois):

| Traço | Efeito |
|---|---|
| Estudioso | Reabilita 40% mais rápido |
| Brigão | Briga dá mais trabalho |
| Escapista | Cava 60% mais rápido |
| Magnata | Paga o dobro no check-in e na visita |
| Calmo | Nunca entra em rebelião |
| Reincidente | Voltou: paga o dobro e é mais perigoso |

**Facções** (a partir do 2º dia, metade dos presos novos entra em uma):

| Facção | Efeito |
|---|---|
| Ferro-Velho | Trabalho paga 30% a mais, mas some com ferramenta |
| Sombra | Cava 40% mais rápido e esconde melhor |
| Colarinho | Paga 50% a mais em tudo, mas suborna guarda |

Rivais no mesmo bloco aumentam as confusões. O botão de separar facções remaneja as celas.

**Informantes:** até três presos com 70% ou mais de reabilitação. Eles mostram túneis, objetos escondidos e o líder da próxima rebelião.

**Objetos proibidos:** colher, chave de fenda, espeto, celular, remédio e rolo de dinheiro. São achados pela ronda, pelo armário da cela, por toque ou na revista geral, que pode ser repetida a cada 180 segundos. No pátio e na visita, presos podem trocar objetos, e a guarda ou o jogador intercepta.

## 8. Guardas

Até 16, com 20 níveis de treino geral. Cada um ganha experiência, vai até o nível 10 e pode ter colete, botas e rádio de raridade comum, rara, épica ou lendária.

| Arma | Força | Preço |
|---|---|---|
| Apito | ×1 | inicial |
| Cassetete | ×1,7 | R$ 900 |
| Escudo | ×2,8 | R$ 80,0 mil |
| Spray de pimenta | ×4,6 | R$ 8,00 mi |
| Arma de choque | ×7,5 | R$ 300 mi |
| Jato d'água | ×12 | R$ 12,0 bi |

| Equipamento | Níveis | 1º preço | Efeito por nível |
|---|---|---|---|
| Colete | 4 | R$ 900 | Força +15% |
| Botas | 3 | R$ 2,50 mil | Pega fujão 40% mais fácil |
| Rádio | 3 | R$ 6,00 mil | Guardas chegam 22% antes |

| Classe (a partir do nível 5) | Efeito |
|---|---|
| Tropa de choque | 25% mais força, e as confusões acabam antes |
| Patrulha K9 | Cachorro, 40% mais veloz e acha 85% dos túneis |
| Negociador | Acalma a turma e encerra rebelião na conversa |
| Inspetor | Acha objeto proibido e dobra o prêmio |
| Médico | Machucado sara em metade do tempo e volta logo para a rotina |
| Blindado | 35% mais força contra preso perigoso. Com dois, ninguém derruba a guarda |
| Atirador de elite | Dardo tranquilizante: age antes dos outros chegarem |
| Comandante | A equipe toda fica 15% mais forte. Só um conta |

**Forja:** três peças iguais viram uma da raridade seguinte.

## 9. Confusões

| Tipo | Prazo | O que acontece se perder |
|---|---|---|
| Briga | 42 s | Os dois se machucam e a turma fica com medo |
| Túnel | 50 s | Vira fuga |
| Fuga | 24 s | O preso some, há multa de até 15% do caixa e a reputação cai 4 |
| Rebelião | 45 s, até 5 vezes mais com portas melhores | Três celas quebram, três presos são transferidos e a reputação cai 6 |

- **Tensão:** nasce de necessidades baixas, falta de água ou luz e celulares. Em 40 a turma resmunga. Em 80 começa a rebelião, ou em 65 se houver preso Supermax.
- **Ações do jogador:** tocar para ajudar, reforço, negociar, jato d'água (com a última arma), toque certo e trancar o bloco.
- **Negociação:** o líder pede refeição melhor, folga ou dinheiro, com 15 segundos para responder. Aceitar encerra na hora. Recusar deixa a turma 30% mais forte e dobra o prêmio.
- **Trancar um bloco:** dura 35 segundos, e só pode de novo 130 segundos depois de usar.
- **Avarias:** cano rompido, quadro de luz quebrado e cela destruída. O técnico conserta sozinho, ou o jogador paga para resolver na hora.

## 10. Água, energia, clima e logística

- **Reservas:** água e energia enchem e esvaziam conforme o consumo. Abaixo de 15%, tudo que depende delas cai para 35% da velocidade, até voltar a 30%.
- **Falhas gerais:** cano estourado ou apagão, resolvidos por toque ou sozinhos em até 40 segundos.
- **Clima:** a cada manhã, a partir do 3º dia, 20% de chance de chuva e 16% de neblina. Chuva irrita quem está no pátio sem cobertura. Neblina aumenta a chance de fuga cedo e atrapalha a ronda.
- **Doca:** um caminhão a cada 100 segundos traz alimentos, remédios, livros e madeira, e leva até 9 lotes da Oficina.

| Obra | Preço | Efeito |
|---|---|---|
| Cobertura do pátio | R$ 1,50 mil | Ninguém se irrita no banho de sol em dia de chuva |
| Doca de carga | R$ 9,00 mil | Caminhão abastece cozinha, enfermaria, biblioteca e oficina: com estoque, elas pagam 25% a mais. E as encomendas saem por 60% a mais |
| Portão duplo | R$ 25,0 mil | Um portão só abre com o outro fechado: 40% menos fuga |
| Passarela dos guardas | R$ 400 mil | Guardas vigiam do alto e agem de cima: força +20% |
| Capela e terapia | R$ 120 mil | Conversa toda semana: a tensão da prisão cai 25% |
| Painéis solares | R$ 1,50 mi | Energia +20% |
| Uniforme de trabalho | R$ 28,0 mil | Bota e luva para todos: 5% menos recusa na Plantação |
| Cerca e sombrite | R$ 35,0 mil | Chuva e calor não atrapalham a horta: 8% menos recusa |
| Capataz | R$ 55,0 mil | Um guarda fixo na horta: 7% menos recusa |
| Equipe de manutenção | R$ 60,0 mil | Mais um técnico: consertos 60% mais rápidos |
| Cisterna da chuva | R$ 110 mil | Com chuva, a horta não gasta água e a reserva enche mais rápido |
| Detector de metais | R$ 300 mil | Recolhe 85% dos objetos na saída da horta e da oficina |
| Ala disciplinar | R$ 450 mil | A Solitária passa a caber 8, com um guarda fixo na escolta |
| Pátio de logística | R$ 900 mil | Dois caminhões: a doca é atendida na metade do tempo |
| Portão expresso | R$ 3,00 mi | Check-in 30% mais rápido |
| Centro de logística agrícola | R$ 250 mi | A horta exporta safra premium: a sobra rende quase 4 vezes mais |
| Drone de vigilância | R$ 9,00 mi | Patrulha o muro: 35% menos fuga e fujão pego mais rápido |
| Guarita e canil | R$ 3,50 mi | Libera a patrulha com cachorro e faz a guarda chegar 20% antes. Pede reputação 20. |
| Arsenal | R$ 20,0 mi | Libera o guarda blindado e o atirador de elite, para segurar preso de alta periculosidade. Pede o presídio 3. |

## 11. Direção e progresso

**Talentos** (um ponto por nível do diretor):

| Ramo | Talento | Níveis | Efeito no nível 1 |
|---|---|---|---|
| Linha-dura | Contenção | 10 | Força da guarda +10% |
| Linha-dura | Torres de vigia | 3 | 12% menos fuga e tensão |
| Linha-dura | Revista rápida | 4 | Revista geral volta 35s antes |
| Linha-dura | Protocolo de contenção | 4 | Trancar bloco volta 25s antes |
| Linha-dura | Disciplina de ferro | 5 | Castigo 12% mais rápido e a turma sente mais |
| Humanista | Acolhimento | 10 | Reabilitação +12% |
| Humanista | Cursos | 5 | Trabalho paga +10% |
| Humanista | Escuta | 5 | 8% menos briga |
| Engenharia | Economia | 8 | Gasta 8% menos água e energia |
| Engenharia | Autorreparo | 3 | Conserto sozinho em 63s |
| Engenharia | Mecanização da lavoura | 5 | Horta 6% mais rápida, com 8% menos água |
| Engenharia | Check-in expresso | 5 | Check-in 10% mais rápido |

**Políticas** (compradas com estrelas de presos reabilitados):

| Política | Níveis | Estrelas | Efeito no nível 1 |
|---|---|---|---|
| Verba do governo | 12 | 2 | Tudo paga +20% |
| Encarregado de obras | 1 | 3 | Libera o botão que compra o que está barato |
| Escola | 5 | 4 | Reabilitação 15% mais rápida |
| Trabalho remunerado | 5 | 4 | Recusa 10% menor, e a horta reabilita mais |
| Psicóloga | 5 | 5 | 12% menos confusão |
| Turno da noite | 6 | 4 | Rende 9 horas com o jogo fechado |
| Plantão reforçado | 5 | 6 | Rende 68% com o jogo fechado |
| Formatura | 8 | 6 | Bônus de saída +40% |

**Decretos** (até dois ao mesmo tempo):

| Decreto | Lado bom | Lado ruim |
|---|---|---|
| Ração reforçada | Tensão 30% menor | Tudo paga 8% a menos |
| Hora extra | Trabalho paga 40% a mais | Tensão +10 |
| Visita ampliada | Reabilitação 25% mais rápida | 50% mais objetos proibidos |
| Toque de recolher | 40% menos confusão | Reabilitação 25% mais lenta |
| Turno de enxada | Plantação paga 60% a mais e dobra as caixas | Recusa +15% e tensão +10 |
| Racionamento | Gasta 25% menos água e energia | Tensão +7 |
| Triagem rápida | Check-in 25% mais rápido | 50% mais objetos proibidos |

**Contas:** ganho por minuto de cada fonte, menos salários (0,6% da renda por guarda), água (2%) e energia (2%, ou 1,2% com painéis solares).

**Prestígio:** ao ganhar a meta de dinheiro no presídio atual, dá para inaugurar o próximo. Prédio, celas, presos e dinheiro recomeçam. Equipe, talentos, políticas, gemas e passe vão junto.

| Presídio | Meta para inaugurar o próximo | Paga | Libera |
|---|---|---|---|
| 1 | R$ 200 mi | ×1 | Começo do jogo |
| 2 | R$ 5,00 bi | ×3 | Beliches: 2 presos por cela. Ala oeste com o Refeitório Oeste. Guarda médico |
| 3 | R$ 125 bi | ×8 | Presos de alta periculosidade. Academia. Arsenal, com guarda blindado e atirador de elite |
| 4 | R$ 3,13 tri | ×20 | Bloco E, com mais 8 celas. Guarda comandante. Até 3 presos perigosos de uma vez |
| 5 | R$ 78,1 tri | ×50 | Bloco F, com mais 8 celas. Até 4 presos perigosos de uma vez |

Depois do quinto, cada presídio paga 2,2 vezes o anterior e a meta cresce 25 vezes. Cada inauguração dá estrelas de diretor: +15% de renda e +5% de reabilitação cada, com teto de 2,5 vezes na reabilitação.

**Beliches (a partir do presídio 2):** dormem dois por cela. Quem divide paga 75% da diária e fica um pouco mais estressado.

| Bloco | Beliches |
|---|---|
| Bloco A | R$ 4,00 mil |
| Bloco B | R$ 150 mil |
| Bloco C | R$ 60,0 mi |
| Bloco D | R$ 5,00 bi |
| Bloco E | R$ 200 bi |
| Bloco F | R$ 8,00 tri |

**Presos de alta periculosidade (a partir do presídio 3):** pagam 2,8 vezes a segurança supermáxima, rendem 8 vezes mais se saírem reabilitados e levantam depois de cair.

| Preso | Quedas até ser contido | Jeito |
|---|---|---|
| Zé Muralha | 3 | Aguenta pancada como ninguém: levanta duas vezes |
| Ligeirinho | 2 | O mais rápido da prisão: tenta fugir muito mais |
| Mestre Toupeira | 2 | Cava duas vezes e meia mais rápido |
| Nonato Sem Medo | 4 | Não teme guarda: levanta três vezes e não aceita conversa |
| Dom Baltazar | 2 | Nunca vem sozinho: chama quatro capangas |

**Plantação e Solitária:**

| Nível da Plantação | Preço | Efeito |
|---|---|---|
| Horta simples | inicial | Rega na mão |
| Aspersores | R$ 90,0 mil | Metade do braço, mais ritmo |
| Adubo orgânico | R$ 2,50 mi | Cresce 35% mais rápido |
| Estufa | R$ 80,0 mi | Chuva e calor não atrapalham |
| Hidroponia | R$ 450 mi | Produção altíssima com menos recusa |

| Cultura | Efeito |
|---|---|
| Verduras | Rápida. Enche a cozinha de comida fresca |
| Café | Paga 60% a mais e exporta em dobro. Trabalho pesado: +6% de recusa |
| Ervas medicinais | Abastece a enfermaria e cura machucado na metade do tempo |

| Regime | Efeito |
|---|---|
| Padrão | Pagamento normal e pouca recusa |
| Duro | Trabalho paga 45% a mais. Menos banho de sol e mais recusa |
| Severo | Trabalho paga 110% a mais. Tem meta diária na horta: falhar dá multa |

| Nível da Solitária | Castigo | Preço | Efeito |
|---|---|---|---|
| Concreto cru | 60 s | inicial | O preso sai mais estressado |
| Porta de aço e ventilação | 52 s | R$ 9,00 mil | O preso não sai mais estressado |
| Cama, vaso e câmera | 45 s | R$ 120 mil | Quem entra machucado sai curado |
| Isolamento e luz | 38 s | R$ 6,00 mi | Às vezes o preso sai mais perto da reabilitação |
| Triagem psicológica | 30 s | R$ 160 mi | Reabilita durante o castigo e diminui a recusa |


**Ajuda do Estado:** uma única vez, se o caixa ficar abaixo de R$ 30 depois do primeiro dia.

## 12. Metas e eventos

### Missões principais (40)
1. Suba a Revista para o nível 3
2. Construa a 3ª cela
3. Suba o Banho para o nível 3
4. Tenha 4 celas
5. Suba a Refeição para o nível 5
6. Contrate mais um guarda
7. Troque o colchão por uma cama
8. Melhore o ônibus
9. Leve a Revista ao nível 10: o ganho dobra
10. Construa a Cozinha
11. Aumente a caixa d'água
12. Aumente o gerador
13. Dê cassetete para a guarda
14. Acabe com uma briga
15. Tenha 8 celas
16. Construa a Sala de visita
17. Solte um preso reabilitado
18. Compre uma política com estrelas
19. Construa a Sala de condicional
20. Use um ponto de talento
21. Faça uma Revista geral
22. Abra o Bloco B
23. Construa a Oficina
24. Dê escudo para a guarda
25. Treine a guarda até o nível 5
26. Tenha 16 celas
27. Construa a Quadra
28. Leve o Banho ao nível 50
29. Construa a Guarita e canil
30. Escolha a classe de um guarda
31. Construa a Lavanderia
32. Dê spray de pimenta para a guarda
33. Abra o Bloco C
34. Construa a Enfermaria
35. Reabilite 25 presos
36. Construa a Biblioteca
37. Dê arma de choque para a guarda
38. Abra o Bloco D
39. Dê jato d'água para a guarda
40. Encha as 32 celas
41. Construa a Plantação
42. Leve a Solitária ao nível 3
43. Construa a Estufa na Plantação

### Contratos
Quatro ofertas por dia de prisão, até três aceitos.

| Contrato | Quantidade (fácil, médio, difícil) |
|---|---|
| Reabilite N presos | 8, 15, 25 |
| Atenda N presos nas etapas | 150, 300, 600 |
| Recolha N objetos proibidos | 4, 8, 14 |
| Contenha N confusões | 4, 8, 14 |
| Produza N encomendas na Oficina | 6, 15, 30 |
| Aloje N presos de Máxima ou acima por 3 dias sem fuga | 2, 5, 10 |

### Conquistas
Prêmios de 5, 10, 15, 25 e 40 gemas.

| Conquista | Meta | 5 etapas |
|---|---|---|
| Segunda chance | Reabilite N presos | 1, 10, 50, 150, 400 |
| Mão firme | Contenha N confusões | 1, 10, 40, 120, 300 |
| Casa cheia | Atenda N presos nas etapas | 100, 1000, 5000, 20000, 80000 |
| Olho vivo | Recolha N objetos proibidos | 3, 20, 60, 150, 400 |
| Tempo de casa | Dirija por N dias de prisão | 5, 25, 75, 200, 500 |

### Missões do dia
Três por dia, com uma troca grátis. Cada uma dá 10 gemas e 3 minutos de renda.

| Missão do dia | Meta |
|---|---|
| Ordem na casa | Contenha 3 confusões seguidas sem fuga |
| Reinserção social | Reabilite 12 presos hoje |
| Gestão impecável | 3 dias de prisão com água e energia acima de 85% |
| Casa cheia | Atenda 400 presos nas etapas |
| Olho vivo | Recolha 8 objetos proibidos |
| Pente-fino | Faça 3 revistas gerais |

### Eventos
| Evento do dia | Efeito |
|---|---|
| Onda de calor | Tudo paga 35% a mais. A água acaba mais rápido. |
| Visita em massa | Visita paga 3 vezes mais. Entra mais objeto proibido. |
| Auditoria | Fique 4 minutos sem fuga nem apagão e ganhe a verba federal. |
| Transferência | Ônibus chega na metade do tempo, com presos mais perigosos. |

- **Tempestade:** 15 minutos a cada 2 horas, a partir do 4º dia de prisão. Quatro minutos sem fuga rendem um baú raro.
- **Ilha de Ferro:** abre de sexta a domingo, com save separado. A prisão principal continua rendendo.

| Reabilitados na Ilha | Prêmio |
|---|---|
| 3 | 20 gemas |
| 8 | Baú raro |
| 15 | Renda +5% para sempre |
| 25 | Guarda da ilha |
| 40 | Guarda lendário |

### Passe
Os pontos vêm de presos reabilitados. A trilha VIP custa 200 gemas por temporada, e a temporada só termina quando os 30 níveis são pegos.

| Nível | Pontos | Grátis | VIP |
|---|---|---|---|
| 1 | 5 | 5 min de renda + 2 kits de treino | 50 gemas |
| 2 | 6 | 5 gemas | 2 kits de treino |
| 3 | 8 | 15 min de renda | 20 gemas |
| 4 | 9 | Baú de equipamento | Baú raro |
| 5 | 11 | Porta eletromagnética em 4 celas | Tropa preta |
| 6 | 12 | 1 kit de treino | 20 min de renda |
| 7 | 14 | 5 gemas | 2 kits de treino |
| 8 | 15 | 15 min de renda | 20 gemas |
| 9 | 17 | Baú de equipamento | Baú raro |
| 10 | 18 | Libera a Patrulha K9 | Renda +15% para sempre |
| 11 | 20 | 1 kit de treino | 20 min de renda |
| 12 | 21 | 5 gemas | 2 kits de treino |
| 13 | 23 | 15 min de renda | 20 gemas |
| 14 | 24 | Baú de equipamento | Baú raro |
| 15 | 26 | 10 min de renda | 15 gemas |
| 16 | 27 | 1 kit de treino | 20 min de renda |
| 17 | 29 | 5 gemas | 2 kits de treino |
| 18 | 30 | 15 min de renda | 20 gemas |
| 19 | 32 | Baú de equipamento | Baú raro |
| 20 | 33 | Jato d'água automático | Guarda lendário |
| 21 | 35 | 1 kit de treino | 20 min de renda |
| 22 | 36 | 5 gemas | 2 kits de treino |
| 23 | 38 | 15 min de renda | 20 gemas |
| 24 | 39 | Baú de equipamento | Baú raro |
| 25 | 41 | 10 min de renda | 15 gemas |
| 26 | 42 | 1 kit de treino | 20 min de renda |
| 27 | 44 | 5 gemas | 2 kits de treino |
| 28 | 45 | 15 min de renda | 20 gemas |
| 29 | 47 | Baú de equipamento | Baú raro |
| 30 | 48 | Estátua: reabilitação +25% | Farda dourada |

### Gemas
Só se ganham jogando. Compram baú (30), baú raro (75), uma hora de renda (20) e a trilha VIP (200).

## 13. Fórmulas

| Conta | Fórmula |
|---|---|
| Ganho da etapa | `base × (1 + 0,24 × (nível − 1)) × 2^marcos × multiplicadores` |
| Tempo da etapa | `base × (0,25 + 0,75 × 0,955^(nível − 1))` |
| Preço do próximo nível | `preço inicial × aumento^(nível − 1)` |
| Preço de k níveis | `preço atual × (aumento^k − 1) ÷ (aumento − 1)` |
| Multiplicador do bem-estar | `0,6 + 0,8 × bem-estar ÷ 100` |
| Diária da cela | `14 × 1,62^(níveis de cama, vaso, janela e lazer) × 1,05^(outros níveis) × bloco` |
| Preço da mobília por cela | `preço do item × fator do bloco × 7^nível ÷ 6` |
| Força da guarda | `guardas × (1 + 0,2 × treino) × arma × (1 + 0,15 × colete) × média da equipe × passarela` |
| Segurança sentida | `100 × força ÷ (força + presos × 0,24 × perigo)` |
| Intervalo do ônibus | `46 s × 0,88^nível` |
| Presos por ônibus | `2 + nível ÷ 2 + reputação ÷ 34`, arredondando cada parte para baixo |
| Estrelas de diretor | `3 × raiz(ganho no presídio ÷ meta)`, no mínimo 3 |
| Jogo fechado | `renda × tempo × 60% × (1 − custos)`, até 8 horas |

As políticas Turno da noite e Plantão reforçado sobem o limite até 14 horas e o rendimento até 100%.

## 14. Visual, som, controles e save

### Visual
- **Luz por fase:** manhã dourada, tarde branca, visita alaranjada e noite azulada, com postes e três holofotes.
- **Raio-X:** abaixa as paredes. Acontece sozinho bem de perto.
- **Redes:** mostra canos e fios, com o fluxo andando e alerta vermelho em caso de falha.
- **Seguir:** a câmera acompanha preso, guarda ou ônibus.
- **Cartão 3D:** o lugar ou a pessoa gira no topo do painel.
- **Balões:** compra possível, fila grande, necessidade, crise e tempo que falta para cada preso.
- **Qualidade:** Auto, Baixa, Média e Alta. No Auto, com 60 quadros, o jogo reduz a nitidez e depois as sombras se o aparelho sofrer.

### Som
61 eventos com som próprio, mais música que acelera durante confusões e chuva ao fundo. Volumes separados para geral, música, efeitos e sirene.

### Controles

| Celular | Computador | Ação |
|---|---|---|
| Arrastar | Arrastar ou setas | Mover a câmera |
| Pinça | Roda do mouse, + e − | Aproximar |
| Tocar | Clicar | Abrir lugar ou pessoa, ajudar na confusão |
| Botões | 1 a 5 | Abas principais |
| Ritmo | Espaço | Parado, 1x ou 2x |
| Raio-X / Redes | X / T | Trocar de visão |
| Revista | R | Revista geral |
| Alerta | E | Ir até a confusão |
| Upar tudo | U | Comprar o que está barato |
| 5 toques na versão | F3 | Diagnóstico |
| Fechar | Esc | Fechar painel |

### Save
- Salva a cada 5 segundos, em compras importantes e ao sair.
- Guarda cópias automáticas, que podem ser recuperadas em Ajustes.
- O código começa com `XILIN-`, é comprimido e tem conferência contra erro de cópia. Também funciona por link.
- Todo valor lido é conferido e limitado. Save estragado é separado, sem ser apagado.
- "Apagar tudo" pede confirmação.

## 15. Todas as funções

Lista tirada do código com um analisador, sem o Three.js. Entram as funções com nome no nível principal de cada arquivo.

### `js/dados.js` (20 funções)
Planta, tabelas e caminhos. Só números e posições, sem regra.

| Função | O que faz |
|---|---|
| `E`, `t`, `s`, `n` | Montadores curtos usados para escrever as tabelas (etapa, talento, sala e nível) |
| `passo` | Pontos que cada nível do Passe pede |
| `premioPasse` | Prêmio de cada nível, trilha grátis ou VIP |
| `etapasDa` | Lista as etapas que acontecem numa sala |
| `cela` | Posição e limites de cada uma das 32 celas |
| `vaga` | Lugar exato de cada vaga de atendimento |
| `fila` | Lugar de cada pessoa na fila |
| `mesa` | Lugar de cada pessoa no refeitório |
| `naCela` | Lugar do preso dentro da própria cela |
| `ehCela` | Diz se um lugar é cela |
| `saida` | Ponto por onde se sai de um lugar |
| `caminho` | Calcula a rota entre dois lugares, por portas e corredores |
| `comprimento` | Mede a rota em metros |
| `periodo` | Diz se é dia, tarde ou noite |
| `ladoB` | Lado do bloco: direita ou esquerda |
| `vagaSol` | Lugar de cada um dentro da Solitária |
| `mesaDe` | Cadeira do refeitório principal |

### `js/regras.js` (207 funções)
O motor do jogo: dinheiro, fila, rotina, crise e save. Não conhece tela nem 3D.

| Função | O que faz |
|---|---|
| `lim`, `rnd`, `um` | Limita um valor, sorteia um número, sorteia um item da lista |
| `OPTS` | Ajustes de fábrica |
| `mob`, `filas`, `novoMomento` | Montam as partes vazias do estado |
| `novoJogo` | Cria uma partida do zero |
| `aviso` | Dispara um evento para som, tela e cena |
| `poeEstado` | Troca a partida em andamento por outra |
| `fmt`, `din` | Formatam números grandes e dinheiro |
| `pg`, `tem`, `temSala`, `tal`, `dec` | Consultam política, etapa, sala, talento e decreto ativos |
| `marcos`, `proxMarco`, `antMarco`, `MARCOS_ATE` | Contam marcos atingidos e acham o próximo e o anterior |
| `geral` | Multiplicador global de renda |
| `niv`, `celasDe`, `minMob`, `mediaMob` | Leem o nível da mobília por cela, por bloco e na média |
| `espec` | Diz se o bloco ganhou o bônus de bloco completo |
| `extraE` | Multiplicadores próprios de cada etapa |
| `valor`, `tempo` | Quanto a etapa paga e quanto demora |
| `usa`, `oferta`, `ef` | Consumo, produção e aproveitamento de água e energia |
| `anda`, `reserva`, `lento` | Efeito da reserva baixa, enchimento da reserva e lentidão por etapa |
| `demora` | Tempo real do atendimento, já com falta de água ou luz |
| `somaMob`, `outraMob`, `valorCela`, `tempoSono` | Diária e sono de cada cela conforme a mobília |
| `humor`, `traco`, `peso`, `estresse` | Quanto o preso paga pelo bem-estar, seus traços, peso no pagamento e estresse |
| `chanceNv`, `pagMedio` | Chance de cada nível de segurança chegar e pagamento médio |
| `guarda`, `nvG`, `turma`, `quantos` | Ficha de um guarda, nível, equipe e quantos têm uma classe |
| `forcaG`, `mediaG`, `mediaQ` | Força de um guarda e médias da equipe |
| `temK9`, `classe`, `kit` | Libera o cachorro, escolhe a classe e usa um kit de treino |
| `nivelDir`, `pontos`, `sabe`, `talento` | Nível do diretor, pontos livres, ganho de experiência e compra de talento |
| `fama` | Sobe ou desce a reputação |
| `bemGeral`, `perigo`, `forca`, `segura` | Bem-estar médio, perigo da prisão, força da guarda e sensação de segurança |
| `busT`, `busN` | Intervalo do ônibus e quantos presos ele traz |
| `duracao`, `dia` | Duração de cada fase e do dia inteiro |
| `atende` | Quantos presos uma etapa atende numa fase |
| `faxina`, `valorEnc` | Valor da faxina e de uma encomenda da Oficina |
| `rendaDia`, `premio` | Renda estimada por dia e conversão de prêmios em segundos de renda |
| `paga` | Desconta o dinheiro, se houver |
| `custoN`, `cN`, `custoEtapa`, `maxEtapa` | Preço de vários níveis de uma vez, preço base, preço da etapa e quantos níveis o dinheiro paga |
| `custoVaga`, `custoAla`, `faltaRep`, `custoCela` | Preço de vaga, ala e cela, e reputação que falta |
| `podeCela`, `podeBloco` | Dizem se dá para abrir cela ou bloco |
| `custoMob`, `atraso`, `custoRodada`, `rodada` | Preço da mobília e melhoria do bloco inteiro |
| `custoG`, `custoTr`, `custoEq`, `custoGr`, `custoForca`, `custoBus` | Preço de guarda, treino, arma, equipamento, água, energia e ônibus |
| `sobe`, `maisVaga`, `abreAla`, `abreBloco`, `maisCela`, `mobilia` | Compram nível, vaga, ala, bloco, cela e mobília |
| `contrata`, `treina`, `equipa`, `trilha` | Compram guarda, treino, arma e equipamento |
| `maisForca`, `maisBus` | Ampliam água, energia e ônibus |
| `custoPg`, `programa` | Preço e compra de políticas com estrelas |
| `compras`, `uparTudo` | Listam tudo que dá para comprar e compram o que está barato |
| `ganha` | Soma dinheiro e registra de onde veio |
| `op`, `liquida`, `porMin`, `contas` | Custo de operação, renda líquida, ganho por minuto e cobrança a cada segundo |
| `conta` | Soma nos contadores usados em metas |
| `recebe` | Paga por um preso atendido |
| `livres` | Acham cela vazia e contam quantas há |
| `media` | Média das cinco necessidades |
| `sorteiaNv`, `sorteiaTr` | Sorteiam segurança e traços de quem chega |
| `acha` | Sorteia se o preso arranja um objeto proibido |
| `rival`, `mistura`, `separa` | Dizem se são rivais, medem a mistura nos blocos e remanejam as facções |
| `informantes`, `recruta`, `lider`, `revela`, `delata` | Informantes: lista, recrutamento, líder da confusão, o que eles contam e como agir |
| `trocas`, `intercepta`, `confisca` | Troca escondida, interceptação e apreensão |
| `chegaPreso` | Cria o preso que desce do ônibus |
| `vaiPara`, `entra`, `larga` | Manda o preso a um lugar, põe na fila e tira dela |
| `ordem`, `reparte`, `rumo` | Ordenam as etapas, dividem a turma e decidem o próximo passo de cada um |
| `atendido` | Fecha um atendimento: paga, atende a necessidade e segue |
| `etapasTick`, `presosTick` | Atualizam filas e vagas, e atualizam cada preso |
| `cava` | Progresso do túnel e chance de ser ouvido |
| `revistaEm`, `revistaGeral`, `revistaTick`, `ronda` | Revista geral, sua espera, seu andamento e a ronda que acha objetos |
| `sirene`, `amanhece` | Troca de fase e virada do dia |
| `bonusSaida`, `rendaS` | Bônus por preso reabilitado e renda por segundo |
| `some`, `liberta` | Tiram o preso do jogo e soltam quem cumpriu a pena |
| `molhado` | Diz se está chovendo |
| `constroi`, `valorLote`, `carga`, `custoCarga`, `chama` | Obras, lote da doca, caminhão, preço e chamada antecipada |
| `temPane`, `emPane`, `pane` | Consultam e criam cano rompido ou quadro quebrado |
| `estragadas`, `custoReparo`, `quebra`, `reparaJa`, `tecnicos` | Celas avariadas, preço, dano, reparo rápido e técnicos |
| `tranca`, `trancaTick` | Trancam um bloco e contam o tempo |
| `decreta` | Liga ou desliga um decreto |
| `podeSocorro`, `socorro` | Ajuda do Estado, uma vez, quando o caixa zera |
| `retorno` | Em quanto tempo a compra se paga |
| `metaUn`, `feitoUn`, `podeUn`, `estrelasUn`, `inaugura` | Metas da nova unidade, progresso, estrelas de diretor e inauguração |
| `onibus` | Chegada, parada e partida do ônibus |
| `gargalo` | Acha a fila que mais está segurando a prisão |
| `vida`, `arma`, `comeca` | Tamanho da confusão, montagem e início |
| `bate`, `acao`, `responde`, `acaba` | Toque do jogador, ações, resposta à negociação e desfecho |
| `crises` | Tensão e sorteio de confusões |
| `pifa`, `religa`, `falhas` | Falha geral de água ou luz, conserto e sorteio |
| `tick` | Um passo do jogo inteiro |
| `missao`, `valorMissao`, `pegaMissao` | Missão da vez, prêmio e resgate |
| `horasFora`, `efFora`, `fora` | Limite, rendimento e pagamento do tempo com o jogo fechado |
| `codifica`, `nivel`, `decodifica`, `gira` | Gravam o save, leem com conferência e rodam as cópias |
| `pula` | Pula uma fase quando não há sala para ela |
| `faltaUn` | Quantos presídios faltam para liberar uma sala |

### `js/disciplina.js` (54 funções)
Plantação, Solitária, regime, greve e boletim do dia.

| Função | O que faz |
|---|---|
| `emDisc`, `domado` | Se o preso está em castigo ou ainda intimidado |
| `regime`, `poeRegime`, `abrigo` | Regime atual, troca de regime e proteção do clima |
| `fHorta`, `tHorta`, `aguaHorta`, `fresca` | Ganho, tempo e água da Plantação, e comida fresca |
| `custoLav`, `sobeLav`, `planta`, `colheu` | Nível da Plantação, troca de cultura e colheita |
| `chanceRecusa`, `recusou`, `decideGreve` | Recusa de trabalho e greve no canteiro |
| `valvula`, `custoRamal`, `consertaRamal` | Ramal de água da Plantação |
| `tetoSol`, `livreSol`, `custoVagaSol`, `maisVagaSol`, `sobeSol` | Vagas e níveis da Solitária |
| `castigoT`, `castiga`, `castigaBriga`, `escoltaJa`, `discPreso`, `voltaSol` | Do algemar até a volta para a cela |
| `acalma` | Acalma a turma antes da rebelião |
| `meta`, `exemplar`, `viraDia`, `detector` | Meta da horta, selo, boletim e detector de metal |
| `lockEm`, `cargaEm`, `custoDoca`, `sobeDoca`, `podeObra` | Esperas, doca e obras |
| `ruimTempo`, `avanca`, `horta`, `naHorta` | Clima ruim, etapas do dia e estado da Plantação |
| `vagasSol`, `presosSol`, `esperaSol`, `custoSol` | Lotação, espera e preço da Solitária |
| `escoltas`, `leva`, `solto` | Guardas livres para escolta e o trajeto do preso |
| `valorSobra`, `temOb` | Venda da sobra e se uma obra existe |
| `tickDisc` | Passo de tempo da disciplina |

### `js/prestigio.js` (26 funções)
O que cada presídio libera, beliches e presos de alta periculosidade.

| Função | O que faz |
|---|---|
| `un`, `libera`, `falta`, `oeste`, `novidades` | Presídio atual e o que já está liberado |
| `pagaUn` | Quanto o presídio multiplica a renda |
| `blocos`, `tetoCelas`, `tetoG` | Limites de blocos, celas e guardas |
| `dupla`, `lugares`, `colegas`, `vagaCela`, `leitos`, `parte` | Camas, quem divide a cela e quanto paga |
| `custoBel`, `beliche` | Preço e compra dos beliches |
| `chefes`, `tetoChefes`, `sorteiaChefe`, `prontos` | Quantos perigosos há, sorteio e quem está para explodir |
| `contra`, `levanta`, `furia` | Força contra eles, levantar depois da queda e derrubar a guarda |
| `pode`, `porque` | Se uma classe de guarda está liberada, e o motivo quando não está |

### `js/direcao.js` (35 funções)
Passe, missões do dia, eventos, baús, forja, conquistas e gemas.

| Função | O que faz |
|---|---|
| `D`, `chaveDia`, `nDia`, `semana` | Data do aparelho, chave do dia, número do dia e da semana |
| `modHoje`, `faltaDia` | Evento do dia e tempo até virar |
| `cada2`, `naTempestade`, `faltaTemp` | Ciclo da tempestade, se está ativa e quanto falta |
| `ilhaAberta`, `faltaIlha` | Se a Ilha está aberta e quanto falta |
| `liberado` | Diz se os eventos já valem para esta partida |
| `abreBau`, `funde` | Abrem baú e fundem três peças iguais |
| `totC`, `conq`, `temConq`, `pegaConq` | Progresso, estado e resgate das conquistas |
| `lenda` | Entrega o guarda lendário |
| `TXT`, `da` | Descrevem e entregam cada tipo de prêmio |
| `somaPasse`, `patamar`, `pendente`, `pegaPasse` | Pontos somados, nível, prêmios à espera e resgate do Passe |
| `umaHora`, `compraGema` | Valor de uma hora de renda e compras com gemas |
| `doDia`, `trocaDia`, `feita`, `pegaDiaria` | Missões do dia: lista, troca grátis, conclusão e resgate |
| `pegaIlha` | Resgata meta da Ilha |
| `novidade` | Acende o ponto vermelho quando há prêmio |
| `segundo` | Atualiza eventos a cada segundo |
| `relogioVoltou` | Percebe se a data do aparelho andou para trás |

### `js/contratos.js` (11 funções)
Contratos do governo, até três ao mesmo tempo.

| Função | O que faz |
|---|---|
| `tipo`, `soma`, `pesados` | Tipo do contrato, contador usado e presos de Máxima ou acima |
| `andamento`, `pronto`, `premioC`, `temPronto` | Progresso, conclusão, prêmio e aviso de pronto |
| `ofertas`, `aceita`, `larga`, `recebe` | Ofertas do dia, aceite, desistência e pagamento |

### `js/gente.js` (13 funções)
Quem aparece andando. A regra decide o lugar, aqui a pessoa caminha até lá.

| Função | O que faz |
|---|---|
| `cria`, `some`, `vis` | Criam, removem e acham uma pessoa na cena |
| `onde` | Descobre em que lugar está quem parou no caminho |
| `manda`, `passo` | Traçam a rota e andam um trecho |
| `posto`, `guardas` | Escolhem o posto e movem a guarda, inclusive na passarela |
| `equipe` | Funcionários fixos, visitas, pedestres e técnico |
| `tickGente`, `posiciona` | Atualizam todo mundo e colocam cada um no lugar ao abrir |
| `noAlto` | Guardas que ficam na passarela |
| `escolta` | Guarda que leva o preso algemado |

### `js/arte.js` (29 funções)
Modelos 3D e texturas, todos feitos por código.

| Função | O que faz |
|---|---|
| `geo`, `Monta`, `N` | Guarda formas repetidas e junta várias formas numa peça só |
| `tex`, `grao`, `piso` | Texturas desenhadas em canvas, granulado e pisos |
| `porte` | Visual da sala conforme os marcos |
| `mur`, `planta`, `cao`, `palma` | Parede com vãos, planta, cachorro e palmeira |
| `salaVazia`, `sala` | Terreno à venda e sala pronta |
| `bloco` | Bloco de celas com mobília, portas e avarias |
| `estatua` | Estátua do prêmio |
| `base` | Terreno, muro, torres, rua e cenário da unidade |
| `estrutura` | As sete obras |
| `tunel` | Corte mostrando o túnel |
| `redes` | Canos e fios da visão técnica |
| `boneco` | Pessoa montada para o cartão 3D |
| `barco`, `onibus`, `caminhao`, `carro` | Veículos |
| `deLonge` | Versão das peças com menos lados, para a vista de longe |
| `horta`, `castigo`, `exemplar` | Plantação, Solitária e selo de presídio exemplar |
| `gastoDe` | Quais salas usam água e luz |

### `js/mundo.js` (57 funções)
A cena: câmera, luz, clima, partículas, toque e desenho.

| Função | O que faz |
|---|---|
| `calma`, `sujo` | Diz se deve reduzir flashes e pede para refazer a sombra |
| `medir` | Ajusta a cena ao tamanho da tela |
| `zoomMax`, `foca`, `aproxima`, `anda`, `longe` | Limite, foco, aproximação, deslocamento e distância da câmera |
| `projeta`, `mira`, `noChao` | Convertem posição da cena em ponto da tela e o contrário |
| `amb`, `mar` | Cenário da unidade e se é a ilha |
| `refazObra`, `refazRede`, `refazBase`, `refazSala`, `refazBloco`, `refazBus`, `refaz` | Remontam só a parte que mudou, ou tudo |
| `larga` | Remove um objeto e libera a memória |
| `selo`, `limpaPlacas` | Placas com o nome dos lugares |
| `centro` | Centro de cada lugar |
| `escolhido` | Moldura do lugar aberto |
| `lote`, `bota`, `fecha` | Desenho em lote: cria, adiciona e envia |
| `solta`, `po`, `poeira` | Confete, fumaça e poeira |
| `matriz` | Posição, giro e escala de cada peça |
| `gente` | Anima e desenha as pessoas |
| `particulas` | Fumaça, faísca, água, moedas e chuveiro |
| `soma`, `plano` | Material de luz e plano deitado, usados nos brilhos |
| `holofotes` | Holofotes das torres |
| `raioX`, `tecnica`, `tecnicos` | Raio-X, visão técnica e fluxo nos canos e fios |
| `seguindo`, `segue`, `daPessoa`, `doBus` | Câmera que segue pessoa ou ônibus |
| `pulo` | Salto da sala ao melhorar |
| `caixa`, `alvo`, `toque` | Áreas de toque, o que foi tocado e a ação |
| `escolhe`, `aoEscolher` | Ligação entre o toque e o resto do jogo |
| `xy`, `solto` | Posição do dedo e fim do gesto |
| `desenha` | Desenha um quadro |
| `chuva` | Gotas em volta da câmera |
| `info` | Dados de desempenho |
| `qualidade` | Aplica a qualidade gráfica |
| `refazExe` | Mostra o selo de presídio exemplar |

### `js/giro.js` (4 funções)
Cartão 3D giratório no topo do painel.

| Função | O que faz |
|---|---|
| `liga`, `tira` | Criam o segundo renderizador e limpam o modelo |
| `mostra`, `gira` | Escolhem o que aparece e giram a câmera |

### `js/tela.js` (100 funções)
Painéis, barra, balões e janelas.

| Função | O que faz |
|---|---|
| `$` | Acha um elemento da página |
| `abas`, `poe`, `pct`, `plural`, `seg`, `tempo` | Abas, troca de texto e formatos de porcentagem, plural e tempo |
| `bt`, `compra`, `barra`, `lin`, `ic`, `nv`, `ok`, `muda`, `efeito` | Peças prontas: botão, preço, barra, linha, ícone, selo e antes e depois |
| `seletor`, `nQ` | Seletor x1, x10, Marco e Máx, e a quantidade que ele representa |
| `etapa`, `medida`, `repu` | Cartão de etapa, medidor de água e luz, e reputação |
| `telaSala`, `estoque` | Painel da sala e estoque da doca |
| `consertos`, `obraE`, `obras` | Reparos, uma obra e lista de obras |
| `trancar`, `telaBloco`, `telaCelas` | Trancar bloco, painel do bloco e lista de celas |
| `NIVEL`, `telaGuarda`, `carta`, `forja`, `telaTime`, `telaUm` | Situação, painel da guarda, retrato, forja, equipe e ficha do guarda |
| `premios`, `telaPasse`, `contratos`, `eventos`, `metas`, `telaIlha` | Passe, contratos, eventos e Ilha |
| `telaTalentos`, `decretos`, `telaContas`, `telaRede`, `telaProg` | Talentos, decretos, contas, rede de unidades e políticas |
| `telaBus` | Painel do ônibus |
| `CORN`, `mediaNec`, `rosto`, `telaPresos`, `telaPreso` | Cor e média das necessidades, retrato, lista e ficha do preso |
| `nomeDe`, `perto`, `telaLista` | Nome do lugar, se a compra está perto e lista geral |
| `copias`, `poeCopias`, `copia`, `oferece` | Cópias do save, copiar e carregar código |
| `faixa`, `chk`, `opc`, `telaAjustes` | Controles e painel de ajustes |
| `conteudo`, `aberto`, `abre`, `fecha`, `pinta`, `cartao` | Escolhem, abrem, fecham e redesenham o painel e o cartão 3D |
| `faz` | Recebe todo toque dentro do painel |
| `viaja`, `aoViajar`, `troca`, `aoTrocar` | Ligações para viajar à Ilha e trocar de save |
| `aplica` | Aplica os ajustes |
| `upar` | Botão que compra o que está barato |
| `topo` | Atualiza a barra superior |
| `negocia` | Janela do pedido do líder |
| `vel`, `guia` | Botão de ritmo e tutorial de 5 passos |
| `verRaio`, `verTec` | Ligam raio-X e visão técnica |
| `ajuda` | Leva a câmera até a confusão |
| `alt`, `balao`, `calcula`, `baloes` | Altura, criação, escolha e atualização dos balões |
| `aneis` | Tempo que falta em cima de cada preso |
| `voa`, `vendas` | Dinheiro subindo na tela |
| `avisa`, `vib` | Avisos curtos e vibração |
| `mostra`, `janela`, `confirma`, `fechaJan` | Janelas de aviso e confirmação |
| `telaHorta`, `regimeE`, `telaSol` | Painéis da Plantação, do regime e da Solitária |
| `dica` | Explica como diminuir uma espera |

### `js/desafios.js` (9 funções)
Três desafios de 8 segundos, todos com botão Pular.

| Função | O que faz |
|---|---|
| `aberto`, `fim`, `avisa`, `aoFim`, `abre` | Estado, término, aviso e abertura |
| `malas`, `disjuntores`, `contencao` | Raio-X das malas, disjuntores e contenção |
| `tique` | Relógio do desafio |

### `js/som.js` (14 funções)
Efeitos e música sintetizados.

| Função | O que faz |
|---|---|
| `liga`, `volumes`, `estado` | Ligam o áudio, aplicam os volumes e informam o estado |
| `nota`, `chia`, `arp` | Nota, ruído filtrado e sequência de notas |
| `calmo` | Evita repetir o mesmo som rápido demais |
| `sirene`, `ferro`, `radio`, `alarme`, `clique` | Sirene, porta de ferro, rádio, alarme e clique |
| `hz`, `r` | Afinação e sorteio da melodia |

### `js/icones.js` (2 funções)
Ícones em SVG.

| Função | O que faz |
|---|---|
| `dot`, `ico` | Desenham um ponto e devolvem um ícone |

### `js/codigo.js` (4 funções)
Save em texto.

| Função | O que faz |
|---|---|
| `soma`, `passa` | Conferência e compressão |
| `empacota`, `desempacota` | Geram e leem o código do save |

### `js/diagnostico.js` (5 funções)
Painel escondido de desempenho.

| Função | O que faz |
|---|---|
| `nota`, `texto` | Guardam os últimos erros e montam o relatório |
| `alterna`, `toque`, `conta` | Abrem o painel, contam os 5 toques e medem os quadros por segundo |

### `js/jogo.js` (9 funções)
Liga tudo: save, relógio, teclado e laço principal.

| Função | O que faz |
|---|---|
| `le`, `grava`, `guarda` | Leem, gravam e salvam a partida |
| `daIlha`, `contaIlha`, `viaja` | Save da Ilha, metas da Ilha e viagem |
| `voltou` | Paga o tempo com o jogo fechado |
| `doLink` | Lê save que chega por link |
| `quadro` | Laço principal, a cada quadro |

## 16. Testes e desempenho

- **`ferramentas/testar.mjs`:** 156 verificações de preço, rotina, crise, save, eventos e uma hora simulada sem preso travado.
- **`ferramentas/simular.mjs`:** um robô joga e mostra quando cada ala abre. Na última simulação, o Bloco B abriu perto dos 30 minutos, e o segundo presídio perto de 1h55. Os seguintes levaram 37, 39, 51, 68 e 91 minutos.
- **Telas conferidas:** 320×568, 390×844, 844×390 e 1920×1080, em navegador simulado.
- **Peso medido no celular simulado, com 96 presos e vista de longe:** 107 chamadas de desenho e cerca de 400 mil triângulos.

## 17. Limites conhecidos

- Ainda não foi testado num celular de verdade, e o som não foi conferido de ouvido.
- Com a prisão cheia, passa da meta de 60 chamadas de desenho no celular.
- O save fica só no aparelho. Limpar os dados do navegador apaga o progresso, a não ser que o código tenha sido copiado.
- Sem jogo entre pessoas nem placar online.
- Eventos usam o relógio do aparelho, então mudar a data para a frente muda os eventos.

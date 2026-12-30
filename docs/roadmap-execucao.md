# Execução do roadmap

Pedido do dono do projeto: fazer tudo o que está em `docs/roadmap.md`, com layout e menu que funcionem bem no computador e no celular, e publicar na `main` sem pedir confirmação.

## Decisões de adaptação
- O roadmap supõe Three.js, GSAP e módulos. O jogo real é Canvas 2D em JavaScript puro, sem build. O visual e as mecânicas pedidas entram nessa base, sem reescrever o que já funciona.
- O roadmap cita 6 planetas; o jogo tem 7. Saturno continua, com regra de calamidade própria.
- O que já existe (7 raridades, fusão, relíquias com nível, rotas, febre, forja, cópias) é ampliado, não trocado. Saves antigos continuam abrindo sem perda.
- Texturas ficam em `assets/` neste repositório, servidas pelo GitHub Pages, com desenho procedural de reserva. Não é preciso outro repositório.
- A seção 11 (configuração de MCP) é para o computador do dono e não muda o jogo.
- Boneco TNT: a chance fica em exatos 0,000001% e aparece na tela.

## Celular e computador
- Computador: barra superior, dock à esquerda, gaveta à direita (ou esquerda), hotbar embaixo.
- Celular: o dock vira barra de menu fixa embaixo, a gaveta sobe por cima da mina e fecha com um toque, a hotbar fica acima do menu. Botões de pelo menos 44 px, área segura do iPhone, retrato e paisagem. Todo controle de teclado tem botão de toque.
- Conferir em 360x740, 390x844, 844x390, 768x1024 e 1280x760.

## Etapas (cada uma testada e publicada antes da próxima)
- [x] 1. Temas por tokens, barra superior, dock/menu, gaveta e carregador de texturas
- [x] 2. Sensação de jogo, transições curtas, x100, segurar para confirmar, prévia de compra, cópia de sessão, relatório offline
- [x] 3. Calendário de eventos e cartão ao vivo
- [x] 4. Calamidade, extrair ou descer, refinador, ligas, coleta (OPM), museu, geodos, marcos de fundo
- [x] 5. Seis armas com marcos e maestria, habilidades 1 a 5, passivas, equipamentos com afixos
- [x] 6. Pets, prestígio com duas moedas, loja, conquistas por nível
- [x] 7. Personalização completa e áudio com controles separados
- [x] 8. Trajes e Boneco TNT
- [x] 9. Arcade com os seis minijogos
- [x] 10. Equilíbrio no simulador, incluindo a espera longa no começo do segundo sistema, e revisão final

# Execução do roadmap v2

Pedido do dono: fazer o que está em `docs/roadmap-v2.md`, pesquisar jogos do gênero e acrescentar o que combinar. No meio do trabalho entraram mais dois pedidos: refazer o duelo com o chefe e criar os baús de gemas com chaves nos chefes de evento.

## Decisões de adaptação
- Continua Canvas 2D em JavaScript puro, sem Three.js nem GSAP, e os planetas continuam sendo 7.
- Raridades continuam 7. O documento cita 5, mas reduzir apagaria itens de quem já joga.
- Texturas ficam em `assets/` neste repositório, servidas pelo GitHub Pages.
- Pagamento: `jogo/pagamento.js` é só o encaixe. Os pacotes aparecem como "ainda não está à venda", e nada é cobrado.
- Baús usam só gemas ganhas no jogo, mostram todas as chances e têm uma barra que garante o exclusivo.
- Nome e descrição podem usar mais de uma linha, porque em uma só o texto ficava cortado no celular.

## Vindo da pesquisa do gênero
Expedições dos pets, salas secretas, sonar, duplas da equipe, falas, instalar no celular e jogar sem internet.

## Etapas
- [x] Interface nova: topo com três moedas, cinco botões, mina maior e cartões em três colunas
- [x] Habilidades e pets automáticos, marcos visuais das armas
- [x] Forja de +1 a +15, piedade, trava, desmonte em lote e alquimia
- [x] Gemas, loja, pagamento desligado e 5 trajes exclusivos
- [x] Três montagens, presente de 7 dias e códice
- [x] Extras da pesquisa
- [x] Duelo com o chefe refeito
- [x] Baús, chaves, peças exclusivas e Titã refeito
- [x] Equilíbrio no simulador: cerca de 1 hora por sistema nos três primeiros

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
- [ ] 1. Temas por tokens, barra superior, dock/menu, gaveta e carregador de texturas
- [ ] 2. Sensação de jogo, transições curtas, x100, segurar para confirmar, prévia de compra, cópia de sessão, relatório offline
- [ ] 3. Calendário de eventos e cartão ao vivo
- [ ] 4. Calamidade, extrair ou descer, refinador, ligas, coleta (OPM), museu, geodos, marcos de fundo
- [ ] 5. Seis armas com marcos e maestria, habilidades 1 a 5, passivas, equipamentos com afixos
- [ ] 6. Pets, prestígio com duas moedas, loja, conquistas por nível
- [ ] 7. Personalização completa e áudio com controles separados
- [ ] 8. Trajes e Boneco TNT
- [ ] 9. Arcade com os seis minijogos
- [ ] 10. Equilíbrio no simulador, incluindo a espera longa no começo do segundo sistema, e revisão final

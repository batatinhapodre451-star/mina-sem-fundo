# Mina sem fundo

Jogo de mineração incremental para navegador, em português. Você começa cavando com a mão, evolui até o tatuzão, monta uma equipe, enfrenta chefes que sobem do fundo e atravessa a Terra e outros planetas até o outro lado.

É JavaScript puro, sem biblioteca nem build. Os gráficos são desenhados em Canvas 2D e os sons são gerados na hora com Web Audio.

## Jogar

Baixe o repositório inteiro e abra o `index.html` no navegador. Assim as texturas ficam de fora; pelo link elas aparecem.

Pelo link, dá para instalar no celular: abra o menu do navegador e escolha **Adicionar à tela inicial**. Depois de aberto uma vez, ele funciona sem internet.

Para jogar por um link, ative o GitHub Pages: **Settings > Pages > Deploy from a branch**, com a branch `main` e a pasta `/ (root)`.

## Controles

| Ação | Teclado | Mouse ou toque |
| --- | --- | --- |
| Cavar ou atacar | Espaço ou Enter | Tocar na sua coluna ou no chefe |
| Mover | Setas ou A e D | Tocar na coluna |
| Habilidades suas e do pet | 1 a 5 e Q | Automáticas; ligue ou desligue em Mina > Habilidades |
| Duelo com o chefe | Setas ou A e D para trocar de faixa, Espaço para bater | Tocar na faixa, no chefe ou na pedra |
| Responder à calamidade ou aliviar | E | Botão de alerta |
| Habilidades da equipe | Z, X, C, V, B, N, M | Automáticas, ou pelo botão em Mina > Equipe |
| Itens da bolsa | Shift + 1 a 7 | Aba Bolsa |
| Carregar o martelo ou cortar com a serra | Segurar Espaço (martelo) | Segurar na mina |
| Comprar 10 ou o máximo | Shift ou Ctrl + clique | Seletor da loja |

## O que tem no jogo

- 9 ferramentas, 7 ajudantes com habilidades e 10 melhorias
- 7 planetas por sistema, com novos sistemas sem fim
- Ao terminar um sistema, dois destinos para escolher, cada um com uma regra: Ressonância, Veios Duplos, Eco Temporal, Escuridão, Ninho ou Gravidade Extrema
- Febre: quebrar blocos e clicar enche o anel, que dá 10 segundos de velocidade e minério em dobro
- Forja: itens reciclados viram Pó Estelar, usado para subir um item ou trocar o atributo dele
- Encantamentos e equipamentos em 7 raridades, com fusão
- Duelo com o chefe em cinco faixas: ele avisa cada golpe, você desvia, devolve as pedras e bate no ponto fraco. São 4 chefes, com três fases e nota no fim
- Forja de +1 a +15 com piedade, trava de atributo, desmonte em lote e alquimia de poções
- Baús de Ferro, Ouro, Estelar e Cósmico, abertos com gemas ou chaves. Quanto mais caro, maior a chance de exclusivo, e a tabela de chances fica na loja
- 8 peças exclusivas dos baús, cada uma com um efeito próprio e bônus de conjunto
- Chaves de baú na Fissura do Titã: a primeira vitória do dia garante uma, e vencer mais titãs melhora a chave
- Gemas ganhas jogando, em missões, conquistas, metas da semana e no Titã. Nada é vendido por dinheiro
- Expedições dos pets, salas secretas, sonar, duplas da equipe e três montagens de equipamento
- 6 armas com nível próprio, 5 habilidades, passivas e 7 pets
- Coleta por minuto, calamidades, geodos para raspar, elevador de risco, refinador, ligas e museu
- Prestígio com duas moedas, loja, conquistas por nível, 15 trajes e o Boneco TNT (0,000001% de chance)
- Arcade com 6 minijogos, abertos em horários próprios ou com uma Chave Cósmica
- Relíquias, talentos, conquistas, missões diárias e um calendário que segue o relógio do mundo

## Progresso

O jogo salva no navegador. Para trocar de aparelho, use **engrenagem > Save > Copiar link**: o link abre o jogo já com o seu progresso. Também dá para salvar e abrir em arquivo, ou colar o link na caixa. Antes de trocar, o jogo mostra o que tem no save e guarda o atual.

Ele também guarda sozinho até três cópias, com cerca de 10 minutos, 1 hora e 1 dia. Para voltar a uma delas, abra **engrenagem > Save**.

## Desenvolvimento

- `index.html`: só a estrutura da página
- `jogo/regras.js`, `jogo/extras.js`, `jogo/sistemas.js`, `jogo/baus.js` e `jogo/duelo.js`: as regras, que não tocam na página
- `jogo/codigo.js`: o código curto do save (MINA3). A parte que comprime não pode mudar, senão os códigos já copiados param de abrir
- `jogo/pagamento.js`: lugar isolado para uma cobrança futura; hoje não cobra nada
- `jogo/tela.js`: desenho, som e controles
- `jogo/painel.js`, `jogo/abas.js`, `jogo/baus-tela.js` e `jogo/icones.js`: menu, abas, baús e ajustes
- `jogo/duelo-tela.js`: a arena e os chefes
- `jogo/mundo.js`: tela das armas, pets, calamidades, trajes e agenda
- `jogo/arcade.js`: os seis minijogos
- `jogo/estilo.css`: layout e temas
- `sw.js` e `manifest.webmanifest`: instalar no celular e abrir sem internet. A versão em `sw.js` acompanha o `?v=` do `index.html`
- `assets/`: texturas (geradas por `ferramentas/texturas.js`), letras e ícones

As regras rodam fora do navegador:

```
node ferramentas/testar.js
node ferramentas/simular.js 2
node ferramentas/simular.js 2 ninho 42
```

O primeiro confere as regras. O segundo joga sozinho e mostra a duração de cada planeta, para conferir o equilíbrio depois de uma mudança. O terceiro força uma regra de sistema e um sorteio.

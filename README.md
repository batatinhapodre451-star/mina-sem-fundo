# Mina sem fundo

Jogo de mineração incremental para navegador, em português. Você começa cavando com a mão, evolui até o tatuzão, monta uma equipe, enfrenta chefes que sobem do fundo e atravessa a Terra e outros planetas até o outro lado.

É JavaScript puro, sem biblioteca nem build. Os gráficos são desenhados em Canvas 2D e os sons são gerados na hora com Web Audio.

## Jogar

Baixe o repositório inteiro e abra o `index.html` no navegador. Assim as texturas ficam de fora; pelo link elas aparecem.

Para jogar por um link, ative o GitHub Pages: **Settings > Pages > Deploy from a branch**, com a branch `main` e a pasta `/ (root)`.

## Controles

| Ação | Teclado | Mouse ou toque |
| --- | --- | --- |
| Cavar ou atacar | Espaço ou Enter | Tocar na sua coluna ou no chefe |
| Mover | Setas ou A e D | Botões laterais ou tocar na coluna |
| Habilidades suas | 1 a 5 | Botões quadrados |
| Habilidade do pet | Q | Botão com a pata |
| Responder à calamidade ou aliviar | E | Botão de alerta |
| Habilidades da equipe | Z, X, C, V, B, N, M | Botões redondos |
| Itens da bolsa | Shift + 1 a 7 | Botão da bolsa |
| Carregar o martelo ou cortar com a serra | Segurar Espaço (martelo) | Segurar na mina |
| Comprar 10 ou o máximo | Shift ou Ctrl + clique | Seletor da loja |

## O que tem no jogo

- 9 ferramentas, 7 ajudantes com habilidades e 10 melhorias
- 7 planetas por sistema, com novos sistemas sem fim
- Ao terminar um sistema, dois destinos para escolher, cada um com uma regra: Ressonância, Veios Duplos, Eco Temporal, Escuridão, Ninho ou Gravidade Extrema
- Febre: quebrar blocos e clicar enche o anel, que dá 10 segundos de velocidade e minério em dobro
- Forja: itens reciclados viram Pó Estelar, usado para subir um item ou trocar o atributo dele
- Encantamentos e equipamentos em 7 raridades, com fusão
- 4 chefes, cada um com uma mania
- 6 armas com nível próprio, 5 habilidades, passivas e 7 pets
- Coleta por minuto, calamidades, geodos para raspar, elevador de risco, refinador, ligas e museu
- Prestígio com duas moedas, loja, conquistas por nível, 11 trajes e o Boneco TNT (0,000001% de chance)
- Arcade com 6 minijogos, abertos em horários próprios ou com uma Chave Cósmica
- Relíquias, talentos, conquistas, missões diárias e um calendário que segue o relógio do mundo

## Progresso

O jogo salva no navegador. Para trocar de aparelho ou de endereço, use **Oficina > Save**.

Ele também guarda sozinho até três cópias, com cerca de 10 minutos, 1 hora e 1 dia. Para voltar a uma delas, abra **Oficina > Save**.

## Desenvolvimento

- `index.html`: só a estrutura da página
- `jogo/regras.js` e `jogo/extras.js`: as regras, que não tocam na página
- `jogo/tela.js`: desenho, som e controles
- `jogo/painel.js`: menu, abas e ajustes
- `jogo/mundo.js`: tela das armas, pets, calamidades, trajes e agenda
- `jogo/arcade.js`: os seis minijogos
- `jogo/estilo.css`: layout e temas
- `assets/`: texturas, geradas por `ferramentas/texturas.js`

As regras rodam fora do navegador:

```
node ferramentas/testar.js
node ferramentas/simular.js 2
node ferramentas/simular.js 2 ninho 42
```

O primeiro confere as regras. O segundo joga sozinho e mostra a duração de cada planeta, para conferir o equilíbrio depois de uma mudança. O terceiro força uma regra de sistema e um sorteio.

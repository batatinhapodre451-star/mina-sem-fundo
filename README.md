# Mina sem fundo

Jogo de mineração incremental para navegador, em português. Você começa cavando com a mão, evolui até o tatuzão, monta uma equipe, enfrenta chefes que sobem do fundo e atravessa a Terra e outros planetas até o outro lado.

Tudo fica em um único arquivo HTML, em JavaScript puro, sem biblioteca, servidor ou build. Os gráficos são desenhados em Canvas 2D e os sons são gerados na hora com Web Audio.

## Jogar

Abra o `index.html` no navegador.

Para jogar por um link, ative o GitHub Pages: **Settings > Pages > Deploy from a branch**, com a branch `main` e a pasta `/ (root)`.

## Controles

| Ação | Teclado | Mouse ou toque |
| --- | --- | --- |
| Cavar ou atacar | Espaço ou Enter | Tocar na sua coluna ou no chefe |
| Mover | Setas ou A e D | Botões laterais ou tocar na coluna |
| Habilidades da equipe | Q, W, E, R, T, Y, U | Botões redondos |
| Itens da bolsa | 1 a 7 | Botão da bolsa |

## O que tem no jogo

- 9 ferramentas, 7 ajudantes com habilidades e 9 melhorias
- 7 planetas por sistema, com novos sistemas sem fim
- Ao terminar um sistema, dois destinos para escolher, cada um com uma regra: Ressonância, Veios Duplos, Eco Temporal, Escuridão, Ninho ou Gravidade Extrema
- Febre: quebrar blocos e clicar enche o anel, que dá 10 segundos de velocidade e minério em dobro
- Forja: itens reciclados viram Pó Estelar, usado para subir um item ou trocar o atributo dele
- Encantamentos e equipamentos em 7 raridades, com fusão
- 4 chefes, cada um com uma mania
- Relíquias, talentos, conquistas, eventos e missões diárias

## Progresso

O jogo salva no navegador. Para trocar de aparelho ou de endereço, use **Coleção > Copiar meu save** e **Carregar código**.

Ele também guarda sozinho até três cópias, com cerca de 10 minutos, 1 hora e 1 dia. Para voltar a uma delas, toque no ícone de som, ao lado das abas.

## Desenvolvimento

O `index.html` tem dois scripts: o primeiro guarda as regras e não toca na página; o segundo cuida da tela, do som e dos controles. Por isso as regras rodam fora do navegador:

```
node ferramentas/testar.js
node ferramentas/simular.js 2
node ferramentas/simular.js 2 ninho 42
```

O primeiro confere as regras. O segundo joga sozinho e mostra a duração de cada planeta, para conferir o equilíbrio depois de uma mudança. O terceiro força uma regra de sistema e um sorteio.

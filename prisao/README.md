# Xilindró

Tycoon de prisão em 3D visto de cima, feito para abrir por link no celular e no computador. Não tem etapa de build: basta servir a pasta.

- `js/dados.js`: planta, etapas, preços, equipamentos, missões. Mudou o ritmo? É aqui.
- `js/regras.js`: economia e rotina, sem nada de desenho. `S` é o que vai para o save, `R` é o momento.
- `js/direcao.js`: passe, missões do dia, eventos, baús, loja de gemas e ilha. As datas seguem o relógio do aparelho.
- `js/gente.js`: onde cada boneco está e o que faz na tela.
- `js/arte.js` e `js/mundo.js`: modelos, câmera, luz, partículas e toque.
- `js/tela.js`: painéis, balões e avisos. `js/jogo.js`: relógio, salvamento e teclado.
- `lib/three.min.js`: Three.js 0.188 só com o que o jogo usa.

```
node prisao/ferramentas/testar.mjs        # regras, rotina e save
node prisao/ferramentas/simular.mjs 330   # um robô joga e mostra o ritmo, em minutos
```

Com `?teste` no endereço, `Q`, `Mu` e `Te` ficam disponíveis no console. Mudou algum arquivo depois de publicar? Suba a versão em `sw.js` e no `index.html`.

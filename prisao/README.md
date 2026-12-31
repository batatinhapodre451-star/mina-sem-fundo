# Xilindró

Tycoon de prisão em 3D visto de cima, feito para abrir por link no celular e no computador. Não tem etapa de build: basta servir a pasta.

- `js/dados.js`: planta, etapas, preços, equipamentos, missões. Mudou o ritmo? É aqui.
- `js/regras.js`: economia e rotina, sem nada de desenho. `S` é o que vai para o save, `R` é o momento.
- `js/direcao.js`: passe, missões do dia, eventos, baús, loja de gemas e ilha. As datas seguem o relógio do aparelho.
- `js/disciplina.js`: Plantação, Solitária, regime, greve e boletim.
- `js/prestigio.js`: o que cada presídio libera, beliches e presos de alta periculosidade. Metas e listas em `PREST`, `LIBERA` e `META_UN`, no `dados.js`.
- `js/obras.js`: contas do dia, limite de nível e reformas.
- `js/vocacao.js`: a vocação de cada presídio, os selos e a carta do governo.
- `js/egressos.js`, `js/rua.js` e `js/jornal.js`: as lojas dos ex-presos, a rua em 3D e o Diário.
- `js/turnos.js` e `js/quadro.js`: horário de cada bloco e o quadro.
- `js/estruturas.js` e `js/anexo.js`: Sala de espera, Cantina, Reciclagem, Câmeras e Escola técnica.
- `js/combate.js`: vida, golpes, rendição e bônus de captura.
- `js/padroes.js`, `js/acabamento.js`, `js/salas.js` e `js/canteiro.js`: visual das reformas e das obras.
- `js/contratos.js`: contratos do governo. `js/desafios.js`: os três desafios de 8 segundos.
- `js/giro.js`: o cartão 3D que gira no painel. `js/diagnostico.js`: painel escondido (F3, ou 5 toques na versão em Ajustes).
- `data/version.json`: novidades mostradas uma vez por versão. Mude junto com `VERSAO` em `js/diagnostico.js`.
- `js/gente.js`: onde cada boneco está e o que faz na tela.
- `js/arte.js` e `js/mundo.js`: modelos, câmera, luz, partículas e toque.
- `js/tela.js`: painéis, balões e avisos. `js/jogo.js`: relógio, salvamento e teclado.
- `lib/three.min.js`: Three.js 0.188 só com o que o jogo usa.

```
node prisao/ferramentas/testar.mjs        # regras, rotina e save
node prisao/ferramentas/simular.mjs 330   # um robô joga e mostra o ritmo, em minutos
```

Com `?teste` no endereço, `Q`, `Mu` e `Te` ficam disponíveis no console. Mudou algum arquivo depois de publicar? Suba a versão em `sw.js` e no `index.html`.


Teclas: X raio-X, T visão técnica, R revista, E vai até a confusão, espaço muda o ritmo. A cada envio, `.github/workflows/validate-prisao.yml` confere os arquivos e roda os testes.

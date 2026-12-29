# Pacote 1: rotas com regras, febre, forja e conforto

**Por quê:** cada sistema dura cerca de 1 hora e o segundo repete o primeiro. O objetivo é dar motivo para continuar por semanas.
**Público:** quem deixa o jogo aberto num canto e aparece de vez em quando (suposição aceita junto com o pacote).

## Abordagens
1. **Regras novas por sistema (escolhida).** Mudam o jeito de jogar e não são absorvidas por `measure()`.
2. Bônus permanentes pequenos (maestria, desafios): da Lua em diante a dureza segue a força do jogador, então quase somem.
3. Mais ferramentas e ajudantes: custam mais e repetem Órbi e Tatuzão Titã.

## Desenho
- **Rotas:** no fim do sistema, dois destinos: um de fartura (Ressonância, Veios Duplos, Eco Temporal) e um de risco (Escuridão, Ninho, Gravidade Extrema). A oferta sai da seed, então recarregar não sorteia de novo. A regra atual nunca se repete em seguida.
  - Ressonância: crítico acerta também os lados (50%) e o bloco de baixo; +5% de crítico.
  - Veios Duplos: 2x raros, blocos 30% mais duros.
  - Eco Temporal: recarga 25% menor.
  - Escuridão: lanterna curta, 3x mais baús.
  - Ninho: 8 chefes por planeta, e cada golem traz 1 nível de relíquia.
  - Gravidade Extrema: poções duram 40% menos, reciclar rende 40% mais pó.
- **Duração:** `longer()` subiu para compensar febre e regras; o segundo sistema fica em torno de 70 min no simulador (eram 59).
- **Febre:** anel de 0 a 100. Bloco vale 1 (máximo 1 por segundo) e clique vale 0,25. Cheio: 10 s com velocidade e minério 2x. Fica fora de toda medida de dificuldade.
- **Forja:** reciclar vale 3^raridade; subir um item custa 4x isso; trocar o atributo custa 2x. Só item solto pode ser reciclado; lendário para cima pede confirmação.
- **Conforto:** compra até o próximo múltiplo de 10; quadro do dano; notação padrão, científica ou letras; símbolos de raridade; limite de 30 FPS; três cópias automáticas (10 min, 1 h, 1 dia).

**Limites:** um só HTML, sem dependências; saves antigos continuam valendo.
**Fora deste pacote:** regras por planeta, salas, sonar, expedições, sinergias, temas, app instalável.

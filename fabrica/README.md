# Brinquedópolis

Tycoon de fábrica de brinquedos em 3D, para navegador. A equipe anda, trabalha, come e descansa sozinha; você compra melhorias com o dinheiro que ela gera.

Cada brinquedo passa por produção, transporte e expedição, e o elo mais lento segura a renda. Gerentes, pesquisa, três andares, forja, baús, mudança de cidade e evento de quinta a domingo aumentam o ritmo. O desenho completo está em `docs/superpowers/specs/2026-12-30-fabrica-2-design.md`.

JavaScript puro com [Three.js](https://threejs.org) 0.188 guardado em `lib/`, sem etapa de build. Modelos, texturas e sons são feitos por código. Abra por um servidor (o navegador bloqueia módulos direto do arquivo): `npx http-server .` na raiz do repositório e entre em `/fabrica/`.

| Arquivo | O que tem |
| --- | --- |
| `js/dados.js` | Preços, salas, missões e a planta |
| `js/regras.js` | Economia e salvamento, sem tela |
| `js/gente.js` | Rotina de cada pessoa, sem tela |
| `js/arte.js` | Modelos 3D e texturas |
| `js/mundo.js` | Cena, câmera e toque |
| `js/tela.js` | Painéis, balões e avisos |
| `js/icones.js` | Ícones e baús, vindos da Mina |
| `js/codigo.js` | Save em texto, com conferência |
| `js/som.js` | Efeitos e música |
| `js/jogo.js` | Liga tudo |

- Testes: `node fabrica/ferramentas/testar.mjs`
- Ritmo do jogo: `node fabrica/ferramentas/simular.mjs 90 0` (minutos; 1 no fim para também mudar de cidade)

Ao mudar qualquer arquivo, suba o número de `CASA` em `sw.js` e o `?v=` em `index.html`.

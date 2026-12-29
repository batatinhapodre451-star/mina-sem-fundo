# ESPECIFICAÇÃO COMPLETA DE MODIFICAÇÕES — MINA SEM FUNDO (v2)

Stack atual do projeto: HTML5 Canvas, JavaScript modular, Three.js, GSAP e Web Audio API.
Planetas / Biomas: Terra, Lua, Marte, Vênus, Júpiter e Netuno.
Objetivo: Eliminar a sensação de jogo travado, limpar a interface no celular, modernizar visual/ritmo com referências do mercado incremental 2025–2026 e criar progressão contínua onde sempre existe algo para evoluir.

---

## 1. DIAGNÓSTICO & REGRAS DE GAME FEEL (DESTRAVAR SENSAÇÃO)

Problemas a eliminar:
- Upgrades "mortos" (Stat Creep: só +10% dano / +5% velocidade sem mudar como se joga).
- Gargalo invisível (jogador não sabe se falta dano DPS ou coleta OPM).
- Paredão de grind sem risco nem surpresa.
- Fricção de UI, poluição visual no mobile e transições lentas ao prestigiar ou trocar de planeta.

Ajustes imediatos de sensação:
- Hitstop de 20–40ms + micro screen shake no impacto crítico, sincronizado com pico de pitch na Web Audio API.
- Transformações visuais e mecânicas nos marcos de nível (10 / 25 / 50 / 100) das armas (não apenas escalonamento numérico).
- Eliminar transições e fades lentos ao trocar de planeta ou prestigiar (meta: menor que 300ms).

---

## 2. NOVAS MECÂNICAS CORE (REFERÊNCIAS 2025–2026)

### 2.1 Barra de Calamidade / Instabilidade Planetária
- Cada golpe enche uma barra de instabilidade local (a broca a laser/canhão de plasma acelera mais rápido).
- Eventos por planeta quando a barra enche:
  - Lua: micro-meteoros ou queda de poeira que atordoa drones até o jogador clicar neles para acordar.
  - Marte: tempestade de poeira que reduz visibilidade mas multiplica drop de minérios raros.
  - Vênus: onda de calor que exige parar o laser ou ativar resfriamento.
  - Júpiter / Netuno: picos de gravidade/pressão que esmagam parte do minério não coletado se não recolher rápido.
- Incluir risco-recompensa entre ganância e segurança.

### 2.2 Sistema de Risco: "Extrair ou Descer Mais"
- Camada opcional de mini-descida / elevador de risco.
- A cada nível descido, multiplica o valor do lote na bolsa.
- Jogador decide sacar antes que escudo/estabilidade zere ou perde parte do lote daquela descida.

### 2.3 Refinador Gravitacional estilo Plinko por Planeta
- Ao sair do planeta, o minério cai fisicamente por uma prancha de pinos/reatores usando a gravidade real do planeta (Lua: arcos longos e lentos; Júpiter: queda violenta).
- Upgrades no próprio refinador: pinos multiplicadores (2x, 5x), duplicadores e buraco negro de fusão.

### 2.4 Fundição / Ligas Planetárias (Economia em Camadas)
- Minério bruto pode ser refinado em Barra Refinada ou Liga Planetária (ex.: Ferro da Terra + Titânio da Lua = Liga Orbital).
- Mantém planetas anteriores úteis mesmo após desbloquear Júpiter e Netuno.

### 2.5 Logística como Mecânica (Coleta e Gargalos Visíveis)
- Ore Reclaiming: se o DPS for muito alto sem investir na equipe auxiliar/coletores, o excedente de minério no chão começa a sumir após X pedras.
- Ações manuais de suporte: clicar/arrastar para empurrar minérios aos coletores e clicar para acordar auxiliares atordoados.
- Separar claramente os indicadores de DPS vs. Coleta (OPM).

### 2.6 Relíquias, Museu Passivo e Auto-Upgrade por Duplicatas
- Artefatos raros escondidos em estratos específicos geram renda passiva contínua no Museu / Arquivo Planetário.
- Relíquias duplicadas nunca frustram: viram nível automaticamente (Lv 1 -> Lv 2 -> Lv 3), turbinando o passivo.

### 2.7 Geodos / Anomalias Raspáveis (Scratch Mechanics)
- Eventos rápidos e táteis de raspagem/quebra: podem gerar jackpots altos ou debuffs curtos (ex.: imposto de gravidade por 15s).

### 2.8 Marcos Visuais Silenciosos no Fundo
- Plantar elementos de curiosidade por profundidade sem textos longos: fósseis gigantes, cápsulas antigas com logs curtos de 1 linha, ruínas e estruturas alienígenas no núcleo de Netuno.

---

## 3. LAYOUT, MENUS, LIMPEZA MOBILE & SISTEMA DE BOTÕES

### 3.1 Estrutura da Tela (Mobile First / Responsiva)
- Palco livre no centro: no celular (`max-width: 768px`), o Canvas ocupa pelo menos 75% da altura útil usando `safe-area-inset` para não colar no notch nem na barra do sistema.
- Remover completamente botões laterais de esquerda e direita (`←` / `→`). Troca de planeta/aba por gesto de swipe ou seletor em pílula compacto dentro do menu.
- Remover a hotbar manual inferior de habilidades (as habilidades agora são automáticas).
- Tempo das poções somente dentro da Bolsa: remover cronômetros/barras de poção do palco principal. Quando houver poção ativa, acender apenas uma bolinha luminosa de 6px no canto do ícone `Bolsa`.
- Barra Superior minimalista (`44px + env(safe-area-inset-top)`): apenas 3 chips compactos numa linha — **Minério**, **Pó** e **Gemas** — mais o botão de **Configurações** (engrenagem) no canto direito. OPM, DPS e evento ativo ficam em selo discreto expansível ou dentro da aba respectiva.
- Barra Inferior nativa mobile (`56px + env(safe-area-inset-bottom)`): 5 ícones de navegação com texto de 1 palavra: `Mina` | `Forja` | `Pets` | `Bolsa` | `Loja`. (No desktop funciona como dock lateral retrátil).
- Gaveta retrátil com vidro fosco (`backdrop-filter: blur(14px)`) e rolagem suave.

### 3.2 CSS Base (Tokens + Safe-Area + Limpeza de Botões)
```css
:root,
[data-theme="orbital-dark"] {
  --font-ui: 'Inter', system-ui, -apple-system, sans-serif;
  --text-title: clamp(13px, 1.4vw, 15px);
  --text-sub: clamp(11px, 1.1vw, 12px);
  --text-price: clamp(12px, 1.2vw, 13px);
  --text-tag: 10px;

  --bg-deep: #0b0f17;
  --surface: rgba(16, 23, 36, 0.78);
  --surface-elevated: rgba(24, 34, 52, 0.9);
  --border-subtle: rgba(148, 179, 255, 0.16);
  --border-active: rgba(245, 194, 66, 0.65);

  --text-primary: #eef2ff;
  --text-muted: #93a4c3;

  --accent-primary: #f5c242;   /* Ouro / Ação principal */
  --accent-tech: #38bdf8;      /* Habilidades / Laser / Info */
  --accent-prestige: #c084fc;  /* Moeda de Prestígio / Cósmico */
  --accent-danger: #fb7185;    /* Calamidade / Reset */
  --accent-success: #34d399;   /* Comprável / Recompensa pronta */

  --radius-card: 14px;
  --radius-btn: 10px;
  --blur-glass: blur(14px);
  --ease-snappy: cubic-bezier(0.22, 1, 0.36, 1);
}

.topbar {
  height: calc(44px + env(safe-area-inset-top));
  padding: env(safe-area-inset-top) 10px 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}

.bottom-nav {
  height: calc(56px + env(safe-area-inset-bottom));
  padding-bottom: env(safe-area-inset-bottom);
  display: grid;
  grid-template-columns: repeat(5, 1fr);
}

/* Remove totalmente setas laterais antigas, hotbar manual e timers de poção do palco */
.nav-arrow-left,
.nav-arrow-right,
.manual-skill-hotbar,
.stage-potion-timers {
  display: none !important;
}

.game-btn {
  background: var(--surface-elevated);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-btn);
  color: var(--text-primary);
  transition: transform 0.12s var(--ease-snappy), border-color 0.18s ease, box-shadow 0.18s ease;
}

.game-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  border-color: var(--accent-primary);
  box-shadow: 0 6px 20px rgba(245, 194, 66, 0.16);
}

.game-btn:active:not(:disabled) {
  transform: translateY(1px) scale(0.97);
}

.game-btn.is-affordable {
  border-color: var(--accent-success);
  box-shadow: inset 0 0 0 1px rgba(52, 211, 153, 0.25);
}

.game-btn.is-prestige {
  background: linear-gradient(135deg, rgba(192, 132, 252, 0.22), rgba(56, 189, 248, 0.14));
  border-color: var(--accent-prestige);
}
```

### 3.3 Organização Padronizada dos Cards de Compra (Tipografia & Alinhamento)
Grade fixa de 3 colunas em todas as lojas: `[Ícone] [Texto curto] [Botão preço]`.
- Ícone do item: `36×36px` (mobile) / `42×42px` (desktop), borda colorida pela raridade.
- Nome: `14px` / peso `600` (SemiBold), 1 linha (`white-space: nowrap; text-overflow: ellipsis`).
- Resumo do efeito: `11.5px–12px` / peso `400` (`--text-muted`), máximo 1 linha (ex.: `+18% Dano • Nv. 12`).
- Tag / Raridade: `10px` / peso `700` uppercase, sem borda pesada.
- Botão de compra: `13px` / peso `700`, altura mín. `40px`, largura mín. `86px`, usando `font-variant-numeric: tabular-nums`.
- Espaçamento: padding `10px 12px`, `gap: 8px` entre cards, altura uniforme.
- Detalhes longos sob demanda: toque no ícone ou em um `i` discreto para expandir fórmulas/descrições.
- Sub-abas curtas em pílula: separar `Armas | Upgrades | Equipamentos` em vez de empilhar 40 cards na mesma lista.

### 3.4 Anatomia de Botões Inteligentes
- 6 estados visuais:
  1. Disponível (borda verde sutil).
  2. Sem saldo (barra de progresso fina no rodapé mostrando % faltante).
  3. Bloqueado (cadeado + requisito no hover).
  4. Maximizado (dourado fosco).
  5. Novo / Não visto (ponto pulsante).
  6. Hold-to-Confirm (preenchimento linear em 0,8s para Prestígio e Desmontar itens — sem modais de confirmação).
- Seletor global de lote no topo das lojas: `x1 | x10 | x100 | MAX` (atalhos Shift = x10, Ctrl = MAX).
- Prévia de impacto antes da compra (ex.: `→ +14% DPS` ou `→ Desbloqueia Onda Sísmica (Lv 10)`).

---

## 4. NOVAS ARMAS, HABILIDADES AUTOMÁTICAS & EQUIPAMENTOS

### 4.1 6 Classes de Armas (som único, Maestria individual permanente, marcos Lv 10 / 25 / 50 / 100)
1. **Picareta Sísmica** (golpe seco, crítico forte e combo por ritmo)
   - Lv 10: a cada 5º golpe, onda de choque lateral.
   - Lv 25: crítico gera estilhaço ricocheteante.
   - Lv 50: eco sísmico repete 30% do golpe.
2. **Martelo de Impacto** (segura clique para carregar mega-explosão)
   - Lv 10: raio de impacto +40%.
   - Lv 25: fenda no bloco (dano contínuo 3s).
   - Lv 50: martelada reduz pressão planetária.
3. **Serra de Fissão** (dano contínuo ao encostar e arrastar nos veios)
   - Lv 10: superaquece mais devagar.
   - Lv 25: duas lâminas orbitais passivas.
   - Lv 50: corta direto camadas raras.
4. **Canhão de Plasma / Laser** (feixe preciso e rápido, gera calor)
   - Lv 10: salto em cadeia para veio vizinho.
   - Lv 25: sobrecarga automática em críticos.
   - Lv 50: prisma divide o raio em 3.
5. **Sonda Gravitacional** (micro-singularidades que puxam e agrupam minério)
   - Lv 10: raio de atração +50%.
   - Lv 25: dano cresce conforme minérios puxados.
   - Lv 50: implosão duplica drop de relíquia.
6. **Lâmina de Antimatéria** (Endgame — ignora armadura em Júpiter/Netuno)
   - Lv 10: perfura 2 camadas simultaneamente.
   - Lv 25: cada 10º golpe congela a Calamidade.
   - Lv 50: distorce gravidade local ao acertar.

### 4.2 Habilidades 100% Automáticas (Sem Hotbar na Tela!)
Dentro da aba de Habilidades (Bolsa/Arsenal ou Forja), cada habilidade tem apenas um toggle `Auto: ON/OFF` e dispara por regra inteligente:
1. **Sobrecarga de Núcleo:** dispara assim que sai do cooldown (`on_ready`).
2. **Ressonância Magnética:** dispara quando houver `20+` minérios soltos no chão (`many_ores`).
3. **Pulso Criogênico:** dispara quando a Barra de Calamidade passar de `75%` (`high_calamity`).
4. **Chuva de Perfuração:** dispara quando surgir bloco raro ou chefe (`rare_target`).
5. **Dobra Temporal:** dispara em modo automático ou ao retornar ao foco do jogo.

```javascript
// autoSkills.js — executa habilidades no loop principal sem botões na tela
export function tickAutoSkills(state, dt, ctx) {
  for (const skill of state.skills) {
    if (skill.cooldownLeft > 0) {
      skill.cooldownLeft = Math.max(0, skill.cooldownLeft - dt);
      continue;
    }
    if (!skill.unlocked || !skill.autoEnabled) continue;

    const shouldCast =
      (skill.trigger === 'on_ready') ||
      (skill.trigger === 'high_calamity' && ctx.calamityPct >= 0.75) ||
      (skill.trigger === 'many_ores' && ctx.groundOreCount >= 20) ||
      (skill.trigger === 'rare_target' && ctx.hasRareOrBoss);

    if (shouldCast) {
      ctx.castSkill(skill.id);
      skill.cooldownLeft = skill.baseCooldown * ctx.cooldownMult;
    }
  }
}
```

Passivas (3 mini-trilhas de especialização):
- Ativo / Clique: bônus de combo, janela de crítico, explosão em cadeia.
- Idle / Drones: eficiência offline, velocidade de coleta (OPM), auto-acordar equipe.
- Caçador / Risco: chance de geodo, valor de relíquias, bônus durante Calamidades.

### 4.3 Equipamentos (5 Slots + Raridades + Afixos)
- Origem: geodos raros, eventos, marcos de profundidade e chefes de estrato.
- Progressão: Fusão (3 iguais -> próxima raridade), Aprimoramento (`+1` a `+15`) e Reforja na **Forja RPG**.
- Raridades: Comum -> Raro -> Épico -> Lendário -> Cósmico (borda animada + aura na UI).
- 5 Slots:
  1. **Visor / Capacete:** chance de crítico, destaque visual de veios ocultos, radar de relíquias.
  2. **Exoesqueleto / Traje:** resistência a gravidade extrema (Júpiter/Netuno), velocidade de ataque, redução de calor.
  3. **Mochila / Silo:** capacidade antes de saturar coleta, valor extra de venda, multiplicador no Refinador.
  4. **Módulo de Núcleo:** modificador de regra (ex.: "Críticos têm 8% de chance de gerar minicristal de prestígio", "Drones herdam 15% do dano de clique").
  5. **Amuleto / Relíquia Equipada:** sinergias entre planetas e pets (ex.: "+25% drop em Marte por cada pet de fogo/rocha na coleção").

---

## 5. SISTEMA DE PETS (COMPANHEIROS MINERADORES)

- Aparecem no Canvas/Three.js perto da escavação e reagem aos cliques.
- Bônus passivo de coleção vale mesmo para pets guardados/inativos.
- Slots: 2 ativos iniciais (+1 via Loja de Prestígio, +1 via Conquista Cósmica).
- Evolução em 3 estágios: Filhote (Lv 1) -> Veterano (Lv 10) -> Ascendido (Lv 25). Muda cor, partículas e tamanho.
- Duplicatas viram Essência do Pet automaticamente.
- Habilidade ativa acionada automaticamente ou pela tecla `Q` no desktop.

Lista de 6 pets:
1. **Toupeira de Silício** (Terra) | Cava veios rasos e acha geodos | *Túnel Dourado* (spawna 3 blocos ricos) | Coleção: +4% chance de geodo.
2. **Sonda Lunática** (Lua) | Coleta minérios soltos com gravidade leve | *Ímã Orbital* (limpa a tela em 1s) | Coleção: +5% velocidade de coleta.
3. **Escorpião de Ferrugem** (Marte) | Ferrão crítico em blocos endurecidos | *Veneno Ácido* (-30% HP dos blocos por 8s) | Coleção: +4% dano crítico.
4. **Golem de Magma** (Vênus) | Derrete calor e alimenta fundição/ligas | *Erupção* (converte calor em dinheiro extra) | Coleção: +6% valor de ligas.
5. **Baleia Estelar** (Júpiter) | Ignora esmagamento gravitacional e carrega cargas | *Onda de Pressão* (hit em todos os veios) | Coleção: +5% eficiência em alta gravidade.
6. **Polvo Criogênico** (Netuno) | Segura a barra de Calamidade e busca relíquias | *Vórtice Gelado* (congela instabilidade 15s) | Coleção: +3% chance de relíquia.

---

## 6. PRESTÍGIO, MOEDAS, CONQUISTAS & LOOP INFINITO

### 6.1 Estrutura de 2 Moedas
- **Fragmentos de Núcleo** (prestígio comum, resets de 15–45 min): escalam com profundidade e valor dos minérios refinados.
- **Selos Cósmicos** (ascensão maior, conquistas de prestígio e marcos planetários): moeda de longo prazo para mudanças permanentes de regra.

### 6.2 Loja / Árvore de Prestígio (4 Ramos + Sinergia Cross-Currency)
- Sinergia entre planetas: cada planeta antigo continua dando multiplicador cruzado nos novos planetas.
- Ramo Força & Ritmo: dano base permanente, redução de cooldown, início acelerado.
- Ramo Automação & QoL: auto-compra de upgrades básicos, auto-coleta de geodos, +1 slot de Pet.
- Ramo Fortuna & Relíquias: chance de item Épico/Lendário, multiplicador de Essência de Pet, duplicação de recompensa no Calendário.
- Ramo Drenos Infinitos (sem teto):
  - Ressonância Estelar (+X% multiplicador global com custo exponencial suave).
  - Afinidade Planetária (melhora permanentemente o rendimento de um planeta escolhido).
  - Engaste de Núcleo (+1% poder em todos os equipamentos equipados por nível).

### 6.3 Conquistas por Prestígio (Tiers: Bronze -> Prata -> Ouro -> Diamante -> Cósmico)
- **Veterano do Abismo:** realizar prestígios (1 / 5 / 15 / 50 / 150) -> +10% Fragmentos de Núcleo por tier.
- **Corredor da Crosta:** atingir 1.000m pós-prestígio rápido (15m / 8m / 4m / 90s) -> +5% velocidade global de escavação.
- **Mestre de Planetas:** prestigiar em todos os 6 planetas (1 / 3 / 10 / 25x) -> +1% multiplicador cruzado entre planetas.
- **Colecionador de Ferro:** atingir Maestria Lv 25 em N armas (2 / 4 / 6) -> +15% dano crítico + Skin Dourada.
- **Domador Espacial:** ter N pets Ascendidos (1 / 3 / 6) -> +1 slot de Pet (tier final) + aura.
- **Sobrevivente do Caos:** fechar descida sobrevivendo a 3 Calamidades (1 / 10 / 50x) -> +12% drops em eventos planetários.
- **Secreta — "O Que Há Lá Embaixo?":** clicar no fóssil/anomalia oculta 7 vezes em Netuno -> Relíquia Única + Título de Perfil.

---

## 7. TEXTURAS VIA GITHUB (SEM SALVAR NO NAVEGADOR)

- Regra: `localStorage` guarda apenas o save JSON (poucos KB). Nunca salvar imagens/base64 no `localStorage`.
- Hospedagem: repositório público de assets (`mina-sem-fundo-assets`) servido via GitHub Pages ou jsDelivr CDN (`https://cdn.jsdelivr.net/gh/SEU_USUARIO/mina-sem-fundo-assets@v1.0.0/...`).
- Formatos: WebP (`128x128` ou `256x256` em tile contínuo) para texturas; SVG para ícones de UI; lazy loading só do planeta atual.

```text
mina-sem-fundo-assets/
├── manifest.json
├── icons/
├── weapons/
├── pets/
├── equipment/
├── skins/
└── planets/
    ├── terra/      # albedo.webp, normal.webp, rock_atlas.webp, bg_strata.webp
    ├── lua/
    ├── marte/
    ├── venus/
    ├── jupiter/
    └── netuno/
```

---

## 8. CALENDÁRIO DE EVENTOS EM TEMPO REAL & RECOMPENSAS

- Determinístico sem backend usando `Date.now()` (UTC) e ciclos matemáticos fixos.
- Card Hero ao vivo com contagem regressiva (`MM:SS`) e mini-meta pessoal.
- Grade de 7 dias + faixa das próximas 12h com categorias coloridas (Rápido, Diário, Semanal, Sazonal).
- Programação: Chuva de Meteoros (2h/25m), Veio Dourado (2h/25m), Maré Gravitacional (2h/25m), Contrato Planetário (diário), Fissura do Núcleo (fim de semana 48h), Alinhamento Orbital (mensal/temporada).

---

## 9. PERSONALIZAÇÃO, ÁUDIO & QUALIDADE DE VIDA (QoL)

- 6 temas completos via `data-theme`: Órbita Control Tower, Subsolo Industrial, Cristal de Netuno, Núcleo Solar, Neon Cyber-Mina, Minimalista Zen.
- Controles de HUD: densidade (`Compacta | Padrão | Ampla`), opacidade dos painéis (`40%–100%`), tamanho de fonte (`90%–120%`), intensidade de partículas (`0%–100%`), toggle screen shake, toggle números flutuantes, notação numérica (`1.24M`, `1.24e6`, engenharia `1.24E6`, completo).
- Áudio procedural (Web Audio API): 4 presets de timbre (`Clássico`, `Cristalino`, `Grave Pesado`, `Suave/ASMR`) + sliders independentes.
- Exportar / Importar Perfil Visual separado do save de progresso.
- Compra em lote (`x1 / x10 / x100 / MAX`), Auto-Pick/Auto-Buy, Hold-to-Confirm (`0,8s`), `snapshot_backup` de sessão.

---

## 10. NÚMEROS DE DANO MENORES (SAINDO DE CIMA DA CABEÇA)

- Dano normal: `12px` SemiBold branco com contorno preto suave (`lineWidth = 2.5`).
- Dano crítico: `15px` Bold dourado com leve pop inicial (`scale 1.2 -> 1.0`).
- Dano secundário / pet / splash: `10.5px` com opacidade `0.78`.
- Posição: nasce em `(entity.x ± 14px, entity.headY - 10px)`, sobe `34px` em `500ms` e desaparece.
- Limite máximo: **20 textos simultâneos** na tela para manter FPS alto no celular.

```javascript
export function spawnDamageText(pool, entity, value, type = 'normal') {
  if (pool.length >= 20) pool.shift();

  const styleMap = {
    normal: { size: 12, color: '#f8fafc', alpha: 0.95 },
    crit:   { size: 15, color: '#f5c242', alpha: 1.0  },
    splash: { size: 10, color: '#93c5fd', alpha: 0.78 }
  };
  const cfg = styleMap[type] || styleMap.normal;

  pool.push({
    x: entity.x + (Math.random() - 0.5) * 28,
    y: (entity.headY ?? entity.y - 36) - 10,
    vy: type === 'crit' ? -56 : -42,
    text: formatShortNumber(value),
    size: cfg.size,
    color: cfg.color,
    alpha: cfg.alpha,
    age: 0,
    life: type === 'crit' ? 0.62 : 0.48
  });
}
```

---

## 11. CORREÇÃO E VISIBILIDADE DO PÓ

Checklist de correção:
1. Migração de save: garantir `state.dust = Number(state.dust ?? 0)` ao carregar saves antigos.
2. Vínculo no HUD compacto: exibir o chip do **Pó** no topo da tela (com ícone distinto) **e** dentro da **Forja** e da **Bolsa**.
3. Garantir que o CSS mobile não esconda o chip com `display: none` ou `overflow: hidden`.

Popover ao tocar no chip do Pó:
- Quantidade exata atual e produção/hora estimada.
- Onde conseguir: desmontar equipamentos, quebrar veios raros/geodos, recompensas da Bolsa e eventos do Calendário.
- Para que serve: aprimorar (`+1` a `+15`), reforjar afixos, ascender raridade na Forja e fabricar poções.

---

## 12. SISTEMA DE FORJA RPG (MELHORIA DE ITENS)

Aba dedicada **Forja** evoluindo equipamentos (e arma) usando **Minério + Pó**:
1. **Aprimorar (`+1` até `+15`):**
   - `+1` a `+5`: `100%` de chance.
   - `+6` a `+10`: chance decrescente (`80% -> 50%`), **sem quebrar o item nunca** (falha gasta material e enche a barra de **Bônus de Piedade** até garantir sucesso).
   - `+11` a `+15`: exige Minério + Pó + Fragmento ou **Pedra de Proteção**; libera aura visual (`+5` brilho sutil, `+10` faíscas contínuas, `+15` aura cósmica).
2. **Reforjar Afixos (Re-roll):** gasta Pó para sortear até 3 atributos extras (`+Crítico`, `+OPM`, `+Chance de Pó`, `-Instabilidade`, `+Dano em Chefe`). Permite trancar um afixo bom pagando mais Pó ou Gemas.
3. **Ascender Raridade (Fusão):** 3 itens iguais + Pó viram 1 da próxima raridade (`Comum -> Raro -> Épico -> Lendário -> Cósmico`).
4. **Desmontar em Lote:** transforma sobras em Pó com botão **"Desmontar Comuns/Raros"** (*Hold-to-Confirm* `0,8s`).

---

## 13. LOJA DE GEMAS (`$` FUTURO + MISSÕES) & SKINS EXCLUSIVAS

Arquitetura: isolar cobrança em `paymentProvider.js` (modo simulado/teste agora, pronto para ligar Stripe, Mercado Pago ou lojas de app depois).

### 13.1 Economia de Gemas
- Fontes grátis: Missões diárias (`15–25 Gemas/dia`), Meta semanal / Calendário (`80–120 Gemas`), Conquistas e chefe de fim de semana (`20–150 Gemas`).
- Pacotes futuros (`$`): `100 Gemas`, `550 Gemas`, `1.200 Gemas`, `2.800 Gemas` (selo **Bônus 1ª Compra: 2x**).

### 13.2 Seções da Loja (4 Abas em Pílula)
- **Pular Tempo (Aceleradores):** `Avanço 1h` | `Avanço 4h` | `Avanço 12h` | `Resfriar Calendário / Ticket Instantâneo` (calculado sobre a produção real atual).
- **Recursos:** Baú de **Pó** (escala por planeta), Saco de **Ligas Planetárias** e **Essência de Pet**, **Pedra de Proteção da Forja**, **Tickets de Minigame**.
- **Skins Exclusivas de Gemas** (bônus mais fortes que as skins normais do jogo; **Boneco TNT `0,000001%` nunca entra na Loja**):
  1. **Titã de Ouro Estelar:** `+60%` valor de minério, `+40%` OPM e `+25%` Pó | Blocos raros deixam rastro dourado no Refinador.
  2. **Alquimista Quântico:** `+50%` ganho de Pó, `-25%` custo na Forja e `+30%` chance de sucesso acima de `+6` | Desmonte pode dar **2x Pó**.
  3. **Arquiteto do Vazio:** `+55%` dano crítico, `+25%` dano de pets e `-20%` cooldown de auto-skills | A cada 15s abre micro-fissura que puxa toda a tela.
  4. **Senhor dos Meteoros:** `+45%` eficiência em todos os planetas e `+35%` drop em eventos/minigames | Invoca 1 mini-meteoro bônus automático a cada 30s.
  5. **Rei Cronomante:** `+40%` velocidade global, `+30%` rendimento offline e `+20%` Fragmentos de Núcleo | Buffs e poções da Bolsa duram `+40%` mais tempo.
- Bônus passivo de coleção: `+3%` global por skin exclusiva comprada.

---

## 14. SISTEMA DE SKINS DO BONECO PRINCIPAL & BONECO TNT (0,000001%)

- Skins grátis/dinheiro/conquista: Operário Padrão, Escavador de Cobre, Astronauta da Poeira, Geólogo Sísmico, Engenheiro Térmico, Mergulhador de Pressão, Ciborgue do Núcleo, Espectro Orbital, Monarca do Abismo, Guardião Criogênico.
- **Único / Mítico — Boneco TNT (`0,000001%`, 1 em 100.000.000):**
  - Substitui totalmente a arma principal (guarda sem perder nível/maestria).
  - Dinamite herda `100%` do DPS da melhor arma desbloqueada × `3.5x` direto e `1.8x` splash (raio `120px`).
  - Obedece gravidade do planeta; Mega-Barril a cada 5º arremesso; acelera Calamidade em `+40%`.
  - Contador real de tentativas no menu de Skins; rola em qualquer destruição de bloco, geodo, meteoro, minigame ou cápsula.

---

## 15. MINIGAMES TEMPORÁRIOS (ARCADE PLANETÁRIO — `MiniModeManager`)

6 modos isolados em `src/modes/`:
1. **Expresso do Abismo** (Endless Runner em 3 trilhos).
2. **Escavação por Radar** (Campo Minado `8x8` com +2 cargas se usar Boneco TNT).
3. **Esteira do Caos** (Sorting de ligas de 90s).
4. **Defesa do Núcleo** (Mini Tower Defense usando seus Pets como torres).
5. **Fissura do Titã** (Boss Arena 2D `WASD`).
6. **Mergulho de Oxigênio** (Escavação vertical roguelite).

---

## 16. IDEIAS EXTRAS RECOMENDADAS

1. **Alquimia de Poções usando o Pó:** fabricar Poção de Fortuna, Poção de Pó `2x`, Poção de Velocidade e Poção de Piedade da Forja na Bolsa/Forja.
2. **3 Loadouts Rápidos (1 toque):** salvar *Build Farm/Pó*, *Build Chefe/Crítico* e *Build Idle/Offline* trocando Skin + Equipamentos + Pets + Auto-Skills.
3. **Bônus de Login de 7 Dias:** recompensa diária simples fechando o 7º dia com Gemas + Baú de Pó + Ticket de Minigame.
4. **Códice de Drops (mini-wiki dentro da Bolsa):** mostra cada recurso/Pó/item, onde cai, taxa de drop e progresso da coleção.
5. **Economia de Bateria / FPS no Celular:** modo `60 FPS / 30 FPS (Economia)` nas configurações.
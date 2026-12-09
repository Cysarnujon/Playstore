# Playstore

Repositório de jogos e experiências web.

## Projetos

- **Snake IO** — jogo de cobra.
- **RPG** — protótipo de RPG medieval 3D.
- **Atlas — Coleção de Cartas** — jogo web mobile de colecionismo, em primeira versão funcional.

---

## Atlas — Coleção de Cartas

**Status:** Primeira versão implementada em `cartas/index.html`.

### Conceito

Álbum digital de cartas colecionáveis. O jogador escolhe primeiro um baralho na tela inicial e, somente depois, acessa suas cartas em uma galeria de cartas grandes. O foco é descobrir e completar coleções; não há batalhas.

### Baralhos implementados

1. **Signos do Zodíaco** — 12 cartas, uma para cada signo.
2. **Deuses Gregos** — 12 divindades.
3. **Deuses Egípcios** — 12 divindades.
4. **Deuses Nórdicos** — 12 divindades.
5. **Orixás** — 12 cartas, com descrições introdutórias e representação respeitosa.
6. **Anjos e Demônios** — 12 cartas divididas entre as categorias Anjos e Demônios.
7. **Feras Lendárias** — 12 criaturas fantásticas.

**Total inicial: 84 cartas.**

### Funcionalidades da primeira versão

- Tela inicial com sete baralhos ilustrados e indicadores de progresso.
- Acesso às cartas somente depois de selecionar um baralho.
- Cartas grandes em grade, com visual adaptado para celulares.
- Cartas não descobertas aparecem bloqueadas.
- Visualização ampliada com descrição, numeração, categoria e raridade.
- Pacotes surpresa com cinco cartas aleatórias.
- Cartas repetidas são permitidas e têm contador de quantidade.
- Progresso individual por baralho e progresso geral.
- Salvamento automático no armazenamento local do navegador.
- Filtros para todas as cartas, descobertas e faltantes.
- Funciona sem bibliotecas externas; a interface e as cartas são geradas localmente.

### Raridades

- Comum
- Rara
- Épica
- Lendária
- Mítica

A distribuição atual é demonstrativa e deverá ser balanceada em uma etapa futura.

### Regras e limites atuais

- Os pacotes podem ser abertos livremente nesta versão de protótipo; não há moedas, compras ou limite de abertura.
- Cada pacote contém cinco cartas aleatórias de qualquer baralho.
- As cartas repetidas aumentam a quantidade daquela carta.
- O progresso fica salvo no dispositivo e navegador atuais; ainda não há sincronização em nuvem ou conta de jogador.
- Os símbolos e gradientes atuais são ilustrações provisórias. Uma etapa futura poderá substituir por artes originais individuais.
- Não há batalhas, trocas entre jogadores ou mercado.

### Próximas melhorias sugeridas

- Criar artes originais exclusivas para cada uma das 84 cartas.
- Refinar textos e referências históricas/culturais, especialmente nas coleções religiosas e mitológicas.
- Definir economia de pacotes, recompensas e probabilidades de raridade.
- Adicionar backup/exportação e sincronização opcional.
- Adicionar animações de abertura e efeitos especiais por raridade.

### Acesso

Abra `cartas/index.html` no navegador ou use a publicação do GitHub Pages quando estiver configurada.

---

## Outros jogos

- **Snake IO:** `snake-io/index.html`
- **RPG:** `rpg/index.html`

## Service worker

O arquivo `sw.js` inclui o jogo de cartas no cache offline com a versão `playstore-offline-v23`.

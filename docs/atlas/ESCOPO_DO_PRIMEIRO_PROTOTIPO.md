# ATLAS — Escopo do Primeiro Protótipo Híbrido

> **Estado:** proposta consolidada para revisão e autorização do usuário.  
> **Repositório:** `Cysarnujon/Playstore`, branch `main`.  
> **Regra:** este documento não autoriza implementação. Nenhum código do simulador foi criado nesta etapa.

## 1. Objetivo

Construir uma primeira fatia vertical pequena e funcional do ATLAS para provar que uma simulação de vida pode ser consultada e controlada por duas interfaces sincronizadas:

1. cartas interativas de personagens;
2. mundo visual 2D visto de cima (top-down).

As duas interfaces devem operar sobre a mesma fonte de verdade, com IDs estáveis, regras no domínio e persistência local. O protótipo deve validar o ciclo básico de observar uma pessoa, entender suas necessidades, executar um cuidado, avançar o tempo, observar consequências e salvar/restaurar o mundo.

O protótipo é uma prova da fundação técnica e de experiência. Não representa a sociedade completa planejada para o ATLAS.

## 2. Decisões de produto já confirmadas

- **Relógio:** híbrido e controlável. O tempo pode avançar automaticamente enquanto o jogo está aberto; o jogador pode pausar, continuar e avançar manualmente 1 hora, 6 horas ou 1 dia.
- **Fechamento:** ao fechar o jogo, a simulação pausa. Ao reabrir, continua do último estado salvo, sem avanço offline.
- **Controles:** cartas e mundo visual são formas equivalentes de consultar e executar ações.
- **Visual:** mundo 2D top-down, com prioridade para desempenho e uso em celulares.
- **Fonte de verdade:** uma única simulação compartilhada; nenhuma duplicação de personagens ou estado por interface.
- **Coleção existente:** `cartas/index.html` permanece independente e não pode ser alterado ou acoplado por este protótipo.

## 3. Cenário mínimo proposto

Para reduzir o risco, a primeira demonstração terá:

- um mundo local salvo no dispositivo;
- um cenário residencial pequeno, com apenas o espaço necessário para demonstrar seleção e interação;
- um bebê como personagem dependente do cenário de teste;
- um personagem NPC responsável pelos cuidados;
- uma relação de cuidado explícita entre os dois;
- necessidades essenciais e um conjunto pequeno de ações de cuidado;
- eventos e memórias simples para explicar mudanças importantes.

**Importante:** começar o protótipo com um bebê é uma escolha de cenário técnico, não uma decisão de que toda partida futura deverá começar na infância. A escolha de fase inicial do jogo completo permanece aberta.

Os nomes, a aparência artística, o tamanho exato do ambiente e a história dos personagens não são fixados neste documento.

## 4. Funcionalidades dentro do protótipo

### 4.1. Mundo e persistência

- Criar um mundo local e abrir o último mundo salvo.
- Gerar IDs estáveis para mundo, personagens, local, necessidades, eventos e memórias.
- Salvar o estado em armazenamento local estruturado (IndexedDB, conforme arquitetura proposta).
- Restaurar o mundo após fechar e reabrir o aplicativo.
- Validar relações e referências antes de confirmar uma gravação.
- Evitar duplicação de eventos ou ações após atualização, reabertura ou repetição de comandos.

### 4.2. Mundo visual 2D top-down

- Exibir um ambiente pequeno e legível em tela de celular.
- Representar o local, o bebê e o responsável NPC.
- Permitir tocar em um personagem para selecioná-lo.
- Exibir visualmente a seleção atual.
- Atualizar a cena quando a posição ou o estado de uma entidade mudar.
- Usar identificadores do domínio; elementos visuais não criam cópias de entidades.

A perspectiva top-down está confirmada. Grade versus posicionamento livre e estilo artístico continuam como decisões de design a fechar.

### 4.3. Cartas e ficha de personagem

- Exibir uma carta/ficha do personagem selecionado.
- Mostrar identidade, fase de vida, necessidades, responsável e localização.
- Oferecer ações disponíveis conforme regras do domínio.
- Permitir selecionar o personagem pela carta e pelo cenário.
- Preservar a seleção ao alternar entre as duas apresentações.
- Refletir imediatamente na carta qualquer alteração originada no mundo e vice-versa.

### 4.4. Necessidades e cuidados

O modelo inicial já prevê fome, sede, sono, higiene, saúde e conforto. O protótipo deverá apresentar um subconjunto coerente e pequeno, sem simular tratamentos médicos ou regras complexas.

Ações candidatas para validação: alimentar, oferecer água, colocar para dormir, realizar higiene e oferecer conforto. Cada ação deverá validar responsável disponível, contexto, duração e efeito antes de alterar o estado.

A escala recomendada no modelo é 0–100, com 100 significando necessidade satisfeita e 0 significando estado crítico. **Essa semântica e a velocidade de variação ainda precisam de confirmação antes da implementação.**

### 4.5. Relógio e eventos

- Mostrar data/hora simulada e estado pausado/em andamento.
- Permitir pausar e continuar o avanço automático durante a sessão.
- Oferecer avanço manual de 1 hora, 6 horas e 1 dia.
- Processar eventos em ordem determinística e exatamente uma vez.
- Atualizar necessidades e registrar acontecimentos relevantes.
- Interromper a progressão quando a sessão do jogo for encerrada.
- Ao reabrir, restaurar o instante salvo sem calcular tempo offline.

A taxa que relaciona tempo real e tempo simulado ainda precisa ser escolhida. O protótipo não deverá esconder essa configuração nem adotar uma taxa arbitrária sem aprovação.

### 4.6. Linha do tempo

- Listar acontecimentos importantes por ordem temporal.
- Permitir consultar eventos relacionados ao personagem selecionado.
- Diferenciar evento ocorrido de memória resumida.
- Não criar eventos apenas por abrir uma carta ou selecionar um elemento visual.

## 5. Telas e navegação propostas

1. **Entrada do ATLAS:** criar um mundo de teste ou continuar o mundo local existente.
2. **Cena principal:** mundo 2D top-down, relógio, estado da simulação e acesso à carta selecionada.
3. **Carta/ficha do personagem:** dados, necessidades, responsável e ações disponíveis.
4. **Linha do tempo:** eventos e memórias relevantes do mundo/personagem.

A navegação deve ser simples, mobile-first e sem excesso de painéis. A carta pode abrir como painel sobre a cena, sem criar uma segunda tela de simulação.

## 6. Arquitetura e qualidade

Manter a arquitetura modular já proposta:

- domínio: entidades, invariantes, necessidades, cuidados, relógio e eventos;
- aplicação: comandos e consultas compartilhados;
- infraestrutura: persistência, relógio de sessão e recuperação;
- interface: cartas, cena top-down e linha do tempo.

Stack de referência já documentada: TypeScript, ES Modules, Vite, HTML/CSS, IndexedDB, Vitest, Playwright e GitHub Actions. A escolha final de dependências deve ser mínima; não adicionar framework ou serviço externo sem necessidade demonstrada.

Requisitos obrigatórios:

- testes unitários de regras de domínio;
- testes de integração para persistência e casos de uso;
- testes de interface para carta e cena;
- teste de equivalência: a mesma ação iniciada pelas duas interfaces gera o mesmo resultado;
- teste de fechamento/reabertura sem avanço offline;
- teste de regressão garantindo que `cartas/index.html` continue intacto;
- build e verificações automatizadas aprovados antes de declarar a implementação concluída.

## 7. Fora do escopo do primeiro protótipo

- multiplayer, contas, sincronização em nuvem e marketplace;
- simulação offline enquanto o aplicativo está fechado;
- cidade ampla, mapa aberto extenso ou mundo 3D;
- milhares de NPCs ou simulação populacional em grande escala;
- IA generativa tomando decisões de personagens;
- economia completa, dinheiro, empresas, empregos e comércio;
- construção avançada, fabricação e gestão de propriedades;
- árvore genealógica extensa, adoção e gerações completas;
- educação, profissões, habilidades avançadas, missões e sistemas de leis;
- integração automática com a coleção de cartas existente;
- publicação ou lançamento público nesta etapa.

Esses sistemas permanecem no planejamento maior do ATLAS, mas não são necessários para provar a primeira fatia vertical.

## 8. Critérios de aceitação

O protótipo só poderá ser considerado aprovado quando todos os itens aplicáveis forem demonstrados:

- [ ] É possível criar um mundo local e abri-lo novamente.
- [ ] O cenário 2D top-down funciona em tela de celular.
- [ ] O bebê e o responsável NPC possuem IDs estáveis e relações válidas.
- [ ] Tocar no personagem no cenário abre a ficha correta.
- [ ] Abrir a carta seleciona o mesmo personagem no cenário.
- [ ] Carta e cenário mostram os mesmos dados atualizados.
- [ ] Uma ação de cuidado iniciada por qualquer interface usa o mesmo caso de uso.
- [ ] A ação valida contexto e disponibilidade do responsável.
- [ ] O relógio pode pausar, continuar e avançar manualmente 1h, 6h e 1 dia.
- [ ] Eventos vencidos são processados uma única vez e na ordem correta.
- [ ] Fechar e reabrir restaura o último estado sem avanço offline.
- [ ] A linha do tempo apresenta os eventos relevantes sem duplicações.
- [ ] Falha de gravação não corrompe o último salvamento válido.
- [ ] Testes automatizados e build passam.
- [ ] `cartas/index.html` permanece sem alterações e sem regressões.

## 9. Decisões funcionais aprovadas

As sete decisões abaixo foram aprovadas pelo usuário em 10/12/2026 e não devem ser tratadas como pendências:

1. **Escala das necessidades:** 0–100; 100 = plenamente satisfeita e 0 = crítica.
2. **Velocidade automática:** 1 minuto real equivale a 10 minutos simulados, somente enquanto o jogo estiver aberto e o relógio estiver ativo.
3. **Necessidades iniciais:** fome, sede, sono e higiene.
4. **Cuidados iniciais:** alimentar, oferecer água, dar banho, colocar para dormir e confortar. Duração, efeitos e condições específicas serão parâmetros definidos e testados na implementação.
5. **Mapa:** grade 2D top-down.
6. **Cenário inicial:** bebê + responsável NPC como demonstração técnica, sem obrigar que futuras partidas comecem na infância.
7. **Calendário:** Dia 1 às 08:00.

A aparência artística detalhada permanece aberta e não bloqueia a definição funcional deste protótipo.

## 10. Etapas de implementação propostas — ainda não autorizadas

1. **Fundação:** estrutura do projeto, domínio, IDs, relógio injetável e testes.
2. **Mundo e persistência:** criar/carregar mundo, local, personagens e salvamento íntegro.
3. **Primeira interface:** cena top-down mínima e seleção por ID.
4. **Cartas:** ficha de personagem conectada aos mesmos casos de uso.
5. **Simulação:** necessidades, cuidados, relógio, eventos e linha do tempo.
6. **Validação:** testes de equivalência, persistência, fechamento/reabertura, regressão e build.

Cada etapa deve preservar o que já funciona. Não criar uma segunda implementação da coleção de cartas nem alterar `cartas/index.html`.

## 11. Portão de autorização

**Estado atual: escopo funcional aprovado; implementação ainda não autorizada.**

O usuário aprovou explicitamente as sete configurações funcionais da seção 9. Essa aprovação fecha as decisões de produto, mas não deve ser interpretada como autorização para criar ou modificar código.

O início da implementação exige uma autorização específica e inequívoca para começar a programar o ATLAS. Até lá, o trabalho permanece documental. Nenhuma publicação, integração automática com a coleção atual ou alteração destrutiva está autorizada.

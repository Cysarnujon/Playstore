# ATLAS — Modelo de Dados e Casos de Uso do Protótipo Híbrido

> Especificação documental para o primeiro protótipo do ATLAS — simulador de vida com cartas interativas e mundo visual.
>
> **Estado:** proposta técnica detalhada para validação. Não contém implementação executável e não autoriza iniciar código.
>
> **Princípio obrigatório:** cartas e mundo visual são duas apresentações da mesma simulação. Não existem personagens, necessidades ou inventários duplicados por interface.

## 1. Objetivo e limites

Este documento transforma a arquitetura em um modelo inicial de dados e fluxos verificáveis para uma fatia vertical pequena: um mundo local, um bebê, um responsável NPC, necessidades essenciais, cuidados, relógio controlado, eventos, memórias, duas interfaces sincronizadas e salvamento/restauração.

O protótipo deve provar a fundação. Não pretende entregar a sociedade inteira.

### Dentro do protótipo

- Criar e carregar um mundo local.
- Criar um bebê e um responsável NPC.
- Registrar relação de cuidado e localização.
- Consultar a mesma pessoa por carta e por seleção no mundo.
- Exibir necessidades e opções de cuidado.
- Executar cuidados por comandos validados.
- Avançar o relógio de forma controlada.
- Registrar eventos e memórias relevantes.
- Salvar, fechar, reabrir e restaurar sem duplicação.

### Fora do protótipo

- Multiplayer, contas online e marketplace.
- Mapa de cidade amplo ou mundo 3D.
- Construção avançada, empresas e economia completa.
- Simulação de milhares de NPCs.
- IA generativa decidindo ações ou escrevendo memórias.
- Integração automática com o armazenamento de `cartas/index.html`.

## 2. Regras fundamentais do modelo

1. **Uma fonte de verdade:** o estado do mundo pertence ao domínio e à persistência, nunca à carta ou ao desenho do mapa.
2. **ID estável:** cada entidade persistente possui um identificador único dentro do mundo.
3. **Duas projeções:** carta e elemento visual consultam o mesmo estado e podem mostrar recortes diferentes dele.
4. **Comandos compartilhados:** uma ação iniciada por carta ou pelo mundo chama o mesmo caso de uso.
5. **Sem mutação pela interface:** componentes não alteram diretamente entidades persistidas.
6. **Eventos rastreáveis:** mudanças importantes registram origem, instante, participantes e efeitos.
7. **Tempo explícito:** o mundo usa um relógio simulado controlável em testes.
8. **Persistência íntegra:** relações e referências devem continuar válidas após salvar e restaurar.
9. **Sem efeitos duplicados:** alternar de interface, atualizar tela ou reabrir uma carta não executa novamente uma ação.
10. **Coleção preservada:** o jogo de cartas atual continua independente até existir uma decisão futura de integração com contrato próprio.

## 3. Identificadores, datas e convenções

- IDs internos: UUID, gerados na criação da entidade.
- `worldId`: obrigatório em toda entidade pertencente a um mundo.
- Instantes simulados: número inteiro em milissegundos desde a origem do calendário do mundo, ou formato equivalente padronizado. A implementação deverá escolher um único padrão.
- Datas civis: armazenar ano, mês e dia do calendário do mundo quando a regra depender de calendário; não inferir idade apenas da data do dispositivo.
- Quantidades: número + unidade explícita.
- Valores monetários futuros: inteiros na menor unidade da moeda simulada.
- Campos opcionais: ausência deve ser distinta de string vazia ou zero.
- Entidades removidas logicamente, quando necessário, devem usar estado/registro de encerramento; apagar referências históricas silenciosamente é proibido.

## 4. Entidades do primeiro protótipo

### 4.1 World

Representa uma simulação salva.

| Campo | Tipo conceitual | Regra |
|---|---|---|
| id | UUID | Identidade estável |
| name | texto | Nome exibido |
| schemaVersion | inteiro | Versão dos dados |
| createdAt | instante | Criação do mundo |
| simulatedAt | instante | Relógio atual do mundo |
| calendar | objeto | Calendário e escala de tempo |
| randomSeed | texto/número | Semente reproduzível |
| status | enum | active, paused, archived |

### 4.2 Character

Representa qualquer pessoa, seja controlada pelo jogador ou NPC.

| Campo | Tipo conceitual | Regra |
|---|---|---|
| id | UUID | Identidade estável |
| worldId | UUID | Mundo proprietário |
| displayName | texto | Nome apresentado |
| birthDate | data do mundo | Data de nascimento |
| lifeStage | enum | newborn, infant, child etc.; derivado/revisado pelas regras |
| characterKind | enum | player, npc |
| currentLocationId | UUID | Local atual, se conhecido |
| caregiverAvailability | estado | Disponibilidade para cuidar, quando aplicável |
| createdAt | instante | Registro de criação |
| status | enum | active, deceased, archived |

Não armazenar a idade como valor autoritativo se ela puder ser calculada a partir da data de nascimento e do calendário. A fase de vida é uma classificação de domínio e deve ser atualizada por regra testável.

### 4.3 NeedState

Uma ocorrência por personagem e tipo de necessidade.

| Campo | Tipo conceitual | Regra |
|---|---|---|
| id | UUID | Identidade do registro |
| worldId | UUID | Mundo |
| characterId | UUID | Pessoa relacionada |
| needType | enum | hunger, thirst, sleep, hygiene, health, comfort |
| value | número | Escala inicial documentada, por exemplo 0–100 |
| trend | número | Tendência estimada de variação |
| updatedAt | instante | Última atualização |

A semântica da escala deve ser uniforme por necessidade: o documento de implementação deverá definir se 100 significa necessidade satisfeita ou necessidade urgente. Não misturar convenções. A proposta recomendada é **100 = satisfeita**, 0 = crítica, com regras de variação e limites explícitos.

### 4.4 CareRelationship

Registra quem é responsável por cuidar de quem, sem confundir cuidado com parentesco.

| Campo | Tipo conceitual | Regra |
|---|---|---|
| id | UUID | Identidade |
| worldId | UUID | Mundo |
| caregiverCharacterId | UUID | Responsável |
| dependentCharacterId | UUID | Pessoa cuidada |
| careType | enum | primary, temporary, shared |
| startsAt | instante | Início |
| endsAt | instante opcional | Fim, se encerrado |
| responsibilities | lista | Tipos de cuidado assumidos |

A relação de cuidado não substitui vínculos biológicos, adoção, guarda ou afeto. Esses vínculos serão entidades/relações distintas em fases posteriores.

### 4.5 WorldLocation

Representa um local mínimo do mundo visual.

| Campo | Tipo conceitual | Regra |
|---|---|---|
| id | UUID | Identidade |
| worldId | UUID | Mundo |
| name | texto | Nome |
| locationType | enum | home, room, outdoor |
| parentLocationId | UUID opcional | Local que contém este |
| visualPosition | objeto opcional | Coordenadas relativas da representação |
| properties | objeto validado | Características simples |

A posição visual é apresentação espacial, não regra de simulação. A posição não pode substituir `currentLocationId`.

### 4.6 WorldEvent

Registra algo que aconteceu.

| Campo | Tipo conceitual | Regra |
|---|---|---|
| id | UUID | Identidade |
| worldId | UUID | Mundo |
| eventType | texto/enum | Tipo versionado |
| occurredAt | instante | Instante simulado |
| actorIds | lista de UUIDs | Participantes |
| subjectIds | lista de UUIDs | Alvos envolvidos |
| source | enum | player_command, npc_decision, clock, system |
| payloadVersion | inteiro | Versão do conteúdo |
| payload | objeto validado | Dados específicos do evento |

O evento histórico não deve ser reescrito para atualizar uma tela. Correções futuras deverão gerar registros de correção/auditoria.

### 4.7 Memory

Memória pessoal derivada de evento relevante.

| Campo | Tipo conceitual | Regra |
|---|---|---|
| id | UUID | Identidade |
| worldId | UUID | Mundo |
| characterId | UUID | Quem lembra |
| sourceEventId | UUID | Evento de origem |
| importance | número | Peso limitado |
| emotionTag | enum/texto controlado | Tom emocional |
| summary | texto | Resumo curto |
| createdAt | instante | Quando foi formada |

Uma memória deve apontar para um evento real do mundo. Não criar memórias duplicadas a cada renderização ou abertura de carta.

### 4.8 ScheduledEvent

Evento futuro que o relógio deverá processar.

| Campo | Tipo conceitual | Regra |
|---|---|---|
| id | UUID | Identidade |
| worldId | UUID | Mundo |
| dueAt | instante | Momento programado |
| priority | inteiro | Desempate determinístico |
| eventType | enum/texto | Tipo conhecido |
| payloadVersion | inteiro | Versão |
| payload | objeto validado | Dados mínimos |
| status | enum | pending, processed, cancelled |

### 4.9 SaveMetadata

| Campo | Tipo conceitual | Regra |
|---|---|---|
| id | UUID | Identidade do salvamento |
| worldId | UUID | Mundo salvo |
| schemaVersion | inteiro | Versão do formato |
| appVersion | texto | Versão do app |
| savedAt | instante real | Quando foi salvo |
| simulatedAt | instante do mundo | Tempo do mundo no salvamento |
| checksum | texto opcional | Integridade do pacote |

## 5. Relações e invariantes

- Um mundo possui muitos personagens, locais, necessidades, relações, eventos, memórias e eventos agendados.
- Todo personagem pertence a exatamente um mundo no protótipo local.
- Todo NeedState aponta para personagem existente do mesmo mundo.
- Cada combinação `(worldId, characterId, needType)` é única.
- Uma CareRelationship só pode ligar personagens do mesmo mundo.
- O personagem dependente e o cuidador não podem ser o mesmo.
- Um personagem ativo deve ter localização válida quando a regra do protótipo exigir presença física.
- Um WorldEvent não pode referenciar IDs inexistentes ou de outro mundo.
- Uma Memory deve apontar para um evento válido e para personagem do mesmo mundo.
- Um ScheduledEvent processado não pode ser executado novamente.
- IDs de cartas e elementos visuais são referências à entidade, nunca novas entidades de domínio.
- A mesma pessoa não pode ser criada novamente ao alternar entre carta e mundo.

## 6. Cartas e mundo visual: modelos de apresentação

As estruturas abaixo são **projeções de leitura**, não entidades persistidas como fonte de verdade.

### 6.1 CharacterCardView

Composição sugerida:
- characterId;
- nome e fase de vida;
- ilustração/ícone e estado visual;
- resumo das necessidades;
- responsável ou relações relevantes;
- local atual;
- ações disponíveis e motivos de bloqueio;
- indicadores de eventos recentes.

A carta consulta Character, NeedState, CareRelationship, WorldLocation e eventos relevantes. Ela não guarda cópia autoritativa desses dados.

### 6.2 WorldSceneView

Composição sugerida:
- worldId e locationId;
- elementos visuais dos locais;
- personagens presentes;
- posição visual dos personagens;
- indicadores de estado (por exemplo, dormindo, recebendo cuidado);
- eventos ou interações possíveis.

A cena deriva dos mesmos registros usados pela carta. Posição e animação são dados de apresentação; localização e atividade pertencem ao domínio.

### 6.3 SelectionContext

Estado transitório da interface:
- selectedEntityId;
- selectedEntityType;
- selectedLocationId;
- activePresentation (cards ou world);
- returnContext opcional.

Não precisa ser salvo como parte do mundo no primeiro protótipo. Ao alternar de apresentação, preservar a seleção enquanto a entidade ainda existir.

### 6.4 Atualização sincronizada

Fluxo obrigatório:

`Interação → comando → validação → mudança no domínio → persistência → evento de domínio → atualização das consultas → carta e mundo redesenhados`

Não atualizar primeiro uma carta e depois tentar copiar a alteração para o mundo. A mudança ocorre uma vez no domínio e ambas as apresentações leem o resultado.

## 7. Comandos e consultas

### Comandos (alteram o mundo)

- `CreateWorld`
- `CreateInitialCharacters`
- `AssignCaregiver`
- `SelectCharacter` (somente estado de interface; não altera mundo)
- `FulfillNeed`
- `AdvanceWorldTime`
- `ProcessDueEvents`
- `RecordMemory` (normalmente disparado por regra/evento, não por renderização)
- `SaveWorld`
- `RestoreWorld`

### Consultas (não alteram o mundo)

- `GetWorldSummary`
- `GetCharacterCard`
- `GetWorldScene`
- `GetCharacterNeeds`
- `GetCareOptions`
- `GetTimeline`
- `GetSelectionDetails`

Consultas devem ser idempotentes: executá-las repetidamente não muda estado, relógio, inventário ou histórico.

## 8. Casos de uso detalhados

### UC-01 — Criar mundo inicial

**Ator:** jogador.

**Pré-condições:** nenhuma.

**Fluxo:**
1. Jogador informa nome e configuração mínima do mundo.
2. Sistema valida calendário e gera/recebe semente aleatória.
3. Sistema cria World com relógio inicial.
4. Sistema cria local inicial e, se a criação de vida estiver confirmada, personagens iniciais.
5. Sistema persiste o conjunto de forma consistente.
6. Sistema retorna worldId e resumo inicial.

**Falhas:** configuração inválida; falha de persistência; colisão de ID (gerar outro ID sem duplicar registros).

**Pós-condição:** mundo ativo e carregável.

### UC-02 — Abrir carta de personagem

**Ator:** jogador.

**Pré-condições:** personagem existe no mundo carregado.

**Fluxo:**
1. Jogador toca na carta ou escolhe personagem na lista.
2. Interface envia characterId à consulta GetCharacterCard.
3. Consulta reúne identidade, fase de vida, necessidades, relações, local e ações disponíveis.
4. Interface mostra a carta e atualiza SelectionContext.

**Pós-condição:** nenhuma mudança na simulação; nenhuma memória/evento novo é criado.

### UC-03 — Selecionar personagem no mundo visual

**Ator:** jogador.

**Pré-condições:** personagem está representado na cena atual.

**Fluxo:**
1. Jogador seleciona a representação visual.
2. Elemento fornece o mesmo characterId usado pela carta.
3. Interface consulta GetCharacterCard e atualiza SelectionContext.
4. A ficha exibida é idêntica à aberta por UC-02.

**Pós-condição:** seleção atualizada; estado de domínio inalterado.

### UC-04 — Executar cuidado pela carta

**Ator:** jogador.

**Pré-condições:** bebê e responsável existem; relação de cuidado válida; ação compatível com necessidade, idade e contexto.

**Fluxo:**
1. Jogador abre a carta do bebê.
2. Interface consulta opções de cuidado e apresenta requisitos, duração e efeitos esperados.
3. Jogador escolhe uma ação.
4. Interface envia FulfillNeed com worldId, dependentId, caregiverId, needType, actionType e commandId idempotente.
5. Domínio valida relação, disponibilidade, localização, necessidade e custo/tempo.
6. Domínio aplica o efeito e atualiza simulatedAt se a ação consumir tempo.
7. Sistema registra WorldEvent e agenda consequências quando necessário.
8. Sistema persiste a operação atomicamente.
9. As consultas da carta e da cena são atualizadas.
10. A carta mostra novo estado e o mundo visual reflete a ação/estado.

**Falhas:** responsável indisponível; local incompatível; ação inadequada; comando repetido; conflito de persistência.

**Pós-condição:** uma única aplicação de efeito e um único evento correspondente.

### UC-05 — Executar cuidado pelo mundo visual

Mesmo contrato e validações do UC-04. A única diferença é a origem da interação: o jogador toca no personagem/objeto da cena e escolhe ação contextual. O comando enviado ao domínio é o mesmo `FulfillNeed`.

**Critério de igualdade:** para o mesmo estado inicial, comando e semente, iniciar a ação pela carta ou pelo mundo deve produzir o mesmo estado final.

### UC-06 — Avançar relógio

**Ator:** jogador ou mecanismo de simulação autorizado.

**Fluxo:**
1. Recebe quantidade de tempo a avançar.
2. Valida limite e estado do mundo.
3. Processa intervalos/eventos em ordem determinística.
4. Atualiza necessidades e atividades segundo regras definidas.
5. Processa ScheduledEvent vencidos uma única vez.
6. Registra eventos relevantes e memórias quando regras determinarem.
7. Persiste novo simulatedAt e alterações.
8. Atualiza carta, cena, resumo e linha do tempo.

### UC-07 — Salvar e restaurar

**Fluxo de salvamento:**
1. Congelar um ponto consistente do estado.
2. Validar referências e invariantes.
3. Persistir entidades e metadados em transação.
4. Registrar versão do esquema e instante simulado.
5. Confirmar sucesso ao jogador.

**Fluxo de restauração:**
1. Ler pacote e versão.
2. Validar integridade, tipos e referências.
3. Aplicar migrações suportadas.
4. Restaurar entidades e relações.
5. Recalcular projeções de carta e cena.
6. Verificar invariantes.
7. Exibir mundo restaurado.

Uma falha deve preservar o salvamento anterior e apresentar motivo recuperável.

### UC-08 — Consultar linha do tempo

Consulta WorldEvent por ordem temporal, com filtros por personagem e categoria. Não cria eventos ou memórias. A carta pode mostrar um resumo curto; a tela de linha do tempo mostra os detalhes permitidos.

## 9. Sequência de referência: cuidado do bebê

```mermaid
sequenceDiagram
    actor Jogador
    participant UI as Carta ou Mundo
    participant App as Caso de uso
    participant Dom as Domínio
    participant DB as Persistência
    participant Views as Projeções

    Jogador->>UI: Escolhe ação de cuidado
    UI->>App: FulfillNeed(commandId, ids, ação)
    App->>Dom: Validar regras
    Dom-->>App: Efeitos e evento
    App->>DB: Salvar operação atomicamente
    DB-->>App: Confirmar
    App->>Views: Invalidar consultas afetadas
    Views-->>UI: Novo estado da carta e da cena
    UI-->>Jogador: Mostrar resultado
```

## 10. Matriz mínima de testes de aceitação

| ID | Cenário | Resultado esperado |
|---|---|---|
| T01 | Criar mundo | World e local inicial persistidos |
| T02 | Criar bebê e cuidador | IDs únicos e mesma worldId |
| T03 | Abrir carta do bebê | Dados corretos sem alterar estado |
| T04 | Selecionar bebê no mundo | Mesmo characterId e mesma ficha |
| T05 | Cuidado pela carta | Necessidade muda uma vez e cena atualiza |
| T06 | Cuidado pelo mundo | Mesmo resultado de T05 para estado inicial igual |
| T07 | Reenviar mesmo commandId | Nenhum efeito ou evento duplicado |
| T08 | Abrir/fechar carta repetidamente | Relógio e estado não mudam |
| T09 | Avançar tempo | Necessidades e eventos seguem ordem temporal |
| T10 | Evento agendado vencido | Processado exatamente uma vez |
| T11 | Salvar e restaurar | IDs, relações, necessidades e relógio preservados |
| T12 | Referência inválida | Operação rejeitada sem corromper mundo |
| T13 | Falha durante gravação | Estado anterior continua íntegro |
| T14 | Regressão da coleção | `cartas/index.html` continua funcionando sem alteração |

## 11. Critérios para considerar o protótipo aprovado

O protótipo só será considerado aprovado quando:
- o fluxo completo puder ser executado no navegador;
- cartas e mundo visual apresentarem os mesmos dados;
- ações iniciadas pelas duas interfaces chamarem os mesmos casos de uso;
- o teste de equivalência de resultado passar;
- comandos repetidos não duplicarem efeitos;
- salvar, fechar, reabrir e restaurar preservar o mundo;
- os testes automatizados e build passarem;
- a coleção existente continuar sem regressão.

## 12. Sequência de implementação proposta (ainda não autorizada)

1. Congelar e validar o contrato das entidades e invariantes.
2. Criar testes de domínio para mundo, personagem, necessidades e cuidado.
3. Implementar persistência local e migração inicial.
4. Implementar casos de uso e idempotência de comandos.
5. Criar a carta de personagem e consultas.
6. Criar cena visual 2D mínima com seleção por ID.
7. Conectar as duas interfaces ao mesmo estado.
8. Implementar relógio, eventos e memórias do protótipo.
9. Validar backup/restauração e regressão da coleção.

## 13. Decisões já confirmadas e pontos ainda pendentes

### Confirmadas para o primeiro protótipo

- Relógio híbrido e controlável: avanço automático enquanto o jogo estiver aberto, pausa/continuação e avanço manual de 1h, 6h ou 1 dia.
- Fechar o jogo pausa a simulação; reabrir restaura o último estado sem avanço offline.
- Cartas e mundo visual são controles equivalentes da mesma simulação.
- Perspectiva 2D top-down.
- Bebê e responsável NPC são o cenário técnico mínimo proposto, não uma regra para todas as partidas futuras.

### Ainda precisam de confirmação antes de codificar os comportamentos dependentes

- Escala das necessidades (proposta: 0–100, 100 = satisfeita e 0 = crítica) e velocidade de variação.
- Taxa de conversão entre tempo real e tempo simulado durante o avanço automático.
- Quais necessidades entram na primeira versão.
- Ações de cuidado, duração, efeitos e disponibilidade do responsável.
- Representação espacial do cenário: grade ou posicionamento livre.
- Data inicial e escala do calendário do mundo.
- Aparência artística detalhada, sem alterar a perspectiva top-down já aprovada.

A política de pausa ao fechar o aplicativo e a interação por cartas + mundo visual não são mais decisões pendentes. Não reabrir essas escolhas sem solicitação do usuário.

## 14. Relação com os demais documentos

- Visão e regras de produto: `docs/atlas/PLANEJAMENTO_SIMULADOR_DE_VIDA.md`.
- Arquitetura e tecnologias: `docs/atlas/ARQUITETURA_TECNICA.md`.
- Escopo e critérios de aceitação: `docs/atlas/ESCOPO_DO_PRIMEIRO_PROTOTIPO.md`.
- Este documento detalha entidades, invariantes, comandos, consultas, casos de uso e testes do primeiro protótipo híbrido.

**Estado final:** especificação documental do primeiro protótipo preparada. Nenhum código foi criado e a coleção de cartas existente não foi alterada.

## 15. Parâmetros aprovados e invariantes do protótipo

Configurações aprovadas em 10/12/2026:

- Necessidades usam valor inteiro de 0 a 100, em que 100 significa plenamente satisfeita e 0 significa crítica.
- O conjunto inicial é fome, sede, sono e higiene.
- O relógio automático converte 1 minuto real em 10 minutos simulados, apenas durante sessão aberta e não pausada.
- O calendário começa no Dia 1 às 08:00.
- O espaço é uma grade 2D top-down; posições devem ser validadas contra limites e ocupação.
- O cenário técnico inicial contém um bebê e um responsável NPC, sem impor essa idade como regra das partidas futuras.
- Ações iniciais: alimentar, oferecer água, dar banho, colocar para dormir e confortar. Cada ação terá duração, condições e efeitos declarados e testados; os valores numéricos serão definidos na especificação de implementação.

### Invariantes adicionais

1. Necessidades nunca podem sair do intervalo 0–100.
2. O avanço automático só ocorre com sessão ativa e relógio não pausado.
3. O tempo simulado inicia em Dia 1, 08:00 e não depende do relógio civil do dispositivo.
4. A mesma ação de cuidado executada pela carta ou pelo cenário deve produzir o mesmo resultado para o mesmo estado e parâmetros.
5. O posicionamento em grade não pode permitir sobreposição de entidades quando a regra de ocupação impedir.
6. O cenário bebê + responsável é fixture de teste/protótipo, não uma restrição permanente do modelo Character.

A aparência artística detalhada continua aberta. Estes parâmetros substituem as pendências equivalentes da seção 13. A implementação segue não autorizada até aprovação explícita separada.


## 16. Contrato executável da primeira fatia

O código inicial em atlas-simulador/src/domain.js implementa o seguinte recorte:

- World: ID, nome, versão do esquema, instante simulado, estado do relógio, local, personagens, relações de cuidado, eventos e IDs de comandos processados.
- Character: ID estável, nome, tipo (personagem principal/NPC), fase de vida, local, coordenadas em grade e estado.
- NeedState: no protótipo é representado pelo mapa de necessidades do personagem: fome, sede, sono e higiene, cada valor limitado a 0–100.
- CareRelationship: relação explícita entre responsável e dependente.
- WorldLocation: casa com grade 8×6 e pontos visuais de cozinha, berço, banheiro e sala.
- WorldEvent: criação do mundo, cuidado concluído e necessidade que atravessa o limite crítico.
- processedCommandIds: proteção contra repetição do mesmo comando de cuidado.

### Regras iniciais executadas

| Necessidade | Variação por hora simulada |
|---|---:|
| Fome | -3 |
| Sede | -4 |
| Sono | -2 |
| Higiene | -1,5 |

| Cuidado | Duração | Efeito |
|---|---:|---|
| Alimentar | 20 min | +35 fome, +3 tranquilidade |
| Oferecer água | 5 min | +40 sede, +2 tranquilidade |
| Dar banho | 15 min | +45 higiene, +3 tranquilidade |
| Colocar para dormir | 60 min | +48 sono |
| Confortar | 10 min | +25 tranquilidade |

A tranquilidade é um indicador complementar de estado, não uma quinta necessidade no conjunto inicial. O domínio valida relação de cuidado, identidade do responsável, local compartilhado, disponibilidade e se a necessidade ainda comporta o cuidado.

### Persistência

IndexedDB mantém um registro de mundo e metadado do mundo ativo. A gravação do objeto de mundo e do ponteiro ativo ocorre em uma única transação readwrite. Ao restaurar, o aplicativo força o relógio a pausado e não calcula tempo offline.

**Cobertura automatizada:** nove testes de domínio passaram no workflow ATLAS validation. Persistência real e fluxos de navegador ainda exigem testes de integração/e2e.


## 23. Movimentação e atividades — extensão do contrato

- `Character.position` é a célula ocupada no local atual; coordenadas permanecem dentro da grade.
- `MoveCharacter` é um comando idempotente de um passo ortogonal e não atravessa obstáculos nem ocupa a célula de outra pessoa.
- `Character.status` apresenta o estado/ação mais recente sem substituir posição ou identidade.
- `PerformActivity` valida personagem, atividade e proximidade quando necessária.
- A rotina autônoma do NPC é regra do domínio acionada pelo avanço do relógio, nunca pela renderização. A busca de caminho termina em célula livre adjacente ao dependente.
- Eventos `character_moved`, `activity_completed` e `npc_care` alimentam a linha do tempo; telas não criam eventos.


### Estado mínimo das atividades

- `Character.energy`: energia do responsável (0–100), recuperada por descanso.
- `World.resources.foodServings`: quantidade de porções preparadas.
- `WorldLocation.cleanliness`: limpeza do local (0–100), aumentada ao arrumar.
- `Character.calm`: tranquilidade do bebê, aumentada ao brincar.

Esses campos são estado do mundo e devem ser persistidos junto às demais entidades, não mantidos apenas na interface.

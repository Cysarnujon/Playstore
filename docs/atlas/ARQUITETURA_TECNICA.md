# ATLAS — Arquitetura Técnica do Simulador de Vida

> Documento técnico de referência para orientar a futura implementação do ATLAS — Simulador de Vida.
>
> **Estado:** proposta de arquitetura para validação. Nenhum código do simulador foi criado por este documento.
>
> **Direção de produto confirmada:** o simulador será híbrido, com cartas interativas e mundo visual sincronizados sobre a mesma simulação. A coleção existente em `cartas/index.html` permanece preservada como experiência própria; não será substituída nem acoplada automaticamente ao simulador.

## 1. Objetivo e princípios técnicos

A arquitetura deve permitir construir primeiro uma vida humana pequena e funcional e, depois, expandir para uma sociedade com muitos personagens e sistemas conectados.

Princípios:

1. Começar simples, com módulos bem separados, sem microserviços.
2. Executar o modo individual sem servidor e sem conexão permanente.
3. Usar regras de domínio independentes da interface e do armazenamento.
4. Fazer com que dinheiro, itens, XP, propriedade e relações tenham origem rastreável.
5. Garantir que ações críticas sejam atômicas: ou todas as mudanças acontecem, ou nenhuma.
6. Compartilhar um relógio de mundo entre personagens, eventos e atividades.
7. Permitir simulação detalhada perto do jogador e atualização resumida para personagens distantes.
8. Preservar dados entre versões por meio de migrações e cópias de segurança.
9. Testar regras e integração antes de ampliar a população.
10. Manter o projeto leve e utilizável em celulares Android de recursos modestos.

## 2. Diagnóstico do repositório e decisão de separação

O repositório atual é um conjunto de experiências web estáticas. A raiz contém os projetos `cartas/`, `snake-io/` e `rpg/`, além de `sw.js` e documentação. O README identifica o jogo de cartas como experiência já implementada e distinta do simulador.

**Decisão técnica proposta:** criar o simulador em uma pasta própria, `atlas-simulador/`, com sua própria entrada, estilos, módulos, dependências e testes. O código existente não será movido nem reescrito.

O simulador não deve depender de caminhos internos do jogo de cartas. Compartilhamento futuro de dados ou componentes só será permitido por contratos explícitos, depois de identificar uma necessidade concreta e garantir compatibilidade e testes de não regressão.

## 3. Tecnologias recomendadas

| Camada | Tecnologia proposta | Motivo |
|---|---|---|
| Linguagem | TypeScript | Tipos explícitos para personagens, eventos, inventário e transações |
| Módulos | ES Modules | Separação simples e nativa |
| Build | Vite | Gera arquivos estáticos adequados ao GitHub Pages |
| Interface inicial | HTML semântico, CSS e TypeScript | Leve, responsiva e sem framework pesado no primeiro protótipo |
| Persistência local | IndexedDB | Armazena dados estruturados e históricos maiores que preferências simples |
| Preferências | localStorage | Apenas configurações pequenas da interface |
| Testes unitários | Vitest | Testa regras puras e casos de domínio |
| Testes de interface | Playwright | Valida fluxos reais no navegador |
| Automação | GitHub Actions | Executa verificação, testes e build em cada alteração |
| Hospedagem inicial | GitHub Pages | Publicação estática, sem servidor obrigatório |

**Não adotar agora:** microserviços, backend obrigatório, banco remoto, login, marketplace online, framework visual pesado ou integração com pagamentos reais. Essas tecnologias só entram quando uma necessidade comprovada justificar sua complexidade.

A arquitetura deve permitir trocar a camada de persistência e adicionar uma API no futuro sem reescrever as regras do jogo.

## 4. Estilo arquitetural

Adotar um **monólito modular no navegador**, organizado em quatro camadas:

1. **Domínio:** entidades, regras e invariantes do mundo. Não conhece navegador, HTML, IndexedDB ou rede.
2. **Aplicação:** casos de uso que coordenam as operações do jogador e dos NPCs.
3. **Infraestrutura:** IndexedDB, relógio real, geração aleatória, importação/exportação e futura comunicação remota.
4. **Interface:** telas, componentes visuais, navegação, acessibilidade e apresentação do estado.

Fluxo de dependência:

```text
Interface
   ↓ chama
Aplicação (casos de uso)
   ↓ usa
Domínio (regras e entidades)
   ↑ implementado por
Infraestrutura (persistência, relógio, aleatoriedade)
```

O domínio não importa módulos da interface ou do navegador. A interface não altera entidades diretamente: ela solicita um caso de uso e apresenta o resultado.

## 5. Estrutura de pastas proposta

```text
atlas-simulador/
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
├── vite.config.ts
├── public/
│   └── icons/
├── src/
│   ├── main.ts
│   ├── app/
│   │   ├── bootstrap.ts
│   │   ├── routes.ts
│   │   └── container.ts
│   ├── domain/
│   │   ├── shared/
│   │   ├── character/
│   │   ├── needs/
│   │   ├── personality/
│   │   ├── relationships/
│   │   ├── memory/
│   │   ├── world/
│   │   ├── events/
│   │   ├── progression/
│   │   ├── inventory/
│   │   ├── resources/
│   │   ├── economy/
│   │   └── property/
│   ├── application/
│   │   ├── commands/
│   │   ├── queries/
│   │   ├── use-cases/
│   │   └── ports/
│   ├── simulation/
│   │   ├── clock/
│   │   ├── scheduler/
│   │   ├── npc/
│   │   ├── events/
│   │   └── offline/
│   ├── infrastructure/
│   │   ├── persistence/
│   │   ├── random/
│   │   ├── backup/
│   │   └── adapters/
│   ├── ui/
│   │   ├── screens/
│   │   ├── components/
│   │   ├── state/
│   │   └── styles/
│   └── styles/
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
└── docs/
```

A estrutura é uma referência inicial. Pastas só devem ser criadas quando houver código correspondente; não criar dezenas de arquivos vazios antecipadamente.

## 6. Módulos e responsabilidades

| Módulo | Responsabilidade | Não deve fazer |
|---|---|---|
| Character | Identidade, idade, desenvolvimento e estado do personagem | Decidir sozinho eventos ou pagamentos |
| Needs & Health | Necessidades, saúde, cuidados e recuperação | Criar itens ou dinheiro |
| Personality | Traços, preferências, valores e tendências | Determinar decisões de forma rígida |
| Relationships | Parentesco, confiança, vínculos e conflitos | Confundir adoção com filiação biológica |
| Memory | Lembranças subjetivas e seus efeitos | Substituir o registro factual do mundo |
| World & Location | Calendário, locais, clima, serviços e contexto | Avançar um relógio independente |
| Event Engine | Gatilhos, eventos, resultados e consequências | Ignorar requisitos e histórico |
| Progression | XP, habilidades e aprendizado | Liberar ações sem requisitos materiais ou legais |
| Inventory & Resources | Itens, recursos, capacidade, durabilidade e fabricação | Duplicar itens em transferências |
| Economy | Contas, lançamentos, preços, dívidas e transações | Criar saldo sem origem |
| Property & Construction | Terrenos, imóveis, obras e manutenção | Construir sem custo, materiais ou permissões |
| NPC Simulation | Rotinas, objetivos e decisões de personagens não jogadores | Controlar diretamente telas ou armazenamento |
| Persistence | Salvamento, migração, recuperação e backup | Alterar regras do domínio |
| UI | Mostrar estado e enviar comandos | Ser a fonte da verdade do jogo |

Os módulos podem começar pequenos. A divisão lógica não obriga a criar um arquivo ou pacote separado para cada item desde o primeiro dia.

## 7. Modelo de dados inicial

Todas as entidades persistentes terão identificador estável e datas em formato padronizado. Usar UUID para IDs internos, salvo quando uma sequência local tiver vantagem clara.

Entidades principais:

- **World:** id, nome, versão do esquema, calendário, configuração, semente aleatória e instante simulado.
- **Character:** id, worldId, dados de identidade, nascimento, localização, fase de vida, estado e controle (jogador/NPC).
- **NeedState:** characterId, tipo, valor, tendência e última atualização.
- **PersonalityProfile:** characterId, dimensões graduais, preferências, valores e objetivos.
- **Relationship:** id, sourceCharacterId, targetCharacterId, tipo, intensidade, confiança e histórico.
- **Memory:** id, characterId, eventId, importância, emoção, interpretação e acessibilidade.
- **SkillProgress:** characterId, skillId, nível, progresso e histórico de prática.
- **InventoryEntry:** id, ownerId, itemDefinitionId, quantidade, condição e localização de armazenamento.
- **Account:** id, ownerId, currencyId e saldo derivado do livro de lançamentos.
- **LedgerEntry:** id, origem, destino, valor, moeda, instante, motivo e referência da operação.
- **WorldEvent:** id, categoria, participantes, contexto, instante e efeitos registrados.
- **ScheduledEvent:** id, worldId, instante de execução, prioridade, tipo e dados necessários.
- **Location:** id, parentLocationId, tipo, características e serviços disponíveis.
- **Property:** id, locationId, ownerId, tipo, condição, estrutura e permissões.
- **SaveMetadata:** versão do formato, data do salvamento, versão do aplicativo e integridade.

Relações de parentesco devem guardar tipo e origem. Não usar um único campo genérico de "pai/mãe" para representar simultaneamente biologia, adoção, guarda e responsabilidade cotidiana.

Valores monetários devem usar inteiros na menor unidade da moeda simulada (por exemplo, centavos), evitando erros de ponto flutuante. Quantidades de itens também devem ter unidade explícita.

## 8. Persistência local com IndexedDB

O IndexedDB será a fonte de persistência do modo individual. Proposta inicial de object stores:

- `worlds`
- `characters`
- `needs`
- `personalities`
- `relationships`
- `memories`
- `skills`
- `inventory`
- `accounts`
- `ledger`
- `locations`
- `properties`
- `worldEvents`
- `scheduledEvents`
- `saveMetadata`

Criar índices por `worldId`, `characterId`, proprietário, instante e tipo de evento conforme as consultas reais. Não indexar tudo indiscriminadamente.

**Operações atômicas obrigatórias:**
- Comprar: validar saldo e estoque; debitar; creditar; transferir item; registrar transação — tudo em uma transação IndexedDB.
- Vender: validar propriedade; remover ou reduzir item; creditar valor; registrar lançamento — tudo em uma transação.
- Produzir: consumir entradas; validar capacidade e equipamento; criar produto e subprodutos; registrar custos — tudo em uma transação.
- Construir: reservar/consumir materiais e dinheiro; atualizar etapa da obra; registrar evento — tudo em uma transação.

O saldo exibido deverá ser calculado ou reconciliado a partir de lançamentos imutáveis. Nunca permitir que a interface altere um saldo diretamente.

### 8.1. Salvamento e recuperação

- Salvar após operações relevantes e em pontos seguros.
- Não depender somente de eventos de fechamento de aba, pois o navegador pode encerrá-la sem aviso.
- Manter versão do esquema e executar migrações sequenciais.
- Validar dados ao carregar; registros inválidos devem ser isolados e reportados, não apagados silenciosamente.
- Disponibilizar exportação e importação de backup com validação de formato e versão.
- Antes de importar, mostrar qual mundo será substituído ou adicionado e exigir confirmação.
- Não prometer sincronização em nuvem no modo inicial.

## 9. Motor de simulação e relógio

O relógio do mundo será uma dependência central. Sistemas não devem chamar `Date.now()` para decidir diretamente o que aconteceu dentro do mundo.

Separar:
- **Tempo real:** relógio do dispositivo, usado para calcular quanto tempo real passou.
- **Tempo do mundo:** calendário simulado, usado por necessidades, rotinas, trabalhos e eventos.
- **Política de avanço confirmada para o primeiro protótipo:** relógio híbrido e controlável; o mundo pode correr enquanto a sessão estiver aberta, pode ser pausado/retomado e pode avançar manualmente em intervalos de 1h, 6h ou 1 dia. Ao fechar o jogo, a simulação pausa; não há avanço offline nesta fase.

O motor deverá oferecer comandos como:
- avançar intervalo simulado de 1h, 6h ou 1 dia;
- pausar/retomar o avanço automático durante a sessão;
- processar eventos vencidos dentro do intervalo simulado;
- atualizar um personagem;
- atualizar um grupo de NPCs.

O cálculo de período transcorrido offline não faz parte do primeiro protótipo, pois o mundo permanece pausado quando o jogo é fechado.

Para testes, o relógio será injetável e controlável, sem depender do relógio real do computador.

### 9.1. Processamento por eventos

Fluxo recomendado:

1. Receber comando (ex.: alimentar bebê, iniciar estudo, aceitar trabalho).
2. Validar personagem, idade, estado, localização, recursos e requisitos.
3. Calcular duração e custo.
4. Aplicar mudanças dentro de uma operação consistente.
5. Registrar evento de domínio.
6. Agendar consequências futuras.
7. Atualizar projeções para a interface.
8. Persistir o resultado.

Eventos agendados devem ter prioridade e ordenação determinística. Se dois eventos disputarem o mesmo recurso, a regra de resolução deve ser explícita.

### 9.2. Aleatoriedade reproduzível

Cada mundo terá uma semente aleatória persistida. O gerador será injetado nos módulos que precisam de probabilidades. Com a mesma semente, estado inicial e sequência de comandos, os testes devem produzir resultados reproduzíveis.

Não usar `Math.random()` espalhado pelas regras do domínio.

### 9.3. Política ao fechar o jogo e evolução offline

**Decisão confirmada para o primeiro protótipo:** ao fechar o jogo, o mundo pausa. Ao reabrir, o aplicativo restaura o último estado salvo e continua a partir dele, sem calcular tempo transcorrido offline e sem processar eventos retroativos.

Uma fase futura poderá introduzir simulação offline. Isso exigirá decisão própria sobre limite de ausência, quais NPCs e sistemas continuam ativos, ordem dos eventos, resumo do período, cuidados infantis, compromissos e proteção contra consequências irreversíveis inesperadas. Não implementar avanço offline por inferência do relógio do dispositivo nesta primeira fase.

## 10. NPCs e escala de população

Cada NPC terá objetivos, necessidades, rotina, relações, capacidades e recursos. A IA inicial será baseada em regras e prioridades transparentes, não em chamadas obrigatórias a modelos de linguagem.

Níveis de simulação:
- **Detalhado:** personagem controlado, familiares e pessoas presentes em eventos ativos.
- **Resumido:** personagens conhecidos e relevantes, com atualização por intervalos.
- **Agregado:** população distante, com estatísticas e eventos coletivos preservando tendências importantes.

A mudança de nível não pode apagar relações, nascimentos, mortes, patrimônio ou acontecimentos relevantes. Quando um NPC voltar a ser relevante, seu estado deve ser reconstruído a partir do último estado e dos eventos ocorridos no intervalo.

Não definir promessa de "milhares de NPCs simultâneos" antes de medir memória e processamento em aparelhos reais.

## 11. Contratos de aplicação

A interface usará casos de uso, por exemplo:

- `CreateNewLife`
- `LoadWorld`
- `AdvanceWorldTime`
- `FulfillNeed`
- `MakeCharacterDecision`
- `StartActivity`
- `CompleteActivity`
- `AddMemory`
- `GainSkillProgress`
- `TransferInventoryItem`
- `ExecutePurchase`
- `ExecuteSale`
- `CreateBackup`
- `RestoreBackup`

Cada caso de uso recebe entrada validada, consulta o estado necessário, executa regras de domínio, persiste mudanças e retorna um resultado explícito (sucesso, motivo de bloqueio ou erro recuperável).

Consultas de tela devem ser separadas de comandos que alteram o mundo. A interface não deve executar SQL/IndexedDB nem editar objetos persistidos diretamente.

## 12. Interface e navegação inicial

A interface deve ser mobile-first, com leitura simples e poucos elementos simultâneos. A decisão de produto confirmada exige duas apresentações complementares do mesmo estado: cartas interativas e mundo visual. Não são simulações independentes.

Telas e apresentações do protótipo:
1. Início e seleção de mundo.
2. Resumo da vida atual.
3. Mundo visual simplificado com o local inicial e personagens essenciais.
4. Cartas interativas para personagem, necessidades, cuidados e ações disponíveis.
5. Perfil do personagem, acessível tanto pela carta quanto pela seleção no mundo.
6. Família e relações.
7. Linha do tempo / Minha Vida.
8. Histórico do que ocorreu enquanto o jogador esteve ausente.
9. Configurações e backup.

Cartas e mundo devem consultar o mesmo estado e chamar os mesmos casos de uso. A seleção de um personagem em qualquer apresentação deve abrir a mesma identidade e ficha. Uma mudança iniciada por carta deve atualizar o mundo visual; uma ação iniciada no mundo deve atualizar as cartas. A interface não poderá manter cópias independentes de necessidades, inventário, dinheiro ou relações.

Não implementar mapa, marketplace, construção visual completa ou gestão empresarial no primeiro protótipo. Esses sistemas ficam para fases posteriores.

A interface deve mostrar por que uma ação está disponível ou bloqueada, seu custo, duração e consequências conhecidas. Ações irreversíveis exigem confirmação.

## 13. Segurança, privacidade e limites

- O modo inicial não terá contas online nem coleta de dados pessoais.
- Não incluir chaves de API ou segredos no código do navegador.
- Dados salvos localmente pertencem ao dispositivo e podem ser apagados pelo usuário; oferecer exportação/backup.
- Importações precisam validar esquema, tipos, tamanhos e referências antes de persistir.
- Conteúdo textual importado deve ser tratado como dado, nunca como código executável.
- Recursos multiplayer, chat, conteúdo criado por usuários e marketplace exigem desenho de segurança e moderação próprios.
- Crianças e temas sensíveis exigem regras específicas antes de qualquer recurso online.

## 14. Estratégia de testes

### Testes unitários
- Cálculo de idade e fase de vida.
- Variação de necessidades com tempo.
- Requisitos e resultados de ações.
- Ganho de XP e habilidade.
- Cálculo de custos e preços.
- Regras de parentesco e relações.
- Gatilhos, prioridade e agendamento de eventos.
- Reprodutibilidade do gerador aleatório.

### Testes de integração
- Salvar e carregar mundo completo.
- Cuidadores NPC atendem necessidades do bebê.
- Ação consome tempo e recursos corretos.
- Compra/venda não duplica saldo ou item.
- Produção consome entradas e gera saídas corretas.
- Migração preserva dados antigos.
- Avanço offline mantém invariantes.

### Testes de ponta a ponta
- Criar mundo e iniciar uma vida.
- Ver necessidades e solicitar cuidado.
- Avançar tempo e observar consequências.
- Fechar e reabrir sem perder o estado.
- Exportar e restaurar backup.
- Verificar que o jogo de cartas continua acessível e sem regressão.

### Portão de qualidade

Uma alteração só poderá ser integrada quando passar por:
1. formatação/lint, se configurados;
2. verificação de tipos;
3. testes unitários;
4. testes de integração;
5. build de produção;
6. testes E2E dos fluxos críticos, conforme a fase.

Falha crítica bloqueia a conclusão da fase. Não marcar como pronto apenas porque a página abriu.

## 15. Integração contínua e publicação

Quando o código do simulador for autorizado e criado, configurar GitHub Actions para executar em pull request e push para `main`:

```text
checkout
→ configurar Node LTS
→ npm ci
→ typecheck
→ testes unitários e integração
→ build
→ testes E2E críticos
→ publicar somente quando o fluxo de publicação estiver explicitamente configurado
```

O pipeline deverá falhar se qualquer etapa obrigatória falhar. A publicação no GitHub Pages deve apontar para a saída do Vite e respeitar o caminho-base do projeto. Não publicar conteúdo incompleto automaticamente.

## 16. Protótipo vertical: primeiro recorte técnico

O primeiro protótipo deve comprovar uma única experiência completa, sem tentar simular a sociedade inteira.

**Escopo:**
- Criar um mundo local com semente e calendário.
- Criar um bebê e pelo menos um responsável NPC.
- Registrar necessidades essenciais.
- Permitir que o responsável cuide do bebê por regras simples.
- Avançar o relógio de forma controlada: avanço automático enquanto o jogo estiver aberto, pausar/retomar e comandos manuais de 1h, 6h ou 1 dia. Ao fechar o jogo, pausar sem avanço offline.
- Gerar eventos relevantes e memórias iniciais.
- Exibir resumo da vida e histórico.
- Salvar, fechar, reabrir e recuperar o mundo.

**Fora do primeiro recorte:** mapa navegável, multiplayer, marketplace, empresas, construção avançada, economia nacional, milhares de NPCs e integração com IA generativa.

**Critério de aceite:** o cenário funciona do início ao fim, persiste após reinicialização, tem testes automatizados e não altera o jogo de cartas.

## 17. Fases técnicas de implementação

| Fase | Entrega técnica | Condição para avançar |
|---|---|---|
| T0 | Validar decisões de produto e esta arquitetura | Escopo e limites aprovados |
| T1 | Base Vite/TypeScript, testes e estrutura modular | Build e testes vazios/estruturais aprovados |
| T2 | Domínio de mundo, personagem, relógio e necessidades | Regras unitárias aprovadas |
| T3 | NPC cuidador, eventos e memória | Cenário do bebê aprovado |
| T4 | IndexedDB, migrações e backup | Persistência e recuperação aprovadas |
| T5 | Interface do protótipo vertical | Fluxo E2E completo |
| T6 | Família, relações, educação e trabalho | Testes integrados aprovados |
| T7 | Inventário, recursos, produção e economia local | Transações atômicas aprovadas |
| T8 | Mapa, moradia, construção e negócios | Fluxos de dependência aprovados |
| T9 | Simulação populacional e offline | Testes de desempenho e invariantes |
| T10 | Multiplayer opcional | Projeto de segurança, backend e autorização específica |

## 18. Riscos técnicos e prevenção

| Risco | Prevenção |
|---|---|
| Crescimento descontrolado do escopo | Entregar fatias verticais e bloquear funcionalidades fora da fase |
| Acoplamento entre módulos | Domínio puro e contratos explícitos |
| Perda ou corrupção de salvamento | Migrações, backups, validação e testes de recuperação |
| Dinheiro/itens duplicados | Transações atômicas e lançamentos auditáveis |
| Simulação lenta | Níveis de detalhe, processamento em lotes e medições |
| Resultados aleatórios impossíveis de reproduzir | Semente por mundo e relógio injetável |
| Interface difícil em celular | Mobile-first e testes em viewport pequeno |
| Regressão no jogo de cartas | Pasta independente e teste E2E de não regressão |
| Multiplayer prematuro | Manter fora do MVP e exigir arquitetura de segurança própria |

## 19. Decisões técnicas propostas e decisões ainda abertas

### Propostas recomendadas para a primeira versão

- Aplicação web estática, independente do jogo de cartas.
- TypeScript + Vite, sem framework de interface no primeiro protótipo.
- Monólito modular no navegador.
- IndexedDB como persistência local.
- Vitest e Playwright para testes.
- Simulação determinística com semente por mundo.
- Modo individual como prioridade.
- GitHub Pages como hospedagem inicial, se compatível com a configuração do repositório.

### Ainda precisam de validação

- País, região e período inicial do primeiro mundo.
- Dificuldade e parâmetros de equilíbrio.
- Limites de população e desempenho por dispositivo.
- Política de simulação offline para uma fase posterior, se desejada.
- Escala-alvo de personagens por dispositivo.
- Necessidade futura de backend e sincronização entre dispositivos.
- Identidade visual e fluxo completo de navegação.

Essas escolhas não impedem preparar a estrutura técnica, mas devem ser aprovadas antes de consolidar decisões irreversíveis.

## 20. Próxima etapa

1. Revisar as decisões ainda abertas listadas em `docs/atlas/ESCOPO_DO_PRIMEIRO_PROTOTIPO.md`.
2. Confirmar os padrões de necessidades, cuidados, velocidade do relógio e calendário.
3. Obter aprovação explícita do escopo e da autorização de implementação.
4. Somente após a aprovação, iniciar a primeira fase e validar cada etapa com testes e build.

**Regra:** este documento orienta a implementação futura, mas não autoriza criar código, alterar a coleção de cartas ou publicar o simulador. 


## 21. Arquitetura da experiência híbrida: cartas + mundo visual

### 21.1. Decisão de produto

O simulador terá duas apresentações sincronizadas da mesma simulação:
- **Cartas interativas:** interface compacta para consultar entidades, entender seu estado e executar ações.
- **Mundo visual:** representação espacial para observar locais, personagens, moradias, rotinas e acontecimentos.

O estado do mundo existe no domínio e na persistência, nunca dentro de uma tela ou carta. As duas apresentações são clientes da mesma camada de aplicação.

### 21.2. Fluxo de arquitetura

`Carta ou interação no mundo → comando/caso de uso → validação de domínio → alteração do estado → evento de domínio → atualização das duas apresentações`

A interface visual não pode simular regras próprias nem alterar dados diretamente. Cartas também não podem aplicar efeitos por conta própria: ambas enviam comandos para os mesmos casos de uso.

### 21.3. Contratos de identidade e seleção

- Toda entidade persistente possui ID estável e único no mundo.
- A carta de uma entidade referencia esse ID; não cria uma segunda entidade.
- O elemento visual selecionável referencia o mesmo ID.
- A seleção atual (entidade, local e contexto) deve sobreviver à alternância entre apresentações.
- Dados apresentados em cartas são projeções/consultas do estado central, não cópias autoritativas.

### 21.4. Primeira fatia vertical

O protótipo deverá validar:
1. Um mundo local com um local inicial representado visualmente.
2. Um bebê e um responsável NPC identificados por IDs estáveis.
3. Cartas do bebê e do responsável mostrando os dados do domínio.
4. Selecionar o bebê no mundo abre sua mesma ficha/carta.
5. Uma ação de cuidado iniciada pela carta passa pelo caso de uso e atualiza o estado e a representação visual.
6. Uma ação iniciada no mundo passa pelo mesmo caso de uso e atualiza a carta.
7. Salvar e restaurar mantém IDs, relações e consistência entre as duas apresentações.

A representação visual inicial pode ser simples, em 2D e com poucos elementos. Não é requisito do primeiro protótipo construir um mundo 3D, mapa amplo, animações complexas ou população em grande escala.

### 21.5. Proteção da coleção atual

A coleção existente em `cartas/index.html` continua sendo uma experiência própria. O simulador não importará seu armazenamento nem dependerá de seus componentes internos. Uma integração futura será uma decisão separada, com contrato de dados, migração quando necessária e testes que comprovem a ausência de regressões.

**Estado:** arquitetura híbrida especificada em nível conceitual. O modelo detalhado de dados, os componentes visuais e os casos de uso serão refinados antes da implementação.


## 22. Modelo de dados e casos de uso do protótipo híbrido

O detalhamento operacional das entidades, invariantes, projeções de interface, comandos, consultas, casos de uso e testes está em `docs/atlas/MODELO_DE_DADOS_E_CASOS_DE_USO.md`.

A arquitetura adota as seguintes regras:
- World, Character, NeedState, CareRelationship, WorldLocation, WorldEvent, Memory, ScheduledEvent e SaveMetadata compõem o modelo mínimo do protótipo.
- CharacterCardView e WorldSceneView são projeções de leitura, não fontes de verdade nem entidades duplicadas.
- SelectionContext mantém seleção transitória por IDs estáveis ao alternar entre cartas e mundo.
- `FulfillNeed` é o mesmo caso de uso independentemente de a interação começar pela carta ou pelo cenário.
- Consultas são sem efeitos colaterais; comandos possuem identificador idempotente para impedir duplicação.
- Testes comparam o resultado da mesma ação iniciada pelas duas apresentações.
- O primeiro cenário é um bebê, um responsável NPC, um local inicial, necessidades essenciais, cuidados, relógio controlado, eventos, memórias e persistência.

**Regra de implementação:** consultar o documento de modelo de dados antes de criar entidades ou telas. Se a implementação divergir, atualizar primeiro a especificação e preservar a regra de fonte única de verdade.


## 23. Decisões de produto confirmadas — relógio, controles e mundo 2D top-down

**Confirmação do usuário (10/12/2026):**

- **Relógio:** híbrido e controlável. Enquanto o jogo estiver aberto, o mundo poderá avançar automaticamente; o jogador poderá pausar, retomar e avançar manualmente 1 hora, 6 horas ou 1 dia.
- **Fechamento:** ao fechar o jogo, a simulação pausa. Na reabertura, restaura-se o último estado salvo, sem calcular nem processar tempo offline no primeiro protótipo.
- **Controle:** cartas interativas e mundo visual são portas equivalentes para os mesmos casos de uso e para a mesma fonte de verdade.
- **Visual:** mundo 2D visto de cima (top-down), com recorte espacial pequeno e leve, priorizando celulares. A perspectiva está definida; o estilo artístico ainda não.

### 23.1. Requisitos arquiteturais decorrentes

1. O relógio do mundo deve expor estado de execução (em andamento/pausado) e comandos explícitos para pausar, retomar e avançar intervalos permitidos.
2. O avanço automático deve estar vinculado à sessão ativa do jogo e ser interrompido no encerramento da sessão.
3. O salvamento deve registrar o último instante simulado processado. A reabertura restaura esse estado sem aplicar delta de tempo real.
4. O relógio deve continuar injetável em testes; nenhum módulo de domínio calcula consequências diretamente com o relógio do dispositivo.
5. Cartas e mundo 2D enviam os mesmos comandos à camada de aplicação e recebem projeções atualizadas do estado central.
6. O cenário top-down é uma projeção espacial do domínio; posições visuais não criam personagens ou locais duplicados.
7. O primeiro cenário deverá ser pequeno, com seleção por toque e elementos essenciais, sem exigir mapa amplo ou animações complexas.

### 23.2. Testes obrigatórios do relógio e das apresentações

- Pausar impede avanço automático e processamento de eventos futuros.
- Retomar permite que o relógio volte a avançar enquanto a sessão estiver ativa.
- Avançar 1h, 6h ou 1 dia processa os eventos na ordem definida e atualiza necessidades.
- Fechar e reabrir restaura exatamente o último estado salvo, sem progresso offline.
- A mesma ação iniciada por carta ou pelo cenário produz o mesmo resultado para estado e semente idênticos.
- O cenário 2D top-down e as cartas exibem o mesmo estado de personagem, local e relações.

**Estado:** decisões confirmadas e incorporadas à arquitetura. Não há implementação de código nesta etapa. Simulação offline permanece explicitamente fora do primeiro protótipo.


## 24. Escopo consolidado do primeiro protótipo

A referência funcional de escopo é `docs/atlas/ESCOPO_DO_PRIMEIRO_PROTOTIPO.md`. Ela consolida o recorte mínimo, as telas, os itens dentro/fora do escopo e os critérios de aceitação.

Requisitos arquiteturais centrais:

- uma simulação local e uma fonte de verdade;
- camada de aplicação compartilhada por carta e cena 2D top-down;
- IDs persistentes para personagem, responsável e local;
- relógio híbrido com pausa ao fechar o jogo e sem processamento offline nesta fase;
- persistência local íntegra e restauração sem avanço retroativo;
- testes de equivalência entre interfaces, relógio, cuidados, persistência e regressão da coleção de cartas.

A taxa de avanço automático, as regras detalhadas de necessidades/cuidados, a escala de necessidades, o calendário inicial e a representação espacial (grade ou livre) continuam como decisões de produto a fechar antes de implementar os comportamentos correspondentes.

**Estado:** escopo documentado para aprovação. Nenhum código foi implementado ou autorizado por esta atualização.

## 25. Parâmetros de produto aprovados para o protótipo

Os seguintes parâmetros foram aprovados em 10/12/2026 e passam a orientar os contratos de domínio, os casos de uso e os testes:

- **NeedValue:** inteiro de 0 a 100; 100 = plenamente satisfeita; 0 = crítica. A direção de variação e os limites devem ser validados pelo domínio.
- **Relógio automático:** fator inicial de 10 minutos simulados por minuto real, ativo somente com sessão aberta e relógio em execução. O relógio deve continuar injetável para testes determinísticos.
- **Necessidades do protótipo:** fome, sede, sono e higiene.
- **Ações de cuidado:** alimentar, oferecer água, dar banho, colocar para dormir e confortar. Cada ação deverá declarar duração simulada, requisitos de contexto/disponibilidade e efeitos por necessidade; os valores concretos serão especificados e cobertos por testes antes ou durante a implementação.
- **Espaço:** mapa em grade 2D top-down, com coordenadas inteiras e validação de ocupação/limites.
- **Fixture inicial:** bebê e responsável NPC como cenário técnico mínimo; não é regra global de criação de personagens.
- **Calendário:** mundo inicia no Dia 1 às 08:00; calendário e horários são simulados, não vinculados à data real do dispositivo.

A aparência artística detalhada permanece decisão de design visual. Estes parâmetros substituem as pendências correspondentes da seção 24 e do restante da arquitetura. A confirmação não autoriza implementação: é necessária autorização explícita separada.


## 26. Arquitetura executável da primeira fatia

A primeira implementação foi criada em atlas-simulador/, sem mover nem importar código dos jogos existentes.

### Escolha de implementação inicial

A proposta original recomendava TypeScript + Vite. Para a primeira fatia, foi adotado JavaScript moderno com ES Modules nativos, HTML e CSS estáticos, sem dependências de runtime ou bundler. Essa decisão reduz instalação, dependências e etapas de build no repositório estático e permite hospedar a pasta diretamente no GitHub Pages. A migração para TypeScript/Vite poderá ocorrer quando o tamanho do domínio ou a necessidade de empacotamento justificar o custo.

### Módulos criados

- src/domain.js: criação do mundo, entidades iniciais, necessidades, relógio simulado, conversão de tempo, cuidados, validações, idempotência e linha do tempo.
- src/persistence.js: IndexedDB com stores worlds e metadata; gravação do mundo e do ID ativo na mesma transação.
- src/main.js: composição da aplicação, seleção, navegação, renderização da cena, ficha, ações e relógio de sessão.
- styles.css e index.html: interface mobile-first.
- tests/domain.test.js: testes automatizados das regras centrais.
- scripts/build-check.js: validação de arquivos, referências da entrada e sintaxe JavaScript.
- .github/workflows/atlas-validation.yml: execução do build-check e dos testes em alterações da pasta do simulador.

### Limites conhecidos da primeira fatia

O teste automatizado atual cobre o domínio, não substitui teste real de navegador. A gravação IndexedDB, o ciclo de visibilidade/fechamento e o layout em dispositivos físicos ainda precisam de validação integrada. O build atual é uma verificação estática, não um bundle Vite.

**Estado:** código inicial criado e testes de domínio aprovados; validação ponta a ponta continua em andamento.


## 27. Movimentação, navegação e atividades — primeira fatia

`Character.position` permanece como coordenadas inteiras no `WorldLocation`. `moveCharacter` valida passo ortogonal de uma célula, limites, obstáculos decorativos, ocupação e idempotência por `processedCommandIds`.

A rotina autônoma inicial usa busca em largura (BFS) para encontrar uma célula livre adjacente ao bebê. Quando uma necessidade de Lia chega a 30 ou menos, Alex se aproxima passo a passo e, ao alcançar uma célula adjacente, atende à necessidade mais urgente. O cuidado autônomo respeita intervalo mínimo de 30 minutos simulados e gera evento de domínio.

`performActivity` centraliza descanso, preparo de alimento, arrumação e brincadeira. A brincadeira exige proximidade e altera a tranquilidade de Lia. A interface apenas envia comandos; não altera diretamente posição, necessidades ou histórico.

Limites: não há ainda animação contínua, agenda diária, múltiplos destinos, rotinas completas ou atividades interrompíveis. A evolução deverá preservar uma única fonte de verdade no domínio.


### Estado e efeitos das atividades

O protótipo registra `Character.energy`, `World.resources.foodServings` e `WorldLocation.cleanliness` como indicadores simples. Descanso, preparo de alimento e arrumação alteram esses valores; brincar altera `Character.calm` do bebê. Valores ausentes em salvamentos antigos recebem padrões de compatibilidade na leitura/aplicação da atividade. A interface apresenta os indicadores na ficha do responsável.

# Playstore

Repositório de jogos e experiências web.

## Projetos

- **ATLAS — Experiência híbrida:** o produto terá coleção de cartas e simulador de vida. No simulador, cartas serão uma interface de interação sincronizada com um mundo visual; não serão apenas itens decorativos.
- **ATLAS — Coleção de Cartas:** jogo web mobile já implementado em `cartas/index.html`. Continua preservado como experiência própria; qualquer integração futura com o simulador deverá usar contratos explícitos, sem acoplamento ou alteração automática do jogo atual.
- **Snake IO:** jogo de cobra em `snake-io/index.html`.
- **RPG:** protótipo em `rpg/index.html`.

---

# ATLAS — Simulador de Vida

## Visão do projeto

ATLAS será um simulador de vida humana com elementos de RPG, escolhas e consequências, sobrevivência, história, relacionamentos, família, economia e gerações.

O jogador começa uma vida como bebê. País, região, época, família, condições sociais e ambientais, acontecimentos e decisões influenciam sua trajetória. O objetivo maior é construir uma sociedade viva: milhares de histórias poderão acontecer ao redor do jogador, sem que o mundo dependa exclusivamente dele.

**Princípio central:** cada personagem terá uma trajetória própria. Pessoas em circunstâncias parecidas ainda poderão viver experiências e tomar decisões diferentes.

> **Estado real:** planejamento conceitual. A decisão de produto está confirmada: o simulador terá duas representações sincronizadas do mesmo estado — cartas interativas e mundo visual. Os sistemas descritos neste documento são objetivos e decisões de projeto; não devem ser considerados funcionalidades já implementadas. O código atual de `cartas/index.html` pertence à coleção existente e permanece preservado.

## O que já definimos

- Começar a vida como bebê e acompanhar o desenvolvimento até a velhice.
- Criar personagens com país, região/cidade, época e data de nascimento.
- Fazer época e localização influenciarem cultura, tecnologia, clima, serviços e oportunidades.
- Necessidades humanas: fome, sede, sono, higiene, saúde, felicidade, socialização e energia.
- **Cuidados compartilhados na infância:** responsáveis cuidam das necessidades básicas, e o jogador participa das decisões; a autonomia cresce com a idade.
- Fases de vida de referência: bebê, criança, adolescente, adulto e idoso.
- Escolhas com efeitos imediatos e consequências que podem surgir muito tempo depois.
- Família, amizades, relacionamentos, gravidez, nascimento, adoção, cuidados e gerações.
- Trabalho, estudos, profissões, dinheiro, despesas, moradia e patrimônio.
- Um álbum pessoal chamado **Minha Vida**, que registra acontecimentos importantes por cartas.
- Morte, registro da trajetória e legado; a continuação por descendentes ainda precisa de regras.
- O mundo deverá ter acontecimentos próprios e não existir apenas em função do jogador.
- O jogo inteiro deverá se inspirar em situações reais documentadas, com pesquisa, respeito à privacidade e representação contextualizada.

## Os cinco pilares da sociedade viva

Os pilares deverão funcionar conectados, formando um ciclo de vida e sociedade:

1. **Personalidade e comportamento:** temperamento, gostos, medos, sonhos, objetivos, valores, hábitos, qualidades, dificuldades e formas individuais de reagir.
2. **Memória e experiências:** lembranças relevantes do passado influenciam sentimentos, confiança, decisões e relações futuras. Memória psicológica é diferente do álbum Minha Vida.
3. **Biblioteca de acontecimentos reais:** situações inspiradas em pesquisas e experiências documentadas, catalogadas por idade, época, região, família e contexto social.
4. **Mundo independente:** personagens não jogadores têm rotinas, necessidades, relações, estudos, trabalhos, famílias e histórias próprias. O mundo mantém continuidade mesmo quando o jogador está ausente.
5. **Consequências e responsabilidades:** decisões afetam o personagem e outras pessoas, considerando idade, contexto, recursos, responsabilidades, instituições e efeitos de curto e longo prazo.

**Ciclo pretendido:** contexto social → situação plausível → percepção e personalidade → decisão → consequência → memória → novas relações e mudanças na sociedade → novos acontecimentos.

## Onde paramos

**Último marco confirmado antes da decisão híbrida:** commit `66377a49f5e4fa462de668c40e3c365e0a239c60` — `docs(atlas): atualizar continuidade da arquitetura técnica` (10/12/2026).

Nesse marco, os cinco pilares foram registrados e a visão de simular uma sociedade inteira foi confirmada. O trabalho realizado foi documental: nenhum dos cinco pilares foi implementado no código do jogo.

**Etapa atual:** visão híbrida, especificação funcional, arquitetura técnica, modelo de dados, casos de uso e proposta consolidada de escopo do primeiro protótipo documentados. Próxima atividade: revisar as decisões ainda abertas e aprovar explicitamente o escopo antes de qualquer implementação.

## Próximos passos — ordem de trabalho

A continuidade deve seguir esta sequência, atualizando este README e o documento de planejamento ao concluir cada etapa:

- [x] **1. Direção principal do produto:** simulador híbrido com cartas como interface e mundo visual sincronizado. Permanecem pendentes cenário inicial, dificuldade, legado, plataforma e limites de conteúdo.
- [x] **2. Arquitetura técnica:** documentar tecnologias propostas, separação do projeto, módulos, persistência, motor de simulação, testes, segurança e fases técnicas. Documento: `docs/atlas/ARQUITETURA_TECNICA.md`.
- [x] **3. Arquitetura da experiência híbrida + modelo de dados:** cartas interativas, mundo visual, sincronização, entidades, relações, invariantes, comandos, consultas e testes do protótipo documentados.
- [x] **4. Escopo documental do primeiro protótipo:** cenário mínimo, telas, funcionalidades, itens fora de escopo e critérios de aceitação registrados em `docs/atlas/ESCOPO_DO_PRIMEIRO_PROTOTIPO.md`. As decisões restantes estão listadas no próprio documento.
- [ ] **5. Autorização de implementação:** apresentar escopo, riscos e alterações previstas para aprovação específica do usuário.
- [ ] **6. Construção por fases:** implementar e validar uma fase de cada vez, preservando o ATLAS — Coleção de Cartas.

## Backlog — coisas que vamos colocar ou decidir depois

Estes itens representam conteúdo e sistemas ainda a implementar ou expandir. A especificação funcional está no documento principal, seção 25; a arquitetura técnica está em `docs/atlas/ARQUITETURA_TECNICA.md`. Nenhum item desta lista é funcionalidade já implementada.

### Sistemas de vida
- [ ] Desenvolvimento físico, cognitivo, emocional e social por idade.
- [ ] Educação, escola, aprendizagem, habilidades e escolhas profissionais.
- [ ] Saúde, doenças, acidentes, prevenção e acesso a cuidados.
- [ ] Trabalho, profissões, desemprego, renda, despesas, dívidas, poupança e patrimônio.
- [ ] Moradia, mudanças de cidade, transporte e condições ambientais.
- [ ] Amizades, namoro, casamento, separação, conflitos, reconciliação e vínculos.
- [ ] Gravidez, acompanhamento, nascimento, parentalidade e cuidados.
- [ ] Adoção, abandono, proteção e instituições responsáveis, com regras contextualizadas.
- [ ] Envelhecimento, morte, legado e possível continuidade por descendentes.

### Construção, progressão e economia
- [ ] **Construção e propriedade:** comprar/adquirir terrenos, construir a própria casa, escolher cômodos e materiais, mobiliar, reformar, ampliar e vender imóveis.
- [ ] **Construção de estruturas:** criar espaços para negócios e outras atividades, respeitando materiais, ferramentas, mão de obra, localização e regras do mundo.
- [ ] **Negócio próprio:** abrir e administrar empresas, escolher ramo, comprar estoque/equipamentos, produzir ou prestar serviços, definir preços, contratar funcionários, pagar despesas e obter lucro.
- [ ] **XP e níveis:** ganhar experiência por missões, trabalho, estudo, prática e projetos; desenvolver habilidades que influenciam as ações possíveis e a eficiência do personagem.
- [ ] **Habilidades especializadas:** construção, reparos, comércio, negociação, gestão, produção, tecnologia, comunicação e outras áreas a definir.
- [ ] **Dinheiro e recompensas:** receber pagamentos por missões, salários, trabalhos autônomos, vendas, serviços e lucros empresariais; usar o dinheiro em compras, moradia, materiais, ferramentas, serviços e patrimônio.
- [ ] **Marketplace entre jogadores:** anunciar, comprar e vender itens, materiais, produtos, serviços e, futuramente, imóveis; com histórico, transferência segura, taxas e proteção contra fraudes.
- [ ] Economia individual funcional com NPCs, mesmo sem jogadores online; marketplace entre jogadores como expansão multiplayer futura.
- [ ] Integração entre XP, habilidades, dinheiro, materiais, ferramentas, tempo, oferta, demanda e contexto histórico.

### Mundo e sociedade
- [ ] Países, regiões, cidades, culturas, idiomas e períodos históricos.
- [ ] História real e história alternativa — proposta ainda não confirmada.
- [ ] Política, leis, instituições, economia, saúde pública, educação, cultura e meio ambiente.
- [ ] Personagens não jogadores com rotinas, objetivos, relações e histórias autônomas.
- [ ] População em escala gradual, com níveis de simulação para equilibrar desempenho e profundidade.
- [ ] Continuidade do mundo enquanto o jogador estiver offline.
- [ ] Notícias, conversas, documentos e outras formas de descobrir acontecimentos ocorridos fora da presença do jogador.

### Álbum e progressão
- [ ] Álbum Minha Vida com cartas geradas somente para acontecimentos vividos.
- [ ] Conquistas, registros de trajetória, família, patrimônio e legado.
- [ ] Regras de herança e continuidade por descendentes.

### Recursos online futuros
- [ ] Modo individual plenamente funcional sem depender de outros jogadores.
- [ ] Integração multiplayer futura: jogadores poderão assumir personagens em famílias existentes.
- [ ] Entrada de jogadores como filhos, adotados ou responsáveis por crianças já existentes, sem gerar nascimentos artificiais apenas porque alguém entrou no jogo.
- [ ] Regras de consentimento, privacidade, inatividade, sincronização de tempo e proteção de menores antes de qualquer recurso multiplayer.

## Decisões ainda pendentes

Não assumir nenhuma destas opções sem discutir e registrar a decisão:

- [ ] História mundial: real, dinâmica ou híbrida com história alternativa.
- [ ] Dificuldade: tranquila, realista ou sobrevivência difícil.
- [ ] Após a morte: encerrar, continuar com descendente ou oferecer escolha.
- [ ] Escopo inicial de países, regiões e períodos históricos.
- [ ] Quantidade de personagens e nível de detalhe da simulação.
- [ ] Regras e balanceamento das necessidades, economia e probabilidades.
- [ ] Política de simulação offline em fases futuras, limites e tratamento de eventos durante ausência.
- [ ] Persistência, sincronização entre dispositivos e plataforma.
- [ ] Regras detalhadas para adoção, proteção, parentesco e multiplayer.

## Como retomar em qualquer conversa

1. Abrir este README e `docs/atlas/PLANEJAMENTO_SIMULADOR_DE_VIDA.md`.
2. Conferir os últimos commits da branch `main` e identificar a última etapa marcada como concluída.
3. Verificar alterações existentes antes de editar; preservar código, dados e funcionalidades.
4. Continuar pelo primeiro item não concluído em **Próximos passos**, respeitando decisões pendentes.
5. Não transformar sugestões em decisões sem confirmação do usuário.
6. Ao terminar uma etapa, atualizar os dois documentos: o planejamento guarda os detalhes; este README guarda o resumo, estado, próxima ação e backlog.
7. Registrar o que foi feito, o que foi testado, o que falta e o commit correspondente.
8. Não declarar uma funcionalidade implementada sem código e teste que comprovem seu funcionamento.

**Regra de escopo atual:** a autorização desta etapa é para atualizar a documentação de continuidade. A implementação do simulador deverá começar somente após planejamento técnico e autorização específica.

## Especificação integrada — lacunas convertidas em regras de projeto

A auditoria anterior foi aprofundada no documento principal, seção 25. Os grupos abaixo agora possuem finalidade, entradas, regras, saídas, dependências, critérios de aceitação e fase de entrega. Os detalhes numéricos e escolhas de produto continuam sujeitos a validação; isso é diferente de deixar um sistema sem planejamento.

### Sistemas especificados

1. **Personagem e vida:** identidade, desenvolvimento físico/cognitivo/emocional/social, necessidades, saúde e cuidados.
2. **Psicologia:** personalidade gradual, emoções temporárias, objetivos, hábitos, memória e comportamento contextual.
3. **Família e relações:** parentesco biológico, adoção, guarda, vínculos, gravidez, nascimento, proteção e responsabilidades.
4. **Tempo e mundo:** calendário central, mapa hierárquico, clima, época, localização, serviços e simulação offline.
5. **Eventos e missões:** biblioteca de situações reais, gatilhos, participantes, opções, resultados, consequências e recompensas com origem.
6. **Progressão:** XP geral, habilidades específicas, estudo, prática, requisitos, limites e proteção contra repetição abusiva.
7. **Inventário e produção:** itens rastreáveis, capacidade, desgaste, coleta, recursos, receitas, fabricação e armazenamento.
8. **Construção e moradia:** terrenos, propriedade, permissões, orçamento, materiais, mão de obra, etapas de obra, manutenção e imóveis.
9. **Economia:** contas, lançamentos, salários, custos, preços, oferta/demanda, inflação, impostos, dívidas e auditoria de transações.
10. **Trabalho e negócios:** educação, profissões, emprego, empresas, fornecedores, estoque, funcionários, clientes, vendas e lucro/prejuízo.
11. **Comércio:** lojas e NPCs funcionais no modo individual; marketplace entre jogadores somente em fase posterior.
12. **Instituições e leis:** contratos, licenças, propriedade, impostos, proteção e justiça contextualizados por época e região.
13. **Interface:** telas de vida, mapa, inventário, agenda, missões, relações, negócios e histórico, com explicação de requisitos e consequências.
14. **Persistência e segurança:** salvamento versionado, recuperação, sincronização, integridade, prevenção de duplicação e proteção de menores.

### Integração obrigatória

Exemplo: estudo e prática desenvolvem habilidades; habilidades permitem trabalhos; trabalho gera renda; renda paga moradia e alimentação; coleta e fabricação fornecem materiais; construção consome dinheiro, tempo e recursos; negócios contratam personagens, compram insumos e vendem produtos; eventos econômicos e familiares alteram necessidades, relações, memórias e oportunidades.

Nenhum módulo poderá criar dinheiro, itens, XP ou propriedades sem uma origem registrada. Todos usam o mesmo relógio, personagem e estado persistente.

### Ordem de entrega proposta

- **Fase 0:** validar decisões de produto e critérios técnicos.
- **Fase 1:** núcleo de uma vida, necessidades, cuidados por NPC, personalidade, eventos, memória e salvamento.
- **Fase 2:** família, relações, escola, habilidades, trabalho e missões.
- **Fase 3:** mapa limitado, inventário, recursos, fabricação, comércio com NPCs e moradia.
- **Fase 4:** construção e negócios completos.
- **Fase 5:** sociedade persistente, NPCs autônomos e simulação offline.
- **Fase 6:** envelhecimento, morte, gerações, legado e biblioteca ampliada.
- **Fase 7:** multiplayer e marketplace, depois de o modo individual estar estável e seguro.

### Critério de conclusão de cada módulo

Objetivo definido; dados e regras especificados; dependências mapeadas; entradas e saídas identificadas; critérios de aceitação escritos; testes de regras, persistência, integração, regressão e desempenho aprovados.

**Estado:** planejamento funcional ampliado. Nada nesta seção significa que o simulador foi implementado. O documento principal contém a especificação detalhada e os cenários de aceitação.

---

## Decisão de produto confirmada — experiência híbrida

O usuário confirmou em 10/12/2026 que o ATLAS terá os dois elementos: cartas como interface e um mundo visual. No simulador, ambos representam o mesmo mundo e o mesmo estado dos personagens. O jogador poderá consultar/acionar um personagem por sua carta ou encontrá-lo no ambiente visual; uma ação feita em uma representação deverá refletir na outra.

As cartas poderão representar personagens, locais, casas, objetos, profissões, habilidades, missões e acontecimentos, conforme regras futuras. O mundo visual permitirá observar locais, deslocamentos, rotinas e acontecimentos. As cartas não substituem o mundo, e o mundo não elimina a interface por cartas.

A coleção atual em `cartas/index.html` permanece preservada e independente nesta etapa. Não assumir que seus baralhos, cartas ou armazenamento serão automaticamente compartilhados com o simulador. Uma integração futura deverá ser especificada por contratos de dados e testes de não regressão.

## Decisões de produto confirmadas — relógio, controles e mundo visual

Em 10/12/2026, o usuário confirmou as decisões para o primeiro protótipo:

- **Relógio:** híbrido e controlável. O mundo poderá correr enquanto o jogo estiver aberto, com comandos para pausar, continuar e avançar manualmente 1 hora, 6 horas ou 1 dia.
- **Ao fechar o jogo:** a simulação ficará pausada no primeiro protótipo. O tempo offline não será processado nesta fase; uma política de continuidade offline poderá ser projetada posteriormente.
- **Controles:** cartas interativas e mundo visual serão duas formas equivalentes de consultar e executar ações na mesma simulação.
- **Visual:** mundo 2D visto de cima (top-down), priorizando leveza e usabilidade em celulares. Não implica pixel art ou estilo artístico específico.

Essas escolhas definem a experiência inicial, sem declarar funcionalidades implementadas. O modelo de dados, o relógio e os testes deverão respeitar essa política; a coleção existente em `cartas/index.html` permanece independente.

## Escopo consolidado do primeiro protótipo

Foi preparado `docs/atlas/ESCOPO_DO_PRIMEIRO_PROTOTIPO.md`, uma proposta para revisão e autorização. O documento delimita o cenário mínimo, as funcionalidades incluídas e excluídas, telas, arquitetura, critérios de aceitação e sete decisões ainda abertas. A proposta não autoriza implementação; a coleção `cartas/index.html` permanece protegida.

## Modelo de dados e casos de uso do protótipo

O modelo inicial define uma única fonte de verdade para o mundo. Cartas e mundo visual são projeções sincronizadas; as duas interfaces usam os mesmos casos de uso. O primeiro fluxo validará um bebê, um responsável NPC, necessidades, cuidados, relógio, eventos, memórias e salvamento. O documento também define IDs estáveis, invariantes, comandos idempotentes, casos de uso e testes de aceitação. Nenhum código foi implementado nesta etapa.

Documento: [Modelo de Dados e Casos de Uso](docs/atlas/MODELO_DE_DADOS_E_CASOS_DE_USO.md).

## Documentos principais de planejamento

- [`docs/atlas/PLANEJAMENTO_SIMULADOR_DE_VIDA.md`](docs/atlas/PLANEJAMENTO_SIMULADOR_DE_VIDA.md) — visão, regras funcionais, integração dos sistemas, testes de aceitação e fases de entrega.
- [`docs/atlas/ARQUITETURA_TECNICA.md`](docs/atlas/ARQUITETURA_TECNICA.md) — tecnologias recomendadas, estrutura de pastas, módulos, modelo de dados, persistência, motor de simulação, testes, segurança e plano técnico.
- [`docs/atlas/MODELO_DE_DADOS_E_CASOS_DE_USO.md`](docs/atlas/MODELO_DE_DADOS_E_CASOS_DE_USO.md) — entidades, invariantes, comandos, consultas e casos de uso.
- [`docs/atlas/ESCOPO_DO_PRIMEIRO_PROTOTIPO.md`](docs/atlas/ESCOPO_DO_PRIMEIRO_PROTOTIPO.md) — escopo proposto, telas, funcionalidades, exclusões, critérios de aceitação e decisões pendentes antes da autorização.

## ATLAS — Simulador de Vida (primeiro protótipo)

**Estado:** primeira fatia de implementação criada; validação funcional automatizada aprovada. A experiência continua em desenvolvimento.

- [Abrir o simulador no GitHub Pages](https://cysarnujon.github.io/Playstore/atlas-simulador/)
- [Ver os arquivos do simulador](atlas-simulador/)
- [Instruções para executar e testar](atlas-simulador/README.md)

A versão inicial inclui mundo residencial 2D em grade, personagens selecionáveis, ficha/cartas sincronizadas com a cena, quatro necessidades, cinco cuidados, relógio híbrido, avanço manual, linha do tempo e salvamento local por IndexedDB. Ações da carta e do mundo usam a mesma função de domínio.

A validação automatizada do primeiro recorte passou com 9 testes de domínio. Ainda faltam testes reais no navegador/celular, verificação manual do IndexedDB e revisão de experiência visual. A coleção de cartas existente permanece separada e não foi alterada.

---

# ATLAS — Coleção de Cartas

**Status:** primeira versão implementada em `cartas/index.html`. Este é o jogo de cartas existente, distinto do projeto de simulador de vida acima.

## Conceito

Álbum digital de cartas colecionáveis. O jogador escolhe primeiro um baralho na tela inicial e, somente depois, acessa suas cartas em uma galeria de cartas grandes. O foco é descobrir e completar coleções; não há batalhas.

## Baralhos implementados

1. **Signos do Zodíaco** — 12 cartas.
2. **Deuses Gregos** — 12 divindades.
3. **Deuses Egípcios** — 12 divindades.
4. **Deuses Nórdicos** — 12 divindades.
5. **Orixás** — 12 cartas.
6. **Anjos e Demônios** — 12 cartas.
7. **Feras Lendárias** — 12 criaturas fantásticas.

**Total inicial: 84 cartas.**

## Funcionalidades da primeira versão

- Tela inicial com sete baralhos ilustrados e indicadores de progresso.
- Cartas grandes em grade, adaptadas para celulares.
- Cartas não descobertas bloqueadas.
- Visualização ampliada com descrição, numeração, categoria e raridade.
- Pacotes surpresa com cinco cartas aleatórias.
- Cartas repetidas permitidas, com contador de quantidade.
- Progresso individual por baralho e geral.
- Salvamento automático no armazenamento local do navegador.
- Filtros para todas, descobertas e faltantes.
- Interface sem bibliotecas externas.

## Limites atuais

- Pacotes podem ser abertos livremente; não há moedas, compras ou limite.
- O progresso fica salvo no dispositivo/navegador; não há sincronização em nuvem ou conta.
- Símbolos e gradientes são ilustrações provisórias.
- Não há batalhas, trocas ou mercado.

## Melhorias futuras sugeridas

- Artes originais para as 84 cartas.
- Revisão de textos e referências históricas/culturais.
- Economia de pacotes, recompensas e probabilidades.
- Backup/exportação e sincronização opcional.
- Animações de abertura e efeitos por raridade.

Acesso: abrir `cartas/index.html` no navegador ou usar o GitHub Pages quando configurado.

---

## Outros jogos

- **Snake IO:** `snake-io/index.html`
- **RPG:** `rpg/index.html`

## Service worker

O arquivo `sw.js` inclui o jogo de cartas no cache offline.

## Decisões finais do primeiro protótipo

Em 10/12/2026, o usuário aprovou os sete padrões propostos para fechar as decisões funcionais do primeiro protótipo:

- Necessidades em escala de 0 a 100: 100 representa plenamente satisfeita; 0 representa estado crítico.
- Velocidade automática inicial: 1 minuto real equivale a 10 minutos simulados, somente enquanto a sessão estiver aberta e o relógio não estiver pausado.
- Necessidades iniciais: fome, sede, sono e higiene.
- Cuidados iniciais: alimentar, oferecer água, dar banho, colocar para dormir e confortar. Durações, efeitos numéricos e condições específicas serão parâmetros de implementação a detalhar e testar, sem alterar o conjunto de ações aprovado.
- Mapa em grade 2D top-down.
- Bebê e responsável NPC como cenário técnico de demonstração, sem obrigar que futuras partidas comecem na infância.
- Calendário começa no Dia 1 às 08:00; dias e horários avançam pelo relógio simulado.

Essas decisões substituem as pendências correspondentes listadas anteriormente nos documentos. A aparência artística detalhada continua aberta. A aprovação das configurações não autoriza, por si só, começar a programar: a implementação do simulador ainda depende de autorização explícita específica. A coleção `cartas/index.html` permanece independente e fora das alterações.


## ATLAS — estado atualizado em 10/12/2026

O protótipo executável está em `atlas-simulador/` e já inclui criação/restauração de mundo, casa top-down, personagens, necessidades, cuidados, relógio, linha do tempo e persistência local. A etapa mais recente adiciona movimentação por passos, atividades básicas do responsável e cuidado autônomo inicial do NPC quando uma necessidade do bebê fica crítica. A coleção `cartas/index.html` continua independente.

**Próxima etapa:** validar os novos comportamentos no GitHub Actions e no navegador; depois evoluir para rotinas por horário, destinos e interesses. A implementação ainda não representa uma simulação completa de personalidade ou agenda diária.

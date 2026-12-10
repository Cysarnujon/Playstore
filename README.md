# Playstore

Repositório de jogos e experiências web.

## Projetos

- **ATLAS — Simulador de Vida:** projeto em planejamento. A visão, decisões, estado atual, próxima etapa e backlog estão registrados abaixo e em `docs/atlas/PLANEJAMENTO_SIMULADOR_DE_VIDA.md`.
- **ATLAS — Coleção de Cartas:** jogo web mobile já implementado em `cartas/index.html`. É um projeto existente e distinto do simulador de vida.
- **Snake IO:** jogo de cobra em `snake-io/index.html`.
- **RPG:** protótipo em `rpg/index.html`.

---

# ATLAS — Simulador de Vida

## Visão do projeto

ATLAS será um simulador de vida humana com elementos de RPG, escolhas e consequências, sobrevivência, história, relacionamentos, família, economia e gerações.

O jogador começa uma vida como bebê. País, região, época, família, condições sociais e ambientais, acontecimentos e decisões influenciam sua trajetória. O objetivo maior é construir uma sociedade viva: milhares de histórias poderão acontecer ao redor do jogador, sem que o mundo dependa exclusivamente dele.

**Princípio central:** cada personagem terá uma trajetória própria. Pessoas em circunstâncias parecidas ainda poderão viver experiências e tomar decisões diferentes.

> **Estado real:** planejamento conceitual. Os sistemas descritos neste documento são objetivos e decisões de projeto; não devem ser considerados funcionalidades já implementadas. O código atual de `cartas/index.html` pertence ao jogo de coleção de cartas.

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

**Último marco confirmado:** commit `50dcb7ea6359f5df7356527924995e7bbf9dc7d2` — `docs(atlas): planejar arquitetura da sociedade viva` (10/12/2026).

Nesse marco, os cinco pilares foram registrados e a visão de simular uma sociedade inteira foi confirmada. O trabalho realizado foi documental: nenhum dos cinco pilares foi implementado no código do jogo.

**Etapa atual:** detalhar o modelo de personalidade e comportamento humano. Em seguida, detalhar memória e como ela se conecta à personalidade.

## Próximos passos — ordem de trabalho

A continuidade deve seguir esta sequência, atualizando este README e o documento de planejamento ao concluir cada etapa:

- [ ] **1. Personalidade:** definir dimensões, atributos, escalas, formação, influência da genética/criação/cultura/ambiente e mudanças ao longo da vida. Evitar personalidades rígidas ou deterministas.
- [ ] **2. Comportamento e decisões:** definir como personalidade, idade, necessidades e contexto influenciam reações, escolhas, hábitos e relacionamentos.
- [ ] **3. Memória:** definir quais eventos são lembrados, intensidade/relevância, lembranças compartilhadas, recuperação e influência sobre decisões futuras.
- [ ] **4. Biblioteca de acontecimentos reais:** definir categorias, formato dos registros, fontes confiáveis, critérios de validação, privacidade e limites para temas sensíveis.
- [ ] **5. Motor de eventos e consequências:** transformar situações em eventos com condições, participantes, resultados possíveis e efeitos persistentes.
- [ ] **6. Sociedade e simulação independente:** projetar população, rotinas, famílias, instituições, economia, gerações, continuidade temporal e simulação quando o jogador estiver offline.
- [ ] **7. Integração dos cinco pilares:** conectar personalidade, memória, biblioteca, sociedade e consequências em um ciclo coerente.
- [ ] **8. Arquitetura técnica:** definir modelo de dados, módulos, persistência, desempenho, testes e estratégia de implementação.
- [ ] **9. Protótipo vertical:** implementar uma pequena experiência completa e testável antes de ampliar a população e o mundo.
- [ ] **10. Expansão gradual:** acrescentar os módulos de vida, conteúdo e sistemas conforme os testes e a capacidade técnica.

## Backlog — coisas que vamos colocar ou decidir depois

Estas ideias fazem parte do escopo pretendido ou foram propostas, mas ainda não estão especificadas o suficiente para implementação. Não são funcionalidades prontas.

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

- [ ] Passagem do tempo: contínua, por turnos/eventos ou híbrida.
- [ ] História mundial: real, dinâmica ou híbrida com história alternativa.
- [ ] Controle: menus e escolhas, movimentação livre ou combinação.
- [ ] Dificuldade: tranquila, realista ou sobrevivência difícil.
- [ ] Após a morte: encerrar, continuar com descendente ou oferecer escolha.
- [ ] Escopo inicial de países, regiões e períodos históricos.
- [ ] Quantidade de personagens e nível de detalhe da simulação.
- [ ] Regras e balanceamento das necessidades, economia e probabilidades.
- [ ] Persistência, salvamento, sincronização e funcionamento offline.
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

## Auditoria de lacunas — sistemas que ainda precisam ser detalhados

Esta seção registra a auditoria de planejamento. As lacunas abaixo são trabalho futuro; não representam funcionalidades implementadas nem decisões finais.

### 1. Lacunas prioritárias

- [ ] **Progressão do personagem:** definir como ganhar XP, níveis, evolução, árvore de habilidades, requisitos para atividades e influência da idade, experiência e aprendizado.
- [ ] **Construção:** definir terrenos, propriedade, compra, construção por peças/projetos, materiais, ferramentas, mão de obra, reformas, ampliações, decoração e imóveis comerciais.
- [ ] **Economia completa:** definir entrada e saída de dinheiro, preços, oferta e procura, inflação, crises, impostos, contas, dívidas, empréstimos e equilíbrio das recompensas.
- [ ] **Missões:** projetar missões principais, secundárias, diárias e de longo prazo; trabalhos, contratos, objetivos gerados pela sociedade, recompensas em dinheiro/XP/itens e consequências.
- [ ] **Negócios:** detalhar produção, estoque, fornecedores, funcionários, clientes, concorrência, vendas, despesas, lucro e expansão.
- [ ] **Marketplace:** definir anúncios, pagamentos, entregas/transferências, negociação, avaliações, taxas, segurança, prevenção de fraudes e integração multiplayer.
- [ ] **Produção e recursos:** projetar coleta, extração, cultivo, criação, fabricação, transformação, armazenamento e comercialização de recursos.

### 2. Outros sistemas a projetar

- [ ] **Mapa e exploração:** mundo navegável, cidades, bairros, ruas, terrenos, pontos de interesse e deslocamento.
- [ ] **Inventário:** objetos, roupas, ferramentas, materiais, equipamentos e capacidade de armazenamento.
- [ ] **Fabricação:** receitas, matérias-primas, estações de trabalho, máquinas e requisitos de habilidade.
- [ ] **Educação:** escolas, cursos, formação, certificados e aprendizagem prática.
- [ ] **Profissões:** requisitos, especializações, carreira, promoções, desemprego e transição profissional.
- [ ] **Moradia:** aluguel, compra, contas, manutenção, mudanças e condições dos imóveis.
- [ ] **Transporte:** veículos, transporte público, combustível, manutenção e viagens.
- [ ] **Comércio com NPCs:** lojas, fornecedores, clientes, concorrência e preços dinâmicos.
- [ ] **Justiça e leis:** propriedade, contratos, impostos, licenças, infrações e instituições.
- [ ] **Interface:** telas, menus, mapa, inventário, construção, gestão de negócios e apresentação das informações.
- [ ] **Salvamento e sincronização:** persistência, recuperação de dados, sincronização e funcionamento offline.
- [ ] **Multiplayer:** contas, identidade dos personagens, interação, comércio, segurança e regras de convivência.

### 3. Integração obrigatória entre os sistemas

Os sistemas não devem funcionar como minijogos isolados. O objetivo é compartilhar recursos, regras e consequências.

Exemplo de cadeia integrada:
1. O personagem coleta recursos e materiais.
2. Ganha XP e desenvolve habilidades.
3. Produz materiais e ferramentas.
4. Constrói uma casa ou estabelecimento.
5. Abre um negócio e contrata funcionários.
6. Produz ou oferece serviços.
7. Vende para NPCs e, futuramente, para outros jogadores.
8. Reinveste o dinheiro e expande seu patrimônio.

A mesma economia deverá conectar jogadores e NPCs. O modo individual precisa funcionar sem depender de outros jogadores; o marketplace entre jogadores será uma expansão online futura.

### 4. Organização proposta dos grupos de desenvolvimento

Esta é uma proposta de organização para orientar o planejamento, não uma ordem técnica definitiva nem autorização de implementação.

1. **Vida e personagem:** nascimento, personalidade, memória, necessidades e relações.
2. **Progressão:** XP, níveis, habilidades e aprendizado.
3. **Mundo:** mapa, cidades, NPCs, tempo e sociedade.
4. **Atividades:** missões, trabalho, coleta e produção.
5. **Construção:** terrenos, casas, imóveis e estruturas.
6. **Economia:** dinheiro, negócios, comércio e mercado com NPCs.
7. **Multiplayer:** jogadores, marketplace e interação.
8. **Legado:** família, gerações, patrimônio e história pessoal.

### 5. Pontos de continuidade e controle do projeto

- [ ] Manter uma lista central de decisões pendentes, dependências e prioridades.
- [ ] Separar claramente ideias propostas, decisões confirmadas, planejamento concluído e funcionalidades implementadas.
- [ ] Atualizar o marco de continuidade a cada avanço, identificando separadamente o último marco conceitual, a última alteração documental e a última implementação testada.
- [ ] Registrar em cada etapa o que foi decidido, o que foi feito, como foi testado, o que falta e o commit correspondente.
- [ ] Não declarar qualquer sistema funcional sem código e testes que comprovem seu funcionamento.

**Estado desta auditoria:** lacunas identificadas e registradas para planejamento. Ainda não há implementação desses sistemas no simulador.

---

## Documento principal de planejamento

[`docs/atlas/PLANEJAMENTO_SIMULADOR_DE_VIDA.md`](docs/atlas/PLANEJAMENTO_SIMULADOR_DE_VIDA.md) — documento detalhado com as ideias, decisões, exemplos, regras propostas e questões ainda abertas. Atualizar esse arquivo quando novas decisões forem tomadas.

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

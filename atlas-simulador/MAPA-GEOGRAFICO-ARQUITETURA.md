> **Documento histórico/superado:** esta especificação descreve a proposta regional inicial de Joaçaba e Herval d’Oeste. O escopo atual foi ampliado para o planeta inteiro. Consulte [MAPA-MUNDIAL-ARQUITETURA.md](./MAPA-MUNDIAL-ARQUITETURA.md) para a arquitetura vigente.\n\n# ATLAS — Arquitetura do mapa geográfico regional 3D

**Status:** especificação aprovada para orientar a implementação  
**Área inicial:** Joaçaba e Herval d’Oeste, Santa Catarina, Brasil  
**Experiência visual:** mapa vetorial 3D, com relevo e edifícios extrudados  
**Modo de funcionamento:** regional, com pacote geográfico armazenável no dispositivo e simulação local  
**Regra de compatibilidade:** preservar os mundos salvos e os sistemas atuais do ATLAS.

## 1. Objetivo

Substituir progressivamente a cidade fictícia em grade (Vale do Sol, 18 × 12) por um território geográfico real de Joaçaba e Herval d’Oeste. O mapa deve ser navegável, selecionável e utilizável pela simulação de vida.

O mapa geográfico é a camada espacial. Personagens, famílias, empresas, rotinas, economia e acontecimentos pertencem à simulação e não devem depender da forma como o mapa é renderizado.

## 2. Decisões arquiteturais

1. **Dados-base:** OpenStreetMap (OSM), com atribuição visível e cumprimento da licença ODbL. Não copiar nem extrair em massa dados, imagens ou tiles do Google Maps.
2. **Renderização:** MapLibre GL JS para mapa vetorial, câmera inclinada, rotação, camadas e edifícios 3D.
3. **Distribuição regional:** pacote vetorial PMTiles para a área delimitada, acompanhado de metadados, versão, data de extração, licença e atribuição.
4. **Relevo:** camada de elevação compatível com MapLibre, somente após validar cobertura, licença e tamanho do conjunto de dados.
5. **Persistência do jogo:** manter IndexedDB e evoluir o esquema sem apagar nem invalidar salvamentos existentes.
6. **Modo regional/offline:** depois de baixar o pacote e os recursos necessários, abrir o mapa sem internet. O download deve ser explícito, mostrar tamanho estimado/progresso e verificar espaço disponível.
7. **Separação de responsabilidades:** geografia não será armazenada como se fosse estado de personagem. A simulação referenciará entidades geográficas por IDs estáveis.
8. **Integridade:** não apresentar dados estimados ou gerados pelo jogo como se fossem dados oficiais do OSM.

## 3. Escopo geográfico

A primeira cobertura deverá incluir a mancha urbana de Joaçaba e Herval d’Oeste e conexões viárias relevantes entre as duas cidades. A área final não será definida por coordenadas aproximadas deste documento: será delimitada durante o levantamento geográfico, considerando continuidade urbana, acessos, relevo e tamanho do pacote.

Camadas geográficas desejadas:
- vias e caminhos, com classificação e conectividade;
- edifícios e, quando disponível, número de pavimentos/altura;
- áreas residenciais, comerciais, industriais e públicas;
- rios, cursos d’água, pontes e áreas verdes;
- pontos de interesse (escolas, saúde, comércio, transporte, lazer);
- limites administrativos e bairros, quando houver fonte adequada;
- relevo e elevação, após validação da fonte.

A cobertura e a completude do OSM variam por local. Ausência de um edifício ou atributo não significa que ele não exista no mundo real.

## 4. Componentes do sistema

### 4.1 Motor de mapa
Responsável por inicializar MapLibre, carregar o estilo, configurar câmera, controles, fontes e camadas. Deve oferecer presets de câmera para visão regional, bairro e edifício.

### 4.2 Provedor de dados regionais
Responsável por selecionar a origem online ou o pacote local, verificar versão e integridade, informar disponibilidade offline e lidar com falhas sem bloquear o restante do jogo.

### 4.3 Camadas visuais
- base cartográfica e vias;
- edifícios 3D;
- terreno/relevo;
- água e vegetação;
- pontos de interesse;
- marcadores e personagens do ATLAS;
- seleção, destaque e painéis de contexto.

### 4.4 Catálogo geográfico
Camada normalizada do ATLAS para edifícios, vias, áreas e locais. Cada entidade deve ter ID estável, tipo, coordenadas/geometria, origem dos dados, data de atualização e atributos disponíveis.

### 4.5 Adaptador da simulação
Conecta os IDs geográficos aos sistemas existentes. Exemplos: residência de uma família, local de trabalho, escola, comércio ou destino de visita. Não deve alterar diretamente o motor de renderização.

### 4.6 Navegação e rotas
Grafo viário derivado dos dados de vias, com restrições de acesso e modos de deslocamento. A primeira entrega deve calcular rotas a pé em escala regional; outros meios entram depois. Rotas precisam respeitar pontes, barreiras, travessias e conectividade disponível nos dados.

### 4.7 Armazenamento
- IndexedDB: mundos, personagens, vínculos geográficos, preferências e metadados do pacote.
- Cache Storage/Service Worker: recursos estáticos e arquivos necessários ao modo offline, respeitando limites de armazenamento do navegador.
- PMTiles regional: pacote geográfico versionado. Evitar adicionar um arquivo regional grande diretamente ao histórico Git sem avaliação de tamanho e distribuição.

## 5. Estrutura de código proposta

A estrutura abaixo é alvo arquitetural; não representa arquivos já existentes.

```text
atlas-simulador/
  src/
    map/
      map-engine.js
      map-config.js
      map-style.js
      map-layers.js
      map-interactions.js
      map-camera.js
    geography/
      regional-provider.js
      feature-normalizer.js
      buildings.js
      roads.js
      places.js
      geo-identifiers.js
    routing/
      road-graph.js
      pedestrian-router.js
    simulation/
      location-adapter.js
      destination-service.js
      movement-controller.js
    storage/
      regional-package-store.js
      offline-manager.js
      migrations.js
    city.js                 # manter compatibilidade durante migração
    domain.js
    persistence.js
    main.js
  data/
    regional/
      joacaba-herval/
        manifest.json
        attribution.txt
        # pacote PMTiles distribuído separadamente
  tests/
    geography.test.js
    routing.test.js
    storage-migration.test.js
```

## 6. Modelo de dados e compatibilidade

A cidade fictícia atual possui posições de grade `x/y`, locais e bairros. O novo modelo deverá introduzir identificadores geográficos e coordenadas em longitude/latitude, sem converter silenciosamente coordenadas antigas em coordenadas reais.

Modelo conceitual mínimo:
- `GeoFeature`: `id`, `featureType`, `geometry`, `properties`, `source`, `sourceUpdatedAt`.
- `AtlasPlace`: `id`, `geoFeatureId`, `placeType`, `displayName`, `simulationData`.
- `CharacterLocation`: `characterId`, `placeId` ou `geoFeatureId`, `position`, `updatedAt`.
- `RegionalPackageManifest`: `regionId`, `version`, `bounds`, `createdAt`, `sourceAttribution`, `packageSize`, `checksum`, `resources`.

Migração:
1. manter leitura de `schemaVersion: 1`;
2. adicionar versão de esquema e migração explícita;
3. preservar o mundo existente e a cidade fictícia como cenário legado;
4. oferecer associação de residências e locais ao mapa real sem apagar os dados anteriores;
5. testar restauração de salvamentos antigos antes de ativar a nova cidade por padrão.

## 7. Plano de implementação e entregas

### Fase 0 — Auditoria e preparação
- inventariar arquivos, dependências, persistência, testes e workflows;
- documentar interfaces entre domínio, cidade, interface e salvamento;
- medir tamanho atual e definir estratégia de build/distribuição;
- registrar a arquitetura e critérios de aceitação.

**Saída:** especificação, inventário e plano de migração aprovados.

### Fase 1 — Levantamento e pacote geográfico
- delimitar a cobertura regional;
- avaliar qualidade OSM em Joaçaba e Herval d’Oeste;
- conferir edifícios, vias, rios, pontes e pontos de interesse;
- escolher fonte de elevação compatível;
- gerar um pacote PMTiles de teste e manifest com licença, atribuição e checksum.

**Saída:** pacote regional validado, sem integrar ainda à simulação.

### Fase 2 — Motor 3D isolado
- adicionar MapLibre e dependências de forma reproduzível;
- definir build que funcione no GitHub Pages e mantenha o caminho-base correto;
- carregar o mapa regional;
- configurar câmera 3D, zoom, rotação, terreno e extrusão de edifícios;
- adicionar fallback visual e mensagens de erro.

**Saída:** mapa regional navegável em uma tela experimental, sem substituir a cidade atual.

### Fase 3 — Interação geográfica
- selecionar edifícios e pontos de interesse;
- exibir atributos disponíveis e origem dos dados;
- destacar vias, áreas e bairros;
- normalizar IDs geográficos;
- permitir ao usuário marcar locais relevantes para o mundo.

**Saída:** mapa selecionável e catálogo geográfico consistente.

### Fase 4 — Integração com o mundo ATLAS
- associar casas e locais existentes a entidades geográficas;
- manter personagens, famílias, necessidades, relacionamentos e linha do tempo;
- adaptar destinos e locais sem quebrar salvamentos;
- criar interiores próprios do jogo, sem presumir que o OSM fornece plantas internas.

**Saída:** entidades do mundo vinculadas a locais reais.

### Fase 5 — Rotas e movimentação
- construir grafo de vias caminháveis;
- calcular rotas e distâncias;
- vincular deslocamento ao relógio do jogo;
- implementar estados: planejado, deslocando, no destino, concluído, interrompido;
- validar travessias, pontes e caminhos desconectados.

**Saída:** personagens conseguem viajar entre locais do mapa.

### Fase 6 — Offline regional
- baixar o pacote e recursos de estilo necessários;
- verificar espaço, integridade, versão e progresso;
- armazenar o pacote no dispositivo;
- fazer o motor usar a fonte local sem depender de tiles remotos;
- testar reinício do navegador e uso sem conexão;
- permitir atualização controlada sem apagar o mundo salvo.

**Saída:** região baixada utilizável sem internet.

### Fase 7 — Desempenho e publicação
- carregar dados por níveis de zoom;
- limitar animações e NPCs detalhados fora da área ativa;
- testar Android e desktop;
- validar acessibilidade, memória e consumo de armazenamento;
- executar build, testes, Actions e conferir GitHub Pages.

**Saída:** integração publicada e critérios de aceitação aprovados.

## 8. Critérios de aceitação

- O mapa mostra a geografia de Joaçaba e Herval d’Oeste, não uma grade fictícia.
- A câmera oferece navegação 3D com inclinação e rotação.
- Edifícios e pontos de interesse selecionáveis exibem dados e origem.
- O sistema distingue dados OSM, dados complementares e conteúdo criado pelo jogo.
- O mundo antigo continua abrindo após a migração.
- Personagens podem ter residência e destinos vinculados ao mapa.
- Rotas respeitam a rede viária disponível.
- Após baixar a região, o mapa e o mundo funcionam sem conexão.
- O pacote offline informa tamanho, versão, licença e integridade.
- Testes automatizados, build, GitHub Actions e publicação passam.

## 9. Riscos e decisões que exigem validação

- **Cobertura OSM:** confirmar a qualidade local antes de prometer edifícios completos.
- **Altura dos prédios:** quando ausente, usar extrusão visual estimada, identificada como estimativa.
- **Interiores:** serão construídos pelo ATLAS; não fazem parte automaticamente dos dados cartográficos.
- **Armazenamento:** medir o tamanho do pacote e verificar quotas reais do navegador antes de escolher a estratégia final.
- **Offline:** MapLibre, estilo, fontes, sprites, dados e demais recursos precisam estar disponíveis localmente; guardar apenas o PMTiles não basta.
- **GitHub Pages:** não usar o repositório como depósito de arquivos regionais grandes sem avaliar limites e impacto no clone/build.
- **Licença:** exibir atribuição OSM e preservar avisos e obrigações de dados derivados.

## 10. Ordem de execução imediata

1. Concluir auditoria dos módulos e workflows.
2. Fazer levantamento de cobertura e tamanho dos dados regionais.
3. Gerar pacote de teste pequeno para validar o fluxo PMTiles.
4. Criar uma tela experimental MapLibre 3D separada da cidade atual.
5. Validar Android e desktop.
6. Só então integrar e migrar a aba Cidade.

**Regra de entrega:** nenhuma fase será considerada concluída apenas porque o código foi escrito. É necessário validar comportamento, testes, build, Actions e publicação correspondente.

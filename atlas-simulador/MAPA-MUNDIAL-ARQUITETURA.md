# ATLAS — Arquitetura do mapa geográfico mundial

**Escopo aprovado:** planeta inteiro, sem limitar a Joaçaba, Santa Catarina ou ao Brasil.  
**Estado:** primeira visualização mundial integrada; distribuição própria, offline e integração com a simulação ainda são etapas futuras.

## 1. Objetivo

Oferecer um mapa navegável de todo o planeta, do nível mundial até o nível de rua e edifício onde os dados estiverem disponíveis. O jogador poderá explorar continentes, países, regiões, cidades, estradas, ruas, rios, pontes, áreas verdes, edifícios e pontos de interesse.

Joaçaba e Herval d’Oeste serão apenas dois lugares entre todos os lugares do mundo. O jogador poderá iniciar uma história em qualquer região coberta pelos dados.

## 2. Fonte geográfica e licença

- Dados cartográficos: OpenStreetMap (OSM).
- Atribuição visível: © OpenStreetMap contributors.
- Cumprir a licença ODbL, incluindo obrigações aplicáveis a bases derivadas.
- A cobertura não é uniforme: detalhes, nomes, edifícios, alturas e pontos de interesse dependem dos dados disponíveis em cada local.
- Não copiar tiles, imagens ou dados em massa do Google Maps.

## 3. Renderização e distribuição

### Visualização online
- MapLibre GL JS como motor vetorial.
- Estilo mundial servido pelo OpenFreeMap, baseado em dados OSM.
- Carregamento de tiles por área e nível de zoom: não baixar o planeta inteiro ao abrir o jogo.
- Busca global de lugares por serviço de geocodificação.
- Navegação com zoom, arrasto, rotação, inclinação e escala.

### Distribuição própria futura
- Avaliar geração de tiles vetoriais mundiais em PMTiles com Planetiler/OpenMapTiles.
- Hospedar os arquivos em armazenamento de objetos/CDN apropriado, fora do histórico Git e fora do pacote inicial do jogo.
- Versionar manifestos, datas de extração, checksums, fontes e atribuições.
- Não colocar o planet PBF bruto nem um pacote mundial gigante no GitHub Pages.
- Medir custos, tamanho, atualização, cache e desempenho antes de escolher hospedagem definitiva.

### Modo offline
- O mapa online mundial permanece disponível sem exigir download prévio do planeta.
- Downloads offline serão opcionais e por regiões escolhidas pelo jogador.
- Um pacote offline deve incluir tiles, estilo, fontes, sprites e demais recursos necessários; armazenar somente PMTiles não é suficiente.
- Informar tamanho, progresso, espaço disponível, versão, integridade e licença.
- Atualizar pacotes sem apagar mundos salvos.

## 4. Separação entre mapa e simulação

A geografia é uma camada espacial; personagens, famílias, empresas, rotinas, economia, relações e acontecimentos pertencem ao domínio da simulação.

- Cada local real usado pelo jogo deve ter ID geográfico estável, coordenadas e origem dos dados.
- Não posicionar locais fictícios antigos em coordenadas reais por aproximação.
- Não converter posições antigas x/y em longitude/latitude sem uma associação explícita.
- Personagens só aparecem no mapa mundial quando possuírem uma localização geográfica válida.
- O cenário Vale do Sol e os mundos antigos permanecem preservados até existir migração validada.
- Interiores e atividades internas continuam sendo conteúdo do ATLAS; OSM não fornece plantas internas completas.

## 5. Etapas

1. **Mapa mundial base (iniciado):** MapLibre, estilo global, navegação e busca de lugares.
2. **Camadas e inspeção:** validar nomes, ruas, edifícios, rios, pontes, áreas verdes e POIs em diferentes continentes e níveis de zoom.
3. **Catálogo geográfico:** normalizar entidades, IDs, atributos, fontes e datas.
4. **Seleção de locais:** permitir escolher edifícios e pontos de interesse para criar residências, escolas, empresas e destinos.
5. **Integração da simulação:** associar personagens e locais reais sem alterar os salvamentos antigos.
6. **Rotas globais:** rede viária, acessibilidade, pontes, barreiras e modos de deslocamento.
7. **Offline regional:** download seletivo e armazenamento local robusto.
8. **Desempenho e publicação:** testes em Android e desktop, limites de memória, cache, build, Actions e Pages.

## 6. Critérios de aceitação

- A visão inicial mostra o planeta, não apenas uma cidade ou região.
- É possível navegar entre continentes e países e ampliar até ruas/edifícios onde os dados existirem.
- A busca localiza lugares em diferentes países.
- A atribuição OSM fica visível.
- O jogo diferencia dados cartográficos reais, dados complementares e conteúdo fictício.
- Nenhuma coordenada inventada é apresentada como localização real.
- Mundos e salvamentos anteriores continuam abrindo.
- Falhas de internet não apagam nem corrompem a simulação.
- Downloads offline são opcionais, regionais e verificáveis.
- Testes, build, GitHub Actions e publicação passam antes de cada entrega.

## 7. Referências técnicas

- OpenStreetMap — https://www.openstreetmap.org/
- Copyright e ODbL — https://www.openstreetmap.org/copyright
- OpenFreeMap — https://openfreemap.org/
- MapLibre GL JS — https://maplibre.org/maplibre-gl-js/docs/
- PMTiles — https://pmtiles.io/
- Planetiler — https://github.com/onthegomap/planetiler
- Geofabrik extracts — https://download.geofabrik.de/

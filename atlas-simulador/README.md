# ATLAS — Simulador de Vida

Primeiro protótipo do simulador, separado da coleção de cartas em ../cartas/.

## Abrir

- GitHub Pages: https://cysarnujon.github.io/Playstore/atlas-simulador/
- Código: https://github.com/Cysarnujon/Playstore/tree/main/atlas-simulador

Se a publicação ainda estiver sendo atualizada, aguarde o workflow pages build and deployment terminar.

## Executar localmente

É necessário servir os arquivos por HTTP (não abrir index.html diretamente como file://, pois a aplicação usa ES Modules e IndexedDB).

Na raiz do repositório, execute:

    python -m http.server 8080

Depois abra http://localhost:8080/atlas-simulador/

## Testes

Requer Node.js 22 ou compatível. Dentro desta pasta:

    npm run check

O comando executa a verificação estática e os testes automatizados do domínio. Não instala dependências externas.

## Regras iniciais

- Dia 1 às 08:00.
- 1 minuto real = 10 minutos simulados enquanto a sessão está aberta e o relógio está ativo.
- Necessidades: fome, sede, sono e higiene (0–100; 100 = satisfeita).
- Cuidados: alimentar, oferecer água, dar banho, colocar para dormir e confortar.
- Ao ocultar/fechar a página, o relógio pausa. Ao restaurar, o mundo abre pausado.
- O salvamento é local ao navegador/dispositivo via IndexedDB; não há nuvem ou sincronização entre aparelhos.

Os efeitos e taxas são parâmetros iniciais de protótipo e poderão ser balanceados após testes.


## Estado atual — movimentação e atividades

A primeira etapa de movimentação e atividades foi integrada ao protótipo. O personagem selecionado pode caminhar um quadrado por vez; obstáculos, limites e ocupação são validados no domínio. Alex pode descansar, preparar alimento, arrumar a casa e brincar com Lia. Quando uma necessidade de Lia chega a 30 ou menos, Alex procura um caminho livre até ela e presta cuidado ao alcançar uma posição adjacente. Movimentos, atividades e cuidados autônomos geram eventos e são salvos no mundo.

**Limites:** ainda não há animação contínua, agenda diária ou rotinas completas para vários NPCs. Próxima etapa: horários, destinos, interesses e atividades com duração/progresso mais ricos.


As atividades agora têm efeitos visíveis: descansar recupera energia de Alex; preparar alimento acrescenta uma porção ao estoque; arrumar a casa aumenta a limpeza; brincar aumenta a tranquilidade de Lia. A ficha de Alex mostra energia, estoque de alimentos e limpeza. A linha do tempo usa títulos próprios para movimento, atividade e cuidado autônomo.


## Próximas evoluções confirmadas

### 1. Rotinas diárias inteligentes
- [ ] Personagens acordam, fazem refeições, descansam, estudam, trabalham, visitam lugares e conversam.
- [ ] Cada NPC escolhe atividades considerando horário, necessidades, personalidade, objetivos e relações.
- [ ] Criar agendas, destinos, interesses e atividades com estados (planejada, deslocando, executando, concluída ou interrompida).
- [ ] O mundo deve parecer vivo sem depender de comandos constantes do jogador.
- [ ] Integrar rotinas ao relógio, navegação, necessidades, relações e histórico, sem executar ações duplicadas.

### 2. Primeira cidade — Vale do Sol
A primeira cidade do ATLAS foi criada como cenário urbano inicial, com mapa próprio, bairros e locais selecionáveis:
- [x] Centro, bairros residenciais, comerciais, da saúde, ribeirinho e industrial.
- [x] Ruas, cruzamentos, rio, ponte, árvores, áreas verdes e parque.
- [x] Prefeitura, hospital, escola, creche, igreja, delegacia, bombeiros, banco, supermercado, posto de gasolina, biblioteca, farmácia, padaria, restaurante, lojas, oficina e centro esportivo.
- [x] Cada local possui descrição e uma representação inicial de seus ambientes internos.
- [ ] Conectar a cidade à movimentação real dos personagens e ao sistema de destinos.
- [ ] Permitir entrar/sair de edifícios e percorrer ruas e bairros.
- [ ] Dar funções reais aos estabelecimentos: consultas, escola, compras, trabalho, lazer, serviços públicos e encontros.
- [ ] Expandir casas, apartamentos, residências, praças, pontos de ônibus, transporte, indústrias e serviços conforme a simulação evoluir.

**Limite desta etapa:** mapa, bairros, pontos de interesse e interiores são uma primeira camada visual e explorável. Ainda não representam simulação funcional de serviços nem deslocamento de personagens pela cidade.

## Mapa geográfico mundial

A aba **Cidade** agora carrega uma visualização mundial baseada em OpenStreetMap, usando MapLibre GL JS e o estilo Liberty do OpenFreeMap. O mapa começa com o planeta inteiro e permite navegar, ampliar até ruas e edifícios onde houver dados e pesquisar lugares em diferentes países.

- O escopo é mundial: Joaçaba e Herval d’Oeste são apenas locais possíveis dentro do planeta.
- O mapa carrega dados pela internet conforme a área e o nível de zoom; não baixa o planeta inteiro no aparelho.
- A busca geográfica usa o serviço Photon.
- A cartografia informa © OpenStreetMap contributors; cobertura e detalhes variam por região.
- A integração de personagens com locais reais, rotas e downloads offline por região ainda será desenvolvida.
- Vale do Sol e os salvamentos antigos permanecem preservados.

A arquitetura e o plano de execução estão em [MAPA-MUNDIAL-ARQUITETURA.md](./MAPA-MUNDIAL-ARQUITETURA.md). A especificação regional anterior está preservada como histórico em [MAPA-GEOGRAFICO-ARQUITETURA.md](./MAPA-GEOGRAFICO-ARQUITETURA.md).


## Funcionamento offline

O ATLAS possui suporte offline progressivo por Service Worker:

- Na primeira abertura com internet, o navegador prepara um cache dos arquivos essenciais do aplicativo.
- Depois que esse preparo termina, a página pode ser aberta novamente sem conexão e a simulação continua usando os dados locais.
- Os mundos permanecem salvos no IndexedDB do navegador, com fallback em localStorage. A atualização do cache não apaga esses dados.
- O mapa mundial, os tiles cartográficos e a busca de lugares continuam dependendo da internet. O Service Worker não tenta baixar nem armazenar o planeta inteiro.
- Abra o ATLAS online ao menos uma vez e aguarde a indicação de conexão. O navegador precisa oferecer suporte a Service Workers e o site deve estar em HTTPS (GitHub Pages atende a esse requisito).

O cache é versionado como `atlas-app-shell-v1`. Ao mudar os arquivos essenciais em uma atualização futura, a versão deverá ser incrementada no `sw.js` para substituir o cache anterior.

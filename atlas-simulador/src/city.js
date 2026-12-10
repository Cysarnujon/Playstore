export const CITY = {
  name: "Vale do Sol",
  state: "Santa Catarina",
  description: "Uma cidade brasileira de porte médio, com centro comercial, bairros residenciais, serviços públicos e um rio que atravessa a região.",
  width: 18,
  height: 12,
  places: [
    {id:"prefeitura",name:"Prefeitura Municipal",kind:"Serviço público",icon:"🏛️",x:2,y:2,neighborhood:"Centro",description:"Sede da administração municipal, atendimento ao cidadão, protocolo e serviços públicos.",rooms:["Recepção","Protocolo","Gabinete do prefeito","Secretarias","Sala de reuniões","Arquivo municipal"]},
    {id:"hospital",name:"Hospital Municipal",kind:"Saúde",icon:"🏥",x:6,y:2,neighborhood:"Bairro da Saúde",description:"Atendimento de urgência, consultas, internação, exames e centro cirúrgico.",rooms:["Recepção","Pronto-socorro","Consultórios","Enfermaria","Centro cirúrgico","Farmácia hospitalar"]},
    {id:"escola-central",name:"Escola Municipal",kind:"Educação",icon:"🏫",x:10,y:2,neighborhood:"Bairro da Saúde",description:"Escola pública com salas de aula, biblioteca, secretaria e pátio.",rooms:["Secretaria","Sala de aula 1","Sala de aula 2","Biblioteca","Refeitório","Pátio"]},
    {id:"igreja-matriz",name:"Igreja Matriz",kind:"Religião e comunidade",icon:"⛪",x:14,y:2,neighborhood:"Centro",description:"Templo e espaço comunitário para celebrações e encontros.",rooms:["Nave principal","Altar","Sacristia","Sala comunitária","Pátio"]},
    {id:"delegacia",name:"Delegacia",kind:"Segurança pública",icon:"🚔",x:2,y:4,neighborhood:"Centro",description:"Atendimento policial, registro de ocorrências e investigação.",rooms:["Recepção","Atendimento","Sala de investigação","Arquivo","Área administrativa"]},
    {id:"banco",name:"Banco",kind:"Comércio e finanças",icon:"🏦",x:6,y:4,neighborhood:"Centro",description:"Serviços bancários, caixas, atendimento e operações financeiras.",rooms:["Autoatendimento","Recepção","Caixas","Gerência","Escritórios"]},
    {id:"mercado",name:"Supermercado",kind:"Comércio",icon:"🛒",x:10,y:4,neighborhood:"Bairro Comercial",description:"Mercado com alimentos, bebidas, produtos de limpeza e caixas.",rooms:["Entrada","Hortifruti","Mercearia","Açougue","Padaria","Caixas","Estoque"]},
    {id:"posto",name:"Posto de Gasolina",kind:"Transporte e serviços",icon:"⛽",x:15,y:4,neighborhood:"Bairro Comercial",description:"Abastecimento, loja de conveniência e serviços para veículos.",rooms:["Pista de abastecimento","Loja de conveniência","Caixa","Depósito","Banheiros"]},
    {id:"ponte",name:"Ponte Central",kind:"Infraestrutura",icon:"🌉",x:4,y:7,neighborhood:"Rio do Vale",description:"Ponte rodoviária e de pedestres que conecta os dois lados da cidade.",rooms:["Pista de veículos","Calçada de pedestres","Mirante do rio"]},
    {id:"parque",name:"Parque das Araucárias",kind:"Lazer e natureza",icon:"🌳",x:8,y:6,neighborhood:"Bairro Ribeirinho",description:"Parque público com árvores, gramados, trilhas, bancos e playground.",rooms:["Entrada do parque","Playground","Gramado central","Trilha das árvores","Lago ornamental","Quadra aberta"]},
    {id:"biblioteca",name:"Biblioteca Pública",kind:"Educação e cultura",icon:"📚",x:13,y:6,neighborhood:"Centro",description:"Biblioteca, sala de leitura, estudo e atividades culturais.",rooms:["Recepção","Acervo geral","Sala de leitura","Sala infantil","Sala de informática"]},
    {id:"rio",name:"Rio do Vale",kind:"Natureza",icon:"🌊",x:1,y:7,neighborhood:"Rio do Vale",description:"Rio que atravessa a cidade, com margens arborizadas e áreas de preservação.",rooms:["Margem norte","Caminho ribeirinho","Área de observação","Margem sul"]},
    {id:"bombeiros",name:"Corpo de Bombeiros",kind:"Emergência",icon:"🚒",x:2,y:9,neighborhood:"Bairro Residencial",description:"Base de resposta a incêndios, acidentes e salvamentos.",rooms:["Garagem","Central de atendimento","Vestiário","Sala de equipamentos","Administração"]},
    {id:"creche",name:"Creche Municipal",kind:"Educação infantil",icon:"🧸",x:6,y:9,neighborhood:"Bairro Residencial",description:"Educação infantil, acolhimento, alimentação e recreação de crianças pequenas.",rooms:["Recepção","Berçário","Sala de atividades","Refeitório","Área externa"]},
    {id:"farmacia",name:"Farmácia",kind:"Saúde e comércio",icon:"💊",x:10,y:9,neighborhood:"Bairro Comercial",description:"Medicamentos, higiene e atendimento farmacêutico.",rooms:["Balcão","Prateleiras","Consultório farmacêutico","Estoque"]},
    {id:"padaria",name:"Padaria Pão Quente",kind:"Comércio e alimentação",icon:"🥖",x:15,y:9,neighborhood:"Bairro Comercial",description:"Pães, bolos, café, lanches e produção de alimentos.",rooms:["Balcão","Mesas","Forno e produção","Cozinha","Estoque"]},
    {id:"restaurante",name:"Restaurante da Praça",kind:"Alimentação",icon:"🍽️",x:2,y:11,neighborhood:"Centro",description:"Restaurante com salão, cozinha e atendimento.",rooms:["Salão","Balcão","Cozinha","Despensa","Banheiros"]},
    {id:"loja",name:"Loja de Roupas",kind:"Comércio",icon:"👕",x:6,y:11,neighborhood:"Bairro Comercial",description:"Loja de roupas, calçados e acessórios.",rooms:["Vitrine","Salão de vendas","Provadores","Caixa","Estoque"]},
    {id:"oficina",name:"Oficina Mecânica",kind:"Serviços",icon:"🔧",x:10,y:11,neighborhood:"Bairro Industrial",description:"Manutenção e reparação de automóveis e motocicletas.",rooms:["Recepção","Boxes de serviço","Área de ferramentas","Estoque de peças","Escritório"]},
    {id:"quadra",name:"Centro Esportivo",kind:"Esporte e lazer",icon:"⚽",x:15,y:11,neighborhood:"Bairro Residencial",description:"Quadra, vestiários e espaço para atividades esportivas.",rooms:["Quadra poliesportiva","Arquibancada","Vestiário","Sala de atividades"]},
    {id:"casas",name:"Rua das Famílias",kind:"Residencial",icon:"🏠",x:0,y:11,neighborhood:"Bairro Residencial",description:"Trecho de rua com casas, calçadas, jardins e vizinhança.",rooms:["Casa térrea","Casa com quintal","Calçada","Jardim comunitário"]},
    {id:"apartamentos",name:"Residencial das Flores",kind:"Moradia",icon:"🏢",x:13,y:11,neighborhood:"Bairro Residencial",description:"Conjunto de apartamentos com áreas comuns e pequenos jardins.",rooms:["Portaria","Hall","Apartamento modelo","Salão comum","Garagem","Jardim"]},
    {id:"correios",name:"Agência dos Correios",kind:"Serviço público",icon:"📮",x:17,y:6,neighborhood:"Centro",description:"Envio e recebimento de correspondências e encomendas.",rooms:["Atendimento","Guichês","Triagem","Depósito"]},
    {id:"terminal",name:"Terminal de Ônibus",kind:"Transporte público",icon:"🚌",x:17,y:2,neighborhood:"Bairro Comercial",description:"Terminal urbano com plataformas, bilheteria e área de espera.",rooms:["Plataformas","Bilheteria","Sala de espera","Sanitários","Administração"]},
    {id:"praca",name:"Praça Central",kind:"Lazer e convivência",icon:"⛲",x:8,y:3,neighborhood:"Centro",description:"Praça pública com bancos, árvores, fonte e espaço para eventos.",rooms:["Coreto","Fonte","Jardins","Área de convivência","Parquinho"]}
  ],
  neighborhoods: [
    {name:"Centro",description:"Prefeitura, igreja, banco, biblioteca, restaurantes e serviços."},
    {name:"Bairro Residencial",description:"Casas, creche, bombeiros, praças de bairro e ruas tranquilas."},
    {name:"Bairro Comercial",description:"Supermercado, farmácia, padaria, lojas e posto de gasolina."},
    {name:"Bairro da Saúde",description:"Hospital, escola e serviços de atendimento à população."},
    {name:"Bairro Ribeirinho",description:"Parque, áreas verdes, trilhas e acesso ao rio."},
    {name:"Bairro Industrial",description:"Oficinas, pequenos galpões e serviços de manutenção."}
  ]
};

export function cityTileAt(x, y) {
  if (y === 7 || y === 8) return (x === 4 || x === 11) ? "bridge" : "river";
  if ((y === 5 || y === 10) || x === 0 || x === 17 || x === 4 || x === 11) return "road";
  if ((x >= 7 && x <= 9 && y >= 5 && y <= 7) || (x >= 12 && x <= 16 && y >= 5 && y <= 8)) return "park";
  if ((x + y * 3) % 13 === 0 || (x * 5 + y) % 19 === 0) return "tree";
  return "ground";
}

export function getCityPlace(placeId) {
  return CITY.places.find((place) => place.id === placeId) || null;
}

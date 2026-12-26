const EPI = [
  { d: 'Dengue', v: 'DENV-3', t: 'em circulação: 90 casos confirmados por sorotipo 3 entre 4/1 e 29/8/2026', f: 'SES-SE, boletim da SE 34/2026', u: 'https://saude.se.gov.br/wp-content/uploads/2026/08/Boletim-Arboviroses-SE-2026-34.pdf', id: 'dengue' },
  { d: 'Escorpião', v: '3.285', t: 'acidentes em 2026 (parcial, início de dezembro); serpentes: 205', f: 'SES-SE, via FAN F1', u: 'https://fanf1.com.br/2026/12/02/el-nino-aumenta-risco-de-acidentes-com-animais-peconhentos-em-sergipe/', id: 'escorpiao' },
  { d: 'Esquistossomose', v: '51 de 75', t: 'municípios com transmissão endêmica; mais de 31.700 casos de 2011 a 2021', f: 'SES-SE, via Conass', u: 'https://www.conass.org.br/?p=30991', id: 'esquistossomose' },
  { d: 'Tuberculose', v: '30,4', t: 'casos novos por 100 mil hab. em 2025 (698 casos). Aracaju: 40,7. Brasil: 39,7', f: 'MS, boletim de mar. 2026', u: FONTES.tb.u, id: 'tuberculose' },
  { d: 'Hanseníase', v: '14,0', t: 'casos novos por 100 mil hab. em 2024 (321 casos). Brasil: 10,4', f: 'MS, tabela 2010 a 2024', u: 'https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/h/hanseniase/situacao-epidemiologica/dados-epidemiologicos/taxa-de-deteccao-geral-de-hanseniase-por-100-000-habitantes-segundo-unidades-da-federacao-regioes-e-brasil-2010-a-2024', id: 'hanseniase' },
  { d: 'Leishmaniose visceral', v: '42', t: 'casos de 2025 a julho de 2026, com 1 óbito', f: 'SES-SE, jul. 2026 (consultado em resumo de busca)', u: 'https://saude.se.gov.br/semana-nacional-de-controle-e-combate-a-leishmaniose-reforca-prevencao-e-vigilancia-da-doenca/', id: 'calazar' },
  { d: 'Sífilis', v: '1.866', t: 'casos de sífilis congênita em cinco anos; 5.299 em gestantes e 9.181 adquiridas', f: 'SES-SE, via Conass', u: 'https://www.conass.org.br/?p=52167', id: 'sifilis' }
];
// Lista do Ministério da Saúde. Todos: botrópico, crotálico, elapídico, escorpiônico, fonêutrico, loxoscélico e lonômico. Só o HUSE lista também o laquético.
const SOROS = [
  ['Aracaju', 'HUSE (Gov. João Alves Filho) · também laquético', 'Av. Tancredo Neves, s/n, Capucho', '(79) 3216-2600'],
  ['Aracaju', 'Pronto Socorro Nestor Piva', 'Av. Maranhão, s/n, 18 do Forte', '(79) 3212-0401'],
  ['Aracaju', 'Hosp. Municipal Zona Sul Fernando Franco', 'Av. Tarcísio Daniel, Farolândia', '(79) 3248-1205'],
  ['Canindé do São Francisco', 'Hosp. Haydée Carvalho Leite Santos', 'Rua Haydée de Carvalho, s/n, Centro', '(79) 3346-1950'],
  ['Estância', 'Hosp. Amparo de Maria', 'Rua Dr. Jessé Fontes, 197, Centro', '(79) 3522-1314'],
  ['Itabaiana', 'Hosp. Dr. Pedro Garcia Moreno', 'Av. 13 de Junho, 776, Centro', '(79) 2431-1430'],
  ['Itabaianinha', 'Hosp. São Luís Gonzaga', 'Praça Orlando Ferreira Alves, 101', '(79) 3544-1222'],
  ['Lagarto', 'Hosp. Universitário Mons. João Batista de Carvalho Daltro', 'Av. Gov. Marcelo Déda, 13, Centro', '(79) 3632-2000'],
  ['Neópolis', 'Hospital de Neópolis', 'Av. José Odin Ribeiro, 791, Centro', '(79) 3344-1239'],
  ['Nossa Senhora da Glória', 'Hosp. Regional Gov. João Alves Filho', 'Av. 26 de Setembro, 121, Silos', '(79) 3411-1335'],
  ['Nossa Senhora do Socorro', 'Pronto Atendimento 24h Fernando Franco', 'BR-235, s/n, Parque dos Faróis', '(79) 3254-8074'],
  ['Poço Redondo', 'Hosp. Municipal Zumira Soares', 'Rua Alto de Gado Manso, s/n', '(79) 3337-1308'],
  ['Poço Verde', 'Clínica de Saúde da Família João Antônio de Abreu', 'Rua Gabriel Benevindes do Rosário, s/n', '(79) 3549-1717'],
  ['Porto da Folha', 'Hosp. Dr. Francisco Rollemberg', 'Praça Antônio Pinto de Rezende, 226', '(79) 3349-1296'],
  ['Propriá', 'Hosp. Regional de Propriá', 'Rua Elmiro Costa, s/n, Fernandes', '(79) 3322-1902'],
  ['Riachão do Dantas', 'Unidade Mista Dona Caçula', 'Av. Dr. Luiz Garcia, 500, Centro', '(79) 3643-1132'],
  ['Simão Dias', 'UPA 24h Pedro Valadares', 'Rua Júlio Manoel Oliveira, s/n, Centro', '(79) 3611-1321']
];

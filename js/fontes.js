// Fontes citadas. "lido: 1" = documento aberto e lido na elaboração do site (doses copiadas dele).
const FONTES = {
  dengue: { lido: 1, t: 'MS. Fluxograma do manejo clínico da dengue + Dengue: diagnóstico e manejo clínico (adulto e criança)', u: 'https://www.gov.br/saude/pt-br/composicao/svsa/coes/arboviroses/publicacoes/fluxograma-do-manejo-clinico-da-dengue.pdf' },
  chik: { lido: 1, t: 'MS. Chikungunya: fluxogramas de classificação e de manejo musculoesquelético no adulto', u: 'https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/c/chikungunya/publicacoes/fluxograma-2-a3.pdf' },
  gvs: { lido: 1, t: 'MS. Guia de Vigilância em Saúde, 6ª ed., vols. 2 e 3', u: 'https://www.gov.br/saude/pt-br/centrais-de-conteudo/publicacoes/svsa/vigilancia/guia-de-vigilancia-em-saude-volume-3-6a-edicao' },
  ofid: { lido: 1, t: 'MS/Conitec. PCDT resumido dos Acidentes Ofídicos (Portaria nº 83, de 7/10/2025)', u: 'https://www.gov.br/conitec/pt-br/midias/protocolos/2026/pcdt-resumido/pcdt-resumido-acidentes-ofidicos' },
  pec: { lido: 1, t: 'Fiocruz/IFF. Acidentes com animais peçonhentos em crianças', u: 'https://portaldeboaspraticas.iff.fiocruz.br/wp-content/uploads/2026/10/ACIDENTES_ANIMAIS_PECONHENTOS_CRIANCA.pdf' },
  ist: { lido: 1, t: 'MS. PCDT para Atenção Integral às Pessoas com IST (2022)', u: 'https://www.gov.br/aids/pt-br/central-de-conteudo/pcdts/2022/ist/pcdt-ist-2022_isbn-1.pdf' },
  diar: { lido: 1, t: 'Fiocruz/IFF. AIDPI e diarreia na infância (planos A, B e C do MS)', u: 'https://portaldeboaspraticas.iff.fiocruz.br/wp-content/uploads/2026/08/AIDPI_e_Diarreia_na_Infancia_leve.pdf' },
  has: { lido: 1, t: 'SBC/SBH/SBN. Diretriz Brasileira de Hipertensão Arterial 2025', u: 'https://abccardiol.org/article/diretriz-brasileira-de-hipertensao-arterial-2025/' },
  cad: { lido: 1, t: 'SBD. Diagnóstico e tratamento da cetoacidose diabética', u: 'https://diretriz.diabetes.org.br/diagnostico-e-tratamento-da-cetoacidose-diabetica/' },
  rename: { lido: 1, t: 'MS. RENAME 2024 (apresentações disponíveis no SUS)', u: 'https://www.gov.br/conitec/pt-br/midias/pdf/2026-2/relacao_nacional_medicamentos_2024.pdf' },
  tb: { lido: 1, t: 'MS. Boletim Epidemiológico de Tuberculose, número especial, mar. 2026', u: 'https://www.gov.br/saude/pt-br/centrais-de-conteudo/publicacoes/boletins/epidemiologicos/especiais/2026/boletim-epidemiologico-de-tuberculose-numero-especial-mar-2026.pdf' },
  ssc: { t: 'Surviving Sepsis Campaign 2026 (consultada em resumos da SCCM)', u: 'https://www.sccm.org/clinical-resources/guidelines/guidelines/surviving-sepsis-campaign-international-guidelines-for-management-of-sepsis-and-septic-shock-2026' },
  gina: { t: 'GINA: Global Strategy for Asthma Management', u: 'https://ginasthma.org' },
  gold: { t: 'GOLD: relatório de DPOC', u: 'https://goldcopd.org' },
  acls: { t: 'AHA: ACLS e PALS', u: 'https://cpr.heart.org' },
  sbp: { t: 'Sociedade Brasileira de Pediatria: documentos científicos', u: 'https://www.sbp.com.br' },
  sbc: { t: 'Sociedade Brasileira de Cardiologia: diretrizes de SCA, IC, dislipidemia e febre reumática', u: 'https://www.portal.cardiol.br' },
  sbd: { t: 'Sociedade Brasileira de Diabetes: diretriz', u: 'https://diretriz.diabetes.org.br' },
  sbpt: { t: 'SBPT: recomendações para pneumonia adquirida na comunidade (2018)', u: 'https://sbpt.org.br' },
  cab: { t: 'MS. Cadernos de Atenção Básica (nº 28: demanda espontânea, vol. II)', u: 'https://bvsms.saude.gov.br' },
  bula: { t: 'Bulas profissionais (Bulário Eletrônico da Anvisa)', u: 'https://consultas.anvisa.gov.br/#/bulario/' }
};

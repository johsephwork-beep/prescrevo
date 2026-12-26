# Prescrevo

Prescrições padrão para pronto-socorro e UBS, com foco em Sergipe: dose por peso e idade, preparo e texto da receita.

Site estático, sem etapa de build. Para abrir: `npx serve .` Para testar as doses: `node --test test/doses.test.js`.

| Arquivo | Conteúdo |
|---|---|
| `js/dados.js` | Doenças, alertas, medicamentos e doses (é aqui que se corrige conduta) |
| `js/calculo.js` | Motor de cálculo, bloqueios de segurança e infusões |
| `js/fontes.js` | Referências; `lido: 1` marca documento lido na elaboração. Em `dados.js`, `nv` diz o que ainda não foi conferido em cada doença |
| `js/sergipe.js` | Epidemiologia e hospitais com soro |

**Aviso:** apoio à decisão para médicos, elaborado com IA. Requer revisão médica. Não substitui bula, protocolo local nem julgamento clínico.

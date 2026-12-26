/* Base clínica do PRESCREVO.
   I(nome, apresentação, via, opções). Opções:
   a: posologia do adulto (texto)            k: dose por kg por administração (ou por dia, se dia>0)
   dia: nº de tomadas em que k (mg/kg/dia) é dividido    mx: máximo por administração
   u: unidade (padrão mg)                    c: concentração por mL    gt: gotas por mL
   f: frequência   fp: frequência em criança  dur: duração   se: condição de uso
   dil: preparo    obs: observação            fx: faixas de peso [[até kg, texto]]
   kg: 1 = calcula por peso também no adulto  w: 'A' só adulto / 'P' só criança
   mi: idade mínima em meses                  g: 1 contraindicado na gestação / 2 cautela
   al: 'pen' | 'aine' | 'dip' | 'sulfa' (alergia)   alt: 1 = alternativa, vem desmarcada
   Por doença: fo = fontes; nv = o que ainda não foi conferido em documento lido */
const I = (n, ap, via, o = {}) => ({ n, ap, via, ...o });

/* ---- itens reutilizados ---- */
const dip = (o = {}) => I('Dipirona', '500 mg/mL, solução oral (gotas)', 'VO', { aA: 'comprimido de 500 mg ou gotas de 500 mg/mL', a: '1 g (40 gotas = 2 mL, ou 2 comprimidos de 500 mg)', k: 15, mx: 1000, c: 500, gt: 20, f: 'de 6/6 h', se: 'se dor ou febre', mi: 3, g: 2, al: 'dip', ...o });
const par = (o = {}) => I('Paracetamol', '200 mg/mL, solução oral (gotas)', 'VO', { aA: 'comprimido de 500 ou 750 mg', a: '750 mg (1 comprimido de 750 mg)', k: 15, mx: 750, c: 200, f: 'de 6/6 h', se: 'se dor ou febre', obs: 'Máximo de 4 g/dia no adulto (2 a 3 g se hepatopatia ou etilismo) e 75 mg/kg/dia na criança. O nº de gotas por mL varia com a marca: confira o rótulo.', ...o });
const ibu = (o = {}) => I('Ibuprofeno', '50 mg/mL, suspensão oral (gotas)', 'VO', { aA: 'comprimido de 600 mg', a: '600 mg (1 comprimido)', k: 10, mx: 400, c: 50, f: 'de 8/8 h', se: 'após alimentação, se dor', dur: 'por 3 a 5 dias', mi: 6, g: 1, al: 'aine', obs: 'Não usar se houver suspeita de dengue, desidratação, doença renal ou úlcera.', ...o });
const dipIV = (o = {}) => I('Dipirona', '500 mg/mL, ampola de 2 mL (1 g)', 'IV lento', { a: '1 g (2 mL)', k: 15, mx: 1000, c: 500, f: 'até de 6/6 h', dil: 'Adulto: 2 mL + 18 mL de água destilada ou SF 0,9%, em 3 a 5 min. Criança: diluir a dose em 10 a 20 mL de SF 0,9%.', mi: 12, g: 2, al: 'dip', ...o });
const ond = (o = {}) => I('Ondansetrona', 'comprimido orodispersível de 4 e 8 mg', 'VO', { a: '8 mg', fx: [[8, 'usar a forma injetável, 0,15 mg/kg'], [15, '2 mg (½ comprimido de 4 mg)'], [30, '4 mg (1 comprimido)'], [999, '8 mg (1 comprimido)']], f: 'de 8/8 h', fp: 'em dose única', se: 'se vômitos', mi: 6, g: 2, ...o });
const ondIV = (o = {}) => I('Ondansetrona', '2 mg/mL, ampola de 2 mL (4 mg) ou 4 mL (8 mg)', 'IV lento', { a: '8 mg (4 mL)', k: .15, mx: 8, c: 2, f: 'até de 8/8 h', dil: 'Diluir em 20 a 50 mL de SF 0,9%, em 5 a 15 min.', mi: 6, g: 2, obs: 'Prolonga o QT.', ...o });
const meto = (o = {}) => I('Metoclopramida', '5 mg/mL, ampola de 2 mL (10 mg)', 'IV lento', { w: 'A', a: '10 mg (2 mL)', f: 'até de 8/8 h', dil: '2 mL + 18 mL de SF 0,9%, em pelo menos 3 min.', obs: 'Risco de acatisia e distonia, sobretudo em jovens.', ...o });
const cetoIV = (o = {}) => I('Cetoprofeno', 'pó liofilizado 100 mg (uso IV)', 'IV', { w: 'A', a: '100 mg', f: 'até de 12/12 h', dil: 'Diluir em 100 mL de SF 0,9%, correr em 20 min.', g: 1, al: 'aine', obs: 'Evitar se ClCr < 30, úlcera, IC ou suspeita de dengue.', ...o });
const tram = (o = {}) => I('Tramadol', '50 mg/mL, ampola de 2 mL (100 mg)', 'IV', { w: 'A', a: '100 mg (2 mL)', f: 'até de 6/6 h', se: 'se dor refratária', dil: '2 mL + 100 mL de SF 0,9%, em 20 a 30 min.', g: 2, obs: 'Associar antiemético. Evitar em epilepsia e com ISRS.', ...o });
const morf = (o = {}) => I('Morfina', '10 mg/mL, ampola de 1 mL', 'IV lento', { a: '2 a 4 mg (2 a 4 mL da solução)', k: .1, mx: 4, c: 1, f: 'a cada 10 a 15 min, até alívio', dil: '1 mL (10 mg) + 9 mL de água destilada = 1 mg/mL.', g: 2, obs: 'Monitorizar SpO₂. Antídoto: naloxona. Em lactentes < 6 meses, reduzir a dose à metade.', ...o });
const amox = (o = {}) => I('Amoxicilina', '250 mg/5 mL, suspensão oral', 'VO', { aA: 'cápsula de 500 mg', a: '500 mg (1 cápsula)', k: 50, dia: 3, mx: 500, c: 50, f: 'de 8/8 h', al: 'pen', ...o });
const clav = (o = {}) => I('Amoxicilina + clavulanato', '250 mg + 62,5 mg/5 mL, suspensão oral', 'VO', { aA: 'comprimido de 500 mg + 125 mg', a: '1 comprimido', k: 50, dia: 3, mx: 500, c: 50, f: 'de 8/8 h', al: 'pen', ...o });
const azi = (o = {}) => I('Azitromicina', '200 mg/5 mL, suspensão oral', 'VO', { aA: 'comprimido de 500 mg', a: '500 mg (1 comprimido)', k: 10, mx: 500, c: 40, f: '1x/dia', dur: 'por 5 dias', ...o });
const cefa = (o = {}) => I('Cefalexina', '250 mg/5 mL, suspensão oral', 'VO', { aA: 'comprimido ou cápsula de 500 mg', a: '500 mg (1 comprimido)', k: 50, dia: 4, mx: 500, c: 50, f: 'de 6/6 h', dur: 'por 7 dias', al: 'cef', ...o });
const ceft = (o = {}) => I('Ceftriaxona', 'pó, frasco de 1 g', 'IV', { a: '1 g', k: 50, mx: 1000, c: 100, f: '1x/dia', dil: 'Reconstituir 1 g em 10 mL de água destilada (100 mg/mL). Rediluir em 100 mL de SF 0,9% (criança: 50 mL) e correr em 30 min. IM: 1 g + 3,5 mL de lidocaína 1% sem vasoconstritor.', al: 'cef', obs: 'Não misturar com cálcio nem Ringer. Evitar em recém-nascido com icterícia.', ...o });
const pred = (o = {}) => I('Prednisolona', '3 mg/mL, solução oral', 'VO', { nA: 'Prednisona', aA: 'comprimido de 20 mg', a: '40 mg (2 comprimidos)', k: 1, mx: 40, c: 3, f: '1x/dia, pela manhã', dur: 'por 5 dias', ...o });
const lora = (o = {}) => I('Loratadina', '1 mg/mL, xarope', 'VO', { aA: 'comprimido de 10 mg', a: '10 mg (1 comprimido)', fx: [[30, '5 mg (5 mL)'], [999, '10 mg (10 mL ou 1 comprimido)']], f: '1x/dia', dur: 'por 5 a 7 dias', mi: 24, ...o });
const sf = o => I('Soro fisiológico 0,9%', 'frasco de 500 mL', 'IV', o);
const lavNasal = I('Lavagem nasal com SF 0,9%', 'frasco ou seringa', 'nasal', { a: '10 a 20 mL em cada narina', p: '3 a 5 mL em cada narina (lactente: 1 a 3 mL)', f: '4 a 6x/dia' });

/* volume por kg, com máximo opcional */
const V = (p, mk, max) => { const s = `${fmt(mk)} mL/kg`; if (!p.peso) return s; let v = p.peso * mk, c = ''; if (max && v > max) { v = max; c = ', máximo'; } return `${s} = ${fmtVol(v)}${c}`; };

/* hidratação oral diária da dengue, em mL (criança: < 13 anos, regra do MS) */
const volDengue = p => p.peso * ((p.meses != null ? p.meses < 156 : p.ped) ? p.peso <= 10 ? 130 : p.peso <= 20 ? 100 : 80 : 60);

const COND = [
/* ================= EMERGÊNCIA ================= */
{ id: 'pcr', n: 'Parada cardiorrespiratória', cid: 'I46.9', s: ['PS'], cat: 'Emergência', busca: 'pcr rcp fv tv assistolia aesp',
  al: ['RCP de alta qualidade: 100 a 120/min, 5 a 6 cm no adulto; trocar o compressor a cada 2 min.', 'FV/TV sem pulso: desfibrilar 200 J bifásico (criança: 2 J/kg, depois 4 J/kg).', 'Procurar causas: 5H e 5T.'],
  rx: [{ t: 'Medicações da RCP', i: [
    I('Epinefrina', '1 mg/mL, ampola de 1 mL', 'IV/IO', { a: '1 mg (1 ampola) + flush de 20 mL de SF 0,9%', k: .01, mx: 1, c: .1, f: 'a cada 3 a 5 min', dil: 'Adulto: sem diluir. Criança: 1 mL + 9 mL de SF 0,9% = 0,1 mg/mL (0,1 mL/kg).' }),
    I('Amiodarona', '50 mg/mL, ampola de 3 mL (150 mg)', 'IV/IO', { a: '300 mg (2 ampolas) em bolus; 2ª dose de 150 mg', k: 5, mx: 300, c: 50, f: 'após o 3º choque', se: 'se FV/TV sem pulso refratária', dil: 'Bolus na PCR, seguido de flush de 20 mL.' }),
    I('Bicarbonato de sódio', '8,4% (1 mEq/mL)', 'IV', { a: '1 mEq/kg', k: 1, u: 'mEq', c: 1, kg: 1, f: 'dose única', se: 'só se hipercalemia, acidose prévia ou intoxicação por tricíclico', alt: 1 }) ] }],
  ori: ['Após retorno da circulação: PAM ≥ 65 mmHg, SpO₂ 92 a 98%, ECG de 12 derivações, controle de temperatura.'], fo: ['samu', 'pcrh'] },
{ id: 'anafilaxia', n: 'Anafilaxia', cid: 'T78.2', s: ['PS', 'UBS'], cat: 'Emergência', busca: 'alergia choque anafilatico',
  al: ['Epinefrina IM na face lateral da coxa é a primeira medida; não atrase por corticoide ou anti-histamínico.', 'Decúbito dorsal com pernas elevadas, oxigênio e acesso venoso.'],
  rx: [{ t: 'Imediato', i: [
    I('Epinefrina', '1 mg/mL, ampola de 1 mL', 'IM (vasto lateral da coxa)', { a: '0,5 mg (0,5 mL)', k: .01, mx: .3, c: 1, f: 'repetir a cada 5 a 15 min, se necessário', dil: 'Sem diluir, em seringa de 1 mL. Máximo de 0,3 mg na criança pré-púbere e 0,5 mg no adolescente e adulto.' }),
    sf({ a: '1.000 mL em 5 a 15 min', k: 20, u: 'mL', f: 'em bolus', se: 'se hipotensão; repetir conforme resposta' }),
    I('Salbutamol spray', '100 mcg/jato', 'inalatória com espaçador', { a: '4 a 10 jatos', p: '4 a 6 jatos', f: 'a cada 20 min', se: 'se broncoespasmo' }) ] },
   { t: 'Segunda linha (após a epinefrina)', i: [
    I('Hidrocortisona', 'pó, frasco de 100 e 500 mg', 'IV', { a: '200 mg', k: 5, mx: 200, c: 10, f: 'dose única', dil: 'Diluir cada 100 mg em 10 mL de SF 0,9% (10 mg/mL).' }),
    I('Difenidramina', '50 mg/mL, ampola de 1 mL', 'IV lento', { a: '50 mg (1 mL)', k: 1, mx: 50, c: 50, f: 'dose única', dil: 'Diluir em 20 mL de SF 0,9%, em 5 min.', mi: 24 }) ] }],
  ori: ['Observar por 6 a 12 h (24 h se grave ou bifásica).', 'Alta com orientação sobre o agente e encaminhamento ao alergologista.'], fo: ['anaf', 'anafamb', 'samu'] },
{ id: 'convulsao', n: 'Crise convulsiva e estado de mal', cid: 'G40/G41', s: ['PS'], cat: 'Emergência', busca: 'convulsao epilepsia status febril',
  al: ['Glicemia capilar imediata.', 'Crise ≥ 5 min = tratar como estado de mal epiléptico.', 'Crise febril simples que já cessou não precisa de anticonvulsivante.'],
  rx: [{ t: '0 a 20 min: benzodiazepínico', i: [
    I('Diazepam', '5 mg/mL, ampola de 2 mL (10 mg)', 'IV lento (ou via retal)', { a: '10 mg (2 mL)', k: .2, mx: 10, c: 5, f: 'pode repetir 1x após 5 min', dil: 'Sem diluir, em 2 a 3 min. Nunca IM. Via retal: 0,5 mg/kg (máx. 10 mg).' }),
    I('Midazolam', '5 mg/mL, ampola de 3 mL (15 mg)', 'IM', { a: '10 mg (2 mL)', k: .2, mx: 5, c: 5, f: 'dose única', se: 'se não houver acesso venoso', dil: 'Sem diluir.', alt: 1 }) ] },
   { t: '20 a 40 min: se a crise persiste', i: [
    I('Fenitoína', '50 mg/mL, ampola de 5 mL (250 mg)', 'IV', { a: '20 mg/kg', k: 20, mx: 2000, c: 50, kg: 1, f: 'dose de ataque', dil: 'Somente em SF 0,9% (precipita em glicose), até 5 mg/mL: 250 a 500 mL no adulto; 20 mL por 100 mg na criança. Velocidade máxima: 50 mg/min no adulto (idoso ou cardiopata: 20 a 25) e 1 mg/kg/min na criança.', obs: 'Monitorizar ECG e PA.', g: 2 }),
    I('Fenobarbital', '100 mg/mL, ampola de 2 mL (200 mg)', 'IV', { w: 'A', a: '15 mg/kg', k: 15, mx: 1500, c: 100, kg: 1, f: 'dose de ataque (até 20 mg/kg)', dil: 'Diluir em 50 a 100 mL de SF 0,9%; máximo 50 mg/min.', se: 'alternativa', obs: 'Risco de depressão respiratória e hipotensão.', g: 2, alt: 1 }),
    I('Fenobarbital', '100 mg/mL, ampola de 2 mL (200 mg)', 'IV', { w: 'P', k: 20, mx: 1000, c: 100, f: 'dose de ataque', dil: 'Diluir em 50 mL de SF 0,9%; máximo 1 mg/kg/min, sem passar de 30 mg/min.', se: 'alternativa; 1ª escolha no neonato', obs: 'Risco de depressão respiratória e hipotensão.', alt: 1 }) ] }],
  ori: ['Persistindo após 40 min: intubação, sedação contínua e UTI.', 'Em gestante > 20 semanas, pensar em eclâmpsia e usar sulfato de magnésio.'], fo: ['eme', 'samu', 'diluh'] },
{ id: 'hipoglicemia', n: 'Hipoglicemia', cid: 'E16.2', s: ['PS', 'UBS'], cat: 'Emergência',
  al: ['Glicemia < 70 mg/dL. Grave se houver alteração de consciência.', 'Uso de sulfonilureia: observar por pelo menos 24 h.'],
  rx: [{ t: 'Consciente', i: [I('Glicose oral', '15 g', 'VO', { a: '1 colher de sopa de açúcar em água ou 150 mL de suco', p: '0,3 g/kg (até 15 g) de açúcar em água', f: 'repetir a cada 15 min se < 70 mg/dL' })] },
   { t: 'Rebaixamento ou sem via oral', i: [
    I('Glicose 50%', 'ampola de 10 mL (5 g)', 'IV', { w: 'A', a: '40 mL (4 ampolas = 20 g)', f: 'em 2 a 3 min; repetir se necessário', dil: 'Pode ir sem diluir em veia calibrosa, ou em 100 mL de SF 0,9%.' }),
    I('Glicose 10%', '100 mg/mL', 'IV', { w: 'P', k: 5, u: 'mL', mx: 200, f: 'lento, em 5 a 10 min; repetir se necessário', obs: '5 mL/kg = 0,5 g/kg. Recém-nascido: 2 mL/kg. Repetir a glicemia em 15 min.', dil: 'A partir da G50%: 1 parte de G50% + 4 partes de água destilada = G10%.' }),
    I('Tiamina', '100 mg/mL, ampola de 1 mL', 'IM', { w: 'A', a: '100 mg (1 mL)', f: 'antes da glicose', se: 'se etilista, hepatopata ou desnutrido', dil: 'Sem diluir. Não atrasar a glicose por causa da tiamina.', alt: 1 }) ] }],
  ori: ['Repetir glicemia em 15 min e oferecer refeição.', 'Rever dose de insulina ou sulfonilureia antes da alta.'], fo: ['samu', 'sepseh'], nv: 'glicose oral' },
{ id: 'sepse', n: 'Sepse e choque séptico', cid: 'A41.9', s: ['PS'], cat: 'Emergência', busca: 'choque septico infeccao grave',
  al: ['Triar com NEWS, MEWS ou SIRS (qSOFA isolado não é recomendado).', 'Colher lactato e culturas sem atrasar o antibiótico.', 'Provável sepse ou choque: antibiótico em até 1 h.'],
  calc: p => p.ped ? [`Cristaloide: ${V(p, 10)} em 5 a 20 min; reavaliar a cada etapa (até 40 a 60 mL/kg na 1ª hora, com UTI disponível).`, 'Parar o volume se surgirem crepitações ou hepatomegalia.'] : [`Cristaloide (Ringer de preferência): ${V(p, 30)} nas primeiras 3 h, com reavaliação frequente.`, 'Meta de PAM: 65 mmHg.'],
  rx: [{ t: 'Antibiótico empírico (foco comunitário, ajustar ao foco)', i: [
    ceft({ a: '2 g', k: 100, mx: 2000 }),
    I('Clindamicina', '150 mg/mL, ampola de 4 mL (600 mg)', 'IV', { a: '600 mg (4 mL)', k: 40, dia: 4, mx: 600, c: 150, f: 'de 6/6 h', se: 'associar se foco de pele, aspirativo ou toxina', dil: 'Diluir em 100 mL de SF 0,9%, em 30 min.', alt: 1 }),
    I('Metronidazol', '5 mg/mL, bolsa de 100 mL (500 mg)', 'IV', { a: '500 mg (1 bolsa)', k: 30, dia: 3, mx: 500, c: 5, f: 'de 8/8 h', se: 'associar se foco abdominal', dil: 'Pronto para uso, em 30 a 60 min.', alt: 1 }) ] },
   { t: 'Vasopressor (se PAM < 65 mmHg; pode iniciar em veia periférica)', p: 'A', i: [
    I('Norepinefrina', '2 mg/mL de hemitartarato (= 1 mg/mL de base), ampola de 4 mL', 'IV contínuo', { a: 'iniciar 0,1 mcg/kg/min', f: 'titular para PAM ≥ 65 mmHg', dil: '4 ampolas (16 mL) + 234 mL de SG 5% = 64 mcg/mL. Vazão em mL/h na aba Calculadoras.' }) ] }],
  ori: ['Internar em UTI ou transferir após estabilização.', 'Reavaliar lactato em 2 a 4 h se inicial > 2 mmol/L.'], fo: ['sepseh', 'diluh', 'atbh', 'ssc'], nv: 'norepinefrina: dose inicial no adulto; metas do adulto (lidas em resumo da SSC)' },
{ id: 'iot', n: 'Intubação em sequência rápida', cid: '', s: ['PS'], cat: 'Emergência', busca: 'iot tubo via aerea sedacao',
  al: ['Pré-oxigenar por 3 a 5 min. Corrigir hipotensão antes.', 'Tubo: mulher 7,0 a 7,5; homem 8,0 a 8,5; criança com cuff = idade/4 + 3,5.'],
  rx: [{ t: 'Indução (escolher uma)', i: [
    I('Cetamina', '50 mg/mL, frasco de 10 mL', 'IV', { k: 2, c: 50, kg: 1, f: 'dose única', se: 'choque ou broncoespasmo (usar 0,5 a 1 mg/kg se instável)', dil: 'Sem diluir, em 30 a 60 s.' }),
    I('Etomidato', '2 mg/mL, ampola de 10 mL', 'IV', { k: .3, c: 2, kg: 1, mx: 40, f: 'dose única', se: 'instabilidade hemodinâmica', dil: 'Sem diluir.', obs: 'Evitar no choque séptico (supressão adrenal).', alt: 1 }),
    I('Fentanila', '50 mcg/mL, ampola de 2 ou 10 mL', 'IV', { k: 2, u: 'mcg', c: 50, kg: 1, mx: 200, f: '3 min antes da indução', se: 'opcional; evitar no choque', dil: 'Sem diluir, em 1 a 2 min.', alt: 1 }) ] },
   { t: 'Bloqueio neuromuscular (escolher um)', i: [
    I('Succinilcolina', 'pó, frasco de 100 mg', 'IV', { k: 1.5, c: 10, kg: 1, mx: 150, f: 'dose única', dil: '100 mg + 10 mL de SF 0,9% = 10 mg/mL.', obs: 'Contraindicada em hipercalemia, queimadura ou esmagamento > 24 h, miopatia, hipertermia maligna. Lactente: 2 mg/kg.' }),
    I('Rocurônio', '10 mg/mL, ampola de 5 mL', 'IV', { k: 1.2, c: 10, kg: 1, f: 'dose única', dil: 'Sem diluir.', alt: 1 }) ] }],
  ori: ['Confirmar com capnografia. Iniciar sedoanalgesia contínua (ver Calculadoras).'], fo: ['isr', 'samu'], nv: 'dose reduzida de cetamina no choque' },
{ id: 'intoxicacao', n: 'Intoxicação exógena', cid: 'T50.9', s: ['PS'], cat: 'Emergência', sg: 1, busca: 'veneno chumbinho organofosforado opioide benzodiazepinico paracetamol',
  al: ['Disque-Intoxicação: 0800 722 6001. Referência estadual: CIATox no HUSE.', 'Não provocar vômito. Lavagem gástrica só até 1 h e em casos selecionados.', 'Tentativa de autoextermínio: vigilância contínua, avaliação de saúde mental e notificação.'],
  rx: [{ t: 'Descontaminação', i: [I('Carvão ativado', 'pó', 'VO ou SNG', { k: 1, u: 'g', kg: 1, mx: 50, f: 'dose única, até 1 h da ingestão', dil: 'Diluir cada 10 g em 80 mL de água ou SF.', obs: 'Não usar em cáusticos, hidrocarbonetos, metais, álcool ou via aérea desprotegida.' })] },
   { t: 'Antídotos conforme o agente', i: [
    I('Atropina', '0,25 mg/mL, ampola de 1 mL', 'IV', { a: '1 a 3 mg (4 a 12 ampolas)', k: .05, mx: 1, c: .25, f: 'dobrar a cada 5 min até secar a secreção brônquica', se: 'se organofosforado ou carbamato ("chumbinho")', dil: 'Sem diluir.', obs: 'Nunca menos de 0,1 mg por dose. Meta: pulmão limpo, FC > 80 e PAS > 80; pupila e taquicardia não guiam a dose.', alt: 1 }),
    I('Naloxona', '0,4 mg/mL, ampola de 1 mL', 'IV, IM ou SC', { a: '0,04 a 0,4 mg, titular (até 2 mg)', k: .1, mx: 2, c: .4, f: 'a cada 2 a 3 min', se: 'se opioide com depressão respiratória', dil: 'Para titular: 1 mL + 9 mL de SF 0,9% = 0,04 mg/mL.', alt: 1 }),
    I('N-acetilcisteína', '100 mg/mL, ampola de 3 mL (300 mg)', 'IV', { k: 150, mx: 15000, c: 100, kg: 1, f: 'ataque em 60 min; depois 50 mg/kg em 4 h e 100 mg/kg em 16 h', se: 'se paracetamol em dose tóxica (≥ 150 mg/kg)', dil: 'Adulto: diluir o ataque em 200 mL de SG 5%. Criança: 3 mL/kg de SG 5%.', alt: 1 }),
    I('Flumazenil', '0,1 mg/mL, ampola de 5 mL', 'IV', { a: '0,2 mg (2 mL)', k: .01, mx: .2, c: .1, f: 'repetir a cada 1 min até 1 mg', se: 'benzodiazepínico isolado; evitar em epiléptico ou coingestão de tricíclico', dil: 'Sem diluir, em 15 a 30 s.', alt: 1 }) ] }],
  ori: ['Notificar no Sinan (intoxicação exógena).'], fo: ['agro', 'samu', 'dosesh'] },
{ id: 'agitacao', n: 'Agitação psicomotora', cid: 'R45.1', s: ['PS'], cat: 'Emergência', busca: 'surto psicotico delirium contencao',
  al: ['Afastar hipoglicemia, hipóxia, sepse, AVC, abstinência e intoxicação.', 'Tentar contenção verbal primeiro.'],
  rx: [{ t: 'Tranquilização rápida', p: 'A', i: [
    I('Haloperidol', '5 mg/mL, ampola de 1 mL', 'IM', { a: '5 mg (1 ampola)', f: 'repetir após 30 min se necessário', dil: 'Sem diluir.', obs: 'Prolonga o QT. No idoso: 1 a 2,5 mg.', g: 2 }),
    I('Prometazina', '25 mg/mL, ampola de 2 mL (50 mg)', 'IM profundo', { a: '25 a 50 mg (1 a 2 mL)', f: 'junto com o haloperidol', dil: 'Sem diluir, em outra seringa.', obs: 'Evitar no idoso.' }),
    I('Midazolam', '5 mg/mL, ampola de 3 mL (15 mg)', 'IM', { a: '5 a 10 mg (1 a 2 mL)', f: 'dose única', se: 'alternativa; preferir se abstinência alcoólica ou estimulante', obs: 'Vigiar respiração. Evitar se intoxicação alcoólica.', alt: 1, g: 2 }) ] }],
  ori: ['Contenção mecânica só pelo menor tempo, com registro e reavaliação a cada 30 min.', 'Distonia aguda: biperideno 5 mg/mL, 1 ampola IM ou IV lento.'], fo: ['samu'], nv: 'midazolam IM; haloperidol no idoso' },

/* ================= ARBOVIROSES E REGIÃO ================= */
{ id: 'dengue', n: 'Dengue', cid: 'A90', s: ['PS', 'UBS'], cat: 'Arboviroses e endêmicas', sg: 1, busca: 'arbovirose febre denv plaqueta hidratacao',
  al: ['Contraindicados: AAS, ibuprofeno e outros AINEs, corticoide.', 'Alarme: dor abdominal intensa e contínua, vômitos persistentes, sangramento de mucosa, letargia ou irritabilidade, hipotensão postural, hepatomegalia > 2 cm, derrames, aumento do hematócrito.', 'Choque: extremidades frias, pulso fino, enchimento > 2 s, PA convergente (< 20 mmHg).', 'Notificar todo caso suspeito.'],
  calc: p => {
    const ped = p.meses != null ? p.meses < 156 : p.ped, o = ped ? (!p.peso ? null : p.peso <= 10 ? 130 : p.peso <= 20 ? 100 : 80) : 60;
    const v = o && p.peso ? p.peso * o : 0;
    return [`Grupos A e B, hidratação oral: ${o ? V(p, o) + '/dia' : 'até 10 kg, 130 mL/kg/dia; de 10 a 20 kg, 100 mL/kg/dia; acima de 20 kg, 80 mL/kg/dia'}. ${v ? `Um terço com SRO (${fmtVol(v / 3)}) e dois terços com outros líquidos (${fmtVol(v * 2 / 3)}).` : 'Um terço com SRO e dois terços com outros líquidos.'}`,
      `Grupo C (sinal de alarme), SF 0,9% IV: ${V(p, 10)} na 1ª hora e ${V(p, 10)} na 2ª hora. Repetir a expansão até 3 vezes.`,
      `Grupo C, manutenção após melhora: ${V(p, 25)} em 6 h; depois ${V(p, 25)} em 8 h.`,
      `Grupo D (choque), SF 0,9% IV: ${V(p, 20)} em até 20 min; repetir até 3 vezes, reavaliando a cada 15 a 30 min.`,
      'Idoso, cardiopata ou renal crônico: ajustar os volumes caso a caso.'];
  },
  rx: [{ t: 'Grupos A e B (casa)', i: [
    I('Sais de reidratação oral', 'envelope para 1 litro', 'VO', { a: '1 envelope em 1 L de água filtrada ou fervida', p: '1 envelope em 1 L de água, oferecer em pequenos goles', fn: p => p.peso ? `${fmtVol(volDengue(p) / 3)} por dia` + ', mais ' + fmtVol(volDengue(p) * 2 / 3) + ' de outros líquidos' : 'um terço do volume diário de líquidos', dur: 'até 24 a 48 h após o fim da febre' }),
    dip({ a: '500 mg (20 gotas ou 1 comprimido)', k: 10, mx: 500, obs: 'Dose do manual de dengue do MS.' }),
    par({ a: '500 mg (1 comprimido) de 4/4 h, ou 1 g', k: 10, mx: 500, alt: 1, se: 'alternativa à dipirona', obs: 'Máximo de 4 g/dia. Hepatotóxico em dose alta.' }),
    ond({ alt: 1 }) ] },
   { t: 'Grupos C e D (hospital)', i: [
    sf({ a: '10 mL/kg na 1ª hora (C) ou 20 mL/kg em 20 min (D)', p: '10 mL/kg na 1ª hora (C) ou 20 mL/kg em 20 min (D)', fn: p => p.peso ? `grupo C: ${fmtVol(p.peso * 10)} na 1ª hora; grupo D: ${fmtVol(p.peso * 20)} em até 20 min` : '', alt: 1 }),
    dipIV({ alt: 1, k: 10 }), ondIV({ alt: 1 }) ] }],
  ori: ['Grupo A: retornar no dia da melhora da febre ou no 5º dia. Grupo B: hemograma no atendimento e retorno diário até 48 h após a febre.', 'Voltar imediatamente se dor abdominal, vômitos, sangramento, tontura ou sonolência.', 'Alta do grupo C: 48 h estável, 24 h sem febre, hematócrito normal por 24 h e plaquetas em elevação.', 'Entregar o cartão de acompanhamento da dengue.'], fo: ['dengue'] },
{ id: 'chikungunya', n: 'Chikungunya', cid: 'A92.0', s: ['PS', 'UBS'], cat: 'Arboviroses e endêmicas', sg: 1, busca: 'artralgia articular dor',
  al: ['Fase aguda (até 14 dias): não usar AINE, AAS nem corticoide.', 'Internar neonatos e quem tiver sinal de gravidade: dispneia, dor torácica, choque, sangramento, alteração neurológica, redução da diurese.', 'Afastar dengue antes de qualquer anti-inflamatório.'],
  rx: [{ t: 'Fase aguda (até 14 dias)', i: [
    dip({ se: 'em horário fixo', dur: 'por 7 dias e reavaliar' }),
    par({ a: '500 mg de 4/4 h se dor leve; até 1 g de 6/6 h se dor moderada, intercalado com dipirona', f: 'em horário fixo', fp: 'de 6/6 h', se: undefined, alt: 1 }),
    I('Tramadol', 'cápsula de 50 mg', 'VO', { w: 'A', a: '50 a 100 mg', f: 'de 6/6 h', se: 'se dor intensa (EVA 7 a 10)', alt: 1, g: 2, obs: 'Cautela no idoso.' }) ] },
   { t: 'Fase pós-aguda (15 a 90 dias)', p: 'A', i: [
    ibu({ a: '600 mg', f: 'de 8/8 h', dur: 'por até 4 semanas', se: 'se dor sem artrite', alt: 1 }),
    I('Prednisona', 'comprimido de 5 e 20 mg', 'VO', { a: '0,5 mg/kg/dia', k: .5, mx: 40, kg: 1, f: '1x/dia pela manhã', dur: 'até resolver a artrite (máximo 3 semanas); depois reduzir ¼ da dose a cada 7 dias', se: 'se artrite ou tenossinovite', alt: 1, obs: 'Cautela em diabetes, HAS, osteoporose.' }),
    I('Amitriptilina', 'comprimido de 25 mg', 'VO', { a: '25 a 50 mg', f: 'à noite', se: 'se dor neuropática (DN4 ≥ 4)', alt: 1, obs: 'Evitar em idoso, arritmia ou coronariopatia.', g: 2 }) ] },
   { t: 'Fase crônica (> 90 dias)', p: 'A', i: [I('Hidroxicloroquina', 'comprimido de 400 mg', 'VO', { a: '5 mg/kg/dia', k: 5, mx: 400, kg: 1, f: '1x/dia', dur: 'por pelo menos 8 semanas e reavaliar', alt: 1, obs: 'Avaliação oftalmológica no 1º ano. Encaminhar ao reumatologista.' })] }],
  ori: ['Repouso articular e gelo na fase aguda; fisioterapia depois.', 'Notificar. Gestante próxima do parto: referenciar.'], fo: ['chik'] },
{ id: 'zika', n: 'Zika e Oropouche', cid: 'A92.5 / A93.0', s: ['PS', 'UBS'], cat: 'Arboviroses e endêmicas', sg: 1, busca: 'exantema prurido maruim',
  al: ['Manejar como dengue até afastá-la.', 'Gestante com exantema: notificar em 24 h, colher exame e encaminhar ao pré-natal de alto risco.', 'Fraqueza ascendente: pensar em Guillain-Barré.'],
  rx: [{ t: 'Sintomáticos', i: [dip(), par({ alt: 1 }), lora({ se: 'se prurido' })] }],
  ori: ['Usar preservativo; a zika tem transmissão sexual.', 'Oropouche pode recidivar em 1 a 2 semanas. Vetor: maruim.', 'Repelente (inclusive na gestação) e roupas compridas.'], fo: ['dengue', 'gvs', 'samu', 'cab'], nv: 'loratadina: corte de 30 kg' },
{ id: 'escorpiao', n: 'Acidente por escorpião', cid: 'X22 / T63.2', s: ['PS'], cat: 'Arboviroses e endêmicas', sg: 1, busca: 'picada escorpionismo soro peconhento',
  al: ['Criança < 10 anos: maior risco. Observar por 6 a 12 h mesmo se leve.', 'Vômitos repetidos são o sinal mais precoce de gravidade.', 'Não fazer teste cutâneo. Notificar.'],
  rx: [{ t: 'Leve: dor e parestesia locais (sem soro)', i: [
    dip(),
    I('Lidocaína 2% sem vasoconstritor', 'frasco de 20 mL', 'infiltração local', { a: '3 a 4 mL no local da picada', p: '1 a 2 mL no local (máximo 4 mg/kg = 0,2 mL/kg)', f: 'repetir até 3x, a cada 30 a 60 min', se: 'se dor intensa', obs: 'Dose máxima de lidocaína: 4 mg/kg.' }) ] },
   { t: 'Moderado: dor intensa + vômito, sudorese, agitação, taquicardia', i: [I('Soro antiescorpiônico (SAEsc)', 'ampola de 5 mL', 'IV', { a: '2 a 3 ampolas', p: '2 a 3 ampolas (mesma dose do adulto)', f: 'dose única', dil: 'Diluir 1:1 em SF 0,9% (2 ampolas + 10 mL), em 10 a 15 min.', alt: 1 })] },
   { t: 'Grave: vômitos incoercíveis, sialorreia, prostração, convulsão, bradicardia, IC, edema pulmonar, choque', i: [I('Soro antiescorpiônico (SAEsc)', 'ampola de 5 mL', 'IV', { a: '4 a 6 ampolas', p: '4 a 6 ampolas (mesma dose do adulto)', f: 'dose única', dil: 'Diluir 1:1 em SF 0,9% (4 ampolas + 20 mL), em 10 a 15 min.', alt: 1, obs: 'UTI, ECG, ecocardiograma e CK-MB. Cuidado com volume: risco de edema pulmonar.' })] }],
  ori: ['Na falta do SAEsc, usar soro antiaracnídico (SAAr), mesma dose.', 'Deixar epinefrina, corticoide e material de via aérea prontos.', 'Hospitais com soro: aba Sergipe.'], fo: ['gvs', 'pec'] },
{ id: 'ofidico', n: 'Acidente por serpente', cid: 'X20 / T63.0', s: ['PS'], cat: 'Arboviroses e endêmicas', sg: 1, busca: 'cobra jararaca cascavel coral surucucu picada soro',
  al: ['Sem garrote, sem incisão, sem medicação IM e sem AINE.', 'A dose de soro é a mesma em adultos e crianças. Dar tudo de uma vez, IV.', 'Doses do PCDT vigente (Portaria nº 83/2025); materiais antigos trazem 2 a 4, 4 a 8 e 12 para botrópico.'],
  rx: [{ t: 'Botrópico (jararaca): dor, edema, sangramento', i: [I('Soro antibotrópico (SABr)', 'frasco-ampola de 10 mL', 'IV', { a: 'leve (edema de 1 segmento): 3; moderado (2 segmentos): 6; grave (3 segmentos, hemorragia grave, choque ou IRA): 12 frascos', p: 'leve: 3; moderado: 6; grave: 12 frascos (igual ao adulto)', f: 'dose única', dil: 'Diluir em SF 0,9% ou SG 5% (ex.: 100 a 250 mL). Correr a 8 a 12 mL/min, com cuidado de volume na criança.', alt: 1 })] },
   { t: 'Crotálico (cascavel): ptose, visão turva, mialgia, urina escura', i: [I('Soro anticrotálico (SACr)', 'frasco-ampola de 10 mL', 'IV', { a: 'leve: 5; moderado: 10; grave: 20 frascos', p: 'leve: 5; moderado: 10; grave: 20 frascos (igual ao adulto)', f: 'dose única', dil: 'Como o antibotrópico. Hidratar para manter diurese.', alt: 1 })] },
   { t: 'Elapídico (coral): ptose, fraqueza, risco de parada respiratória', i: [I('Soro antielapídico (SAEla)', 'frasco-ampola de 10 mL', 'IV', { a: 'leve: observar por 24 h; moderado: 5; grave: 10 frascos', p: 'leve: observar por 24 h; moderado: 5; grave: 10 frascos', f: 'dose única', dil: 'Diluir de 1:2 a 1:5 em SF 0,9% ou SG 5%.', alt: 1 })] },
   { t: 'Laquético (surucucu)', i: [I('Soro antibotrópico-laquético (SABL)', 'frasco-ampola de 10 mL', 'IV', { a: 'moderado: 10; grave: 20 frascos', p: 'moderado: 10; grave: 20 frascos', f: 'dose única', dil: 'Como o antibotrópico.', alt: 1 })] },
   { t: 'Suporte', i: [dipIV(), tram({ alt: 1 })] }],
  ori: ['Membro elevado e estendido; lavar com água e sabão; retirar anéis.', 'Tempo de coagulação, hemograma, creatinina, CK e urina. Repetir o TC em 12 e 24 h.', 'Antitetânica conforme a situação vacinal. Observar por 6 h se assintomático e por 24 h se envenenamento.', 'Notificar em até 24 h.'], fo: ['ofid'] },
{ id: 'esquistossomose', n: 'Esquistossomose', cid: 'B65.1', s: ['UBS'], cat: 'Arboviroses e endêmicas', sg: 1, busca: 'xistose barriga dagua praziquantel',
  al: ['Tratar após confirmar ovos nas fezes (Kato-Katz).', 'Não usar na gestação. Na lactação, só em forma grave. Menor de 2 anos: a critério médico.', 'Contraindicado em insuficiência hepática grave.'],
  rx: [{ t: 'Tratamento', i: [I('Praziquantel', 'comprimido de 600 mg', 'VO', { a: '50 mg/kg', k: 50, cp: 600, w: 'A', kg: 1, f: 'dose única, após refeição', g: 1, obs: 'Repouso por pelo menos 3 h (náusea e tontura).' }),
    I('Praziquantel', 'comprimido de 600 mg', 'VO', { w: 'P', k: 60, cp: 600, f: 'dose única, após refeição', mi: 24, g: 1, obs: 'Repouso por pelo menos 3 h.' })] }],
  ori: ['Controle de cura com exame de fezes conforme o programa municipal.', 'Encaminhar hepatoesplênicos e casos com varizes de esôfago.', 'Evitar contato com água de lagoas e valas em área endêmica.'], fo: ['gvs'] },
{ id: 'leptospirose', n: 'Leptospirose', cid: 'A27.9', s: ['PS', 'UBS'], cat: 'Arboviroses e endêmicas', sg: 1, busca: 'enchente rato weil ictericia panturrilha',
  al: ['Febre + mialgia de panturrilha + contato com enchente, lama ou esgoto.', 'Internar: dispneia, tosse ou hemoptise, oligúria, icterícia, hipotensão, sangramento, vômitos frequentes, alteração de consciência.', 'Notificar em até 24 h.'],
  rx: [{ t: 'Fase precoce (casa)', i: [
    I('Doxiciclina', 'comprimido de 100 mg', 'VO', { w: 'A', a: '100 mg', f: 'de 12/12 h', dur: 'por 5 a 7 dias', g: 1, obs: 'Não usar em menores de 9 anos, nefropatas ou hepatopatas.' }),
    amox({ dur: 'por 5 a 7 dias', alt: 1, se: 'alternativa no adulto; 1ª escolha em criança e gestante' }), dip() ] },
   { t: 'Fase tardia ou grave (hospital)', i: [
    ceft({ a: '1 a 2 g', k: 80, mx: 2000, dur: 'por pelo menos 7 dias', alt: 1 }),
    I('Penicilina G cristalina', 'pó, frasco de 5.000.000 UI', 'IV', { a: '1.500.000 UI', k: 75000, dia: 4, u: 'UI', mx: 1500000, c: 500000, f: 'de 6/6 h', dur: 'por pelo menos 7 dias', dil: 'Reconstituir em 8 mL de água destilada (volume final 10 mL = 500.000 UI/mL). Rediluir em 100 mL de SF 0,9%, em 30 a 60 min.', al: 'pen', alt: 1 }) ] }],
  ori: ['Retorno em 24 a 72 h. Pode piorar em horas.', 'Colher hemograma, ureia, creatinina, K⁺, bilirrubinas, CK e sorologia (Lacen).'], fo: ['gvs'] },
{ id: 'calazar', n: 'Leishmaniose visceral (calazar)', cid: 'B55.0', s: ['PS', 'UBS'], cat: 'Arboviroses e endêmicas', sg: 1, busca: 'calazar febre baco esplenomegalia pancitopenia',
  al: ['Febre prolongada + esplenomegalia + palidez: fazer teste rápido rK39.', 'Oferecer teste de HIV. Internar < 1 ano, > 50 anos, gestante, sangramento, icterícia, infecção.', 'Notificação compulsória. Tratar em serviço de referência.'],
  rx: [{ t: '1ª escolha geral', i: [I('Antimoniato de meglumina', '81 mg Sb⁺⁵/mL, ampola de 5 mL (405 mg)', 'IV lento ou IM', { k: 20, u: 'mg Sb⁺⁵', c: 81, mx: 1215, kg: 1, f: '1x/dia', dur: 'por 20 a 40 dias', dil: 'IV: diluir em 100 mL de SG 5%.', g: 1, obs: 'Máximo de 3 ampolas/dia. ECG semanal se > 40 anos ou cardiopatia. Vigiar amilase, lipase, função renal e hepática.', alt: 1 })] },
   { t: 'Gestante, < 1 ano, > 50 anos, HIV, doença cardíaca, renal ou hepática', i: [I('Anfotericina B lipossomal', 'frasco de 50 mg', 'IV', { k: 3, c: 4, kg: 1, f: '1x/dia, em 30 a 60 min', dur: 'por 7 dias (ou 4 mg/kg/dia por 5 dias)', dil: 'Reconstituir em 12 mL de água destilada (4 mg/mL) e agitar 15 s. Rediluir em SG 5%: 1 a 19 mL para cada mL. Nunca em SF.', obs: 'Dosar K⁺, Mg²⁺ e creatinina.', alt: 1 })] }],
  ori: ['Acompanhar em 3, 6 e 12 meses.'], fo: ['gvs'] },
{ id: 'raiva', n: 'Mordedura e profilaxia da raiva', cid: 'W54 / Z20.3', s: ['PS', 'UBS'], cat: 'Arboviroses e endêmicas', busca: 'cachorro gato morcego antirrabica vacina mordida',
  al: ['Lavar com água corrente e sabão por 10 a 15 min.', 'Grave: cabeça, mãos, pés, mucosa, ferida profunda, múltipla ou extensa, e qualquer mamífero silvestre.', 'Cão ou gato sadio e observável: não iniciar; observar por 10 dias.', 'Notificar.'],
  rx: [{ t: 'Animal não observável ou suspeito: exposição leve', i: [I('Vacina antirrábica (cultivo celular)', 'frasco de 0,5 ou 1 mL', 'ID ou IM', { a: 'ID: 0,2 mL (0,1 mL em 2 locais); ou IM: 1 frasco no deltoide', p: 'ID: 0,2 mL (0,1 mL em 2 locais); ou IM: 1 frasco (< 2 anos: vasto lateral da coxa)', f: 'dias 0, 3, 7 e 14', obs: 'Não aplicar no glúteo.', alt: 1 })] },
   { t: 'Exposição grave ou mamífero silvestre: vacina + soro', i: [
    I('Soro antirrábico (SAR)', '200 UI/mL, ampola de 5 mL (1.000 UI)', 'infiltrar na ferida', { k: 40, u: 'UI', c: 200, kg: 1, f: 'dose única no dia 0 (até o 7º dia da 1ª vacina)', dil: 'Se o volume não bastar para as lesões, diluir em SF 0,9%. O restante vai IM, longe da vacina.', alt: 1 }),
    I('Imunoglobulina antirrábica (IGHAR)', '150 UI/mL (varia com o fabricante)', 'infiltrar na ferida', { k: 20, u: 'UI', c: 150, kg: 1, f: 'dose única', se: 'no lugar do SAR, conforme disponibilidade', obs: 'Confira a concentração no frasco.', alt: 1 }) ] },
   { t: 'Antibiótico (mão, face, ferida profunda, gato, imunossuprimido)', i: [clav({ dur: 'por 3 dias (5 a 7 se infectada)' })] }],
  ori: ['Evitar sutura; se necessária, aproximar após infiltrar o soro.', 'Conferir antitetânica.'], fo: ['gvs', 'anvisa'] },
{ id: 'larva', n: 'Larva migrans cutânea', cid: 'B76.9', s: ['UBS', 'PS'], cat: 'Pele', sg: 1, busca: 'bicho geografico praia areia',
  al: ['Lesão serpiginosa e pruriginosa, comum após contato com areia de praia.'],
  rx: [{ t: 'Escolher um', i: [
    I('Albendazol', 'comprimido de 400 mg ou suspensão 40 mg/mL (10 mL)', 'VO', { a: '400 mg', p: '400 mg (10 mL)', f: '1x/dia', dur: 'por 3 dias', mi: 24, g: 1 }),
    I('Ivermectina', 'comprimido de 6 mg', 'VO', { k: .2, cp: 6, kg: 1, f: 'dose única', mi: 60, pmin: 15, g: 1, alt: 1 }) ] }],
  ori: ['Andar calçado e usar toalha ou cadeira na areia. Vermifugar cães e gatos.'], fo: ['msd', 'bula'], nv: 'albendazol e ivermectina: o Manual MSD confirma os fármacos, não a dose' },
{ id: 'tuberculose', ci: 120, n: 'Tuberculose', cid: 'A15', s: ['UBS'], cat: 'Arboviroses e endêmicas', sg: 1, busca: 'tosse 3 semanas rhze bk',
  al: ['Tosse ≥ 3 semanas: TRM-TB ou baciloscopia. Testar HIV em todos.', 'Notificar e avaliar contatos.', 'Meningite tuberculosa ou osteoarticular: esquema de 12 meses.'],
  rx: [{ t: 'Fase intensiva (2 meses), ≥ 10 anos', i: [I('RHZE', '150/75/400/275 mg, comprimido', 'VO', { a: '20 a 35 kg: 2 comp; 36 a 50 kg: 3; 51 a 70 kg: 4; > 70 kg: 5', fxk: [[19.9, 'peso < 20 kg: esquema pediátrico'], [35.9, '2 comprimidos'], [50.9, '3 comprimidos'], [70, '4 comprimidos'], [999, '5 comprimidos']], w: 'A', f: '1x/dia, em jejum', dur: 'por 2 meses' })] },
   { t: 'Fase de manutenção (4 meses), ≥ 10 anos', i: [I('RH', '300/150 mg, comprimido', 'VO', { a: '20 a 35 kg: 1 comp; 36 a 50 kg: 1½ (1 de 300/150 + 1 de 150/75); 51 a 70 kg: 2; > 70 kg: 2½ (2 de 300/150 + 1 de 150/75)', fxk: [[19.9, 'peso < 20 kg: esquema pediátrico'], [35.9, '1 comprimido'], [50.9, '1 comprimido de 300/150 + 1 de 150/75'], [70, '2 comprimidos'], [999, '2 comprimidos de 300/150 + 1 de 150/75']], w: 'A', f: '1x/dia, em jejum', dur: 'por 4 meses' })] },
   { t: 'Menores de 10 anos, 4 a 24 kg', p: 'P', i: [
    I('RHZ dispersível', '75/50/150 mg', 'VO', { fx: [[3.9, 'peso < 4 kg: dose por kg, encaminhar'], [7.9, '1 comprimido'], [11.9, '2 comprimidos'], [15.9, '3 comprimidos'], [24.9, '4 comprimidos'], [999, '≥ 25 kg: usar os quadros por mg do Guia de Vigilância']], f: '1x/dia', dur: 'por 2 meses' }),
    I('RH dispersível', '75/50 mg', 'VO', { fx: [[3.9, 'peso < 4 kg: dose por kg, encaminhar'], [7.9, '1 comprimido'], [11.9, '2 comprimidos'], [15.9, '3 comprimidos'], [24.9, '4 comprimidos'], [999, '≥ 25 kg: usar os quadros por mg do Guia de Vigilância']], f: '1x/dia', dur: 'por mais 4 meses' }) ] }],
  ori: ['Tratamento diretamente observado. Urina e suor alaranjados são esperados.', 'Rifampicina reduz o efeito do anticoncepcional.', 'Voltar se icterícia, vômitos ou alteração visual.', 'Gestante e pessoa com HIV, diabetes ou etilismo: associar piridoxina 50 mg/dia.'], fo: ['gvs', 'tb'] },
{ id: 'hanseniase', n: 'Hanseníase', cid: 'A30', s: ['UBS'], cat: 'Arboviroses e endêmicas', sg: 1, busca: 'lepra mancha sem sensibilidade pqt',
  al: ['Mancha com perda de sensibilidade ou nervo espessado.', 'PB: até 5 lesões. MB: mais de 5 lesões ou baciloscopia positiva.', 'Notificar e examinar contatos. Dapsona: pesquisar deficiência de G6PD se houver suspeita.'],
  rx: [{ t: 'PQT-U (PB: 6 meses; MB: 12 meses)', i: [
    I('Dose mensal supervisionada', 'PQT-U', 'VO', { a: 'rifampicina 600 mg + clofazimina 300 mg + dapsona 100 mg', fx: [[29.9, 'rifampicina 10 mg/kg + clofazimina 6 mg/kg + dapsona 2 mg/kg'], [50, 'rifampicina 450 mg + clofazimina 150 mg + dapsona 50 mg'], [999, 'rifampicina 600 mg + clofazimina 300 mg + dapsona 100 mg']], fxa: 1, f: '1x/mês, na unidade' }),
    I('Dose diária em casa', 'PQT-U', 'VO', { a: 'clofazimina 50 mg + dapsona 100 mg', fx: [[29.9, 'clofazimina 1 mg/kg + dapsona 2 mg/kg'], [50, 'clofazimina 50 mg em dias alternados + dapsona 50 mg todos os dias'], [999, 'clofazimina 50 mg + dapsona 100 mg']], fxa: 1, f: '1x/dia' }) ] }],
  ori: ['Voltar rápido se dor em nervo, lesões inflamadas, febre ou perda de força (reação hansênica); manter a PQT.', 'A pele pode escurecer com a clofazimina.'], fo: ['gvs'] },

/* ================= RESPIRATÓRIO ================= */
{ id: 'resfriado', n: 'Resfriado comum', cid: 'J00', s: ['UBS', 'PS'], cat: 'Respiratório', busca: 'ivas gripe virose coriza tosse',
  al: ['Antibiótico não ajuda.', 'Menor de 6 anos: não usar descongestionante nem antitussígeno.'],
  rx: [{ t: 'Sintomáticos', i: [lavNasal, dip(), par({ alt: 1 }), I('Mel', '', 'VO', { a: '1 colher de sopa', p: '2,5 a 5 mL', f: 'à noite', se: 'se tosse', mi: 12, alt: 1 })] }],
  ori: ['Dura de 7 a 10 dias; a tosse pode ir a 3 semanas.', 'Voltar se dispneia, febre > 72 h, piora após melhora ou prostração.'], fo: ['cab', 'samu', 'sbp'], nv: 'mel' },
{ id: 'gripe', n: 'Síndrome gripal e influenza', cid: 'J11', s: ['UBS', 'PS'], cat: 'Respiratório', busca: 'influenza oseltamivir tamiflu srag covid',
  al: ['SRAG: SpO₂ < 95%, dispneia, hipotensão ou piora de doença de base. Internar e notificar.', 'Oseltamivir para SRAG e grupos de risco (gestante e puérpera, < 5 anos, ≥ 60 anos, comorbidade), de preferência em 48 h.', 'Testar para covid-19.'],
  rx: [{ t: 'Antiviral', i: [I('Oseltamivir', 'cápsulas de 30, 45 e 75 mg', 'VO', { a: '75 mg', fx: [[15, '30 mg'], [23, '45 mg'], [40, '60 mg'], [999, '75 mg']], f: 'de 12/12 h', dur: 'por 5 dias', mi: 12, obs: 'Menor de 1 ano: 3 mg/kg/dose (0 a 8 meses) ou 3,5 mg/kg/dose (9 a 11 meses). Ajustar se ClCr < 60.' })] },
   { t: 'Sintomáticos', i: [dip(), par({ alt: 1 }), lavNasal] }],
  ori: ['Afastamento e máscara até 24 h sem febre.', 'Voltar se falta de ar, lábios roxos, confusão ou febre > 3 dias.'], fo: ['influ', 'samu'] },
{ id: 'amigdalite', n: 'Faringoamigdalite bacteriana', cid: 'J03.0', s: ['UBS', 'PS'], cat: 'Respiratório', busca: 'garganta estreptococo benzetacil centor',
  al: ['Centor modificado: febre, exsudato, linfonodo anterior doloroso, sem tosse (+1 se 3 a 14 anos; −1 se ≥ 45). Tratar se 3 ou mais, de preferência com teste rápido.', 'Trismo, voz abafada ou desvio da úvula: abscesso.', 'Menor de 3 anos: geralmente viral.'],
  rx: [{ t: 'Antibiótico (escolher um)', i: [
    I('Benzilpenicilina benzatina', 'pó, frasco de 1.200.000 UI', 'IM profundo', { a: '1.200.000 UI', fx: [[26.9, '600.000 UI (metade do frasco)'], [999, '1.200.000 UI (1 frasco)']], f: 'dose única', obs: 'Corte de 27 kg (MS, CAB 28). O guia da Anvisa usa 30 kg.', dil: 'Reconstituir em 4 mL de água destilada (300.000 UI/mL); 600.000 UI = 2 mL. Não aplicar IV.', al: 'pen' }),
    amox({ dur: 'por 10 dias', alt: 1 }),
    azi({ a: '500 mg', k: 12, se: 'se alergia à penicilina', alt: 1 }) ] },
   { t: 'Sintomáticos', i: [dip(), ibu()] }],
  ori: ['Deixa de transmitir 24 h após o antibiótico.', 'Voltar se não melhorar em 48 a 72 h.'], fo: ['cab', 'anvisa', 'hujb'] },
{ id: 'sinusite', n: 'Rinossinusite aguda', cid: 'J01.9', s: ['UBS', 'PS'], cat: 'Respiratório', busca: 'sinusite seio da face',
  al: ['Antibiótico se: sintomas ≥ 10 dias sem melhora, piora após melhora, ou febre ≥ 39 °C com secreção purulenta por 3 dias.', 'Edema periorbital, cefaleia intensa ou rigidez de nuca: emergência.'],
  rx: [{ t: 'Base', i: [lavNasal, I('Budesonida nasal', '50 mcg/jato', 'nasal', { a: '1 a 2 jatos em cada narina', p: '1 jato em cada narina', f: '1x/dia', dur: 'por 14 a 21 dias', mi: 72 }), dip()] },
   { t: 'Se bacteriana', i: [amox({ dur: 'por 5 a 7 dias (até 10 se resposta lenta)', alt: 1 }), clav({ dur: 'por 5 a 7 dias (até 10 se resposta lenta)', se: 'se falha, antibiótico recente ou quadro intenso', alt: 1 })] }],
  ori: ['Reavaliar em 72 h.'], fo: ['anvisa', 'cab', 'bula'], nv: 'budesonida nasal' },
{ id: 'otite', n: 'Otite média aguda', cid: 'H66.9', s: ['UBS', 'PS'], cat: 'Respiratório', busca: 'ouvido otalgia',
  al: ['Antibiótico imediato: < 6 meses, otorreia, dor > 48 h, febre ≥ 39 °C, ou bilateral em < 2 anos. Os demais podem observar por 48 h.', 'Dor ou abaulamento atrás da orelha: mastoidite, encaminhar.'],
  rx: [{ t: 'Tratamento', i: [amox({ dur: 'por 5 a 7 dias (10 dias se < 2 anos)', obs: 'Usar 80 a 90 mg/kg/dia, de 12/12 h, se < 2 anos, creche ou antibiótico nos últimos 30 dias.' }),
    I('Amoxicilina (dose alta)', '400 mg/5 mL, suspensão oral', 'VO', { w: 'P', k: 90, dia: 2, mx: 1000, c: 80, f: 'de 12/12 h', dur: 'por 7 a 10 dias', se: 'no lugar da dose padrão, se risco de pneumococo resistente', al: 'pen', alt: 1 }),
    clav({ dur: 'por 7 a 10 dias', se: 'se falha em 48 a 72 h', alt: 1 }), dip(), ibu({ alt: 1 })] }],
  ori: ['Reavaliar em 48 a 72 h.'], fo: ['anvisa', 'hujb', 'sbp'], nv: 'amoxicilina de 12/12 h na dose alta' },
{ id: 'otite-externa', n: 'Otite externa', cid: 'H60', s: ['UBS', 'PS'], cat: 'Respiratório', busca: 'ouvido piscina praia nadador',
  al: ['Diabético ou imunossuprimido com dor intensa: otite externa maligna, encaminhar.'],
  rx: [{ t: 'Tratamento', i: [I('Ciprofloxacino + hidrocortisona', '2 mg/mL + 10 mg/mL, gotas otológicas', 'otológica', { a: '3 gotas no ouvido afetado', p: '3 gotas no ouvido afetado', f: 'de 12/12 h', dur: 'por 7 dias', mi: 12, obs: 'Não usar se houver perfuração do tímpano.' }), dip(), ibu({ alt: 1 })] }],
  ori: ['Não molhar o ouvido nem usar cotonete por 10 dias.'], fo: ['msd', 'cab', 'bula'], nv: 'ciprofloxacino + hidrocortisona: número de gotas' },
{ id: 'asma', n: 'Crise de asma', cid: 'J45.9 / J46', s: ['PS', 'UBS'], cat: 'Respiratório', busca: 'broncoespasmo sibilo bombinha',
  al: ['Grave: fala palavras, FR > 30, FC > 120, SpO₂ < 90%, uso de musculatura acessória.', 'Iminência de parada: sonolência, confusão, tórax silencioso.', 'Alvo de SpO₂: 93 a 95% (criança: 94 a 98%).'],
  rx: [{ t: '1ª hora', i: [
    I('Salbutamol spray', '100 mcg/jato', 'inalatória com espaçador', { a: '4 a 10 jatos', p: '4 a 10 jatos (≤ 5 anos: 2 a 6 jatos)', f: 'a cada 20 min, 3 vezes', dil: 'Agitar; 1 jato por vez, com 4 a 6 respirações.' }),
    I('Fenoterol', '5 mg/mL (gotas)', 'nebulização', { a: '10 gotas (2,5 mg)', p: '1 gota para cada 3 kg (máximo 10 gotas)', gkg: 1 / 3, gmx: 10, f: 'a cada 20 min, 3 vezes', se: 'se não houver spray com espaçador', dil: 'Em 3 a 5 mL de SF 0,9%, com O₂ a 6 a 8 L/min.', alt: 1 }),
    I('Ipratrópio', '0,25 mg/mL (gotas)', 'nebulização', { a: '40 gotas (0,5 mg)', fx: [[10, '10 gotas (0,125 mg)'], [30, '20 gotas (0,25 mg)'], [999, '40 gotas (0,5 mg)']], f: 'a cada 20 min, 3 vezes', se: 'se crise moderada a grave', dil: 'Junto com o beta-2, na mesma nebulização.' }),
    pred({ f: 'dose imediata', dur: 'e manter por 5 a 7 dias (criança: 3 a 5)', obs: 'Criança: 1 a 2 mg/kg/dia, máximo de 40 mg.' }) ] },
   { t: 'Grave ou sem resposta', i: [
    I('Hidrocortisona', 'pó, frasco de 100 e 500 mg', 'IV', { a: '200 mg', k: 4, mx: 250, c: 10, f: 'dose inicial; depois de 6/6 h', se: 'se não tolerar via oral', dil: 'Diluir cada 100 mg em 10 mL de SF 0,9%.', alt: 1 }),
    I('Sulfato de magnésio', '50% (500 mg/mL), ampola de 10 mL (5 g)', 'IV', { a: '2 g (4 mL)', k: 50, mx: 2000, c: 500, f: 'dose única em 20 min', dil: 'Adulto: 4 mL + 100 mL de SF 0,9%. Criança: diluir até 50 mg/mL (cada 1 mL da ampola + 9 mL de SF 0,9%). Se a ampola for a 10%, o volume é 5 vezes maior.', mi: 24, alt: 1, obs: 'Vigiar PA e reflexos.' }) ] },
   { t: 'Alta', i: [
    I('Budesonida + formoterol', '200/6 mcg (adulto e ≥ 12 anos)', 'inalatória', { w: 'A', a: '1 inalação', f: 'de 12/12 h e se sintomas (máximo 12/dia)', dur: 'uso contínuo' }),
    I('Beclometasona spray', '50 mcg/jato', 'inalatória com espaçador', { w: 'P', p: '1 a 2 jatos', f: 'de 12/12 h', dur: 'uso contínuo, reavaliar em 2 a 4 semanas' }) ] }],
  ori: ['Alta se SpO₂ > 94% em ar ambiente e melhora mantida por 1 h.', 'Revisar técnica inalatória e plano de ação. Retorno na UBS em 2 a 7 dias.'], fo: ['asma', 'samu', 'bula'], nv: 'fenoterol: gotas por kg' },
{ id: 'dpoc', n: 'Exacerbação de DPOC', cid: 'J44.1', s: ['PS'], cat: 'Respiratório', busca: 'enfisema bronquite tabagismo',
  al: ['Alvo de SpO₂: 88 a 92%.', 'pH ≤ 7,35 com PaCO₂ > 45: VNI.', 'Antibiótico se escarro purulento com mais dispneia ou volume, ou se houver VNI/IOT.'],
  rx: [{ t: 'Tratamento', p: 'A', i: [
    I('Salbutamol spray', '100 mcg/jato', 'inalatória com espaçador', { a: '4 jatos (400 mcg)', f: 'a cada 20 min na 1ª hora, depois de 4/4 a 6/6 h' }),
    I('Ipratrópio', '0,25 mg/mL (gotas)', 'nebulização', { a: '40 gotas (0,5 mg)', f: 'a cada 20 min na 1ª hora, depois de 6/6 h', dil: 'Em 3 a 5 mL de SF 0,9%; preferir ar comprimido e O₂ por cateter.' }),
    pred({ a: '40 mg de prednisona' }),
    clav({ dur: 'por 5 dias', se: 'se indicação de antibiótico', alt: 1 }), azi({ dur: 'por 3 a 5 dias', se: 'alternativa', alt: 1 }) ] }],
  ori: ['Parar de fumar. Vacinas de influenza, pneumococo e covid-19.', 'Retorno em até 7 dias.'], fo: ['dpoc', 'anvisa', 'gold'], nv: 'ipratrópio em nebulização; duração dos antibióticos' },
{ id: 'pac', n: 'Pneumonia adquirida na comunidade', cid: 'J18.9', s: ['PS', 'UBS'], cat: 'Respiratório', busca: 'pneumonia tosse febre taquipneia',
  al: ['Adulto, CURB-65: confusão, ureia > 50 mg/dL, FR ≥ 30, PAS < 90 ou PAD ≤ 60, idade ≥ 65. 0 a 1: casa; 2: observar ou internar; ≥ 3: internar.', 'Criança, taquipneia: < 2 meses, ≥ 60; 2 a 11 meses, ≥ 50; 1 a 4 anos, ≥ 40 irpm.', 'Internar criança: < 2 meses, SpO₂ < 92%, tiragem, recusa de líquidos, convulsão.'],
  rx: [{ t: 'Casa, sem comorbidade', i: [amox({ a: '1 g (2 cápsulas)', dur: 'por 7 dias', obs: 'Adulto: 1 g cobre pneumococo menos sensível (CAB 28); SBPT e Anvisa listam 500 mg de 8/8 h. Criança: reavaliar em 48 h.' }), azi({ alt: 1, se: 'se suspeita de atípico ou alergia à penicilina' }), dip()] },
   { t: 'Casa, com comorbidade ou antibiótico recente', p: 'A', i: [clav({ dur: 'por 5 a 7 dias', alt: 1 }), azi({ se: 'associado ao anterior', alt: 1 })] },
   { t: 'Hospital', i: [
    ceft({ a: '1 g de 12/12 h, ou 2 g', dur: 'por 7 dias', alt: 1, w: 'A' }),
    I('Azitromicina', 'pó, frasco de 500 mg', 'IV', { w: 'A', a: '500 mg', f: '1x/dia', dur: 'por 5 dias', dil: 'Reconstituir em 4,8 mL de água destilada e diluir em 250 mL de SF 0,9%, em 1 h.', alt: 1 }),
    I('Ampicilina', 'pó, frasco de 1 g', 'IV', { w: 'P', k: 200, dia: 4, mx: 2000, c: 100, f: 'de 6/6 h', dil: 'Reconstituir 1 g em 10 mL de água destilada (100 mg/mL). Rediluir em 50 mL de SF 0,9%, em 30 min.', al: 'pen', alt: 1 }) ] }],
  ori: ['Voltar se dispneia, febre após 48 a 72 h de antibiótico ou confusão.'], fo: ['sbpt', 'pacsbp', 'anvisa', 'cab', 'diluh'] },
{ id: 'bronquiolite', n: 'Bronquiolite viral aguda', cid: 'J21.9', s: ['PS', 'UBS'], cat: 'Respiratório', busca: 'vsr lactente chiado', so: 'P',
  al: ['1º episódio de sibilância em < 2 anos após coriza.', 'Internar: SpO₂ < 92%, apneia, tiragem importante, ingesta < 50%, < 3 meses, prematuro ou cardiopata.', 'Não usar de rotina: salbutamol, corticoide, antibiótico.'],
  rx: [{ t: 'Suporte', p: 'P', i: [lavNasal, dip(),
    I('Oxigênio', 'cateter nasal', 'inalatória', { p: '0,5 a 2 L/min', f: 'contínuo', se: 'se SpO₂ < 92%', alt: 1 }) ] }],
  ori: ['Oferecer peito ou líquidos em volumes menores e mais vezes.', 'Pico entre o 3º e o 5º dia. Voltar se esforço, pausas ou recusa alimentar.'], fo: ['bva'] },
{ id: 'laringite', n: 'Laringite (crupe)', cid: 'J05.0', s: ['PS'], cat: 'Respiratório', busca: 'crupe estridor tosse ladrante', so: 'P',
  al: ['Estridor em repouso: moderada a grave.', 'Manter a criança calma, no colo. Toxemia e sialorreia: epiglotite.'],
  rx: [{ t: 'Tratamento', p: 'P', i: [
    I('Dexametasona', '4 mg/mL, ampola de 2,5 mL (10 mg)', 'VO ou IM', { k: .6, mx: 10, c: 4, f: 'dose única', dil: 'Pode dar a solução injetável por via oral, com suco.', obs: 'Em caso leve, 0,15 mg/kg também funciona.' }),
    I('Epinefrina', '1 mg/mL, ampola de 1 mL', 'nebulização', { k: .5, u: 'mL', mx: 5, f: 'dose única; pode repetir em 2 h', se: 'se estridor em repouso', dil: 'Usar pura; completar com SF 0,9% até 3 a 5 mL se o volume for pequeno.', alt: 1, obs: 'Observar por 2 a 4 h (efeito rebote).' }) ] }],
  ori: ['Voltar se barulho ao respirar em repouso, palidez ou cansaço.'], fo: ['crupe'] },

/* ================= GASTROINTESTINAL ================= */
{ id: 'diarreia', n: 'Diarreia aguda e gastroenterite', cid: 'A09', s: ['PS', 'UBS'], cat: 'Digestivo', sg: 1, busca: 'vomito virose desidratacao soro plano gastroenterite',
  al: ['Desidratação grave: letargia, incapaz de beber, prega que volta em > 2 s, pulso fraco. Plano C.', 'Sangue nas fezes com toxemia: antibiótico.', 'Loperamida: nunca em criança, febre ou disenteria.'],
  calc: p => { const lact = p.meses != null && p.meses < 12;
    return [`Plano A (sem desidratação): SRO após cada evacuação, ${lact ? '50 a 100 mL' : p.meses != null && p.meses <= 120 ? '100 a 200 mL' : p.ped ? '50 a 100 mL (< 1 ano) ou 100 a 200 mL (1 a 10 anos)' : 'à vontade'}.`,
      `Plano B (desidratação, na unidade): SRO ${p.peso ? `${fmtVol(p.peso * 50)} a ${fmtVol(p.peso * 100)}` : '50 a 100 mL/kg'} em 4 a 6 h.`,
      lact ? `Plano C (grave, < 1 ano), SF ou Ringer: ${V(p, 30)} em 1 h; depois ${V(p, 70)} em 5 h.` : `Plano C (grave, ≥ 1 ano), SF ou Ringer: ${V(p, 30)} em 30 min; depois ${V(p, 70)} em 2 h 30 min.`,
      ...(p.ped && p.meses == null ? ['Menor de 1 ano, plano C: 30 mL/kg em 1 h e 70 mL/kg em 5 h.'] : []),
      'Recém-nascido ou menor de 5 anos com cardiopatia grave: começar com 10 mL/kg. Idoso ou cardiopata: individualizar.']; },
  rx: [{ t: 'Casa', i: [
    I('Sais de reidratação oral', 'envelope para 1 litro', 'VO', { a: '1 envelope em 1 L de água filtrada', p: '1 envelope em 1 L de água filtrada', fn: p => 'após cada evacuação, ' + (p.meses != null && p.meses < 12 ? '50 a 100 mL' : p.meses != null && p.meses <= 120 ? '100 a 200 mL' : p.ped ? '50 a 100 mL (< 1 ano) ou 100 a 200 mL (1 a 10 anos)' : 'à vontade'), dur: 'enquanto durar a diarreia (descartar após 24 h)' }),
    I('Sulfato de zinco', 'xarope 4 mg/mL ou comprimido de 20 mg', 'VO', { w: 'P', fm: [[6, '10 mg (2,5 mL)'], [60, '20 mg (5 mL)'], [999, 'não indicado de rotina após 5 anos']], f: '1x/dia', dur: 'por 10 a 14 dias' }),
    ond({ fx: [[30, '4 mg (6 meses a 2 anos: 2 mg)'], [999, '8 mg']], a: '8 mg', f: 'dose única', se: 'se vômitos persistentes', obs: 'Doses dos planos do MS.' }),
    dip({ se: 'se dor ou febre' }) ] },
   { t: 'Disenteria com comprometimento geral', i: [
    I('Ciprofloxacino', 'comprimido de 500 mg', 'VO', { w: 'A', a: '500 mg', f: 'de 12/12 h', dur: 'por 3 dias', g: 1, alt: 1 }),
    azi({ w: 'P', f: '1x no 1º dia; depois metade da dose (5 mg/kg) 1x/dia por mais 4 dias', dur: undefined, mi: 3, alt: 1 }),
    ceft({ dur: 'por 3 a 5 dias', se: 'alternativa', alt: 1, via: 'IM ou IV' }) ] }],
  ori: ['Manter alimentação habitual e aleitamento. Evitar refrigerante e suco industrializado.', 'Voltar se sangue, vômitos repetidos, muita sede, pouca urina ou sem melhora em 2 dias.'], fo: ['diar'] },
{ id: 'verminose', n: 'Parasitoses intestinais', cid: 'B82.9', s: ['UBS'], cat: 'Digestivo', busca: 'verme lombriga giardia ascaris oxiuro amebiase',
  al: ['Ascaridíase com vômitos e distensão: pensar em suboclusão.'],
  rx: [{ t: 'Helmintos', i: [I('Albendazol', 'comprimido de 400 mg ou suspensão 40 mg/mL (10 mL)', 'VO', { a: '400 mg', p: '400 mg (10 mL)', f: 'dose única', mi: 12, g: 1, obs: 'De 1 a 2 anos: 200 mg (5 mL). Estrongiloides: por 3 dias, ou ivermectina. Oxiúro: repetir em 14 dias.' })] },
   { t: 'Giardíase ou amebíase', i: [I('Metronidazol', '40 mg/mL, suspensão (adulto: comprimido 250 mg)', 'VO', { a: 'giardíase: 250 mg de 8/8 h por 5 a 7 dias; amebíase: 500 a 750 mg de 8/8 h por 7 a 10 dias', k: 15, dia: 3, mx: 250, c: 40, f: '', fp: 'de 8/8 h por 5 dias (amebíase: 35 a 50 mg/kg/dia por 7 a 10 dias)', alt: 1, g: 2, obs: 'Sem álcool durante o uso e até 24 h depois.' })] }],
  ori: ['Lavar mãos e alimentos, água filtrada, andar calçado.'], fo: ['bolso', 'diar', 'ist'], nv: 'albendazol de 1 a 2 anos; repetição no oxiúro' },
{ id: 'gastrite', n: 'Dispepsia, gastrite e refluxo', cid: 'K29 / K21', s: ['PS', 'UBS'], cat: 'Digestivo', busca: 'azia queimacao estomago epigastralgia h pylori',
  al: ['Dor epigástrica em > 40 anos ou com fator de risco: fazer ECG.', 'Endoscopia: perda de peso, disfagia, anemia, sangramento, ou início após os 40 a 45 anos.'],
  rx: [{ t: 'No pronto-socorro', p: 'A', i: [
    I('Omeprazol', 'pó, frasco de 40 mg', 'IV', { a: '40 mg', f: 'dose única', dil: 'Reconstituir com o diluente próprio (10 mL), em 3 a 5 min.' }), meto({ se: 'se náusea' }), dipIV({ alt: 1 })] },
   { t: 'Casa', p: 'A', i: [
    I('Omeprazol', 'cápsula de 20 mg', 'VO', { a: '20 mg', f: '1x/dia, 30 min antes do café', dur: 'por 4 a 8 semanas' }),
    I('Hidróxido de alumínio', '60 mg/mL, suspensão', 'VO', { a: '10 mL', f: 'até 4x/dia', se: 'se queimação', dur: 'por até 7 dias', alt: 1 }) ] },
   { t: 'Erradicação de H. pylori (14 dias)', p: 'A', i: [
    I('Omeprazol + amoxicilina + claritromicina', '20 mg + 1 g + 500 mg', 'VO', { a: '1 dose de cada', f: 'de 12/12 h', dur: 'por 14 dias', al: 'pen', g: 2, alt: 1 }) ] }],
  ori: ['Suspender AINE. Evitar álcool, cigarro e deitar após comer.'], fo: ['msd', 'diluh', 'bula'], nv: 'hidróxido de alumínio' },
{ id: 'colica-biliar', n: 'Cólica biliar', cid: 'K80.2', s: ['PS'], cat: 'Digestivo', busca: 'vesicula pedra colecistite',
  al: ['Febre, Murphy positivo ou dor > 6 h: colecistite. Icterícia com febre: colangite.', 'Pedir hemograma, amilase ou lipase, bilirrubinas e ultrassom.'],
  rx: [{ t: 'Analgesia', p: 'A', i: [dipIV(), I('Escopolamina', '20 mg/mL, ampola de 1 mL', 'IV lento', { a: '20 mg (1 mL)', f: 'até de 8/8 h', dil: '1 mL + 19 mL de SF 0,9%.' }), cetoIV(), ondIV({ se: 'se náusea' }), tram({ alt: 1 })] }],
  ori: ['Dieta pobre em gordura e encaminhamento à cirurgia.'], fo: ['samu', 'diluh'] },
{ id: 'constipacao', n: 'Constipação intestinal', cid: 'K59.0', s: ['UBS', 'PS'], cat: 'Digestivo', busca: 'intestino preso fecaloma',
  al: ['Afastar obstrução: vômitos, distensão, parada de gases.', 'Sangramento, anemia ou perda de peso: colonoscopia.'],
  rx: [{ t: 'Tratamento', i: [
    I('Lactulose', '667 mg/mL, xarope', 'VO', { a: '15 a 30 mL', k: 1, u: 'mL', mx: 30, f: '1x/dia, ajustar pelo efeito', mi: 6 }),
    I('Polietilenoglicol sem eletrólitos', 'pó', 'VO', { a: '17 g em 200 mL de água', k: .5, u: 'g', mx: 17, f: '1x/dia', se: 'alternativa (1ª escolha na criança, se disponível)', mi: 24, alt: 1 }) ] }],
  ori: ['Mais água, fibras e atividade física; sentar no vaso após as refeições.'], fo: ['dosesh', 'sbp', 'bula'], nv: 'lactulose na criança; polietilenoglicol de manutenção' },
{ id: 'hemorroida', n: 'Hemorroida e fissura anal', cid: 'K64 / K60', s: ['UBS', 'PS'], cat: 'Digestivo', busca: 'sangramento anal',
  al: ['Sangramento em > 45 anos: colonoscopia.', 'Trombose com < 72 h e dor intensa: avaliar cirurgia.'],
  rx: [{ t: 'Tratamento', p: 'A', i: [I('Lidocaína + hidrocortisona', 'pomada retal', 'tópica', { a: 'aplicar fina camada', f: '2 a 3x/dia', dur: 'por até 7 dias' }), I('Lactulose', '667 mg/mL, xarope', 'VO', { a: '15 mL', f: '1x/dia' }), dip()] }],
  ori: ['Banho de assento morno por 10 a 15 min, 3x/dia.'], fo: ['msd', 'dosesh', 'bula'], nv: 'pomada de lidocaína + hidrocortisona' },

/* ================= CARDIOVASCULAR E METABÓLICO ================= */
{ id: 'has', n: 'Hipertensão arterial (ambulatorial)', cid: 'I10', s: ['UBS'], cat: 'Cardiovascular e metabólico', busca: 'pressao alta losartana',
  al: ['Meta geral: < 130/80 mmHg.', 'Iniciar com 2 fármacos na maioria. Monoterapia: PA 130 a 139/80 a 89 de alto risco, estágio 1 de baixo risco, muito idoso ou frágil.', 'Gestação: IECA e BRA são contraindicados.'],
  rx: [{ t: 'Combinação inicial (BRA ou IECA + BCC ou diurético)', p: 'A', i: [
    I('Losartana', 'comprimido de 50 mg', 'VO', { a: '50 mg', f: '1 a 2x/dia (máximo 100 mg/dia)', dur: 'uso contínuo', g: 1, obs: 'Checar K⁺ e creatinina em 2 a 4 semanas. Não associar a IECA.' }),
    I('Anlodipino', 'comprimido de 5 mg', 'VO', { a: '5 mg', f: '1x/dia (máximo 10 mg)', dur: 'uso contínuo', obs: 'Pode causar edema de tornozelo.' }),
    I('Clortalidona', 'comprimido de 12,5 e 25 mg', 'VO', { a: '12,5 mg', f: '1x/dia pela manhã (máximo 25 mg)', dur: 'uso contínuo', se: 'no lugar do anlodipino ou como 3º fármaco', g: 2, al: 'sulfa', alt: 1, obs: 'Se indisponível: hidroclorotiazida 25 mg.' }),
    I('Enalapril', 'comprimido de 10 e 20 mg', 'VO', { a: '10 mg', f: 'de 12/12 h (máximo 40 mg/dia)', dur: 'uso contínuo', se: 'no lugar da losartana', g: 1, alt: 1, obs: 'Pode causar tosse e angioedema.' }) ] },
   { t: 'Gestante', p: 'A', i: [I('Metildopa', 'comprimido de 250 mg', 'VO', { a: '250 mg', f: 'de 8/8 h (máximo 2 g/dia)', dur: 'uso contínuo', alt: 1 })] }],
  ori: ['Menos sal, mais atividade física, perder peso, reduzir álcool.', 'Exames: creatinina, K⁺, glicemia, lipídios, urina, ácido úrico e ECG.', 'Retorno em 30 dias.'], fo: ['has', 'rename'] },
{ id: 'crise-hipertensiva', n: 'Elevação importante da PA e emergência hipertensiva', cid: 'I10 / I16', s: ['PS', 'UBS'], cat: 'Cardiovascular e metabólico', busca: 'urgencia hipertensiva pressao alta pico captopril',
  al: ['Emergência: PA ≥ 180/110 mmHg com lesão aguda de órgão-alvo (AVC, SCA, EAP, dissecção, encefalopatia, eclâmpsia).', 'Sem lesão aguda: conduta ambulatorial. Observar 30 min em ambiente calmo e tratar dor ou ansiedade.', 'Nifedipino de ação rápida é proscrito fora da gestação. Nada sublingual.'],
  rx: [{ t: 'Sem lesão aguda: ajustar e dar alta', p: 'A', i: [
    I('Reiniciar ou otimizar os anti-hipertensivos de uso', 'ver Hipertensão arterial', 'VO', { a: 'conforme prescrição prévia', f: 'uso contínuo', obs: 'Reavaliar na UBS em até 7 dias.' }),
    I('Captopril', 'comprimido de 25 mg', 'VO', { a: '25 mg', f: 'dose única', se: 'opcional, em sintomático após 30 min de repouso; reavaliar em 1 h', g: 1, alt: 1 }) ] },
   { t: 'Emergência: UTI e fármaco IV', p: 'A', i: [
    I('Nitroprussiato de sódio', '25 mg/mL, ampola de 2 mL (50 mg)', 'IV contínuo', { a: 'iniciar 0,25 mcg/kg/min (até 10)', f: 'titular a cada 5 min', dil: '1 ampola + 248 mL de SG 5% = 200 mcg/mL. Proteger da luz. Vazão na aba Calculadoras.', se: 'maioria das emergências', alt: 1, g: 2 }),
    I('Nitroglicerina', '5 mg/mL, ampola de 10 mL (50 mg)', 'IV contínuo', { a: 'iniciar 5 a 10 mcg/min', f: 'aumentar a cada 5 min', dil: '1 ampola + 240 mL de SG 5% = 200 mcg/mL (frasco de vidro ou sem PVC).', se: 'SCA ou edema agudo de pulmão', alt: 1, obs: 'Não usar com sildenafila ou similar (48 h) nem em infarto de VD.' }),
    I('Metoprolol', '1 mg/mL, ampola de 5 mL', 'IV lento', { a: '5 mg (1 ampola)', f: 'a cada 10 min, se necessário, até 20 mg', se: 'SCA ou dissecção (antes do nitroprussiato)', dil: 'Sem diluir, em 2 a 5 min.', alt: 1 }) ] }],
  ori: ['Metas: reduzir até 25% na 1ª hora; 160/100 em 2 a 6 h; normal em 24 a 48 h.', 'AVC isquêmico: só tratar se ≥ 220/120, ou < 185/110 para trombólise. Dissecção: meta própria, mais rápida e mais baixa.'], fo: ['has'] },
{ id: 'eclampsia', n: 'Pré-eclâmpsia grave e eclâmpsia', cid: 'O14.1 / O15', s: ['PS'], cat: 'Saúde da mulher', busca: 'gestante convulsao magnesio hellp',
  al: ['≥ 20 semanas (ou puerpério) com PA ≥ 140/90 e proteinúria ou lesão de órgão. Grave: ≥ 160/110, cefaleia, escotomas, dor epigástrica.', 'Dar o sulfato antes de transferir.', 'Manter o sulfato só se: patelar presente, FR ≥ 16 e diurese ≥ 25 mL/h.'],
  rx: [{ t: 'Prevenção e tratamento da convulsão', p: 'A', i: [
    I('Sulfato de magnésio (ataque)', '50%, ampola de 10 mL (5 g)', 'IV lento', { a: '4 g (8 mL)', f: 'em 15 a 20 min', dil: '8 mL da ampola a 50% + 12 mL de água destilada = 20 mL. Se a ampola for a 10%: 40 mL (4 ampolas), sem diluir.' }),
    I('Sulfato de magnésio (manutenção IV)', '50%, ampola de 10 mL (5 g)', 'IV contínuo', { a: '1 g/h (100 mL/h)', f: 'por 24 h após o parto ou a última crise', dil: '1 ampola (10 mL) + 490 mL de SF 0,9% = 10 mg/mL.' }),
    I('Sulfato de magnésio (esquema IM, Pritchard)', '50%, ampola de 10 mL (5 g)', 'IM profundo', { a: '5 g (10 mL) em cada glúteo após o ataque IV; depois 5 g', f: 'de 4/4 h, alternando', se: 'se não houver bomba ou para transferência', alt: 1 }) ] },
   { t: 'PA ≥ 160/110 mmHg', p: 'A', i: [
    I('Hidralazina', '20 mg/mL, ampola de 1 mL', 'IV lento', { a: '5 mg (5 mL da solução)', f: 'repetir a cada 20 min, até 15 mg', dil: '1 mL + 19 mL de água destilada = 1 mg/mL.' }),
    I('Nifedipino', 'comprimido de 10 mg', 'VO (nunca sublingual)', { a: '10 mg', f: 'repetir 10 a 20 mg a cada 20 a 30 min', se: 'se não houver hidralazina', alt: 1 }) ] }],
  ori: ['Antídoto: gluconato de cálcio 10%, 10 mL IV em 3 min.', 'Meta: 140 a 150/90 a 100 mmHg. Decúbito lateral esquerdo e transferência para maternidade de alto risco.'], fo: ['has', 'bula'] },
{ id: 'sca', n: 'Síndrome coronariana aguda', cid: 'I21 / I20.0', s: ['PS'], cat: 'Cardiovascular e metabólico', busca: 'infarto iam dor toracica trombolise angina',
  al: ['ECG em até 10 min. Repetir se dor persistir; fazer V3R, V4R, V7 e V8 se parede inferior.', 'Com supra: angioplastia em até 120 min; se não for possível, trombólise em até 30 min (sintomas < 12 h).', 'Oxigênio só se SpO₂ < 90%.'],
  rx: [{ t: 'Imediato', p: 'A', i: [
    I('AAS', 'comprimido de 100 mg', 'VO, mastigar', { a: '300 mg (3 comprimidos)', f: 'dose única; depois 100 mg/dia', al: 'aine' }),
    I('Clopidogrel', 'comprimido de 75 mg', 'VO', { a: '300 mg (4 comprimidos); 600 mg se angioplastia; 75 mg se > 75 anos com trombólise', f: 'ataque; depois 75 mg/dia' }),
    I('Enoxaparina', 'seringa de 60 mg/0,6 mL (100 mg/mL)', 'SC', { a: '1 mg/kg', k: 1, c: 100, kg: 1, mx: 100, f: 'de 12/12 h', obs: '≥ 75 anos: 0,75 mg/kg de 12/12 h, sem bolus. ClCr < 30: 1 mg/kg 1x/dia. Com trombólise em < 75 anos: bolus IV de 30 mg antes.' }),
    I('Dinitrato de isossorbida', 'comprimido sublingual de 5 mg', 'SL', { a: '5 mg', f: 'a cada 5 min, até 3 vezes', se: 'se dor e PAS > 100', obs: 'Não usar em infarto de VD nem com sildenafila (24 a 48 h).' }),
    I('Atorvastatina', 'comprimido de 40 e 80 mg', 'VO', { a: '80 mg', f: '1x/dia', g: 1 }), morf({ se: 'se dor refratária', alt: 1 }) ] },
   { t: 'Trombólise (supra, sem contraindicação)', p: 'A', i: [
    I('Tenecteplase', 'frasco de 40 ou 50 mg (5 mg/mL)', 'IV em bolus', { a: '< 60 kg: 30 mg; 60 a 69: 35; 70 a 79: 40; 80 a 89: 45; ≥ 90 kg: 50 mg', fxk: [[59.9, '30 mg (6 mL)'], [69.9, '35 mg (7 mL)'], [79.9, '40 mg (8 mL)'], [89.9, '45 mg (9 mL)'], [999, '50 mg (10 mL)']], f: 'dose única em 5 a 10 s', dil: 'Só com o diluente próprio. Lavar o acesso com SF antes e depois (incompatível com glicose).', obs: '> 75 anos: metade da dose.', alt: 1 }) ] }],
  ori: ['Betabloqueador oral em 24 h se não houver IC, choque ou bloqueio.', 'Transferir para hemodinâmica após a trombólise (2 a 24 h; imediata se falha).'], fo: ['sca', 'samu', 'msd', 'bula'], nv: 'tenecteplase: faixas de peso; atorvastatina 80 mg' },
{ id: 'avc', n: 'AVC isquêmico agudo', cid: 'I63.9', s: ['PS'], cat: 'Cardiovascular e metabólico', busca: 'derrame trombolise alteplase nihss',
  al: ['Glicemia, hora do início (último visto bem) e TC sem contraste em até 25 min.', 'Trombólise até 4,5 h; trombectomia até 24 h em casos selecionados.', 'PA para trombolisar: < 185/110; manter < 180/105 por 24 h. Sem trombólise: tratar só se ≥ 220/120 (reduzir 15% em 24 h).'],
  rx: [{ t: 'Trombólise', p: 'A', i: [I('Alteplase', 'frasco de 50 mg/50 mL (1 mg/mL)', 'IV', { a: '0,9 mg/kg', k: .9, c: 1, kg: 1, mx: 90, f: '10% em bolus de 1 min e 90% em 60 min', dil: 'Reconstituir com o diluente próprio (1 mg/mL). Não agitar.', obs: 'Sem antiagregante ou anticoagulante por 24 h.', alt: 1 })] },
   { t: 'Sem trombólise', p: 'A', i: [I('AAS', 'comprimido de 100 mg', 'VO ou SNG', { a: '300 mg', f: 'dose única; depois 100 mg/dia', se: 'após TC sem sangue e teste de deglutição', al: 'aine' }),
    I('Clopidogrel', 'comprimido de 75 mg', 'VO', { a: '300 mg', f: 'ataque; depois 75 mg/dia por 21 dias', se: 'associar se AIT de alto risco ou AVC leve (NIHSS ≤ 3)', alt: 1 }), I('Atorvastatina', 'comprimido de 40 mg', 'VO', { a: '40 a 80 mg', f: '1x/dia', g: 1 })] }],
  ori: ['Jejum até avaliar a deglutição. Glicemia de 140 a 180. Tratar febre.', 'Transferir para unidade de AVC.'], fo: ['has', 'msd', 'bula'], nv: 'AAS e clopidogrel; atorvastatina' },
{ id: 'eap', n: 'Insuficiência cardíaca descompensada e EAP', cid: 'I50.9 / J81', s: ['PS'], cat: 'Cardiovascular e metabólico', busca: 'edema agudo pulmao congestao dispneia',
  al: ['Sentar o paciente. VNI (CPAP 5 a 10 cmH₂O) se desconforto.', 'Procurar causa: SCA, arritmia, crise hipertensiva, infecção, má adesão.'],
  rx: [{ t: 'Quente e congesto', p: 'A', i: [
    I('Furosemida', '10 mg/mL, ampola de 2 mL (20 mg)', 'IV', { a: '40 mg (2 ampolas); se já usa, 1 a 2,5x a dose oral diária', f: 'repetir em 30 a 60 min conforme diurese', dil: 'Sem diluir, em 1 a 2 min.' }),
    I('Nitroglicerina', '5 mg/mL, ampola de 10 mL (50 mg)', 'IV contínuo', { a: 'iniciar 5 a 10 mcg/min', f: 'aumentar a cada 5 min', se: 'se PAS > 110 mmHg', dil: '1 ampola + 240 mL de SG 5% = 200 mcg/mL.' }),
    morf({ a: '2 mg', se: 'só se muita ansiedade ou dor; não usar de rotina', alt: 1 }) ] },
   { t: 'Frio (má perfusão, PAS < 90)', p: 'A', i: [I('Dobutamina', '12,5 mg/mL, ampola de 20 mL (250 mg)', 'IV contínuo', { a: 'iniciar 2,5 mcg/kg/min (até 20)', f: 'titular', dil: '1 ampola + 230 mL de SG 5% ou SF 0,9% = 1 mg/mL.', alt: 1 })] }],
  ori: ['Meta de diurese: > 100 a 150 mL/h nas primeiras 6 h.', 'Na alta: reduzir sal, pesar todo dia, retorno em 7 dias.'], fo: ['samu', 'diluh', 'has', 'sbc'], nv: 'nitroglicerina: titulação; furosemida em quem já usa' },
{ id: 'taquiarritmia', n: 'Taquiarritmias', cid: 'I47 / I48', s: ['PS'], cat: 'Cardiovascular e metabólico', busca: 'tsv fibrilacao atrial fa taquicardia supraventricular',
  al: ['Instável (hipotensão, dor torácica, dispneia, síncope): cardioversão sincronizada. TSV e flutter: 50 a 100 J; FA: 120 a 200 J; TV: 100 J. Criança: 0,5 a 1 J/kg.', 'Fibrilação atrial > 48 h ou sem data: anticoagular antes de reverter.'],
  rx: [{ t: 'TSV estável (QRS estreito, regular)', i: [I('Adenosina', '3 mg/mL, ampola de 2 mL (6 mg)', 'IV em bolus', { a: '6 mg (1 ampola); se falhar, 12 mg (2 ampolas), até 2x', k: .1, mx: 6, c: 3, f: 'bolus rápido + flush de 20 mL', fp: 'bolus rápido + flush de 5 a 10 mL; 2ª dose 0,2 mg/kg (máx. 12 mg)', dil: 'Sem diluir, em veia proximal. Fazer manobra vagal antes.', obs: 'Contraindicada na asma grave.' })] },
   { t: 'FA de alta resposta estável: controle de FC', p: 'A', i: [I('Metoprolol', '1 mg/mL, ampola de 5 mL', 'IV lento', { a: '5 mg (1 ampola)', f: 'a cada 5 a 10 min, até 15 mg', dil: 'Sem diluir, em 2 a 5 min.', alt: 1, obs: 'Não usar em IC descompensada ou broncoespasmo.' })] },
   { t: 'TV estável, ou FA com IC', p: 'A', i: [I('Amiodarona', '50 mg/mL, ampola de 3 mL (150 mg)', 'IV', { a: '150 mg (1 ampola) em 10 min (FA: 300 mg em 30 a 60 min)', f: 'depois 1 mg/min por 6 h e 0,5 mg/min por 18 h', dil: 'Ataque: 1 ampola + 100 mL de SG 5%. Manutenção: 6 ampolas (900 mg) + 482 mL de SG 5% (1,8 mg/mL): 33 mL/h por 6 h, depois 17 mL/h.', g: 1, alt: 1 })] }],
  ori: ['Na FA, calcular CHA₂DS₂-VA para decidir anticoagulação.'], fo: ['samu', 'diluh', 'sbc'], nv: 'amiodarona 300 mg na FA' },
{ id: 'dm2', n: 'Diabetes tipo 2', cid: 'E11', s: ['UBS'], cat: 'Cardiovascular e metabólico', busca: 'glicose metformina insulina',
  al: ['Diagnóstico: 2 exames alterados (jejum ≥ 126, HbA1c ≥ 6,5%, TOTG 2 h ≥ 200), ou glicemia ≥ 200 com sintomas.', 'Glicemia > 300, sintomas ou HbA1c > 9 a 10%: considerar insulina desde o início.'],
  rx: [{ t: 'Oral', p: 'A', i: [
    I('Metformina', 'comprimido de 500 e 850 mg', 'VO', { a: '500 mg; subir 500 mg por semana até 2 g/dia (máximo 2.550 mg/dia)', f: '1 a 2x/dia, com refeição', dur: 'uso contínuo', obs: 'TFG 30 a 45: máximo 1 g/dia. TFG < 30: não usar.', g: 2 }),
    I('Dapagliflozina', 'comprimido de 10 mg', 'VO', { a: '10 mg', f: '1x/dia', dur: 'uso contínuo', se: 'prioridade se IC, doença renal ou cardiovascular', obs: 'Não iniciar se TFG < 25. Suspender em doença aguda ou jejum (risco de cetoacidose).', g: 1, alt: 1 }),
    I('Gliclazida MR', 'comprimido de 30 e 60 mg', 'VO', { a: '30 mg', f: '1x/dia no café (máximo 120 mg)', dur: 'uso contínuo', obs: 'Risco de hipoglicemia.', g: 1, alt: 1 }) ] },
   { t: 'Insulina', p: 'A', i: [I('Insulina NPH', '100 UI/mL', 'SC', { a: '10 UI (ou 0,1 a 0,2 UI/kg)', f: '1x/dia, ao deitar', dur: 'subir 2 UI a cada 3 dias até jejum de 80 a 130 mg/dL', alt: 1 })] }],
  ori: ['HbA1c a cada 3 meses até a meta (em geral < 7%).', 'Fundo de olho, pés, creatinina e albuminúria todo ano. Estatina conforme o risco.'], fo: ['dm2', 'rename'] },
{ id: 'cad', n: 'Cetoacidose diabética', cid: 'E10.1 / E11.1', s: ['PS'], cat: 'Cardiovascular e metabólico', busca: 'cad hiperglicemia cetona ehh',
  al: ['Glicemia > 200, pH < 7,3 ou bicarbonato < 15, e cetonemia > 3 mmol/L.', 'Dosar K⁺ antes da insulina. Se < 3,3 mEq/L: repor primeiro.', 'Criança: risco de edema cerebral. Sem bolus de insulina e hidratação lenta (déficit em 24 a 48 h).'],
  calc: p => [p.ped ? `SF 0,9% na 1ª hora: ${V(p, 10)}.` : `SF 0,9% na 1ª hora: ${V(p, 15)} a ${V(p, 20)}; depois 250 a 500 mL/h conforme sódio e diurese.`,
    `Insulina regular: 0,1 UI/kg/h${p.peso ? ` = ${fmt(p.peso * .1)} UI/h = ${fmt(p.peso * .1)} mL/h da solução de 1 UI/mL` : ''}.${p.ped ? ' Iniciar 1 h após o soro; 0,05 UI/kg/h é aceitável.' : ''}`,
    'K⁺ de 3,3 a 5,2 mEq/L e com diurese: repor potássio junto. K⁺ > 5,2: repetir em 2 h.',
    'Glicemia de 200 a 250: trocar para soro com glicose 5% e manter a insulina até resolver a acidose.'],
  rx: [{ t: 'Tratamento', i: [
    sf({ a: '15 a 20 mL/kg na 1ª hora', p: '10 mL/kg na 1ª hora', fn: p => p.peso ? (p.ped ? fmtVol(p.peso * 10) : `${fmtVol(p.peso * 15)} a ${fmtVol(p.peso * 20)}`) : '' }),
    I('Insulina regular', '100 UI/mL', 'IV contínuo', { a: '0,1 UI/kg/h', k: .1, u: 'UI/h', c: 1, uv: 'mL/h', kg: 1, f: 'em bomba', dil: '100 UI (1 mL) + 99 mL de SF 0,9% = 1 UI/mL. Desprezar 20 mL no equipo.', se: 'só se K⁺ ≥ 3,3' }),
    I('Cloreto de potássio 19,1%', 'ampola de 10 mL (25 mEq)', 'IV (sempre diluído)', { a: '1 ampola em 1 L de soro (25 mEq/L)', p: '40 mEq/L no soro de manutenção', f: '10 a 30 mEq/h', fp: 'velocidade conforme o protocolo pediátrico', dil: 'NUNCA em bolus. Em veia periférica, máximo de 40 mEq/L.', obs: 'Meta de K⁺: 4 a 5 mEq/L.', alt: 1 }) ] }],
  ori: ['Glicemia de 1/1 h; eletrólitos e gasometria de 2 a 4 h.', 'Bicarbonato só se pH < 7,0 (adulto).', 'Aplicar insulina SC 1 a 2 h antes de desligar a bomba.'], fo: ['cad', 'bula'] },
{ id: 'dislipidemia', n: 'Dislipidemia', cid: 'E78.5', s: ['UBS'], cat: 'Cardiovascular e metabólico', busca: 'colesterol estatina triglicerides',
  al: ['Decidir pelo risco cardiovascular e meta de LDL.', 'Triglicérides ≥ 500 mg/dL: risco de pancreatite.'],
  rx: [{ t: 'Estatina', p: 'A', i: [
    I('Sinvastatina', 'comprimido de 20 e 40 mg', 'VO', { a: '20 a 40 mg', f: 'à noite', dur: 'uso contínuo', g: 1, obs: 'Com anlodipino, máximo de 20 mg.', se: 'risco baixo a intermediário' }),
    I('Atorvastatina', 'comprimido de 20, 40 e 80 mg', 'VO', { a: '40 a 80 mg', f: '1x/dia', dur: 'uso contínuo', g: 1, se: 'risco alto ou muito alto', alt: 1 }),
    I('Ciprofibrato', 'comprimido de 100 mg', 'VO', { a: '100 mg', f: '1x/dia', se: 'se triglicérides ≥ 500', g: 1, alt: 1, obs: 'Não associar a genfibrozila.' }) ] }],
  ori: ['Repetir lipídios em 6 a 12 semanas. Voltar se dor muscular intensa ou urina escura.'], fo: ['dislip', 'rename'] },
{ id: 'hipotireoidismo', n: 'Hipotireoidismo', cid: 'E03.9', s: ['UBS'], cat: 'Cardiovascular e metabólico', busca: 'tsh levotiroxina',
  al: ['Tratar se TSH > 10, ou gestante, ou sintomático com TSH alto persistente.'],
  rx: [{ t: 'Reposição', p: 'A', i: [I('Levotiroxina', 'comprimidos de 25 a 200 mcg', 'VO', { a: '1,6 mcg/kg/dia', k: 1.6, u: 'mcg', kg: 1, mx: 200, f: '1x/dia, em jejum, 30 a 60 min antes do café', dur: 'uso contínuo', obs: '> 60 anos ou coronariopata: iniciar 12,5 a 25 mcg. Arredondar para o comprimido disponível.' })] }],
  ori: ['TSH em 6 a 8 semanas. Separar 4 h de ferro e cálcio.'], fo: ['msd', 'dosesh'] },
{ id: 'anemia', n: 'Anemia ferropriva', cid: 'D50.9', s: ['UBS'], cat: 'Cardiovascular e metabólico', busca: 'ferro hemoglobina',
  al: ['Homem ou mulher pós-menopausa: investigar sangramento digestivo.', 'Transfundir se instável ou Hb < 7 g/dL (< 8 se cardiopata).'],
  rx: [{ t: 'Ferro oral', i: [I('Sulfato ferroso', '25 mg Fe/mL em gotas (adulto: comprimido de 40 mg Fe)', 'VO', { a: '120 mg de Fe (3 comprimidos)', k: 4, u: 'mg de Fe', c: 25, gt: 20, mx: 60, f: '1x/dia, 1 h antes do almoço', fp: '1x/dia, 30 min antes da refeição', dur: 'por 3 a 6 meses', obs: 'Dar com suco cítrico; escurece as fezes. Dose do PCDT do MS. Idoso: 15 mg/dia pode bastar. Gestante: 60 a 200 mg/dia + ácido fólico 0,4 mg. Se não tolerar, reduzir a dose. Criança: 3 a 6 mg/kg/dia, máximo de 60 mg/dia.' })] }],
  ori: ['Repetir hemograma em 4 semanas (esperado +1 g/dL).', 'Tratar verminose em área endêmica.'], fo: ['ferro'] },

/* ================= DOR E NEURO ================= */
{ id: 'enxaqueca', n: 'Cefaleia e enxaqueca', cid: 'G43.9', s: ['PS', 'UBS'], cat: 'Dor e neurológico', busca: 'dor de cabeca migranea',
  al: ['Alerta: súbita e intensa, febre com rigidez de nuca, déficit focal, > 50 anos de início recente, gestante, câncer, HIV, trauma.', 'Opioide não é recomendado.'],
  rx: [{ t: 'No pronto-socorro', i: [dipIV(), meto(), cetoIV(), I('Dexametasona', '4 mg/mL, ampola de 2,5 mL (10 mg)', 'IV', { w: 'A', a: '4 mg (1 mL)', f: 'dose única; pode repetir em 12 a 24 h', obs: 'Dose do CAB 28. Outros protocolos usam 10 mg.', se: 'para evitar recorrência se crise > 72 h', dil: 'Diluir em 100 mL de SF 0,9%, em 10 min.', alt: 1 })] },
   { t: 'Casa', i: [
    I('Naproxeno', 'comprimido de 500 mg', 'VO', { w: 'A', a: '500 mg', f: 'no início da dor; repetir em 12 h se necessário', g: 1, al: 'aine' }),
    I('Sumatriptana', 'comprimido de 50 mg', 'VO', { w: 'A', a: '50 mg', f: 'no início da dor; repetir após 2 h (máximo 200 mg/dia)', g: 2, alt: 1, obs: 'Contraindicada em coronariopatia, AVC ou HAS não controlada.' }),
    dip({ w: 'P' }), ibu({ w: 'P' }) ] },
   { t: 'Prevenção (≥ 4 dias de dor por mês)', p: 'A', i: [I('Propranolol', 'comprimido de 40 mg', 'VO', { a: '20 a 40 mg', f: 'de 12/12 h', dur: 'por pelo menos 3 meses', alt: 1, g: 2, obs: 'Não usar em asma.' }), I('Amitriptilina', 'comprimido de 25 mg', 'VO', { a: '12,5 a 25 mg', f: 'à noite', alt: 1, g: 2 })] }],
  ori: ['Analgésico no máximo 2 dias por semana. Diário da dor.'], fo: ['cab', 'samu', 'msd', 'diluh'], nv: 'cetoprofeno IV nesta indicação' },
{ id: 'lombalgia', n: 'Lombalgia aguda', cid: 'M54.5', s: ['PS', 'UBS'], cat: 'Dor e neurológico', busca: 'dor nas costas coluna ciatica',
  al: ['Alerta: retenção urinária, anestesia em sela, fraqueza, febre, câncer, trauma, corticoide.', 'Sem alerta, não precisa de imagem nas primeiras 6 semanas.'],
  rx: [{ t: 'No pronto-socorro', p: 'A', i: [cetoIV(), dipIV(), tram({ alt: 1 })] },
   { t: 'Casa', p: 'A', i: [ibu({ dur: 'por 5 dias' }), dip({ alt: 1 }), I('Ciclobenzaprina', 'comprimido de 5 e 10 mg', 'VO', { a: '5 a 10 mg', f: 'à noite', dur: 'por 5 a 7 dias', obs: 'Dá sono. Evitar no idoso e em arritmia.', g: 2 })] }],
  ori: ['Manter-se ativo; repouso no leito piora. Calor local.', 'Maioria melhora em 2 a 6 semanas.'], fo: ['cab', 'samu', 'diluh'] },
{ id: 'colica-renal', n: 'Cólica renal', cid: 'N23', s: ['PS'], cat: 'Dor e neurológico', busca: 'calculo pedra rim litiase',
  al: ['Febre com obstrução é urgência urológica. Atenção também a rim único, anúria ou IRA.', '> 50 anos, 1º episódio: pensar em aneurisma de aorta.', 'Pedir teste de gravidez, urina e creatinina.'],
  rx: [{ t: 'No pronto-socorro', p: 'A', i: [cetoIV(), dipIV(), ondIV({ se: 'se vômitos' }), morf({ se: 'se dor refratária', alt: 1 })] },
   { t: 'Casa', p: 'A', i: [ibu({ dur: 'por 5 dias' }), dip({ alt: 1 }), I('Tansulosina', 'cápsula de 0,4 mg', 'VO', { a: '0,4 mg', f: '1x/dia, após refeição', dur: 'por até 4 semanas', se: 'se cálculo distal de 5 a 10 mm', obs: 'Risco de hipotensão postural.', alt: 1 })] }],
  ori: ['Voltar se febre, dor que não cede, vômitos ou sem urinar.', 'Coar a urina; ultrassom ou TC e urologia.'], fo: ['samu', 'cab', 'diluh', 'msd', 'bula'], nv: 'tansulosina: o Manual MSD confirma o fármaco, não a dose' },
{ id: 'vertigem', n: 'Vertigem periférica', cid: 'H81', s: ['PS', 'UBS'], cat: 'Dor e neurológico', busca: 'labirintite tontura vppb',
  al: ['Central: diplopia, disartria, ataxia grave, nistagmo vertical, cefaleia intensa. Investigar AVC.', 'VPPB: Dix-Hallpike e manobra de Epley são o tratamento.'],
  rx: [{ t: 'Fase aguda (até 3 dias)', p: 'A', i: [I('Dimenidrinato', '50 mg/mL (IM) ou dimenidrinato B6 DL (IV)', 'IM ou IV', { a: '50 mg', f: 'até de 6/6 h', dil: 'IV: usar só a apresentação DL (10 mL), diluir em 100 mL de SF 0,9%.', obs: 'Dá sono.' }), meto({ se: 'se vômitos', alt: 1 }), I('Meclizina', 'comprimido de 25 mg', 'VO', { a: '25 mg', f: 'de 8/8 a 12/12 h', dur: 'por no máximo 3 dias' })] }],
  ori: ['Não prolongar o sedativo vestibular: atrasa a recuperação.', 'Não dirigir durante a crise.'], fo: ['cab', 'diluh', 'bula'], nv: 'meclizina' },
{ id: 'ansiedade', n: 'Ansiedade e depressão', cid: 'F41 / F32', s: ['UBS', 'PS'], cat: 'Dor e neurológico', busca: 'panico crise ansiosa depressao antidepressivo',
  al: ['Perguntar sempre sobre ideação suicida. Risco alto: não deixar só, acionar CAPS ou urgência. CVV: 188.', 'Crise com dor torácica: fazer ECG.', 'Rastrear bipolaridade antes do antidepressivo.'],
  rx: [{ t: 'Crise aguda (após acolhimento)', p: 'A', i: [I('Diazepam', 'comprimido de 5 mg', 'VO', { a: '5 a 10 mg', f: 'dose única', se: 'se não ceder com respiração guiada', alt: 1, g: 2, obs: 'Não prescrever uso contínuo.' })] },
   { t: 'Manutenção', p: 'A', i: [
    I('Sertralina', 'comprimido de 50 mg', 'VO', { a: '25 mg por 7 dias, depois 50 mg', f: '1x/dia, pela manhã', dur: 'por pelo menos 6 a 12 meses após melhora', g: 2 }),
    I('Fluoxetina', 'cápsula de 20 mg', 'VO', { a: '20 mg', f: '1x/dia, pela manhã', dur: 'por pelo menos 6 a 12 meses após melhora', se: 'alternativa disponível no SUS', g: 2, alt: 1 }) ] }],
  ori: ['Efeito em 2 a 4 semanas; pode piorar a ansiedade no começo. Não parar de repente.', 'Retorno em 1 a 2 semanas. Encaminhar para psicoterapia.'], fo: ['cab', 'dosesh', 'bula'], nv: 'sertralina: esquema de início; diazepam na crise' },

/* ================= UROGENITAL E MULHER ================= */
{ id: 'itu', n: 'Infecção urinária', cid: 'N30.0 / N10', s: ['PS', 'UBS'], cat: 'Urinário e IST', busca: 'cistite pielonefrite disuria',
  al: ['Pielonefrite: febre, dor lombar, Giordano. Internar se vômitos, sepse, gestante ou obstrução.', 'Gestante: tratar também bacteriúria assintomática, com urocultura de controle.', 'Lactente febril sem foco: colher urina por sonda.'],
  rx: [{ t: 'Cistite na mulher', p: 'A', i: [
    I('Nitrofurantoína', 'cápsula de 100 mg', 'VO', { a: '100 mg', f: 'de 6/6 h', dur: 'por 5 dias', g: 2, obs: 'Evitar se ClCr < 60. Não usar após 37 semanas de gestação.' }),
    I('Fosfomicina', 'envelope de 3 g', 'VO', { a: '3 g em 1 copo de água', f: 'dose única, à noite', alt: 1 }),
    cefa({ se: 'gestante', dur: 'por 5 a 7 dias', alt: 1 }) ] },
   { t: 'Pielonefrite', p: 'A', i: [
    I('Ciprofloxacino', 'comprimido de 500 mg', 'VO', { a: '500 mg', f: 'de 12/12 h', dur: 'por 7 a 10 dias', g: 1, alt: 1 }),
    ceft({ a: '1 g de 12/12 h, ou 2 g', dur: 'por 7 a 10 dias (passar para via oral após melhora)', alt: 1 }) ] },
   { t: 'Criança', p: 'P', i: [cefa({ dur: 'por 5 a 7 dias (10 dias se febril)' }), ceft({ se: 'se < 3 meses, vômitos ou toxemia', alt: 1 }), dip()] }],
  ori: ['Colher urocultura antes em gestante, criança, homem, pielonefrite ou recorrência.', 'Voltar se febre, dor lombar ou vômitos.'], fo: ['anvisa', 'itusbp'] },
{ id: 'sifilis', n: 'Sífilis', cid: 'A51 / A53', s: ['UBS', 'PS'], cat: 'Urinário e IST', sg: 1, busca: 'vdrl cancro benzetacil penicilina',
  al: ['Gestante: tratar já com 1 teste positivo. A benzatina é a única opção adequada.', 'Notificar e tratar as parcerias.'],
  rx: [{ t: 'Recente (primária, secundária, latente até 1 ano)', i: [I('Benzilpenicilina benzatina', 'pó, frasco de 1.200.000 UI', 'IM profundo', { a: '2.400.000 UI (1 frasco em cada glúteo)', k: 50000, u: 'UI', c: 300000, mx: 2400000, f: 'dose única', dil: 'Reconstituir cada frasco em 4 mL de água destilada (300.000 UI/mL).', al: 'pen' })] },
   { t: 'Tardia (> 1 ano, duração ignorada ou terciária)', i: [I('Benzilpenicilina benzatina', 'pó, frasco de 1.200.000 UI', 'IM profundo', { a: '2.400.000 UI (1 frasco em cada glúteo)', k: 50000, u: 'UI', c: 300000, mx: 2400000, f: '1x/semana, por 3 semanas', dil: 'Como acima. Total no adulto: 7.200.000 UI.', al: 'pen', alt: 1 })] },
   { t: 'Alergia à penicilina (não gestante)', p: 'A', i: [I('Doxiciclina', 'comprimido de 100 mg', 'VO', { a: '100 mg', f: 'de 12/12 h', dur: 'por 15 dias (recente) ou 30 dias (tardia)', g: 1, alt: 1 })] },
   { t: 'Neurossífilis (hospital)', p: 'A', i: [I('Penicilina G cristalina', 'pó, frasco de 5.000.000 UI', 'IV', { a: '3 a 4 milhões UI', f: 'de 4/4 h', dur: 'por 14 dias', dil: 'Diluir em 100 mL de SF 0,9%, em 30 a 60 min.', al: 'pen', alt: 1 })] }],
  ori: ['VDRL a cada 3 meses (gestante: todo mês).', 'Febre e mal-estar em 24 h após a dose: reação de Jarisch-Herxheimer, não é alergia.', 'Criança com sífilis adquirida: pensar em violência sexual e notificar.'], fo: ['ist'] },
{ id: 'uretrite', n: 'Corrimento uretral e cervicite', cid: 'N34 / N72', s: ['UBS', 'PS'], cat: 'Urinário e IST', busca: 'gonorreia clamidia uretrite ist',
  al: ['Oferecer testes de HIV, sífilis e hepatites B e C.', 'Tratar parcerias dos últimos 2 meses.'],
  rx: [{ t: 'Gonococo + clamídia (dose supervisionada)', p: 'A', i: [
    I('Ceftriaxona', 'pó, frasco de 500 mg', 'IM', { a: '500 mg', f: 'dose única', dil: 'Reconstituir em 2 mL de lidocaína 1% sem vasoconstritor.', al: 'cef' }),
    I('Azitromicina', 'comprimido de 500 mg', 'VO', { a: '1 g (2 comprimidos)', f: 'dose única' }),
    I('Doxiciclina', 'comprimido de 100 mg', 'VO', { a: '100 mg', f: 'de 12/12 h', dur: 'por 7 dias', se: 'no lugar da azitromicina', g: 1, alt: 1 }) ] }],
  ori: ['Sem relação sexual por 7 dias após o tratamento.', 'Se persistir, pensar em tricomonas (metronidazol 500 mg de 12/12 h por 7 dias) ou reinfecção.'], fo: ['ist'] },
{ id: 'vaginite', n: 'Corrimento vaginal', cid: 'N76 / B37.3 / A59', s: ['UBS', 'PS'], cat: 'Saúde da mulher', busca: 'candidiase vaginose tricomoniase',
  al: ['Dor pélvica ou à mobilização do colo: doença inflamatória pélvica.'],
  rx: [{ t: 'Candidíase (prurido, grumos)', p: 'A', i: [
    I('Miconazol 2%', 'creme vaginal', 'vaginal', { a: '1 aplicador cheio', f: 'à noite', dur: 'por 7 dias', alt: 1 }),
    I('Fluconazol', 'cápsula de 150 mg', 'VO', { a: '150 mg', f: 'dose única', se: 'segunda opção', g: 1, alt: 1 }) ] },
   { t: 'Vaginose bacteriana (odor, pH > 4,5)', p: 'A', i: [
    I('Metronidazol', 'comprimido de 250 mg', 'VO', { a: '500 mg (2 comprimidos)', f: 'de 12/12 h', dur: 'por 7 dias', obs: 'Sem álcool até 24 h após o fim.', alt: 1 }),
    I('Metronidazol 10%', 'gel vaginal', 'vaginal', { a: '1 aplicador cheio', f: 'à noite', dur: 'por 5 dias', se: 'no lugar da via oral', alt: 1 }) ] },
   { t: 'Tricomoníase (tratar parceria)', p: 'A', i: [I('Metronidazol', 'comprimido de 400 mg', 'VO', { a: '2 g (5 comprimidos)', f: 'dose única', dur: 'ou 500 mg de 12/12 h por 7 dias', alt: 1 })] }],
  ori: ['Parceria só é tratada na tricomoníase, ou se tiver sintomas na candidíase.'], fo: ['ist'] },
{ id: 'dip-pelvica', n: 'Doença inflamatória pélvica', cid: 'N73.9', s: ['PS', 'UBS'], cat: 'Saúde da mulher', busca: 'dip dor pelvica salpingite',
  al: ['Fazer teste de gravidez.', 'Internar: gestante, abscesso, sepse, vômitos, sem melhora em 72 h, emergência cirúrgica não excluída.'],
  rx: [{ t: 'Ambulatorial', p: 'A', i: [
    I('Ceftriaxona', 'pó, frasco de 500 mg', 'IM', { a: '500 mg', f: 'dose única', dil: 'Reconstituir em 2 mL de lidocaína 1% sem vasoconstritor.', al: 'cef' }),
    I('Doxiciclina', 'comprimido de 100 mg', 'VO', { a: '100 mg', f: 'de 12/12 h', dur: 'por 14 dias', g: 1 }),
    I('Metronidazol', 'comprimido de 250 mg', 'VO', { a: '500 mg (2 comprimidos)', f: 'de 12/12 h', dur: 'por 14 dias' }) ] },
   { t: 'Hospitalar', p: 'A', i: [
    ceft({ a: '1 g', dur: 'por 14 dias', alt: 1 }),
    I('Doxiciclina', 'comprimido de 100 mg', 'VO', { a: '100 mg', f: 'de 12/12 h', dur: 'por 14 dias', g: 1, alt: 1 }),
    I('Metronidazol', '5 mg/mL, bolsa', 'IV', { a: '400 mg (80 mL)', f: 'de 12/12 h', dil: 'Pronto para uso, em 30 a 60 min.', alt: 1 }) ] }],
  ori: ['Reavaliar em 72 h. Tratar parcerias dos últimos 2 meses. DIU não precisa ser retirado de rotina.'], fo: ['ist'] },
{ id: 'herpes-genital', n: 'Herpes genital', cid: 'A60', s: ['UBS', 'PS'], cat: 'Urinário e IST', busca: 'vesicula ulcera genital aciclovir',
  al: ['Gestante perto do parto com lesão: encaminhar (considerar cesárea).'],
  rx: [{ t: 'Primeiro episódio', p: 'A', i: [I('Aciclovir', 'comprimido de 200 mg', 'VO', { a: '400 mg (2 comprimidos)', f: 'de 8/8 h', dur: 'por 7 a 10 dias', g: 2 }), dip()] },
   { t: 'Recidiva', p: 'A', i: [I('Aciclovir', 'comprimido de 200 mg', 'VO', { a: '400 mg (2 comprimidos)', f: 'de 8/8 h', dur: 'por 5 dias', alt: 1, g: 2 })] },
   { t: 'Supressão (6 ou mais episódios por ano)', p: 'A', i: [I('Aciclovir', 'comprimido de 200 mg', 'VO', { a: '400 mg (2 comprimidos)', f: 'de 12/12 h', dur: 'por até 6 meses, prolongável até 2 anos', alt: 1, g: 2 })] }],
  ori: ['Evitar relação com lesão ativa. Testar outras IST.'], fo: ['ist'] },
{ id: 'dismenorreia', n: 'Dismenorreia', cid: 'N94.6', s: ['UBS', 'PS'], cat: 'Saúde da mulher', busca: 'colica menstrual',
  al: ['Atraso menstrual ou dor unilateral: teste de gravidez (gestação ectópica).', 'Dor progressiva: investigar endometriose.'],
  rx: [{ t: 'Tratamento', p: 'A', i: [ibu({ dur: 'por 3 dias, iniciando na véspera ou no 1º dia' }), I('Escopolamina + dipirona', '10 mg + 250 mg, comprimido', 'VO', { a: '1 a 2 comprimidos', f: 'de 8/8 h', se: 'se cólica', al: 'dip' }), cetoIV({ se: 'no pronto-socorro, se dor intensa', alt: 1 })] }],
  ori: ['Calor local e exercício. Se recorrente, discutir anticoncepcional hormonal.'], fo: ['msd', 'bula'], nv: 'escopolamina + dipirona' },
{ id: 'prenatal', n: 'Pré-natal: suplementação e queixas comuns', cid: 'Z34', s: ['UBS'], cat: 'Saúde da mulher', busca: 'gestante acido folico nausea gravidez',
  al: ['Vômitos com perda de peso ou desidratação: hiperêmese.', 'Aspirina se risco de pré-eclâmpsia (1 fator alto ou 2 moderados).'],
  rx: [{ t: 'Rotina', p: 'A', i: [
    I('Ácido fólico', 'comprimido de 5 mg ou gotas 0,2 mg/mL', 'VO', { a: '0,4 mg (2 mL ou 40 gotas); 5 mg só se alto risco de defeito do tubo neural', f: '1x/dia', dur: '30 dias antes da gestação até 12 semanas' }),
    I('Sulfato ferroso', 'comprimido de 40 mg de Fe', 'VO', { a: '40 mg de Fe (1 comprimido)', f: '1x/dia, 1 h antes do almoço', dur: 'até 3 meses após o parto' }),
    I('AAS', 'comprimido de 100 mg', 'VO', { a: '100 mg', f: '1x/dia, à noite', dur: 'de 12 a 36 semanas', se: 'se risco de pré-eclâmpsia', al: 'aine', alt: 1 }),
    I('Carbonato de cálcio', '1.250 mg (500 mg de cálcio)', 'VO', { a: '1.000 mg de cálcio/dia (2 comprimidos)', f: 'junto às refeições, longe do ferro', dur: 'de 12 semanas até o parto', alt: 1 }) ] },
   { t: 'Náuseas', p: 'A', i: [I('Dimenidrinato + piridoxina', '50 mg + 10 mg, comprimido', 'VO', { a: '1 comprimido', f: 'até de 6/6 h', se: 'se náusea' })] }],
  ori: ['Vacinas: dTpa a partir de 20 semanas, influenza, hepatite B, covid-19 e VSR conforme o calendário.'], fo: ['has', 'ferro', 'cab'], nv: 'ferro profilático de 40 mg; dimenidrinato + piridoxina' },

/* ================= PELE E OLHOS ================= */
{ id: 'escabiose', n: 'Escabiose', cid: 'B86', s: ['UBS', 'PS'], cat: 'Pele', busca: 'sarna coceira ivermectina',
  al: ['Tratar todos os moradores no mesmo dia, mesmo sem sintomas.', 'Crostas espessas: escabiose crostosa, encaminhar.'],
  rx: [{ t: 'Escolher um', i: [
    I('Permetrina 5%', 'loção de 60 mL', 'tópica', { a: 'do pescoço aos pés', p: 'do pescoço aos pés (< 2 anos: incluir couro cabeludo e face, poupando olhos e boca)', f: 'à noite, lavar após 8 a 12 h; repetir em 7 dias', mi: 2 }),
    I('Ivermectina', 'comprimido de 6 mg', 'VO', { k: .2, cp: 6, kg: 1, f: 'dose única; repetir em 7 a 14 dias', mi: 60, pmin: 15, g: 1, alt: 1 }) ] },
   { t: 'Prurido', i: [lora()] }],
  ori: ['Lavar roupas e lençóis a > 55 °C ou fechar em saco por 3 a 7 dias.', 'A coceira pode durar 2 a 4 semanas após a cura.'], fo: ['cab', 'bolso', 'msd'] },
{ id: 'impetigo', n: 'Impetigo', cid: 'L01.0', s: ['UBS', 'PS'], cat: 'Pele', busca: 'ferida crosta melicerica piodermite',
  al: ['Edema e urina escura após 1 a 3 semanas: glomerulonefrite.'],
  rx: [{ t: 'Poucas lesões', i: [I('Mupirocina 2%', 'pomada', 'tópica', { a: 'fina camada', p: 'fina camada', f: 'de 8/8 h', dur: 'por 5 dias', mi: 2 })] },
   { t: 'Extenso ou bolhoso', i: [cefa({ alt: 1 })] }],
  ori: ['Lavar com água e sabão e retirar as crostas. Cortar unhas. Tratar escabiose associada.', 'Afastar da escola por 24 h após iniciar o tratamento.'], fo: ['anvisa', 'cab'] },
{ id: 'celulite', n: 'Erisipela e celulite', cid: 'A46 / L03', s: ['PS', 'UBS'], cat: 'Pele', busca: 'perna vermelha infeccao pele',
  al: ['Dor desproporcional, crepitação, bolhas hemorrágicas ou toxemia: fasciite necrosante, cirurgia imediata.', 'Internar se sepse, face, mão, imunossupressão ou falha em 48 h.'],
  rx: [{ t: 'Casa', i: [cefa({ a: '1 g (2 comprimidos)', k: 100, mx: 1000, dur: 'por 5 a 7 dias' }), I('Clindamicina', 'cápsula de 300 mg', 'VO', { w: 'A', a: '300 mg (1 cápsula)', f: 'de 6/6 h', dur: 'por 5 a 7 dias', se: 'se alergia a betalactâmico', alt: 1 }), dip()] },
   { t: 'Hospital', i: [I('Oxacilina', 'pó, frasco de 500 mg', 'IV', { a: '2 g', k: 200, dia: 4, mx: 2000, c: 100, f: 'de 4/4 a 6/6 h', fp: 'de 6/6 h', dur: 'por 7 a 14 dias', dil: 'Reconstituir 500 mg em 5 mL de água destilada (100 mg/mL). Rediluir em 100 mL de SF 0,9%, em 30 a 60 min.', al: 'pen', alt: 1 })] }],
  ori: ['Marcar a borda com caneta, elevar o membro e tratar micose entre os dedos.', 'Retorno em 48 h.'], fo: ['anvisa', 'atbh', 'hujb'] },
{ id: 'abscesso', n: 'Abscesso e furúnculo', cid: 'L02', s: ['PS', 'UBS'], cat: 'Pele', busca: 'drenagem tumor pus',
  al: ['O tratamento é drenar. Antibiótico se > 2 cm, múltiplos, celulite, febre ou imunossupressão.', 'Face (triângulo nasolabial): não espremer.'],
  rx: [{ t: 'Procedimento', i: [I('Lidocaína 2% sem vasoconstritor', 'frasco de 20 mL', 'infiltração em campo', { a: 'até 4,5 mg/kg', k: 4.5, kg: 1, mx: 300, c: 20, f: 'dose máxima total' })] },
   { t: 'Antibiótico', i: [
    I('Sulfametoxazol + trimetoprima', '200 + 40 mg/5 mL, suspensão (adulto: comprimido 800 + 160 mg)', 'VO', { a: '1 comprimido de 800 + 160 mg', k: 8, dia: 2, u: 'mg de TMP', c: 8, mx: 160, f: 'de 12/12 h', dur: 'por 5 a 7 dias', al: 'sulfa', g: 2, mi: 2, se: 'cobre MRSA comunitário', alt: 1 }), cefa({ alt: 1 }), dip()] }],
  ori: ['Curativo diário. Voltar em 48 h.'], fo: ['anvisa', 'msd'] },
{ id: 'urticaria', n: 'Urticária aguda', cid: 'L50.9', s: ['PS', 'UBS'], cat: 'Pele', busca: 'alergia coceira placas',
  al: ['Dispneia, vômitos, hipotensão ou edema de língua: é anafilaxia, dar epinefrina IM.'],
  rx: [{ t: 'Tratamento', i: [lora({ dur: 'por 7 a 14 dias' }),
    I('Difenidramina', '50 mg/mL, ampola de 1 mL', 'IV lento', { a: '50 mg (1 mL)', k: 1, mx: 50, c: 50, f: 'dose única', se: 'no pronto-socorro, se intensa', dil: 'Diluir em 20 mL de SF 0,9%, em 5 min.', mi: 24, alt: 1 }),
    pred({ dur: 'por 3 a 5 dias', se: 'se extensa ou com angioedema', alt: 1 }) ] }],
  ori: ['Identificar gatilho: AINE, antibiótico, alimento, picada, infecção.', 'Mais de 6 semanas: encaminhar.'], fo: ['anaf', 'msd', 'cab'] },
{ id: 'dermatofitose', n: 'Micoses de pele', cid: 'B35 / B36.0', s: ['UBS'], cat: 'Pele', busca: 'tinea impinge pano branco pitiriase versicolor frieira',
  al: ['Couro cabeludo e unha exigem tratamento oral.', 'Não usar corticoide tópico associado.'],
  rx: [{ t: 'Tinea do corpo, virilha e pé', i: [I('Miconazol 2% ou cetoconazol 2%', 'creme', 'tópica', { a: 'na lesão e 2 cm além da borda', p: 'na lesão e 2 cm além da borda', f: 'de 12/12 h', dur: 'por 2 a 4 semanas (manter 1 semana após sumir)' })] },
   { t: 'Pitiríase versicolor (pano branco)', i: [I('Cetoconazol 2%', 'xampu', 'tópica', { a: 'no corpo, deixar 5 min e enxaguar', p: 'no corpo, deixar 5 min e enxaguar', f: '1x/dia', dur: 'por 5 dias', alt: 1 })] },
   { t: 'Extensa', p: 'A', i: [I('Fluconazol', 'cápsula de 150 mg', 'VO', { a: '150 mg (pitiríase: 300 mg)', f: '1x/semana', dur: 'por 2 a 4 semanas (pitiríase: 2 semanas)', g: 1, alt: 1 })] }],
  ori: ['Secar bem as dobras. A mancha clara demora meses para repigmentar.'], fo: ['msd', 'bula'], nv: 'cetoconazol xampu por 5 dias; fluconazol' },
{ id: 'varicela', n: 'Varicela', cid: 'B01.9', s: ['UBS', 'PS'], cat: 'Pele', busca: 'catapora',
  al: ['Não usar AAS (síndrome de Reye) nem ibuprofeno (infecção grave por estreptococo).', 'Aciclovir oral: > 12 anos, doença crônica de pele ou pulmão, corticoide, 2º caso em casa. Imunossuprimido, gestante ou grave: IV e internar.'],
  rx: [{ t: 'Tratamento', i: [par(), lora({ se: 'se prurido' }),
    I('Aciclovir', 'comprimido de 200 mg', 'VO', { a: '800 mg (4 comprimidos)', k: 20, mx: 800, cpi: 200, f: '5x/dia', fp: '4x/dia', dur: 'por 5 dias (adulto: 7 dias)', se: 'se indicado, nas primeiras 24 h', mi: 24, g: 2, alt: 1 }) ] }],
  ori: ['Isolar até todas as lesões virarem crosta. Cortar unhas.', 'Vacinar contatos suscetíveis em até 5 dias.'], fo: ['bolso', 'cab'] },
{ id: 'zoster', n: 'Herpes-zóster', cid: 'B02.9', s: ['UBS', 'PS'], cat: 'Pele', busca: 'cobreiro neuralgia',
  al: ['Ponta do nariz ou olho: oftalmologista no mesmo dia.', 'Disseminado ou imunossuprimido: IV. Oferecer teste de HIV.'],
  rx: [{ t: 'Tratamento', p: 'A', i: [I('Aciclovir', 'comprimido de 200 mg', 'VO', { a: '800 mg (4 comprimidos)', f: '5x/dia (de 4/4 h, exceto de madrugada)', dur: 'por 7 a 10 dias', obs: 'Iniciar até 72 h. Ajustar pela função renal.', g: 2 }), dip(), I('Amitriptilina', 'comprimido de 25 mg', 'VO', { a: '12,5 a 25 mg', f: 'à noite', se: 'se dor neuropática', alt: 1, g: 2 })] }],
  ori: ['Cobrir as lesões; evitar contato com gestante e recém-nascido.'], fo: ['cab', 'bolso'], nv: 'amitriptilina na dor neuropática' },
{ id: 'conjuntivite', n: 'Conjuntivite', cid: 'H10', s: ['UBS', 'PS'], cat: 'Pele', busca: 'olho vermelho',
  al: ['Dor forte, fotofobia, baixa visão, lente de contato ou córnea opaca: oftalmologista urgente.', 'Recém-nascido com secreção purulenta: gonococo ou clamídia, internar.'],
  rx: [{ t: 'Viral (maioria)', i: [I('Lágrima artificial e compressa fria', 'colírio', 'ocular', { a: '1 gota', p: '1 gota', f: '4 a 6x/dia', dur: 'por 7 dias' })] },
   { t: 'Bacteriana (secreção purulenta)', i: [I('Tobramicina 0,3%', 'colírio', 'ocular', { a: '1 gota no olho afetado', p: '1 gota no olho afetado', f: '4 a 5x/dia', dur: 'por 7 dias', alt: 1, mi: 2 })] }],
  ori: ['Lavar as mãos, não dividir toalha. Não usar colírio com corticoide.'], fo: ['cab'] },
{ id: 'ferimento', n: 'Ferimento e queimadura', cid: 'T14.1 / T30', s: ['PS', 'UBS'], cat: 'Pele', busca: 'corte sutura tetano queimado parkland',
  al: ['Queimadura: referenciar se > 10% da superfície corporal, face, mãos, pés, genitais, elétrica, química ou inalatória.', 'Vacina antitetânica: reforço se última dose > 10 anos (> 5 anos se ferimento de alto risco).'],
  calc: p => [`Queimadura de 2º e 3º graus > 20% (criança ≥ 10%), Ringer lactato em 24 h: ${p.ped ? '3 a 4' : '2 a 4'} mL/kg para cada 1% queimado. Metade nas primeiras 8 h desde a queimadura.${p.peso ? ` Exemplo com 20%: ${fmtVol(p.peso * (p.ped ? 3 : 2) * 20)} a ${fmtVol(p.peso * 80)}.` : ''}`, 'O SAMU usa Parkland (4 mL). Começar pelo valor menor evita excesso de volume.', 'Ajustar pela diurese: 0,5 mL/kg/h no adulto e 1 mL/kg/h na criança.'],
  rx: [{ t: 'Ferimento', i: [
    I('Lidocaína 2% sem vasoconstritor', 'frasco de 20 mL', 'infiltração', { a: 'até 4,5 mg/kg', k: 4.5, kg: 1, mx: 300, c: 20, f: 'dose máxima total', dil: 'Para render: diluir meio a meio com SF 0,9% (1%).' }),
    I('Vacina dT ou dTpa', '0,5 mL', 'IM', { a: '0,5 mL', p: '0,5 mL (< 7 anos: DTP ou penta conforme o calendário)', f: 'conforme a situação vacinal' }),
    I('Imunoglobulina antitetânica', '250 UI', 'IM', { a: '250 UI', p: '250 UI', f: 'dose única, em outro local', se: 'alto risco e vacinação incerta ou < 3 doses', alt: 1 }), dip() ] },
   { t: 'Queimadura de 2º grau', i: [I('Sulfadiazina de prata 1%', 'creme', 'tópica', { a: 'camada de 3 a 5 mm, com curativo', p: 'camada de 3 a 5 mm, com curativo', f: '1x/dia', al: 'sulfa', g: 2, mi: 2, alt: 1 })] }],
  ori: ['Queimadura: resfriar em água corrente por 20 min. Sem gelo, pasta ou manteiga.', 'Retirar pontos: face 5 dias; tronco 7 a 10; membros 10 a 14.'], fo: ['samu', 'anvisa', 'cab', 'msd'], nv: 'queimadura: 2 e 3 mL/kg/% (o SAMU confirma 4)' }
];

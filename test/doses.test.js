const fs = require('fs'), path = require('path'), test = require('node:test'), a = require('node:assert');
const src = ['calculo', 'fontes', 'dados', 'sergipe'].map(f => fs.readFileSync(path.join(__dirname, '../js', f + '.js'), 'utf8')).join('\n');
const M = new Function(src + ';return{COND,FONTES,EPI,SOROS,INFUSOES,montaPaciente,posologia,itensPara,linhaReceita,vazao,clcr,holliday,pesoPredito,pedPara}')();
const pac = o => M.montaPaciente(o), C = id => M.COND.find(c => c.id === id);
const acha = (id, p, n, k = 0) => M.itensPara(C(id), p).flatMap(g => g.itens).filter(x => x.it.n.startsWith(n))[k].r;

test('estrutura', () => {
  a.equal(new Set(M.COND.map(c => c.id)).size, M.COND.length);
  for (const c of M.COND) { a.ok(c.al.length && c.ori.length && c.rx.length, c.id); c.fo.forEach(f => a.ok(M.FONTES[f], c.id + f)); }
  M.EPI.forEach(e => a.ok(C(e.id)));
});
test('varredura: todas as doenças, pesos e idades, sem texto quebrado nem dose acima do máximo', () => {
  const ps = [pac({}), pac({ modo: 'crianca' }), ...[[3.5, 1], [8, 8], [12, 24], [19.95, 66], [25, 96], [38, 132], [45, 150], [70, 480], [130, 600]].map(([peso, meses]) => pac({ peso, meses, sexo: 'F', gest: meses > 144, alergias: ['pen'] }))];
  for (const p of ps) for (const c of M.COND) {
    if (c.calc) c.calc(p).forEach(l => a.doesNotMatch(l, /NaN|undefined|null/, c.id));
    for (const g of M.itensPara(c, p)) for (const { it, r } of g.itens) {
      a.doesNotMatch(M.linhaReceita(it, r, 1), /NaN|undefined|null|, ,/, c.id + ' ' + it.n);
      a.ok(r.txt, c.id + it.n);
      if (r.dose && it.mx) { a.ok(r.dose <= it.mx, it.n); if (r.vol && it.c) a.ok(r.vol * it.c <= it.mx * 1.02, `${c.id} ${it.n} ${r.vol}`); if (r.comp) a.ok(r.comp * (it.cp || it.cpi) <= it.mx, it.n); }
    }
  }
});
test('doses conferidas à mão', () => {
  const k10 = pac({ peso: 10, meses: 18 }), k20 = pac({ peso: 20, meses: 72 }), ad = pac({ peso: 70, meses: 480 });
  a.equal(acha('dengue', k10, 'Dipirona').txt, '100 mg = 0,2 mL (4 gotas)');
  a.equal(acha('pac', k20, 'Amoxicilina').txt, '333 mg = 6,7 mL');
  a.equal(acha('anafilaxia', k20, 'Epinefrina').vol, .2);
  a.equal(acha('anafilaxia', ad, 'Epinefrina').txt, '0,5 mg (0,5 mL)');
  a.equal(acha('pcr', k20, 'Epinefrina').txt, '0,2 mg = 2 mL da solução de 0,1 mg/mL');
  a.match(acha('esquistossomose', ad, 'Praziquantel').txt, /^6 comprimidos/);      // 3.500 mg
  a.match(acha('esquistossomose', k20, 'Praziquantel').txt, /^2 comprimidos/);     // 1.200 mg
  a.match(acha('escabiose', pac({ peso: 30, meses: 108 }), 'Ivermectina').txt, /^1 comprimido /);
  a.equal(acha('raiva', ad, 'Soro').txt, '2.800 UI = 14 mL');
  a.equal(acha('avc', ad, 'Alteplase').dose, 63);
  a.equal(acha('avc', pac({ peso: 120, meses: 600 }), 'Alteplase').dose, 90);
  a.equal(acha('sca', ad, 'Tenecteplase').txt, '40 mg (8 mL)');
  a.equal(acha('cad', ad, 'Insulina').txt, '7 UI/h = 7 mL/h da solução de 1 UI/mL');
  a.equal(acha('calazar', ad, 'Antimoniato').dose, 1215);
  a.equal(acha('gripe', k20, 'Oseltamivir').txt, '45 mg');
  a.equal(acha('asma', k10, 'Fenoterol').txt, '3 gotas');
});
test('adulto não recebe apresentação infantil; receita não cita a tela', () => {
  const ad = pac({ peso: 70, meses: 480 }), k = pac({ peso: 20, meses: 72 });
  for (const c of M.COND) { for (const g of M.itensPara(c, ad)) for (const { it } of g.itens) if (it.via === 'VO') a.doesNotMatch(it.ap, /mg\/5 mL, suspensão|^50 mg\/mL, susp|^3 mg\/mL/, c.id + it.n);
    for (const p of [ad, k]) for (const g of M.itensPara(c, p)) for (const { it, r } of g.itens) a.doesNotMatch(M.linhaReceita(it, r, 1), /cálculo acima|conforme o cálculo/, c.id); }
});
test('faixas de peso da tuberculose e corte de 10 anos', () => {
  for (const [kg, n] of [[35, 2], [36, 3], [50, 3], [51, 4], [70, 4], [71, 5]]) a.match(acha('tuberculose', pac({ peso: kg, meses: 300 }), 'RHZE').txt, new RegExp('^' + n));
  a.ok(acha('tuberculose', pac({ peso: 32, meses: 126 }), 'RHZE'));
  a.match(acha('tuberculose', pac({ peso: 14, meses: 40 }), 'RHZ ').txt, /^3/);
});
test('hidratação da dengue e da diarreia', () => {
  a.match(C('dengue').calc(pac({ peso: 70, meses: 480 }))[0], /4,2 L\/dia.*1,4 L.*2,8 L/);
  a.match(C('dengue').calc(pac({ peso: 10, meses: 18 }))[0], /1,3 L/);
  a.match(C('dengue').calc(pac({ peso: 15, meses: 40 }))[0], /100 mL\/kg = 1,5 L/);
  a.match(C('dengue').calc(pac({ peso: 30, meses: 120 }))[0], /80 mL\/kg = 2,4 L/);
  a.match(C('diarreia').calc(pac({ peso: 8, meses: 8 }))[2], /240 mL em 1 h; .*560 mL em 5 h/);
  a.match(C('diarreia').calc(pac({ peso: 12, meses: 24 }))[2], /360 mL em 30 min; .*840 mL em 2 h 30/);
});
test('bloqueios de segurança', () => {
  const g = pac({ peso: 65, meses: 336, sexo: 'F', gest: true, alergias: ['pen', 'dip'] });
  a.equal(acha('has', g, 'Losartana').nivel, 2); a.equal(acha('otite', g, 'Amoxicilina').nivel, 2); a.equal(acha('dengue', g, 'Dipirona').nivel, 2);
  a.equal(acha('otite', pac({ peso: 5, meses: 3 }), 'Ibuprofeno').nivel, 2);
  a.equal(acha('escabiose', pac({ peso: 12, meses: 24 }), 'Ivermectina').nivel, 2);
});
test('infusões e fórmulas', () => {
  const i = n => M.INFUSOES.find(x => x.n.startsWith(n));
  a.ok(Math.abs(M.vazao(i('Norepinefrina'), .1, 70) - 6.5625) < 1e-9);
  a.equal(M.vazao(i('Dobutamina'), 5, 70), 21); a.equal(M.vazao(i('Nitroglicerina'), 10), 3); a.equal(Math.round(M.vazao(i('Vasopressina'), .03)), 9);
  a.equal(Math.round(M.clcr(40, 72, 1, 'M')), 100); a.equal(Math.round(M.clcr(40, 72, 1, 'F')), 85);
  a.equal(M.holliday(10), 1000); a.equal(M.holliday(25), 1600);
});
test('correções após conferência nas fontes', () => {
  const k = (peso, meses) => pac({ peso, meses }), ad = pac({ peso: 70, meses: 480 });
  a.match(acha('amigdalite', k(25, 96), 'Benzil').txt, /^600\.000/); a.match(acha('amigdalite', k(27, 96), 'Benzil').txt, /^1\.200\.000/);
  a.equal(acha('convulsao', k(35, 130), 'Midazolam').dose, 5); a.equal(acha('convulsao', ad, 'Midazolam').txt, '10 mg (2 mL)');
  a.equal(acha('convulsao', k(20, 72), 'Fenobarbital').dose, 400); a.equal(acha('convulsao', ad, 'Fenobarbital').dose, 1050);
  a.equal(acha('hipoglicemia', k(10, 18), 'Glicose 10%').vol, 50);
  a.equal(acha('anemia', k(30, 108), 'Sulfato').dose, 60); a.match(acha('anemia', ad, 'Sulfato').txt, /^120 mg/);
  a.match(acha('asma', k(10, 18), 'Ipra').txt, /^10 gotas/); a.match(acha('asma', k(31, 120), 'Ipra').txt, /^40 gotas/);
  a.equal(acha('intoxicacao', k(30, 108), 'Atropina').dose, 1);
  a.equal(acha('celulite', k(20, 72), 'Cefalexina').txt, '500 mg = 10 mL'); a.match(acha('celulite', ad, 'Cefalexina').txt, /^1 g/);
  a.match(C('ferimento').calc(ad)[0], /2,8 L a 5,6 L/);
});
test('toda doença cita ao menos um documento lido; nenhuma fonte sobra', () => {
  M.COND.forEach(c => a.ok(c.fo.some(f => M.FONTES[f].lido && f !== 'rename'), c.id));
  const usadas = new Set([...M.COND, ...M.INFUSOES].flatMap(c => c.fo || [])); Object.keys(M.FONTES).forEach(f => a.ok(usadas.has(f), f));
});

test('item proibido por idade ou peso não mostra dose', () => {
  for (const [peso, meses] of [[3.3, 0], [5, 2], [8, 8], [12, 24]]) for (const c of M.COND) for (const g of M.itensPara(c, pac({ peso, meses }))) for (const { it, r } of g.itens)
    if (it.mi > meses || it.pmin > peso) { a.equal(r.txt, 'Não usar', c.id + it.n); a.equal(r.freq, ''); a.equal(r.nivel, 2); a.ok(r.bloq); }
  a.match(acha('escabiose', pac({ peso: 20, meses: 72 }), 'Ivermectina').txt, /^½/);
});
test('segunda conferência nas fontes', () => {
  const ad = pac({ peso: 70, meses: 480 });
  a.equal(acha('hipoglicemia', pac({ peso: 3, meses: 0 }), 'Glicose 10%').vol, 6); a.equal(acha('hipoglicemia', pac({ peso: 4, meses: 1 }), 'Glicose 10%').vol, 20);
  for (const [kg, mg] of [[59, 30], [60, 35], [69.9, 35], [70, 40], [80, 45], [90, 50], [120, 50]]) a.match(acha('sca', pac({ peso: kg, meses: 600 }), 'Tenecteplase').txt, new RegExp('^' + mg));
  a.match(C('sepse').calc(pac({ peso: 70, meses: 800 }))[1], /60 a 65/); a.match(C('sepse').calc(ad)[1], /65 mmHg/);
  a.equal(M.INFUSOES.find(x => x.n === 'Midazolam').max, .1);
});
test('terceira conferência nas fontes', () => {
  const c20 = pac({ peso: 20, meses: 72 }), it = (id, n) => M.itensPara(C(id), pac({ peso: 70, meses: 480 })).flatMap(g => g.itens).find(x => x.it.n.startsWith(n));
  a.match(it('agitacao', 'Haloperidol').it.obs, /0,5 a 1 mg/);
  a.match(it('sepse', 'Norepinefrina').r.txt, /0,05 a 0,1/);
  const fen = acha('asma', c20, 'Fenoterol'); a.ok(!/NaN/.test(fen.txt)); a.match(fen.txt, /7 gotas|6 gotas/);
  a.deepEqual(M.COND.filter(c => c.nv).map(c => c.id).sort(), ['dermatofitose', 'dismenorreia', 'enxaqueca']);
});

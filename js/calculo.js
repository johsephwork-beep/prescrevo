/* Motor de cálculo. Sem acesso à página, para poder ser testado no Node. */
const fmt = (x, d) => {
  if (d == null) d = x >= 100 ? 0 : x >= 10 ? 1 : 2;
  return Number(x.toFixed(d)).toLocaleString('pt-BR', { maximumFractionDigits: d });
};
const fmtVol = ml => ml >= 1000 ? fmt(ml / 1000, 2) + ' L' : fmt(ml, ml >= 20 ? 0 : 1) + ' mL';
/* volume de medicamento: nunca passa do teto por arredondamento quando a dose já está no máximo */
const volDose = v => v < 1 ? Math.round(v * 100) / 100 : Math.round(v * 10) / 10;

/* p = { peso, meses, ped, sexo, gest, alergias:[], modo } */
function montaPaciente({ peso, meses, sexo, gest, alergias = [], modo = 'auto' }) {
  let ped;
  if (modo === 'crianca') ped = true;
  else if (modo === 'adulto') ped = false;
  else if (meses != null) ped = meses < 144 || (meses < 216 && peso != null && peso < 40);
  else ped = peso != null && peso < 40;
  return { peso: peso ?? null, meses: meses ?? null, sexo, gest: !!gest && sexo === 'F', alergias, ped };
}
const pedPara = (p, cond) => cond.ci && p.meses != null ? p.meses < cond.ci : p.ped;

const faixa = (tab, x) => tab.find(([ate]) => x <= ate)?.[1];
const comp = n => { const i = Math.floor(n), m = n - i >= .5; return `${i || ''}${m ? '½' : ''}` || '0'; };

/* volume que não é do frasco original (diluído ou reconstituído): dizer de qual solução */
function solucao(it, u) {
  if (it.via === 'VO') return '';
  const b = u.replace('/h', ''), m = new RegExp(`([\\d.,]+) ${b}/mL`).exec(it.ap);
  const orig = m ? parseFloat(m[1].replace(/\./g, '').replace(',', '.')) : null;
  return (m ? orig !== it.c : /^pó|^frasco de 50 mg/.test(it.ap)) ? ` da solução de ${fmt(it.c)} ${b}/mL` : '';
}
/* apresentação e preparo só do público certo */
function paraPublico(it, ped) {
  const o = { ...it };
  if (!ped) { o.n = it.nA || it.n; o.ap = it.aA || it.ap; }
  const par = /^(.*?) \(adulto: (.*)\)$/.exec(o.ap);
  if (par) o.ap = ped ? par[1] : par[2];
  const m = /^Adulto: (.*?) Criança: (.*)$/.exec(it.dil || '');
  if (m) o.dil = ped ? m[2] : m[1];
  if (o.dil) o.dil = o.dil[0].toUpperCase() + o.dil.slice(1);
  return o;
}

/* dose calculada por peso → { txt, dose, vol, teto } ou null se faltar peso */
function dosePorPeso(it, peso) {
  const div = it.dia || 1, u = it.u || 'mg';
  if (!peso) {
    const teto = it.mx ? `, máximo ${fmt(it.mx)} ${u}` : '';
    return { txt: `${fmt(it.k)} ${u}/kg${it.dia ? `/dia, dividido em ${div} ${div > 1 ? 'doses' : 'dose'}` : ''}${it.mx ? teto + ' por dose' : ''}`, falta: true };
  }
  let d = it.k * peso / div, teto = false;
  if (it.mx && d >= it.mx) { d = it.mx; teto = true; }
  if (it.cp || it.cpi) {
    const cp = it.cp || it.cpi; let n = Math.round(d / cp * 2) / 2;
    if (it.mx && n * cp > it.mx) n -= .5;
    if (n < .5) n = .5;
    return { dose: d, comp: n, teto, txt: `${comp(n)} comprimido${n > 1 ? 's' : ''} de ${cp} ${u} (dose calculada: ${fmt(d)} ${u})` };
  }
  if (u === 'mL') return { dose: d, vol: d, teto, txt: fmtVol(d) };
  let txt = `${fmt(d)} ${u}`, vol = null;
  if (it.c) {
    vol = volDose(d / it.c);
    if (teto && vol * it.c > it.mx * 1.001) vol = Math.floor(d / it.c * 100) / 100;
    txt += ` = ${fmt(vol, 2)} ${it.uv || 'mL'}`;
    txt += solucao(it, u);
    if (it.gt) txt += ` (${Math.round(d / it.c * it.gt)} gotas)`;
  }
  return { dose: d, vol, teto, txt };
}

/* posologia de um item para o paciente → { txt, freq, falta, teto, avisos:[] , nivel } */
function posologia(it, p) {
  const P = p.ped, r = { avisos: [], nivel: 0 };
  let q;
  if (P || it.kg) {
    if (P && it.fm) q = p.meses != null ? { txt: faixa(it.fm, p.meses) } : { txt: it.fm.slice(0, 2).map(([m, t]) => `até ${m} meses: ${t}`).join('; '), falta: true };
    else if (P && it.fx) q = p.peso ? { txt: faixa(it.fx, p.peso) } : { txt: it.fx.map(([k, t], i) => k === 999 ? `acima disso: ${t}` : `até ${fmt(Math.round(k))} kg: ${t}`).join('; '), falta: true };
    else if (P && it.gkg) q = p.peso ? { txt: `${Math.min(it.gmx, Math.max(1, Math.round(p.peso * it.gkg)))} gotas` } : { txt: it.p, falta: true };
    else if (P && it.p) q = { txt: it.p };
    else if (it.k) q = dosePorPeso(P && it.kn && p.meses === 0 ? { ...it, k: it.kn } : it, p.peso);
  }
  if (!q && !P && p.peso && (it.fxk || (it.fxa && it.fx))) q = { txt: faixa(it.fxk || it.fx, p.peso) };
  if (!q) q = { txt: it.a || it.p || '' };
  Object.assign(r, q);
  r.freq = (it.fn ? it.fn(p) : P && it.fp != null ? it.fp : it.f) || '';
  if (r.falta) r.avisos.push('Informe ' + (it.fm && P ? 'a idade' : 'o peso') + ' para calcular.');
  if (r.teto) r.avisos.push('Dose limitada ao máximo.');
  const grave = t => { r.avisos.push(t); r.nivel = 2; }, cuid = t => { r.avisos.push(t); r.nivel = Math.max(r.nivel, 1); };
  const bloq = t => { grave(t); r.bloq = true; };
  if (P && it.mi && p.meses != null && p.meses < it.mi) bloq(`Não usar com menos de ${it.mi >= 24 ? fmt(it.mi / 12) + ' anos' : it.mi + ' meses'}${it.n === 'Dipirona' && it.mi === 12 ? ' por via IV' : ''}.`);
  if (it.pmin && p.peso && p.peso < it.pmin) bloq(`Não usar com menos de ${it.pmin} kg.`);
  if (r.bloq) Object.assign(r, { txt: 'Não usar', freq: '', dose: null, vol: null, comp: null, falta: false }); /* sem dose à vista */
  if (p.gest && it.g === 1) grave('Contraindicado na gestação.');
  if (p.gest && it.g === 2) cuid('Gestação: avaliar risco e trimestre.');
  const al = p.alergias || [];
  if (it.al && al.includes(it.al)) grave('Alergia informada: não usar.');
  if (it.al === 'cef' && al.includes('pen')) cuid('Alergia à penicilina: evitar se houve anafilaxia.');
  if (it.al === 'aine' && al.includes('dip') || it.al === 'dip' && al.includes('aine')) cuid('Alergia a analgésico: checar reação cruzada.');
  return r;
}

const serve = (x, ped) => !x || x === (ped ? 'P' : 'A');
/* grupos e itens que valem para o paciente */
function itensPara(cond, p) {
  const q = { ...p, ped: pedPara(p, cond) };
  return cond.rx.map((g, gi) => ({ t: g.t, gi, itens: serve(g.p, q.ped) ? g.i.map((it, ii) => ({ it: paraPublico(it, q.ped), ii, r: posologia(it, q) })).filter(x => serve(x.it.w, q.ped) && (x.r.txt || x.r.falta)) : [] })).filter(g => g.itens.length);
}
function linhaReceita(it, r, n) {
  const cab = `${n}) ${it.n}${it.ap ? ' ' + it.ap : ''} (${it.via})`;
  const pos = [r.txt, r.freq, it.dur, it.se].filter(Boolean).join(', ');
  return `${cab}\n   ${pos[0].toUpperCase() + pos.slice(1)}.${it.dil ? `\n   Preparo: ${it.dil}` : ''}`;
}

/* ---- infusões contínuas ---- c em unidade/mL; por: 'kgmin' | 'min' | 'kgh' */
const INFUSOES = [
  { n: 'Norepinefrina', prep: '4 ampolas de 4 mL (16 mg de base) + 234 mL de SG 5%', c: 64, u: 'mcg', por: 'kgmin', min: .05, max: 1, ini: .1 },
  { n: 'Epinefrina', prep: '4 ampolas de 1 mL (4 mg) + 246 mL de SF 0,9%', c: 16, u: 'mcg', por: 'kgmin', min: .05, max: 1, ini: .1 },
  { n: 'Dobutamina', prep: '1 ampola de 20 mL (250 mg) + 230 mL de SG 5%', c: 1000, u: 'mcg', por: 'kgmin', min: 2, max: 20, ini: 5 },
  { n: 'Vasopressina', prep: '1 ampola de 1 mL (20 UI) + 99 mL de SF 0,9%', c: .2, u: 'UI', por: 'min', min: .01, max: .04, ini: .03, fo: ['fdavas', 'ssc'] },
  { n: 'Nitroprussiato de sódio', prep: '1 ampola de 2 mL (50 mg) + 248 mL de SG 5%, proteger da luz', c: 200, u: 'mcg', por: 'kgmin', min: .25, max: 10, ini: .5 },
  { n: 'Nitroglicerina', prep: '1 ampola de 10 mL (50 mg) + 240 mL de SG 5%, frasco sem PVC', c: 200, u: 'mcg', por: 'min', min: 5, max: 200, ini: 10 },
  { n: 'Midazolam', prep: '3 ampolas de 10 mL (150 mg) + 120 mL de SF 0,9%', c: 1, u: 'mg', por: 'kgh', min: .02, max: .1, ini: .05, fo: ['sedms'] },
  { n: 'Fentanila', prep: '50 mL a 50 mcg/mL (2.500 mcg) + 200 mL de SF 0,9%', c: 10, u: 'mcg', por: 'kgh', min: .7, max: 10, ini: 1, fo: ['sedms'] },
  { n: 'Insulina regular', prep: '100 UI (1 mL) + 99 mL de SF 0,9%', c: 1, u: 'UI', por: 'kgh', min: .02, max: .14, ini: .1 }
];
const uniInf = i => `${i.u}/${i.por === 'min' ? 'min' : i.por === 'kgmin' ? 'kg/min' : 'kg/h'}`;
const vazao = (i, dose, peso) => dose * (i.por === 'min' ? 60 : i.por === 'kgmin' ? 60 * peso : peso) / i.c;
const clcr = (idade, peso, cr, sexo) => (140 - idade) * peso / (72 * cr) * (sexo === 'F' ? .85 : 1);
const pesoPredito = (cm, sexo) => (sexo === 'F' ? 45.5 : 50) + .91 * (cm - 152.4);
const holliday = kg => Math.min(kg <= 10 ? kg * 100 : kg <= 20 ? 1000 + (kg - 10) * 50 : 1500 + (kg - 20) * 20, 2400);

{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const guarda = (st, k, v) => { try { if (v === undefined) return JSON.parse(st.getItem(k)); st.setItem(k, JSON.stringify(v)); } catch { return null; } };
const loc = (() => { try { return localStorage; } catch { return { getItem() {}, setItem() {} }; } })();
const ses = (() => { try { return sessionStorage; } catch { return loc; } })();
const num = v => { const t = String(v).trim().replace(',', '.'); const n = Number(t); return t && Number.isFinite(n) && n > 0 ? n : null; };
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
let filtro = 'todos', atual = null, marcas = {}, favs = guarda(loc, 'fav') || [];
const CAMPOS = ['peso', 'idade', 'unid', 'sexo', 'modo'];

/* ---- paciente ---- */
const lePac = () => {
  const i = num($('#idade').value), zero = $('#idade').value.trim() === '0';
  return montaPaciente({ peso: num($('#peso').value), meses: i != null ? i * +$('#unid').value : zero ? 0 : null, sexo: $('#sexo').value, gest: $('#gest').checked, alergias: $$('#alerg :checked').map(x => x.value), modo: $('#modo').value });
};
const problemaPac = p => {
  if ($('#peso').value.trim() && !p.peso) return 'Peso inválido.';
  if (p.peso > 300) return 'Peso acima de 300 kg: confira.';
  if (p.meses > 1440) return 'Idade acima de 120 anos: confira.';
  if (p.peso && p.meses != null) {
    const a = p.meses / 12, esp = a < 1 ? 3.3 + p.meses * .6 : a < 12 ? 2 * (a + 4) + (a > 6 ? (a - 6) * 1.5 : 0) : null;
    if (esp ? (p.peso > esp * 2.2 || p.peso < esp * .5) : p.peso < 25) return 'Peso incomum para a idade: confira antes de usar a dose.';
  }
  if (!p.ped && p.peso && p.peso < 40) return 'Adulto com menos de 40 kg: as doses fixas de adulto podem ser altas. Confira por kg.';
  return '';
};
function pinta() {
  const p = lePac(), pr = problemaPac(p);
  $('#lgest').hidden = $('#sexo').value !== 'F';
  $('#resumo').innerHTML = `Doses de <b>${p.ped ? 'criança' : 'adulto'}</b>${p.peso ? ` para <b>${fmt(p.peso)} kg</b>` : '. Informe o peso para calcular.'}${pr ? ` <b>${esc(pr)}</b>` : ''}`;
  guarda(ses, 'pac', { ...Object.fromEntries(CAMPOS.map(c => [c, $('#' + c).value])), gest: $('#gest').checked, al: p.alergias });
  if (atual) ficha();
  if (!$('#v-calculadoras').hidden) calculadoras.atualiza?.();
}

/* ---- lista ---- */
const indice = new Map(COND.map(c => [c.id, norm([c.n, c.cid, c.busca, c.cat, ...c.rx.flatMap(g => g.i.map(i => i.n))].join(' '))]));
function lista() {
  const q = norm($('#busca').value.trim()).split(/\s+/).filter(Boolean);
  const v = COND.filter(c => (filtro === 'todos' || (filtro === 'sg' ? c.sg : filtro === 'fav' ? favs.includes(c.id) : c.s.includes(filtro))) && q.every(t => indice.get(c.id).includes(t)));
  const cats = [...new Set(v.map(c => c.cat))];
  $('#lista').innerHTML = cats.map(k => `<h3>${esc(k)}</h3>` + v.filter(c => c.cat === k).map(c => `<a href="#${c.id}"${atual?.id === c.id ? ' aria-current="page"' : ''}>${esc(c.n)}</a>`).join('')).join('') || `<p>${filtro === 'fav' && !q.length ? 'Nenhuma favorita ainda. Abra uma doença e toque em Favoritar.' : 'Nada encontrado. Tente outro termo ou outro filtro.'}</p>`;
}

/* ---- ficha ---- */
const marcado = (gi, ii, it, r) => !r.bloq && (marcas[`${gi}-${ii}`] ?? (!it.alt && r.nivel < 2));
function receita(gs) {
  let n = 0; const p = lePac(), L = [];
  for (const g of gs) {
    const m = g.itens.filter(x => marcado(g.gi, x.ii, x.it, x.r));
    if (m.length) L.push(g.t.toUpperCase(), ...m.map(x => linhaReceita(x.it, x.r, ++n)), '');
  }
  if (!n) return 'Nenhum item marcado.';
  const pac = [p.peso && `Peso: ${fmt(p.peso)} kg`, p.meses != null && `Idade: ${p.meses < 24 ? fmt(p.meses) + ' meses' : fmt(Math.floor(p.meses / 12)) + ' anos'}`].filter(Boolean).join('   ');
  return [`Paciente: ______________________________`, pac, '', ...L, 'ORIENTAÇÕES', ...atual.ori.map(o => '- ' + o), '', `Data: ${new Date().toLocaleDateString('pt-BR')}`, 'Médico(a) / CRM: ______________________________'].filter((x, i) => x || i > 1).join('\n');
}
function ficha() {
  const c = atual, p = lePac(), ped = pedPara(p, c), gs = itensPara(c, p);
  const lidas = c.fo.filter(f => FONTES[f].lido), resto = c.fo.filter(f => !FONTES[f].lido);
  const foco = document.activeElement?.id;
  $('#ficha').innerHTML = `<p class="voltar"><a href="#inicio">Voltar à lista</a></p>
  <div class="cab"><h1>${esc(c.n)}</h1><button id="bfav" aria-pressed="${favs.includes(c.id)}">${favs.includes(c.id) ? 'Favorita' : 'Favoritar'}</button></div>
  <p class="meta">${[c.cid && 'CID-10 ' + c.cid, c.s.map(x => x === 'PS' ? 'Pronto-socorro' : 'UBS').join(' e '), c.sg && 'Relevante em Sergipe'].filter(Boolean).map(esc).join(' · ')}</p>
  <div class="alerta"><b>Atenção</b><ul>${c.al.map(a => `<li>${esc(a)}</li>`).join('')}</ul></div>
  ${c.calc ? `<div class="conta">${c.calc({ ...p, ped }).map(l => `<p>${esc(l).replace(/(\d) (mL|L|h|min|UI|mEq)/g, '$1\u00a0$2')}</p>`).join('')}</div>` : ''}
  <h2>Prescrição</h2><p>Marque o que vai prescrever. As alternativas vêm desmarcadas.</p>
  ${gs.map(g => `<div class="grupo"><h3>${esc(g.t)}</h3>${g.itens.map(({ it, ii, r }) => `<label class="item"><input type="checkbox" id="m-${g.gi}-${ii}" data-m="${g.gi}-${ii}"${marcado(g.gi, ii, it, r) ? ' checked' : ''}${r.bloq ? ' disabled' : ''}><span>
    <strong>${esc(it.n)}</strong> <span class="ap">${esc(it.ap)}</span>
    <p class="dose">${esc(r.txt)}</p>${r.bloq ? '' : `<p>${esc([it.via, r.freq, it.dur, it.se].filter(Boolean).join(', '))}</p>`}
    ${it.dil && !r.bloq ? `<p class="dil">${esc(it.dil)}</p>` : ''}${it.obs ? `<p class="obs">${esc(it.obs)}</p>` : ''}${r.avisos.length ? `<p class="av av${r.nivel}">${esc(r.avisos.join(' '))}</p>` : ''}</span></label>`).join('')}</div>`).join('') || `<p>${c.so === 'P' ? 'Doença da infância: informe peso ou idade, ou escolha Criança em “Tratar como”.' : 'Sem esquema padrão para criança nesta ficha. Encaminhe ou consulte a pediatria.'}</p>`}
  <h2>Receita pronta</h2><textarea id="txt" aria-label="Texto da receita, pode editar" spellcheck="false">${esc(receita(gs))}</textarea>
  <div class="acoes"><button class="p" id="copiar">Copiar receita</button>${self === top ? '<button id="imprimir">Imprimir</button>' : ''}</div>
  <h2>Orientações e seguimento</h2><ul>${c.ori.map(o => `<li>${esc(o)}</li>`).join('')}</ul>
  <h2>Fontes</h2><p><span class="lido">Doses principais conferidas nos documentos abaixo.</span> ${c.nv ? `<b>Ainda não conferido: ${esc(c.nv)}.</b> Veja na bula ou no protocolo do serviço.` : 'Preparo e sintomáticos podem variar: siga a bula e o protocolo do serviço.'}</p>
  <ul>${[...lidas, ...resto].map(f => `<li><a href="${esc(FONTES[f].u)}" target="_blank" rel="noopener">${esc(FONTES[f].t)}</a></li>`).join('')}</ul>`;
  if (foco) document.getElementById(foco)?.focus({ preventScroll: true });
}
$('#ficha').addEventListener('change', e => {
  const m = e.target.dataset.m; if (!m) return;
  marcas[m] = e.target.checked; $('#txt').value = receita(itensPara(atual, lePac()));
});
$('#ficha').addEventListener('click', async e => {
  if (e.target.id === 'bfav') { favs = favs.includes(atual.id) ? favs.filter(x => x !== atual.id) : [...favs, atual.id]; guarda(loc, 'fav', favs); e.target.textContent = favs.includes(atual.id) ? 'Favorita' : 'Favoritar'; e.target.setAttribute('aria-pressed', favs.includes(atual.id)); lista(); }
  if (e.target.id === 'copiar') { try { await navigator.clipboard.writeText($('#txt').value); e.target.textContent = 'Copiada'; } catch { $('#txt').select(); e.target.textContent = 'Texto selecionado: copie'; } setTimeout(() => { if (e.target.isConnected) e.target.textContent = 'Copiar receita'; }, 2500); }
  if (e.target.id === 'imprimir') { $('#papel').textContent = $('#txt').value; print(); }
});

/* ---- calculadoras ---- */
function calculadoras() {
  const v = $('#v-calculadoras');
  if (!v.innerHTML) {
    v.innerHTML = `<div class="pg"><h1>Calculadoras</h1><p>Usam o peso, a idade e o sexo informados no topo.</p></div><div class="cards">
    <section><h2>Bomba de infusão</h2><label>Droga<select id="inf">${INFUSOES.map((i, k) => `<option value="${k}">${i.n}</option>`).join('')}</select></label><p id="infp"></p><label><span id="infu"></span><input id="infd" inputmode="decimal"></label><p class="res" id="infr"></p><p id="inff"></p></section>
    <section><h2>Dose em volume</h2><div class="dois"><label>Dose (mg/kg)<input id="dk" inputmode="decimal" value="10"></label><label>Dose máxima (mg)<input id="dm" inputmode="decimal" placeholder="opcional"></label><label>Ampola ou frasco (mg)<input id="da" inputmode="decimal" value="1000"></label><label>Volume final (mL)<input id="dv" inputmode="decimal" value="10"></label></div><p class="res" id="dr"></p><p id="dn"></p></section>
    <section><h2>Gotejamento</h2><div class="dois"><label>Volume (mL)<input id="gv" inputmode="decimal" value="500"></label><label>Tempo (horas)<input id="gh" inputmode="decimal" value="6"></label></div><p class="res" id="gr"></p><p>1 gota = 3 microgotas; 1 mL = 20 gotas.</p></section>
    <section><h2>Função renal (Cockcroft-Gault)</h2><label>Creatinina (mg/dL)<input id="cr" inputmode="decimal" value="1,0"></label><p class="res" id="crr"></p><p>Vale para adultos com creatinina estável.</p></section>
    <section><h2>Soro de manutenção</h2><p class="res" id="hr"></p><p>Holliday-Segar, para criança em jejum: SG 5% com SF 0,9% (solução isotônica), com K⁺ se houver diurese.</p></section>
    <section><h2>Volume corrente na ventilação</h2><label>Altura (cm)<input id="alt" inputmode="decimal" value="165"></label><p class="res" id="vr"></p><p>6 a 8 mL/kg de peso predito, em adulto. Na SDRA, usar 4 a 6.</p></section></div>`;
    $('#inf').onchange = () => { $('#infd').value = fmt(INFUSOES[$('#inf').value].ini); calculadoras.atualiza(); };
    $('#infd').value = fmt(INFUSOES[0].ini);
    v.addEventListener('input', () => calculadoras.atualiza());
  }
  calculadoras.atualiza();
}
calculadoras.atualiza = () => {
  const p = lePac(), falta = t => `Informe ${t}`, i = INFUSOES[$('#inf').value], d = num($('#infd').value);
  $('#infp').textContent = `${i.prep} = ${fmt(i.c)} ${i.u}/mL`; $('#infu').textContent = `Dose (${uniInf(i)})`;
  const semP = i.por !== 'min' && !p.peso;
  $('#infr').textContent = !d ? falta('a dose') : semP ? falta('o peso no topo') : `${fmt(vazao(i, d, p.peso), 1)} mL/h`;
  $('#inff').innerHTML = `Faixa usual: ${fmt(i.min)} a ${fmt(i.max)} ${uniInf(i)}${semP ? '' : ` (${fmt(vazao(i, i.min, p.peso), 1)} a ${fmt(vazao(i, i.max, p.peso), 1)} mL/h)`}.${d && (d > i.max || d < i.min) ? ' <b class="av2">Dose fora da faixa usual.</b>' : ''}${i.fo ? ' Fonte: ' + i.fo.map(f => `<a href="${esc(FONTES[f].u)}" target="_blank" rel="noopener">${esc(FONTES[f].t)}</a>`).join('; ') + '.' : ''}`;
  const k = num($('#dk').value), m = num($('#dm').value), a = num($('#da').value), vv = num($('#dv').value);
  if (!p.peso || !k || !a || !vv) { $('#dr').textContent = falta(p.peso ? 'todos os campos' : 'o peso no topo'); $('#dn').textContent = ''; }
  else { const b = k * p.peso, x = m ? Math.min(b, m) : b; $('#dr').textContent = `${fmt(x)} mg = ${fmt(x * vv / a)} mL`; $('#dn').textContent = `Concentração: ${fmt(a / vv)} mg/mL.${m && b > m ? ' Limitada ao máximo.' : ''}`; }
  const g = num($('#gv').value), h = num($('#gh').value);
  $('#gr').textContent = g && h ? `${fmt(g / h, 0)} mL/h = ${Math.round(g / h / 3)} gotas/min = ${Math.round(g / h)} microgotas/min` : falta('volume e tempo');
  const c = num($('#cr').value);
  $('#crr').textContent = p.meses == null || !p.peso || !p.sexo ? falta('peso, idade e sexo no topo') : p.meses < 216 ? 'Só para maiores de 18 anos' : !c ? falta('a creatinina') : `${fmt(clcr(p.meses / 12, p.peso, c, p.sexo), 0)} mL/min`;
  $('#hr').textContent = p.peso ? `${fmt(holliday(p.peso), 0)} mL em 24 h = ${fmt(holliday(p.peso) / 24, 0)} mL/h` : falta('o peso no topo');
  const al = num($('#alt').value);
  if (!al || !p.sexo) $('#vr').textContent = falta(p.sexo ? 'a altura' : 'o sexo no topo'); else if (al < 140 || al > 220) $('#vr').textContent = 'Altura fora da faixa do cálculo';
  else { const pp = pesoPredito(al, p.sexo); $('#vr').textContent = `${fmt(pp * 6, 0)} a ${fmt(pp * 8, 0)} mL (${fmt(pp, 1)} kg)`; }
};

/* ---- páginas fixas ---- */
$('#v-sergipe').innerHTML = `<div class="pg"><h1>O que mais pesa em Sergipe</h1><p>Doenças com transmissão ou carga relevante no estado. Os números têm datas e fontes diferentes, por isso não se comparam entre si.</p></div>
${EPI.map(e => `<div class="epi"><b>${esc(e.v)}</b><p><a href="#${e.id}">${esc(e.d)}</a>: ${esc(e.t)}<br><small><a href="${esc(e.u)}" target="_blank" rel="noopener">${esc(e.f)}</a></small></p></div>`).join('')}
<h2>Hospitais com soro antiveneno</h2><p>Todos listam soro botrópico, crotálico, elapídico, escorpiônico, fonêutrico, loxoscélico e lonômico. Só o HUSE lista o laquético. Ligue antes de transferir: estoque e telefone podem mudar. Disque-Intoxicação: 0800 722 6001.</p>
<table><thead><tr><th>Município</th><th>Unidade</th><th>Endereço</th><th>Telefone</th></tr></thead><tbody>${SOROS.map(l => `<tr>${l.map(x => `<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>
<p><a href="https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/a/animais-peconhentos/hospitais-de-referencia/sergipe" target="_blank" rel="noopener">Lista do Ministério da Saúde</a></p>`;
$('#v-fontes').innerHTML = `<div class="pg"><h1>Fontes e limites</h1><p>As doenças foram escolhidas pela epidemiologia de Sergipe e pelas queixas comuns de pronto-socorro e atenção básica. Não há um ranking nacional único de diagnósticos.</p><p>Elaborado em dezembro de 2026 com apoio de inteligência artificial. Precisa de revisão por médico antes do uso de rotina.</p>
<h2>Documentos abertos para este site (seções de dose e preparo)</h2><ul>${Object.values(FONTES).filter(f => f.lido).map(f => `<li><a href="${esc(f.u)}" target="_blank" rel="noopener">${esc(f.t)}</a></li>`).join('')}</ul>
<h2>Referências de uso corrente, não abertas no original</h2><ul>${Object.values(FONTES).filter(f => !f.lido).map(f => `<li><a href="${esc(f.u)}" target="_blank" rel="noopener">${esc(f.t)}</a></li>`).join('')}</ul>
<h2>O que ainda falta conferir</h2><ul>${COND.filter(c => c.nv).map(c => `<li><a href="#${c.id}">${esc(c.n)}</a>: ${esc(c.nv)}</li>`).join('')}</ul>
<h2>Como a dose é calculada</h2><ul><li>Criança: menor de 12 anos, ou menor de 18 com menos de 40 kg. Sem idade, vale o peso (abaixo de 40 kg). Você pode forçar em “Tratar como”.</li><li>A dose por kg nunca passa do máximo por tomada.</li><li>O sexo entra na função renal, no peso predito e nos alertas de gestação.</li><li>A função renal não ajusta as doses sozinha: siga a observação de cada item.</li></ul></div>`;

/* ---- navegação ---- */
function rota() {
  const h = location.hash.slice(1), pag = ['calculadoras', 'sergipe', 'fontes'].includes(h) ? h : 'inicio', c = COND.find(x => x.id === h);
  for (const v of ['inicio', 'calculadoras', 'sergipe', 'fontes']) $('#v-' + v).hidden = v !== pag;
  $$('nav a').forEach(a => a.hash === '#' + pag ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  $('#v-inicio').classList.toggle('aberta', !!c);
  if (pag === 'inicio') { const novo = c || (atual ?? COND.find(x => x.id === 'dengue')); if (novo !== atual) marcas = {}; atual = novo; lista(); ficha(); }
  if (pag === 'calculadoras') calculadoras();
  if (c || pag !== 'inicio') scrollTo(0, c && innerWidth <= 820 ? $('#ficha').getBoundingClientRect().top + scrollY - 8 : 0);
  if (c) $('#ficha').focus({ preventScroll: true });
}
$('#pac').addEventListener('input', pinta); $('#pac').addEventListener('submit', e => e.preventDefault());
$('#limpar').onclick = () => { $('#pac').reset(); $('#alerg').open = false; marcas = {}; pinta(); $('#peso').focus(); };
document.addEventListener('click', e => { if (!e.target.closest('#alerg')) $('#alerg').open = false; });
$('#busca').addEventListener('input', lista);
$('.filtros').addEventListener('click', e => { const f = e.target.dataset.f; if (!f) return; filtro = f; $$('.filtros button').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === f)); lista(); });
const s = guarda(ses, 'pac'); if (s) { CAMPOS.forEach(c => { if (s[c] != null) $('#' + c).value = s[c]; }); $('#gest').checked = !!s.gest; (s.al || []).forEach(a => { const x = $('#al-' + a); if (x) x.checked = true; }); }
addEventListener('hashchange', rota); rota(); pinta();
if ('serviceWorker' in navigator && self === top && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
}

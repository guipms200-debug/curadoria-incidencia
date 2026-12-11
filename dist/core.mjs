export const STATES = ['consenso', 'humana', 'divergencia', 'pendente', 'descartada'];
const object = v => v && typeof v === 'object' && !Array.isArray(v);
export function validate(data) {
  if (!object(data) || data.schema !== 'curadoria-painel/v1' || !object(data.temas) || !Array.isArray(data.provas) || !object(data.pesos)) throw Error('Este arquivo não é uma exportação do painel. Use python exportar_site.py.');
  for (const [code, t] of Object.entries(data.temas)) if (!/^[A-Z]+-\d{2}$/.test(code) || !object(t) || typeof t.area !== 'string' || typeof t.tema !== 'string') throw Error('Catálogo inválido.');
  const w = data.pesos;
  if (![w.peso_principal, w.peso_secundario, w.decaimento_anual].every(v => Number.isFinite(v) && v > 0) || w.decaimento_anual > 1) throw Error('Pesos inválidos.');
  const ids = new Set();
  for (const p of data.provas) {
    if (!object(p) || typeof p.id !== 'string' || ids.has(p.id) || typeof p.banca !== 'string' || !(p.ano === null || Number.isInteger(p.ano) && p.ano >= 1900 && p.ano <= 2200) || !Array.isArray(p.questoes) || !Array.isArray(p.modelos) || p.modelos.length !== 2 || !p.modelos.every(m => typeof m === 'string')) throw Error('Prova inválida ou duplicada.');
    ids.add(p.id); const nums = new Set();
    for (const q of p.questoes) {
      if (!object(q) || !Number.isInteger(q.numero) || q.numero < 1 || nums.has(q.numero) || !STATES.includes(q.estado) || !['auto', 'revisar', 'pendente'].includes(q.status_ias)) throw Error(`Questão inválida em ${p.id}.`);
      nums.add(q.numero);
      for (const key of ['principal', 'secundario']) if (q[key] !== null && !Object.hasOwn(data.temas, q[key])) throw Error(`Tema fora do catálogo em ${p.id}.`);
      if (['pendente', 'divergencia', 'descartada'].includes(q.estado) && (q.principal || q.secundario)) throw Error('Questão pendente ou descartada com pontuação.');
      if (['consenso', 'humana'].includes(q.estado) && !q.principal) throw Error('Questão finalizada sem tema principal.');
      if (q.secundario && q.secundario === q.principal) throw Error('Tema secundário repetido.');
    }
  }
  return data;
}
export function selectProvas(data, filter = {}) {
  return data.provas.filter(p => (!filter.banca || p.banca === filter.banca) && (!filter.ano || String(p.ano) === filter.ano) && (!filter.prova || p.id === filter.prova));
}
export function totals(provas) {
  const t = {provas: provas.length, total: 0, consenso: 0, humana: 0, divergencia: 0, pendente: 0, descartada: 0, conflitos: 0};
  for (const p of provas) for (const q of p.questoes) { t.total++; t[q.estado]++; if (q.conflito) t.conflitos++; }
  return t;
}
export function incidence(data, provas, {area = '', search = '', recency = true, includePartial = true} = {}) {
  const eligible = provas.filter(p => includePartial || p.questoes.every(q => !['pendente', 'divergencia'].includes(q.estado)));
  // Mesmo referencial temporal do resultados.py: ano mais recente com pontuação, por banca.
  const max = new Map();
  for (const p of eligible) if (p.ano && p.questoes.some(q => q.principal || q.secundario)) max.set(p.banca, Math.max(max.get(p.banca) || 0, p.ano));
  const rows = new Map(); let total = 0;
  for (const p of eligible) {
    const decay = recency && p.ano ? data.pesos.decaimento_anual ** ((max.get(p.banca) || p.ano) - p.ano) : 1;
    for (const q of p.questoes) {
      if (!['consenso', 'humana'].includes(q.estado)) continue;
      for (const [key, weight] of [['principal', data.pesos.peso_principal], ['secundario', data.pesos.peso_secundario]]) {
        const code = q[key]; if (!code) continue;
        if (!rows.has(code)) rows.set(code, {code, ...data.temas[code], principal: 0, secundario: 0, score: 0, bancas: new Set()});
        const r = rows.get(code); r[key]++; r.score += weight * decay; r.bancas.add(p.banca); total += weight * decay;
      }
    }
  }
  const fold = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  return [...rows.values()].map(r => ({...r, pct: total ? r.score / total * 100 : 0, bancas: r.bancas.size})).filter(r => (!area || r.area === area) && (!search || fold(`${r.code} ${r.tema} ${r.area}`).includes(fold(search)))).sort((a, b) => b.score - a.score || a.code.localeCompare(b.code));
}
export function csv(rows) {
  const cell = v => '"' + String(/^[=+@\-\t\r\n]/.test(String(v)) ? "'" + v : v).replaceAll('"', '""') + '"';
  return '\ufeff' + [['Código', 'Área', 'Tema', 'Principal', 'Secundário', 'Pontuação', '% do total'], ...rows.map(r => [r.code, r.area, r.tema, r.principal, r.secundario, r.score.toFixed(4).replace('.', ','), r.pct.toFixed(2).replace('.', ',')])].map(row => row.map(cell).join(';')).join('\r\n');
}

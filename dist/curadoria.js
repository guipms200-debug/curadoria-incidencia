
{
const TEMAS_BASE = [["CIR-01","Cirurgia Geral","Abdome Agudo Inflamatório"],["CIR-02","Cirurgia Geral","Abdome Agudo Isquêmico"],["CIR-03","Cirurgia Geral","Abdome Agudo Obstrutivo"],["CIR-04","Cirurgia Geral","Abdome Agudo Perfurativo"],["CIR-05","Cirurgia Geral","Doença Arterial Periférica"],["CIR-06","Cirurgia Geral","Cirurgia Cardíaca"],["CIR-07","Cirurgia Geral","Tumores Cabeça e Pescoço"],["CIR-08","Cirurgia Geral","Outras Afecções Cirúrgicas de Cabeça e Pescoço"],["CIR-09","Cirurgia Geral","Cirurgia da Obesidade"],["CIR-10","Cirurgia Geral","Cólon e Reto na Cirurgia"],["CIR-11","Cirurgia Geral","Tumores do Aparelho Digestivo"],["CIR-12","Cirurgia Geral","Anestesia"],["CIR-13","Cirurgia Geral","Cuidados e Complicações Pós-Operatórias"],["CIR-14","Cirurgia Geral","Cuidados Pré-operatórios"],["CIR-15","Cirurgia Geral","Feridas, Enxertos e Retalhos"],["CIR-16","Cirurgia Geral","Técnica Operatória"],["CIR-17","Cirurgia Geral","Hérnias"],["CIR-18","Cirurgia Geral","Tumores de Partes Moles"],["CIR-19","Cirurgia Geral","Cirurgia Pediátrica"],["CIR-20","Cirurgia Geral","Cirurgia Torácica"],["CIR-21","Cirurgia Geral","Tumores Pulmonares e Do Mediastino"],["CIR-22","Cirurgia Geral","Aneurismas"],["CIR-23","Cirurgia Geral","Doenças Venosas"],["CIR-24","Cirurgia Geral","Estenose de Carótidas"],["CIR-25","Cirurgia Geral","Tumores Dermatológicos"],["CIR-26","Cirurgia Geral","Afecções Pancreáticas"],["CIR-27","Cirurgia Geral","Doença Inflamatória Intestinal"],["CIR-28","Cirurgia Geral","Hemorragia Digestiva"],["CIR-29","Cirurgia Geral","Síndrome Disfágica"],["CIR-30","Cirurgia Geral","Síndrome Dispéptica"],["CIR-31","Cirurgia Geral","Polipose Intestinal"],["CIR-32","Cirurgia Geral","Afecções Benignas das Vias Biliares"],["CIR-33","Cirurgia Geral","Oftalmologia"],["CIR-34","Cirurgia Geral","Fraturas Ósseas"],["CIR-35","Cirurgia Geral","Luxações / Lesões Ligamentares"],["CIR-36","Cirurgia Geral","Ortopedia Pediátrica"],["CIR-37","Cirurgia Geral","Tendinites / Tenossinovites / Fasceítes e Bursites"],["CIR-38","Cirurgia Geral","Tumores Ortopédicos"],["CIR-39","Cirurgia Geral","Abordagem Inicial (xABCDE)"],["CIR-40","Cirurgia Geral","Queimaduras"],["CIR-41","Cirurgia Geral","Trauma Abdominal"],["CIR-42","Cirurgia Geral","Trauma Cranioencefálico (TCE)"],["CIR-43","Cirurgia Geral","Trauma de Face e Pescoço"],["CIR-44","Cirurgia Geral","Trauma Torácico"],["CIR-45","Cirurgia Geral","Trauma da Coluna Vertebral (TRM)"],["CIR-46","Cirurgia Geral","Trauma de Membros e Extremidades"],["CIR-47","Cirurgia Geral","Afecções Urológicas Benignas"],["CIR-48","Cirurgia Geral","Tumores Urológicos"],["CM-01","Clínica Médica","Infecção do Trato Urinário"],["CM-02","Clínica Médica","Parasitoses"],["CM-03","Clínica Médica","Arritmias, Síncope e PCR"],["CM-04","Clínica Médica","Hipertensão Arterial Sistêmica"],["CM-05","Clínica Médica","Insuficiência Cardíaca"],["CM-06","Clínica Médica","Síndrome Coronariana e Diagnósticos Diferenciais"],["CM-07","Clínica Médica","Valvopatias e Cardiomiopatias"],["CM-08","Clínica Médica","Doenças Infectoparasitárias com Acometimento Dermatológico"],["CM-09","Clínica Médica","Farmacodermias e Dermatoses"],["CM-10","Clínica Médica","Diabetes"],["CM-11","Clínica Médica","Paratireoides, Suprarrenal e Outras Síndromes Endócrinas"],["CM-12","Clínica Médica","Síndrome Metabólica e Dislipidemia"],["CM-13","Clínica Médica","Tireoide"],["CM-14","Clínica Médica","Geriatria e Demências"],["CM-15","Clínica Médica","Cirrose, Insuficiência Hepática e Complicações"],["CM-16","Clínica Médica","Hepatites e Doenças do Metabolismo da Bilirrubina"],["CM-17","Clínica Médica","Afecções Benignas das Vias Biliares"],["CM-18","Clínica Médica","Endocardite e Infecção de Corrente Sanguínea"],["CM-19","Clínica Médica","HIV e AIDS no Adulto Não Gestante"],["CM-20","Clínica Médica","Infecções do Sistema Nervoso Central"],["CM-21","Clínica Médica","Pneumonias e Síndromes Gripais"],["CM-22","Clínica Médica","Síndromes Febris"],["CM-23","Clínica Médica","Tuberculose"],["CM-24","Clínica Médica","Infecções Fúngicas"],["CM-25","Clínica Médica","Distúrbios Hidroeletrolíticos e Acidobásicos"],["CM-26","Clínica Médica","Glomerulopatias e Tubulopatias"],["CM-27","Clínica Médica","Insuficiência Renal"],["CM-28","Clínica Médica","AVC"],["CM-29","Clínica Médica","Cefaleias"],["CM-30","Clínica Médica","Síndromes Neurológicas e Fraqueza Muscular"],["CM-31","Clínica Médica","Tumores do SNC"],["CM-32","Clínica Médica","Anemias e Hemoglobinopatias"],["CM-33","Clínica Médica","Distúrbios da Hemostasia, Desordens Trombóticas e Transfusão de Hemocomponentes"],["CM-34","Clínica Médica","Onco-Hematologia"],["CM-35","Clínica Médica","Vertigens"],["CM-36","Clínica Médica","Distúrbios Obstrutivos"],["CM-37","Clínica Médica","Embolia Pulmonar e Hipertensão Pulmonar"],["CM-38","Clínica Médica","Doenças Pulmonares Intersticiais"],["CM-39","Clínica Médica","Abuso de Álcool, Tabaco e Outras Substâncias"],["CM-40","Clínica Médica","Transtornos Mentais"],["CM-41","Clínica Médica","Artrites e Diagnósticos Diferenciais"],["CM-42","Clínica Médica","Colagenoses e Miopatias"],["CM-43","Clínica Médica","Vasculites"],["CM-44","Clínica Médica","Pneumointensivismo"],["CM-45","Clínica Médica","Sepse, Choque Séptico e Outros tipos de Choque"],["CM-46","Clínica Médica","Intoxicações Exógenas e Acidentes por Animais Peçonhentos"],["CM-47","Clínica Médica","Tumores Urológicos"],["GO-01","Ginecologia e Obstetrícia","Rastreamento do Câncer de Colo Uterino"],["GO-02","Ginecologia e Obstetrícia","Pré-Natal"],["GO-03","Ginecologia e Obstetrícia","Tumores do colo uterino"],["GO-04","Ginecologia e Obstetrícia","Doenças do Corpo Uterino e Endométrio"],["GO-05","Ginecologia e Obstetrícia","Diabetes mellitus na Gravidez"],["GO-06","Ginecologia e Obstetrícia","Síndromes Hipertensivas da Gestação"],["GO-07","Ginecologia e Obstetrícia","Hepatites virais, HIV/AIDS e outras infecções na gestação"],["GO-08","Ginecologia e Obstetrícia","Outras doenças na gestação"],["GO-09","Ginecologia e Obstetrícia","Amenorreias e Síndrome dos Ovários Policísticos"],["GO-10","Ginecologia e Obstetrícia","Ciclo Menstrual"],["GO-11","Ginecologia e Obstetrícia","Climatério"],["GO-12","Ginecologia e Obstetrícia","Contracepção"],["GO-13","Ginecologia e Obstetrícia","Anatomia Pélvica"],["GO-14","Ginecologia e Obstetrícia","Dor pélvica crônica"],["GO-15","Ginecologia e Obstetrícia","Doença Inflamatória Pélvica e Violência Sexual"],["GO-16","Ginecologia e Obstetrícia","Vulvovaginites"],["GO-17","Ginecologia e Obstetrícia","Infertilidade Conjugal"],["GO-18","Ginecologia e Obstetrícia","Doenças Benignas da Mama"],["GO-19","Ginecologia e Obstetrícia","Tumores Malignos da Mama"],["GO-20","Ginecologia e Obstetrícia","Medicina Fetal"],["GO-21","Ginecologia e Obstetrícia","Tumores dos Ovários"],["GO-22","Ginecologia e Obstetrícia","Assistência ao Parto"],["GO-23","Ginecologia e Obstetrícia","Estática fetal, pelve e mecanismo de parto"],["GO-24","Ginecologia e Obstetrícia","Rotura Prematura de Membranas Ovulares e Infecção Ovular"],["GO-25","Ginecologia e Obstetrícia","Trabalho de parto prematuro"],["GO-26","Ginecologia e Obstetrícia","Puerpério"],["GO-27","Ginecologia e Obstetrícia","Sangramento da Primeira Metade da Gestação"],["GO-28","Ginecologia e Obstetrícia","Sangramento da Segunda Metade da Gestação"],["GO-29","Ginecologia e Obstetrícia","PALM-COEIN"],["GO-30","Ginecologia e Obstetrícia","Conceitos em sexualidade"],["GO-31","Ginecologia e Obstetrícia","Disfunções Sexuais"],["GO-32","Ginecologia e Obstetrícia","Sofrimento Fetal"],["GO-33","Ginecologia e Obstetrícia","Úlceras genitais"],["GO-34","Ginecologia e Obstetrícia","Incontinência urinária e Prolapsos de Órgãos Pélvicos"],["GO-35","Ginecologia e Obstetrícia","Fístulas"],["GO-36","Ginecologia e Obstetrícia","Patologias da Vulva e Vagina"],["GO-37","Ginecologia e Obstetrícia","Morte materna"],["PED-01","Pediatria","Desordens do Sistema Imune"],["PED-02","Pediatria","Arritmias, Síncope e PCR"],["PED-03","Pediatria","Cardiopatias Congênitas"],["PED-04","Pediatria","Diabetes"],["PED-05","Pediatria","Constipação Intestinal"],["PED-06","Pediatria","Parasitoses"],["PED-07","Pediatria","Síndromes Diarreicas e Disabsortivas"],["PED-08","Pediatria","Desordens Genéticas e Erros Inatos do Metabolismo"],["PED-09","Pediatria","Doenças Exantemáticas"],["PED-10","Pediatria","Imunizações"],["PED-11","Pediatria","Infecção do Trato Urinário (ITU)"],["PED-12","Pediatria","Pneumonias e Síndromes Gripais"],["PED-13","Pediatria","Síndromes Febris"],["PED-14","Pediatria","Glomerulopatias e Tubulopatias"],["PED-15","Pediatria","Alojamento Conjunto e Testes de Triagem Neonatal"],["PED-16","Pediatria","Período Neonatal: Doenças do Metabolismo"],["PED-17","Pediatria","Período Neonatal: Doenças Hematológicas"],["PED-18","Pediatria","Período Neonatal: Doenças Infecciosas"],["PED-19","Pediatria","Período Neonatal: Doenças Respiratórias"],["PED-20","Pediatria","Período Neonatal: Doenças Neurológicas e Sensoriais"],["PED-21","Pediatria","Sala de Parto"],["PED-22","Pediatria","Epilepsia e Síndromes Convulsivas"],["PED-23","Pediatria","Distúrbios Carenciais"],["PED-24","Pediatria","Nutrição na Pediatria"],["PED-25","Pediatria","Anemias e Hemoglobinopatias"],["PED-26","Pediatria","Nariz, Ouvido e Laringe"],["PED-27","Pediatria","Distúrbios Obstrutivos"],["PED-28","Pediatria","Avaliação e Transtornos do Comportamento na Infância e Adolescência"],["PED-29","Pediatria","Crescimento e Desenvolvimento na Infância e Adolescência"],["PED-30","Pediatria","Vasculites"],["PED-31","Pediatria","Distúrbios Estaturais e Puberais"],["PED-32","Pediatria","Segurança e Violência na Infância"],["PED-33","Pediatria","Sepse, Choque Séptico e Outros tipos de Choque"],["PREV-01","Medicina Preventiva e Social","Ética médica, Bioética e Documentação"],["PREV-02","Medicina Preventiva e Social","Estudos Epidemiológicos (Análise Estatística e Aplicação)"],["PREV-03","Medicina Preventiva e Social","Estudos Epidemiológicos (Classificação)"],["PREV-04","Medicina Preventiva e Social","Perfis e Indicadores Demográficos"],["PREV-05","Medicina Preventiva e Social","Indicadores de Morbimortalidade"],["PREV-06","Medicina Preventiva e Social","Níveis de Prevenção"],["PREV-07","Medicina Preventiva e Social","Aspectos Históricos do SUS"],["PREV-08","Medicina Preventiva e Social","A Evolução do SUS"],["PREV-09","Medicina Preventiva e Social","Atenção Primária à Saúde"],["PREV-10","Medicina Preventiva e Social","Estatística de Testes Diagnósticos"],["PREV-11","Medicina Preventiva e Social","Notificação"],["PREV-12","Medicina Preventiva e Social","Vigilância em Saúde do Trabalhador"],["PREV-13","Medicina Preventiva e Social","Epidemias, Endemias e Pandemias"],["RAD-01","Radiologia e Diagnóstico por Imagem","Radiografia - Conceitos Básicos"],["RAD-02","Radiologia e Diagnóstico por Imagem","Tomografia e Ressonância - Conceitos Básicos"],["RAD-03","Radiologia e Diagnóstico por Imagem","USG - Conceitos Básicos"]];
const SIGLA = {"Cirurgia Geral":"CIR","Clínica Médica":"CM","Ginecologia e Obstetrícia":"GO","Pediatria":"PED","Medicina Preventiva e Social":"PREV","Radiologia e Diagnóstico por Imagem":"RAD"};
const MODELOS = {a: {nome: 'Sol', id: 'gpt-6.2-sol', tier: 'complex'}, b: {nome: 'Terra', id: 'gpt-6.1-terra', tier: 'default'}};
const LOTE = 20;
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const chave = s => String(s).replace(/#/g, '~').replace(/[^A-Za-z0-9_\-.~:@+]/g, '_');
const ls = { get(k){ try { return localStorage.getItem(k); } catch(e){ return null; } }, set(k,v){ try { localStorage.setItem(k,v); } catch(e){} } };
const erroTxt = e => e?.message || e?.code || 'erro';

let db = null, dl = null, me = null, sample = null;
const temas = new Map();
TEMAS_BASE.forEach(([c,a,t]) => temas.set(c, {area:a, tema:t}));
const temaPorCodigo = c => { const u = String(c || '').trim().toUpperCase(); for (const k of temas.keys()) if (k.toUpperCase() === u) return k; return null; };
let provas = [], resp = new Map(), revs = new Map();
let P = null, etapa = 'inicio';
let questoes = [], unsubQ = null;
let filtro = 'divergencias', cur = null, sel = {principal:null, secundario:null, descartar:false}, selDe = null, salvando = false, usoCache = null;
let nova = null;
let rodando = null;

const nomeT = c => temas.get(c)?.tema || 'código fora da lista';
const areaT = c => temas.get(c)?.area || '';
const provaDoc = () => provas.find(p => chave(p.prova) === P) || null;
const mods = () => provaDoc()?.modelos || {a: 'Sol', b: 'Terra'};
function aviso(msg){ const a = $('#aviso'); a.textContent = msg || ''; a.classList.toggle('hide', !msg); }
function estado(msg, erro){ const e = $('#estado'); e.textContent = msg || ''; e.classList.toggle('flash', !!erro); }
async function gravar(ref, corpo){
  for (let t = 0; ; t++){
    try { return await ref.set(corpo); }
    catch(e){ if (t < 3 && (e?.code === 'resource_exhausted' || e?.code === 'unavailable')) await new Promise(r => setTimeout(r, 900 * (t + 1) + Math.random() * 400)); else throw e; }
  }
}
async function baixar(nome, dados){
  if (!dl){ aviso('Esta visualização não permite baixar arquivos. Abra a página no claude.ai em um computador.'); return false; }
  try { await dl.save({filename: nome, data: dados}); aviso(`Baixado: ${nome}.`); return true; }
  catch(e){ if (e?.code !== 'declined') aviso('Não consegui baixar: ' + erroTxt(e)); return false; }
}

/* ================= respostas, status ================= */
const R = (q, m) => resp.get(q.key + '~' + m);
function statusDe(q){
  const a = R(q, 'a'), b = R(q, 'b');
  if (!a || !b) return {st: 'pendente', motivo: 'falta classificação'};
  if (!a.valido || !b.valido) return {st: 'revisar', motivo: 'código fora da lista'};
  if (!a.principal || !b.principal) return {st: 'revisar', motivo: 'sem tema da lista'};
  if (a.principal !== b.principal) return {st: 'revisar', motivo: 'divergência'};
  return {st: 'auto', principal: a.principal, secundario: a.secundario && a.secundario === b.secundario ? a.secundario : null};
}
const revDe = q => { const r = revs.get(q.key); if (!r) return r; const s = statusDe(q); return s.st === 'auto' ? {...r, ia_principal: s.principal, concordou_com_ia: !r.descartar && r.principal === s.principal} : {...r, ia_principal: null, concordou_com_ia: null}; };
function finalDe(q){
  const r = revDe(q);
  if (r) return r.descartar ? null : {principal: r.principal, secundario: r.secundario || null, origem: 'você'};
  const s = statusDe(q);
  return s.st === 'auto' ? {principal: s.principal, secundario: s.secundario, origem: 'consenso'} : null;
}

/* ================= rota / navegação ================= */
const ETAPAS = [['texto','Texto','PDF lido'],['quest','Questões','conferidas'],['class','Classificação','Sol e Terra'],['rev','Desempate','você decide'],['res','Resultado','ranking de temas']];
function progresso(){
  const pd = provaDoc();
  if (!pd) return {salva: false};
  const n = questoes.length;
  const ca = questoes.filter(q => R(q,'a')).length, cb = questoes.filter(q => R(q,'b')).length;
  const feitas = questoes.filter(q=>revDe(q) && revDe(q).sincronizado !== false).length;
  return {salva: true, n, ca, cb, classOk: n && ca === n && cb === n, feitas, resolvidas: questoes.filter(q=>revDe(q) ? revDe(q).sincronizado !== false : statusDe(q).st === 'auto').length, revOk: n && questoes.every(q=>revDe(q) ? revDe(q).sincronizado !== false : statusDe(q).st === 'auto')};
}
function renderRota(){
  const r = $('#rota');
  r.classList.toggle('hide', etapa === 'inicio');
  if (etapa === 'inicio') return;
  const pg = progresso();
  const feito = {texto: pg.salva || !!(nova && nova.texto), quest: pg.salva, class: !!pg.classOk, rev: !!pg.revOk, res: false};
  const pode = {texto: !pg.salva, quest: !pg.salva && !!(nova && nova.questoes), class: pg.salva, rev: pg.salva && pg.classOk, res: pg.salva && pg.classOk && pg.revOk};
  const sub = {texto: pg.salva ? 'salvo' : 'PDF lido', quest: pg.salva ? `${pg.n} questões` : 'conferidas', class: pg.salva ? `${Math.min(pg.ca, pg.cb)} de ${pg.n}` : 'Sol e Terra', rev: pg.salva ? `${pg.resolvidas} de ${pg.n}` : 'você decide', res: 'ranking de temas'};
  r.innerHTML = ETAPAS.map(([k, nome], i) => `<button class="est${feito[k] ? ' feito' : ''}${etapa === k ? ' agora' : ''}" data-e="${k}"${pode[k] || etapa === k ? '' : ' disabled'}><span class="bola">${feito[k] && etapa !== k ? '✓' : i + 1}</span><b>${nome}</b><small>${esc(sub[k])}</small></button>`).join('');
}
$('#rota').onclick = e => { const b = e.target.closest('[data-e]'); if (b && !b.disabled) ir(b.dataset.e); };
function ir(e){
  etapa = e;
  ['inicio','texto','quest','class','rev','res'].forEach(k => $('#v-' + k).classList.toggle('hide', k !== e));
  const pd = provaDoc();
  $('#top-prova').textContent = e === 'inicio' ? '' : (pd ? pd.prova : (nova ? nomeNova() : ''));
  if (P) ls.set('cur.etapa.' + P, e);
  if (e === 'class') renderClass();
  if (e === 'res') renderRes();
  if (e === 'rev'){ const m = mods(); $('#atalho-a').textContent = m.a; $('#atalho-b').textContent = m.b; renderMesa(); }
  if (e === 'inicio') renderLista();
  renderRota();
  window.scrollTo(0, 0);
}
$('#ir-inicio').onclick = () => ir('inicio');

/* ================= início ================= */
function renderLista(){
  const el = $('#provas-lista');
  if (!db){ el.innerHTML = '<p class="mute">Sem armazenamento: abra esta página no claude.ai, com sua conta.</p>'; return; }
  if (!provas.length){ el.innerHTML = '<p class="mute">Nenhuma prova ainda. Comece soltando um PDF ao lado.</p>'; return; }
  el.innerHTML = provas.map(p => {
    const k = chave(p.prova);
    const rs = [...resp.values()].filter(r => r.prova === p.prova);
    const ca = rs.filter(r => r.modelo === 'a').length, cb = rs.filter(r => r.modelo === 'b').length;
    const fe = [...revs.values()].filter(r => r.prova === p.prova).length;
    const cls = Math.min(ca, cb);
    return `<div class="pv"><div><b>${esc(p.prova)}</b><div class="mini"><span class="ok">${esc(p.total)} questões</span><span class="${cls >= p.total ? 'ok' : 'ag'}">classificadas ${cls}/${esc(p.total)}</span><span class="${fe >= p.total ? 'ok' : fe ? 'ag' : ''}">revisadas ${fe}/${esc(p.total)}</span></div></div><button class="pri" data-abrir="${esc(k)}">${fe >= p.total ? 'Ver resultado' : 'Continuar'}</button></div>`;
  }).join('');
}
$('#provas-lista').onclick = e => { const b = e.target.closest('[data-abrir]'); if (b) abrirProva(b.dataset.abrir); };
function abrirProva(k, etapaInicial){
  nova = null;
  trocarProva(k);
  const pd = provaDoc();
  const ult = ls.get('cur.etapa.' + k);
  const rs = [...resp.values()].filter(r => r.prova === pd?.prova);
  const ca = rs.filter(r => r.modelo === 'a').length, cb = rs.filter(r => r.modelo === 'b').length;
  ir(etapaInicial || (['class','rev','res'].includes(ult) ? ult : (Math.min(ca, cb) >= (pd?.total || 1) ? 'rev' : 'class')));
}

/* ================= 1. PDF → texto ================= */
const PDFJS = '/vendor/';
function carregarScript(src){ return new Promise((ok, falha) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => falha(new Error('não carregou ' + src)); document.head.appendChild(s); }); }
async function pdfjs(){
  if (!window.pdfjsLib){
    await carregarScript(PDFJS + 'pdf.min.js');
  }
  try { window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.js'; } catch(e){}
  return window.pdfjsLib;
}
function infoProva(nomeArq){
  const stem = nomeArq.replace(/\.pdf$/i, '');
  const m = stem.match(/^(.*?)[_\- ]((?:19|20)\d{2})\b/);
  return m ? {banca: m[1], ano: m[2]} : {banca: stem, ano: ''};
}
function nomeNova(){ const b = $('#f-banca').value.trim() || 'PROVA', a = $('#f-ano').value.trim(); return a ? `${b}_${a}` : b; }

/*EXTRATOR-INICIO*/
const PADROES = [
  ['{01}', /^\s*\{(\d{1,3})\}\s*$/],
  ['(1)', /^\s*\((\d{1,3})\)\s*(?:\S.*)?$/],
  ['QUESTÃO 12', /^\s*QUEST[ÃA]O\s*(?:N[º°O.]?\s*)?(\d{1,3})\b/i],
  ['12. / 12) / 12 -', /^\s*(\d{1,3})\s*[.)\-–—]\s+\S/],
  ['número sozinho', /^\s*(\d{1,3})\s*$/]
];
const ROTULO = /^\s*(?:\{\d{1,3}\}|\(\d{1,3}\)|QUEST[ÃA]O\s*(?:N[º°O.]?\s*)?\d{1,3}\s*[.:)\-–—]?|\d{1,3}\s*[.)\-–—])\s*/i;
const IMAGEM = /\b(imagem|figura|fotografia|foto|radiografia|eletrocardiograma|ecg|tomografia|ultrassonografia|gr[áa]fico|tabela)\b/i;
const MARCADOR = /^\{\d{1,3}\}$/;
function agrupar(itens){
  const g = new Map();
  for (const it of itens){ const k = Math.round(it.y / 3); if (!g.has(k)) g.set(k, []); g.get(k).push(it); }
  return g;
}
function linhasDeItens(itens){
  return [...agrupar(itens).entries()].sort((a,b) => a[0] - b[0]).map(([, its]) => {
    its.sort((a,b) => a.x0 - b.x0);
    let s = '', fim = null;
    for (const it of its){
      if (fim !== null && it.x0 - fim > 1 && !s.endsWith(' ') && !it.s.startsWith(' ')) s += ' ';
      s += it.s; fim = it.x1;
    }
    return s.replace(/\s+$/, '');
  });
}
function acharCalha(itens, largura){
  if (itens.length < 25) return null;
  const linhas = agrupar(itens), n = linhas.size;
  let melhorX = null, menor = Infinity;
  for (let x = 0.35 * largura; x <= 0.65 * largura; x += 2){
    let cruzam = 0;
    linhas.forEach(its => { if (its.some(p => p.x0 < x - 1 && p.x1 > x + 1)) cruzam++; });
    if (cruzam < menor){ menor = cruzam; melhorX = x; }
  }
  if (menor > Math.max(2, 0.05 * n)) return null;
  const inicios = [];
  linhas.forEach(its => { const d = its.filter(p => p.x0 >= melhorX); if (d.length) inicios.push(Math.min(...d.map(p => p.x0))); });
  if (inicios.length < 0.25 * n) return null;
  inicios.sort((a,b) => a - b);
  const med = inicios[Math.floor(inicios.length / 2)];
  return inicios.filter(v => Math.abs(v - med) <= 4).length >= 0.7 * inicios.length ? melhorX : null;
}
function juntarItens(itens){
  // O pdf.js às vezes quebra uma palavra em pedaços colados ("{", "01", "}"): junta antes de analisar.
  const out = [];
  [...agrupar(itens).values()].forEach(its => {
    its.sort((a,b) => a.x0 - b.x0);
    let atual = null;
    for (const it of its){
      if (!it.s.trim()){ if (atual) atual.fechado = true; continue; }
      if (atual && !atual.fechado && it.x0 - atual.x1 < 0.8 && it.x0 - atual.x1 > -2){ atual.s += it.s; atual.x1 = Math.max(atual.x1, it.x1); }
      else { atual = {s: it.s, x0: it.x0, x1: it.x1, y: it.y}; out.push(atual); }
    }
  });
  return out.map(({s, x0, x1, y}) => ({s, x0, x1, y}));
}
function textoDaPagina(itensBrutos, largura, altura){
  const itens = juntarItens(itensBrutos);
  const t = its => linhasDeItens(its).join('\n');
  const centro = largura / 2;
  const marcadores = itens.filter(p => MARCADOR.test(p.s.trim()));
  if (marcadores.length){
    // Provas com marcadores {01} (FUVEST): a página pode começar em largura inteira e virar duas colunas.
    const cruzam = itens.some(p => p.y > 45 && p.y < altura - 35 && p.x0 < centro - 2 && p.x1 > centro + 2);
    const pares = [];
    for (const a of marcadores) for (const b of marcadores) if (a.x0 < centro && centro < b.x0 && Math.abs(a.y - b.y) < 3) pares.push(a.y);
    if (cruzam && pares.length){
      const tr = Math.min(...pares) - 6;
      return [t(itens.filter(p => p.y < tr)), t(itens.filter(p => p.y >= tr && p.x0 < centro)), t(itens.filter(p => p.y >= tr && p.x0 >= centro))].join('\n');
    }
    if (!cruzam) return t(itens.filter(p => p.x0 < centro)) + '\n' + t(itens.filter(p => p.x0 >= centro));
    return t(itens);
  }
  const calha = acharCalha(itens, largura);
  if (calha === null) return t(itens);
  return t(itens.filter(i => i.x0 < calha)) + '\n' + t(itens.filter(i => i.x0 >= calha));
}
function removerBordas(paginas){
  const nl = l => l.trim().toLowerCase().replace(/\d+/g, '#');
  const porPag = paginas.map(p => p.split('\n'));
  if (paginas.length < 3) return porPag.flat();
  const cont = new Map();
  for (const ls_ of porPag){
    const bordas = new Set([...ls_.slice(0, 3), ...ls_.slice(-3)].filter(l => l.trim()).map(nl));
    bordas.forEach(b => cont.set(b, (cont.get(b) || 0) + 1));
  }
  const rep = new Set([...cont.entries()].filter(([, n]) => n >= paginas.length / 2).map(([l]) => l));
  return porPag.flatMap(ls_ => ls_.filter((l, j) => !((j < 3 || j >= ls_.length - 3) && rep.has(nl(l)) && !PADROES.some(([, p]) => p.test(l)))));
}
function maiorSequencia(cand){
  let melhor = [];
  cand.forEach(([l0, n0], i) => {
    const cadeia = [[l0, n0]]; let esp = n0 + 1;
    for (const [l, n] of cand.slice(i + 1)) if (n === esp || n === esp + 1){ cadeia.push([l, n]); esp = n + 1; }
    if (cadeia.length > melhor.length) melhor = cadeia;
  });
  for (let k = melhor.length - 2; k >= 0; k--){
    const [l, n] = melhor[k], prox = melhor[k + 1][0];
    const mesmas = cand.filter(c => c[1] === n && l < c[0] && c[0] < prox);
    if (mesmas.length) melhor[k] = mesmas[mesmas.length - 1];
  }
  return melhor;
}
function separar(texto){
  const linhas = texto.split('\n');
  let melhor = [], padrao = '';
  for (const [nome, re] of PADROES){
    const cand = []; linhas.forEach((l, i) => { const m = l.match(re); if (m) cand.push([i, +m[1]]); });
    const seq = maiorSequencia(cand);
    if (seq.length > melhor.length){ melhor = seq; padrao = nome; }
  }
  const qs = melhor.map(([i, n], k) => {
    const fim = k + 1 < melhor.length ? melhor[k + 1][0] : linhas.length;
    return {numero: n, texto: linhas.slice(i, fim).join('\n').trim()};
  });
  // "Texto para as questões 06 e 07" fica no fim da questão anterior: move para cada questão citada.
  const apoio = /^Texto para as quest[õo]es?\s+(\d+)\s+(?:e|a)\s+(\d+)\s*$/i, comp = [];
  qs.forEach(q => {
    const p = q.texto.split('\n'), j = p.findIndex(l => apoio.test(l.trim()));
    if (j > 0){ const m = p[j].trim().match(apoio); comp.push([+m[1], +m[2], p.slice(j).join('\n')]); q.texto = p.slice(0, j).join('\n').trim(); }
  });
  comp.forEach(([a, b, t]) => qs.forEach(q => { if (q.numero >= a && q.numero <= b){ const i = q.texto.indexOf('\n'); q.texto = i < 0 ? q.texto + '\n' + t : q.texto.slice(0, i) + '\n' + t + q.texto.slice(i); } }));
  qs.forEach(q => { q.tem_imagem = IMAGEM.test(q.texto); });
  qs.padrao = padrao;
  return qs;
}

document.addEventListener('dragover', e => { if (etapa === 'inicio'){ e.preventDefault(); $('#drop').classList.add('sobre'); } });
document.addEventListener('dragleave', () => $('#drop').classList.remove('sobre'));
document.addEventListener('drop', e => { if (etapa !== 'inicio') return; e.preventDefault(); $('#drop').classList.remove('sobre'); const f = [...e.dataTransfer.files].find(f => /\.pdf$/i.test(f.name) || f.type === 'application/pdf'); if (f) lerPDF(f); });
$('#pdf').onchange = e => { const f = e.target.files[0]; if (f) lerPDF(f); e.target.value = ''; };

async function lerPDF(arquivo){
  P = null; questoes = []; unsubQ && unsubQ(); unsubQ = null;
  nova = {arquivo, draftId: crypto.randomUUID(), paginas: [], vazias: [], pdf: null, texto: '', questoes: null};
  await db.collection('originais').doc(nova.draftId).set({arquivo});
  const inf = infoProva(arquivo.name);
  $('#f-banca').value = inf.banca; $('#f-ano').value = inf.ano;
  $('#texto').value = ''; $('#tx-ocr').innerHTML = ''; $('#tx-separar').disabled = true;
  $('#tx-tit').textContent = 'Lendo o PDF…'; $('#tx-pags').textContent = '0'; $('#tx-barra').style.width = '0';
  ir('texto');
  try {
    const lib = await pdfjs();
    const pdf = await lib.getDocument({data: await arquivo.arrayBuffer(), isEvalSupported: false}).promise;
    nova.pdf = pdf;
    for (let i = 1; i <= pdf.numPages; i++){
      const pg = await pdf.getPage(i);
      const vp = pg.getViewport({scale: 1});
      const tc = await pg.getTextContent();
      const itens = tc.items.filter(it => it.str && it.str.trim()).map(it => ({s: it.str, x0: it.transform[4], x1: it.transform[4] + (it.width || 0), y: vp.height - it.transform[5]}));
      const t = textoDaPagina(itens, vp.width, vp.height);
      nova.paginas.push(t);
      if (t.replace(/\s/g, '').length < 40) nova.vazias.push(i);
      $('#tx-pags').textContent = `${i}/${pdf.numPages}`;
      $('#tx-barra').style.width = (100 * i / pdf.numPages) + '%';
    }
    montarTexto();
    await salvarRascunho();
    $('#tx-tit').textContent = `Texto de ${nova.paginas.length} páginas`;
    if (nova.vazias.length) mostrarOCR();
  } catch(e){
    $('#tx-tit').textContent = 'Não consegui ler esse PDF';
    $('#tx-ocr').innerHTML = `<div class="alerta">${esc(erroTxt(e))}</div>`;
  }
}
function montarTexto(){
  nova.texto = removerBordas(nova.paginas).join('\n');
  $('#texto').value = nova.texto;
  $('#tx-separar').disabled = !nova.texto.trim();
  agendarRascunho(); renderRota();
}
function mostrarOCR(){
  const v = nova.vazias;
  const quase = v.length > nova.paginas.length / 2;
  $('#tx-ocr').innerHTML = `<div class="alerta">${quase ? 'Parece uma prova escaneada' : `${v.length} página(s) sem texto`}: ${v.length <= 12 ? 'páginas ' + v.join(', ') : v.length + ' páginas'}. O OCR local pode transcrever essas páginas.</div><button class="pri" id="tx-ocr-ir" style="margin-top:8px;width:100%">Fazer OCR local</button>`;
  $('#tx-ocr-ir').onclick = fazerOCR;
}
$('#texto').addEventListener('input', () => { if (nova){ nova.texto = $('#texto').value; nova.questoes = null; agendarRascunho(); } });
$('#tx-baixar').onclick = () => baixar(nomeNova() + '.txt', $('#texto').value);
$('#tx-separar').onclick = async () => { nova.texto = $('#texto').value; nova.questoes = separar(nova.texto); renderQuest(); ir('quest'); await salvarRascunho(); };

/* ================= 2. separar questões ================= */
function renderQuest(){
  const qs = nova.questoes || [];
  const nums = qs.map(q => q.numero);
  const falt = nums.length ? Array.from({length: nums[nums.length - 1] - nums[0] + 1}, (_, i) => nums[0] + i).filter(n => !nums.includes(n)) : [];
  const esp = parseInt($('#qs-esperado').value, 10) || null;
  $('#qs-tit').textContent = qs.length ? `Questões ${nums[0]} a ${nums[nums.length - 1]}` : 'Nenhuma questão encontrada';
  $('#qs-n').textContent = esp ? `${qs.length}/${esp}` : qs.length;
  $('#qs-n-sub').textContent = 'questões encontradas';
  const ok = esp && qs.length === esp && nums.every((v,i)=>v===i+1) && !falt.length;
  $('#qs-check').innerHTML = ok ? '<div class="certo">Bateu. Pode salvar.</div>'
    : `<div class="alerta">${!qs.length ? 'Não achei o começo das questões. Confira se cada uma começa com o número (“12.” ou “Questão 12”).' : falt.length ? `Faltam as questões ${falt.slice(0, 15).join(', ')}${falt.length > 15 ? '…' : ''}: devem estar coladas na anterior.` : `Achei ${qs.length}, esperava ${esp}.`} Volte e corrija antes de classificar.</div>`;
  $('#qs-lista').innerHTML = qs.map(q => `<div><b>${esc(q.numero)}</b><span>${esc(q.texto.replace(ROTULO, '').replace(/\s+/g, ' ').slice(0, 140))}</span></div>`).join('') + falt.map(n => `<div class="falta"><b>${n}</b><span>não encontrada</span></div>`).join('');
  $('#qs-salvar').disabled = !ok;
}
$('#qs-esperado').oninput = () => nova && renderQuest();
$('#qs-voltar').onclick = () => ir('texto');
$('#qs-salvar').onclick = salvarQuestoes;

/* ================= 3. classificação ================= */
function promptLote(lote){
  const lista = [...temas.entries()].map(([c, v]) => `${c};${v.area};${v.tema}`).join('\n');
  const qs = lote.map(q => `## Questão ${q.numero}${q.tem_imagem ? ' [imagem]' : ''}\n${q.texto.replace(ROTULO, '').replace(/[ \t]+/g, ' ').trim()}`).join('\n\n');
  return `Você classifica questões de provas de residência médica do Brasil por tema, para medir a incidência de cada tema.

LISTA OFICIAL DE TEMAS (codigo;area;tema):
${lista}

REGRAS
1. Use somente códigos da lista, escritos exatamente como nela. Nunca invente código nem tema.
2. principal = o tema que o candidato precisa dominar para acertar a questão (o que ela cobra), não o cenário do caso. Exemplo: paciente diabético com infarto, em que a pergunta é a conduta no infarto: o tema é Síndrome Coronariana, não Diabetes.
3. secundario = um segundo tema da lista que a questão também cobra de verdade. Preencha sempre que existir; use null quando a questão cobra um tema só.
4. Se nenhum tema da lista serve, principal = "NENHUM".
5. "[imagem]" marca uma figura que não veio no texto. Classifique pelo texto.
6. Temas com o mesmo nome em duas áreas: Pediatria se o paciente for criança ou adolescente, Clínica Médica se for adulto. Entre Cirurgia Geral e Clínica Médica, a área do enfoque da questão.
7. Classifique cada uma das ${lote.length} questões abaixo, de forma independente, sem pular nenhuma.

RESPOSTA: somente um array JSON, um objeto por questão, na ordem, assim:
[{"n": 12, "principal": "CM-06", "secundario": null}]

QUESTÕES
${qs}`;
}
function lerJSON(txt){
  const i = txt.indexOf('['), j = txt.lastIndexOf(']');
  if (i < 0 || j < i) throw {code: 'invalid_json', message: 'resposta sem a lista JSON'};
  return JSON.parse(txt.slice(i, j + 1));
}
function renderClass(){
  const pd = provaDoc(); if (!pd) return;
  const n = questoes.length || pd.total;
  for (const m of ['a','b']){
    const c = questoes.filter(q => R(q, m)).length;
    $(`#cl-${m}-n`).textContent = c; $(`#cl-${m}-tot`).textContent = `de ${n} questões`;
    $(`#cl-${m}-barra`).style.width = n ? (100 * c / n) + '%' : 0;
    if (!rodando && c === n && n) $(`#cl-${m}-st`).textContent = 'Concluído.';
  }
  const pg = progresso();
  $('#cl-tit').textContent = pg.classOk ? 'Classificação concluída' : 'Classificação automática';
  $('#cl-ir').classList.toggle('hide', !!rodando || pg.classOk);
  $('#cl-ir').textContent = (pg.ca || pg.cb) ? 'Continuar a classificação' : 'Classificar com Sol e Terra';
  $('#cl-parar').classList.toggle('hide', !rodando);
  $('#cl-desempate').classList.toggle('hide', !!rodando || !(pg.ca + pg.cb));
  $('#cl-desempate').classList.toggle('pri', !!pg.classOk);
  if (pd.origem !== 'pdf'){ $('#cl-ir').classList.add('hide'); }
  const st = questoes.map(statusDe), feitas = st.filter(s => s.st !== 'pendente');
  if (feitas.length){
    const auto = st.filter(s => s.st === 'auto').length, rev = st.filter(s => s.st === 'revisar').length;
    const meio = Math.floor(questoes.length / 2);
    const pc = (a, b) => { const x = st.slice(a, b).filter(s => s.st !== 'pendente'); return x.length ? Math.round(100 * x.filter(s => s.st === 'auto').length / x.length) + '%' : '—'; };
    $('#cl-comp').innerHTML = [[auto, 'os dois concordaram'], [rev, 'vão para o desempate'], [pc(0, meio), 'concordância, 1ª metade'], [pc(meio, questoes.length), 'concordância, 2ª metade']].map(([v, t]) => `<div><b>${esc(v)}</b><small>${esc(t)}</small></div>`).join('');
  } else $('#cl-comp').innerHTML = '';
}
/* ================= 4. desempate ================= */
const lista = () => questoes.filter(q => filtro === 'todas' ? true : filtro === 'divergencias' ? statusDe(q).st !== 'auto' : !revDe(q));
function uso(){
  if (usoCache) return usoCache;
  const m = new Map(), add = c => { if (c) m.set(c, (m.get(c) || 0) + 1); };
  revs.forEach(r => { add(r.principal); add(r.secundario); });
  questoes.forEach(q => { if (!revDe(q)){ const s = statusDe(q); if (s.st === 'auto') add(s.principal); } });
  return usoCache = m;
}
function sugestoes(q){
  const mm = mods();
  return [['a', mm.a, '1'], ['b', mm.b, '2']].map(([k, nome, tecla]) => { const r = R(q, k) || {}; return {k, nome, tecla, p: r.principal || null, s: r.secundario || null, bruto: r.bruto, falta: !R(q, k)}; });
}
const candidatos = q => [...new Set(sugestoes(q).flatMap(x => [x.p, x.s]).filter(c => c && temas.has(c)))];
function classeCell(q){
  const r = revDe(q); let c = 'cell';
  if (r){ c += ' feita'; if (r.descartar) c += ' desc'; else if (r.ia_principal && !r.concordou_com_ia) c += ' mudou'; }
  else c += statusDe(q).st === 'auto' ? ' auto' : ' div';
  if (q.key === cur) c += ' cur';
  if (filtro !== 'todas' && !lista().includes(q)) c += ' fora';
  return c;
}
function renderCells(){ $('#cells').innerHTML = questoes.map(q => `<button class="${classeCell(q)}" data-k="${esc(q.key)}" title="Questão ${esc(q.numero)}">${esc(q.numero)}</button>`).join(''); }
const linhaTema = c => c ? `<span class="cod">${esc(c)}</span>${esc(nomeT(c))}` : '<span class="mute">nenhum tema</span>';
function renderMesa(){
  if (etapa !== 'rev') return;
  if (!cur || !questoes.some(q => q.key === cur)){ const l = lista(); cur = (l.find(q => !revDe(q)) || l[0] || questoes[0])?.key || null; }
  renderCells(); renderQ();
}
function renderQ(){
  const q = questoes.find(x => x.key === cur); if (!q) return;
  if (selDe !== q.key) iniciarSel(q);
  const s = statusDe(q), r = revDe(q);
  $('#q-num').textContent = 'Questão ' + q.numero;
  const tags = [];
  if (r) tags.push('<span class="tag feita">Revisada</span>');
  tags.push(s.st === 'auto' ? '<span class="tag auto">Os dois concordaram</span>' : `<span class="tag div">${esc(s.motivo)}</span>`);
  if (q.tem_imagem) tags.push('<span class="tag img">Pode ter imagem</span>');
  $('#q-tags').innerHTML = tags.join(' ');
  $('#q-texto').textContent = q.texto || '(texto não encontrado)';
  $('#sugs').innerHTML = '<h3>Sugestões dos modelos</h3>' + sugestoes(q).map(x => {
    const on = x.p && !sel.descartar && sel.principal === x.p && (sel.secundario || null) === (x.s || null);
    const corpo = x.falta ? '<span class="mute">ainda não classificou</span>' : x.p ? linhaTema(x.p) : `<span class="mute">${x.bruto && !/^nenhum/i.test(x.bruto) ? 'código fora da lista: ' + esc(x.bruto) : 'nenhum tema da lista'}</span>`;
    return `<button class="sug${on ? ' on' : ''}" data-m="${x.k}"><span class="who">${esc(x.nome)} <kbd>${x.tecla}</kbd></span><span class="p">${corpo}</span>${x.s ? `<span class="s">+ secundário: <span class="cod">${esc(x.s)}</span>${esc(nomeT(x.s))}</span>` : ''}</button>`;
  }).join('');
  const vp = $('#val-p');
  if (sel.descartar){ vp.className = 'val'; vp.innerHTML = 'Nenhum tema da lista serve <button data-limpa="p">Desfazer</button>'; }
  else if (sel.principal){ vp.className = 'val'; vp.innerHTML = `<span>${linhaTema(sel.principal)}</span><button data-limpa="p">Limpar</button>`; }
  else { vp.className = 'val nada'; vp.textContent = 'Escolha uma sugestão ou busque abaixo'; }
  const vs = $('#val-s');
  if (sel.secundario && !sel.descartar){ vs.className = 'val'; vs.innerHTML = `<span>${linhaTema(sel.secundario)}</span><button data-limpa="s">Limpar</button>`; }
  else { vs.className = 'val nada'; vs.textContent = 'Sem secundário'; }
  const cands = candidatos(q);
  $('#chips-p').innerHTML = cands.map(c => `<button class="chip${sel.principal === c && !sel.descartar ? ' on' : ''}" data-cp="${esc(c)}"><span class="cod">${esc(c)}</span>${esc(nomeT(c))}</button>`).join('');
  $('#chips-s').innerHTML = cands.filter(c => c !== sel.principal).map(c => `<button class="chip${sel.secundario === c ? ' on' : ''}" data-cs="${esc(c)}"><span class="cod">${esc(c)}</span>${esc(nomeT(c))}</button>`).join('');
  $('#nenhum').textContent = sel.descartar ? 'Marcada: nenhum tema serve' : 'Nenhum tema da lista serve';
  $('#nenhum').classList.toggle('pri', sel.descartar);
  const l = lista(), i = l.findIndex(x => x.key === q.key);
  $('#ant').disabled = i <= 0;
  $('#salvar').disabled = salvando;
  if (!salvando && !$('#estado').classList.contains('flash')) estado(r ? 'Já revisada. Se mudar algo, salve de novo.' : '');
}
function iniciarSel(q){
  selDe = q.key;
  const r = revDe(q), s = statusDe(q);
  if (r) sel = {principal: r.principal || null, secundario: r.secundario || null, descartar: !!r.descartar};
  else if (s.st === 'auto') sel = {principal: s.principal, secundario: s.secundario || null, descartar: false};
  else sel = {principal: null, secundario: null, descartar: false};
  $('#busca-p').value = ''; $('#busca-s').value = '';
  document.querySelectorAll('.menu').forEach(m => m.classList.add('hide'));
  $('#novo').classList.add('hide'); estado('');
}
function irQ(key){ cur = key; renderCells(); renderQ(); document.querySelector('.cell.cur')?.scrollIntoView({block: 'nearest'}); }
function proxima(){
  const i = questoes.findIndex(x => x.key === cur), l = lista();
  const prox = questoes.slice(i + 1).find(q => l.includes(q)) || (filtro === 'todas' ? null : l.find(q => q.key !== cur));
  if (prox) irQ(prox.key);
  else if (questoes.every(revDe)){ aviso('Todas revisadas. Veja o resultado.'); ir('res'); }
  else estado('Fim da lista. Use “Só não revisadas” para ver o que falta.');
}
function anterior(){ const l = lista(), i = l.findIndex(x => x.key === cur); if (i > 0) irQ(l[i - 1].key); }
$('#cells').onclick = e => { const b = e.target.closest('[data-k]'); if (b) irQ(b.dataset.k); };
document.querySelector('.seg').onclick = e => {
  const b = e.target.closest('[data-f]'); if (!b) return;
  filtro = b.dataset.f;
  document.querySelectorAll('.seg button').forEach(x => x.setAttribute('aria-pressed', x === b));
  const l = lista(); if (!l.some(q => q.key === cur) && l.length) cur = l[0].key;
  renderCells(); renderQ();
};
$('#ant').onclick = anterior;
function aplicarSug(k){
  const q = questoes.find(x => x.key === cur); if (!q) return;
  const x = sugestoes(q).find(s => s.k === k);
  if (!x || !x.p){ estado('Esse modelo não deu um tema válido. Escolha outro.', true); return; }
  sel = {principal: x.p, secundario: x.s || null, descartar: false}; estado(''); renderQ();
}
function setP(c){ sel.principal = c; sel.descartar = false; if (sel.secundario === c) sel.secundario = null; estado(''); renderQ(); }
function setS(c){ sel.secundario = c === sel.principal ? null : c; renderQ(); }
$('#dec').addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return;
  if (t.dataset.m) aplicarSug(t.dataset.m);
  else if (t.dataset.cp) setP(t.dataset.cp);
  else if (t.dataset.cs) setS(sel.secundario === t.dataset.cs ? null : t.dataset.cs);
  else if (t.dataset.limpa === 'p'){ sel.principal = null; sel.descartar = false; renderQ(); }
  else if (t.dataset.limpa === 's') setS(null);
});
$('#nenhum').onclick = () => { sel.descartar = !sel.descartar; if (sel.descartar){ sel.principal = null; sel.secundario = null; } renderQ(); };

function buscar(txt){
  const toks = norm(txt).trim().split(/\s+/).filter(Boolean), u = uso();
  if (!toks.length) return [...u.entries()].filter(([c]) => temas.has(c)).sort((a,b) => b[1] - a[1]).slice(0, 6).map(([c, n]) => ({c, n}));
  const out = [];
  temas.forEach((v, c) => {
    const nt = norm(v.tema), w = nt.split(/[^a-z0-9]+/).filter(Boolean), cn = norm(c), an = norm(v.area);
    let score = 0;
    for (const tk of toks){
      const s = cn.startsWith(tk) ? 5 : w[0] && w[0].startsWith(tk) ? 4 : w.some(x => x.startsWith(tk)) ? 3 : nt.includes(tk) ? 2 : an.split(/\s+/).some(x => x.startsWith(tk)) ? 1 : 0;
      if (!s) return; score += s;
    }
    out.push({c, score, n: u.get(c) || 0});
  });
  out.sort((a,b) => b.score - a.score || b.n - a.n || a.c.localeCompare(b.c, 'pt', {numeric: true}));
  return out.slice(0, 8);
}
function montarAC(inp, menu, escolher){
  const st = {itens: [], act: 0};
  const desenhar = () => {
    const txt = inp.value.trim(), res = buscar(txt);
    st.itens = res.map(r => ({tipo: 'tema', c: r.c, n: r.n}));
    if (txt.length >= 2 && !res.some(r => norm(nomeT(r.c)) === norm(txt))) st.itens.push({tipo: 'novo', txt});
    if (!st.itens.length){ menu.classList.add('hide'); return; }
    st.act = Math.min(st.act, st.itens.length - 1);
    menu.innerHTML = (!txt ? '<div class="cab">Mais usados até agora</div>' : '') + st.itens.map((it, i) => it.tipo === 'novo'
      ? `<div data-i="${i}" class="novo${i === st.act ? ' act' : ''}">+ Criar tema “${esc(it.txt)}”</div>`
      : `<div data-i="${i}" class="${i === st.act ? 'act' : ''}"><span><span class="cod">${esc(it.c)}</span>${esc(nomeT(it.c))}</span><small>${esc(areaT(it.c))}${it.n ? ` · usado ${it.n}×` : ''}${temas.get(it.c)?.novo ? ' · tema criado por vocês' : ''}</small></div>`).join('');
    menu.classList.remove('hide');
  };
  const pegar = i => { const it = st.itens[i]; if (!it) return; menu.classList.add('hide'); if (it.tipo === 'novo') abrirNovo(it.txt, escolher); else { inp.value = ''; escolher(it.c); } };
  inp.addEventListener('input', () => { st.act = 0; desenhar(); });
  inp.addEventListener('focus', desenhar);
  inp.addEventListener('blur', () => setTimeout(() => menu.classList.add('hide'), 150));
  inp.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown'){ e.preventDefault(); st.act = Math.min(st.act + 1, st.itens.length - 1); desenhar(); }
    else if (e.key === 'ArrowUp'){ e.preventDefault(); st.act = Math.max(st.act - 1, 0); desenhar(); }
    else if (e.key === 'Enter'){ e.preventDefault(); if (!menu.classList.contains('hide')) pegar(st.act); }
    else if (e.key === 'Escape'){ menu.classList.add('hide'); inp.blur(); }
  });
  menu.addEventListener('pointerdown', e => { const d = e.target.closest('[data-i]'); if (d){ e.preventDefault(); pegar(+d.dataset.i); } });
}
montarAC($('#busca-p'), $('#menu-p'), setP);
montarAC($('#busca-s'), $('#menu-s'), setS);

let novoDestino = null;
$('#novo-area').innerHTML = Object.keys(SIGLA).map(a => `<option>${esc(a)}</option>`).join('');
function abrirNovo(txt, destino){
  novoDestino = destino;
  $('#novo-nome').value = txt.charAt(0).toUpperCase() + txt.slice(1);
  const q = questoes.find(x => x.key === cur), ref = sel.principal || (q && candidatos(q)[0]);
  if (ref && areaT(ref)) $('#novo-area').value = areaT(ref);
  $('#novo').classList.remove('hide'); $('#novo-nome').focus();
}
$('#novo-x').onclick = () => $('#novo').classList.add('hide');
$('#novo-ok').onclick = async () => {
  const nome = $('#novo-nome').value.trim(), area = $('#novo-area').value; if (!nome) return;
  const pref = SIGLA[area]; let max = 0;
  temas.forEach((v, c) => { const m = c.match(new RegExp('^' + pref + '-(\\d+)$')); if (m) max = Math.max(max, +m[1]); });
  const codigo = `${pref}-${String(max + 1).padStart(2, '0')}`;
  $('#novo-ok').disabled = true;
  try {
    if (db) await gravar(db.collection('temas_novos').doc(chave(codigo)), {codigo, area, tema: nome, criado_por: me || null, em: Date.now()});
    temas.set(codigo, {area, tema: nome, novo: true});
    $('#novo').classList.add('hide'); $('#busca-p').value = ''; $('#busca-s').value = '';
    novoDestino && novoDestino(codigo);
    estado(`Tema ${codigo} criado.`);
  } catch(e){ estado('Não consegui criar o tema: ' + erroTxt(e), true); }
  $('#novo-ok').disabled = false;
};
$('#novo-nome').addEventListener('keydown', e => { if (e.key === 'Enter'){ e.preventDefault(); $('#novo-ok').click(); } });

async function salvar(){
  const q = questoes.find(x => x.key === cur); if (!q || salvando) return;
  if (!sel.descartar && !sel.principal){ estado('Escolha um tema principal ou marque “Nenhum tema da lista serve”.', true); return; }
  if (!db){ estado('Sem conexão com o armazenamento.', true); return; }
  const s = statusDe(q), ia = s.st === 'auto' ? s.principal : null;
  const corpo = {id: q.id, prova: q.prova, numero: q.numero, tipo: s.st === 'auto' ? 'piloto' : s.motivo,
    principal: sel.descartar ? null : sel.principal, secundario: sel.descartar ? null : (sel.secundario || null), descartar: !!sel.descartar,
    ia_principal: ia, concordou_com_ia: ia ? (!sel.descartar && sel.principal === ia) : null,
    a_principal: R(q,'a')?.principal || null, b_principal: R(q,'b')?.principal || null, revisor: me || null, em: Date.now()};
  const ant = revDe(q);
  if (!ant || ant.principal !== corpo.principal || (ant.secundario || null) !== corpo.secundario || !!ant.descartar !== corpo.descartar || ant.sincronizado === false){
    salvando = true; estado('Salvando…'); $('#salvar').disabled = true;
    try { await salvarDecisao(q, corpo); revs.set(q.key, corpo); }
    catch(e){ salvando = false; $('#salvar').disabled = false; estado('Não salvou: ' + erroTxt(e) + '. Tente de novo.', true); return; }
    salvando = false;
  }
  usoCache = null; renderRota(); proxima();
}
$('#salvar').onclick = salvar;
document.addEventListener('keydown', e => {
  if (etapa !== 'rev') return;
  const el = e.target;
  if (el.matches('input,select,textarea') || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === '1') aplicarSug('a');
  else if (e.key === '2') aplicarSug('b');
  else if (e.key === 'Enter' && !el.matches('button')){ e.preventDefault(); salvar(); }
  else if (e.key === 'ArrowRight') proxima();
  else if (e.key === 'ArrowLeft') anterior();
  else if (e.key === '/'){ e.preventDefault(); $('#busca-p').focus(); }
});

/* ================= 5. resultado ================= */
function incidencia(){
  const pts = new Map(), add = (c, v, tipo) => { if (!c) return; const o = pts.get(c) || {p: 0, s: 0, pts: 0}; o[tipo]++; o.pts += v; pts.set(c, o); };
  questoes.forEach(q => { const f = finalDe(q); if (f){ add(f.principal, 1, 'p'); add(f.secundario, 0.5, 's'); } });
  return [...pts.entries()].map(([c, o]) => ({c, ...o})).sort((a,b) => b.pts - a.pts || a.c.localeCompare(b.c));
}
function renderRes(){
  const qs = questoes, n = qs.length, meio = Math.floor(n / 2), mm = mods();
  $('#res-tit').textContent = 'Resultado · ' + (provaDoc()?.prova || '');
  $('#th-a').textContent = mm.a; $('#th-b').textContent = mm.b;
  const auto = qs.filter(q => statusDe(q).st === 'auto'), autoRev = auto.filter(revDe);
  const ok = autoRev.filter(q => revDe(q).concordou_com_ia);
  const pct = autoRev.length ? 100 * ok.length / autoRev.length : null;
  $('#res-pct').textContent = pct === null ? '—' : pct.toLocaleString('pt-BR',{maximumFractionDigits:1}) + '%';
  const tr = $('#res-trilho'); tr.style.width = (pct || 0) + '%'; tr.classList.toggle('baixo', pct !== null && pct < 90);
  const falta = qs.length - qs.filter(revDe).length;
  $('#res-ver').textContent = pct === null ? 'Revise as questões em que os dois concordaram para ver a taxa.'
    : falta ? `Amostra parcial: faltam ${falta} revisões humanas para avaliar o par em toda a prova.`
    : pct >= 90 ? 'Passou da meta: dá para confiar no consenso dos dois nas próximas provas.'
    : 'Abaixo da meta: os dois erram juntos com frequência. Vale ajustar a lista de temas ou as regras.';
  const rv = qs.filter(q => revDe(q) && !revDe(q).descartar);
  const acerto = m => rv.length ? Math.round(100 * rv.filter(q => R(q, m)?.principal === revDe(q).principal).length / rv.length) + '%' : '—';
  const metade = (a, b) => { const x = autoRev.filter(q => { const i = qs.indexOf(q); return i >= a && i < b; }); return x.length ? Math.round(100 * x.filter(q => revDe(q).concordou_com_ia).length / x.length) + '%' : '—'; };
  $('#res-nums').innerHTML = [
    [`${qs.filter(revDe).length}/${n}`, 'questões revisadas'],
    [acerto('a'), `acerto do ${mm.a} sozinho`],
    [acerto('b'), `acerto do ${mm.b} sozinho`],
    [metade(0, meio), 'consenso, 1ª metade'],
    [metade(meio, n), 'consenso, 2ª metade'],
    [qs.filter(q => revDe(q)?.descartar).length, 'sem tema da lista']
  ].map(([v, t]) => `<div><b>${esc(v)}</b><small>${esc(t)}</small></div>`).join('');
  const divs = qs.filter(q => statusDe(q).st !== 'auto');
  $('#res-lead').textContent = n ? `${auto.length} de ${n} questões tiveram consenso entre ${mm.a} e ${mm.b}; ${divs.length} foram para desempate. “Acerto sozinho” compara cada modelo com a sua decisão final.` : '';
  const inc = incidencia(), max = inc[0]?.pts || 1;
  $('#res-rank').innerHTML = inc.length ? inc.slice(0, 25).map(t => `<div><span>${linhaTema(t.c)}</span><span class="bar"><i style="width:${100 * t.pts / max}%"></i></span><b>${t.pts.toLocaleString("pt-BR")}</b></div>`).join('') + (inc.length > 25 ? `<p class="mute">e mais ${inc.length - 25} temas no CSV.</p>` : '') : '<p class="mute">Aparece conforme as questões têm tema definido.</p>';
  const areas = new Map(); inc.forEach(t => areas.set(areaT(t.c), (areas.get(areaT(t.c)) || 0) + t.pts));
  const al = [...areas.entries()].sort((a,b) => b[1] - a[1]), amax = al[0]?.[1] || 1;
  $('#res-areas').innerHTML = al.map(([a, v]) => `<div><span>${esc(a)}</span><span class="bar"><i style="width:${100 * v / amax}%"></i></span><b>${v.toLocaleString("pt-BR")}</b></div>`).join('');
  const link = q => `<a data-ir="${esc(q.key)}">Questão ${esc(q.numero)}</a>`;
  const mud = autoRev.filter(q => !revDe(q).concordou_com_ia);
  $('#res-mud').innerHTML = mud.length ? mud.map(q => { const r = revDe(q); return `<tr><td>${link(q)}</td><td>${linhaTema(statusDe(q).principal)}</td><td>${r.descartar ? 'nenhum tema serve' : linhaTema(r.principal)}</td></tr>`; }).join('') : '<tr><td colspan="3">Nenhuma até agora.</td></tr>';
  const dr = divs.filter(revDe);
  $('#res-div').innerHTML = dr.length ? dr.map(q => { const r = revDe(q), a = R(q,'a')?.principal, b = R(q,'b')?.principal, m = c => c && c === r.principal ? ' style="font-weight:700;color:var(--ok)"' : ''; return `<tr><td>${link(q)}</td><td${m(a)}>${linhaTema(a)}</td><td${m(b)}>${linhaTema(b)}</td><td>${r.descartar ? 'nenhum tema serve' : linhaTema(r.principal)}</td></tr>`; }).join('') : '<tr><td colspan="4">Nenhuma revisada até agora.</td></tr>';
  $('#dl-temas').classList.toggle('hide', ![...temas.values()].some(v => v.novo));
}
$('#v-res').addEventListener('click', e => { const a = e.target.closest('[data-ir]'); if (a){ ir('rev'); irQ(a.dataset.ir); } });
const csv = linhas => '﻿' + linhas.map(l => l.map(v => { const s = String(v ?? ''); return /[;"\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }).join(';')).join('\n') + '\n';
$('#dl-class').onclick = () => { const mm = mods(); baixar(`${provaDoc().prova}_classificacao.csv`, csv([['questao', mm.a + '_principal', mm.a + '_secundario', mm.b + '_principal', mm.b + '_secundario', 'status', 'final_principal', 'final_secundario', 'origem'], ...questoes.map(q => { const f = finalDe(q), r = revDe(q); return [q.numero, R(q,'a')?.principal, R(q,'a')?.secundario, R(q,'b')?.principal, R(q,'b')?.secundario, statusDe(q).st, f?.principal, f?.secundario, r?.descartar ? 'sem tema' : f?.origem || 'pendente']; })])); };
$('#dl-inc').onclick = () => baixar(`${provaDoc().prova}_incidencia.csv`, csv([['codigo', 'area', 'tema', 'vezes_principal', 'vezes_secundario', 'pontos'], ...incidencia().map(t => [t.c, areaT(t.c), nomeT(t.c), t.p, t.s, String(t.pts).replace('.', ',')])]));
$('#dl-texto').onclick = async () => {
  const pd = provaDoc(); if (!pd || !db) return;
  try { const s = await db.collection('textos').where('prova', '==', pd.prova).get(); const t = s.docs.map(d => d.data()).sort((a,b) => a.parte - b.parte).map(d => d.texto).join(''); if (t) baixar(pd.prova + '.txt', t); else aviso('Esta prova não tem o texto salvo (foi importada).'); }
  catch(e){ aviso('Não consegui ler o texto: ' + erroTxt(e)); }
};
$('#dl-rev').onclick = () => { const l = [...revs.values()].sort((a,b) => String(a.id).localeCompare(String(b.id))).map(r => JSON.stringify({id: r.id, tipo: r.tipo, principal: r.principal, secundario: r.secundario, descartar: r.descartar, ia_principal: r.ia_principal, concordou_com_ia: r.concordou_com_ia})); if (l.length) baixar('revisoes.txt', l.join('\n') + '\n'); };
$('#dl-temas').onclick = () => baixar('temas.csv', '﻿codigo;area;tema\n' + [...temas.entries()].map(([c, v]) => [c, v.area, v.tema].join(';')).join('\n') + '\n');

/* ================= importar do Codex ================= */
let arqQ = [], arqC = [];
$('#arq').onchange = async e => {
  arqQ = []; arqC = [];
  for (const f of e.target.files){ for (const l of (await f.text()).split(/\r?\n/)){ if (!l.trim()) continue; try { const r = JSON.parse(l); if ('texto' in r) arqQ.push(r); else if ('status' in r) arqC.push(r); } catch(err){} } }
  const nomes = [...new Set(arqQ.map(q => q.prova))].sort(), temC = new Set(arqC.map(c => c.prova));
  $('#imp-lista').innerHTML = nomes.length ? nomes.map(p => `<label style="display:flex;gap:10px;align-items:center;min-height:44px"><input type="checkbox" value="${esc(p)}"${temC.has(p) ? ' checked' : ''} style="width:20px;height:20px;min-height:0"> <span><b>${esc(p)}</b> · ${arqQ.filter(q => q.prova === p).length} questões${temC.has(p) ? '' : ' · sem classificação'}</span></label>`).join('') : '<p class="mute">Não achei questões nesses arquivos.</p>';
  $('#imp-ok').classList.toggle('hide', !nomes.length);
};
$('#imp-ok').onclick = async () => {
  if (!db) return;
  const marc = [...document.querySelectorAll('#imp-lista input:checked')].map(i => i.value); if (!marc.length) return;
  $('#imp-ok').disabled = true;
  const cmap = new Map(arqC.map(c => [c.id, c]));
  try {
    for (const p of marc){
      const qs = arqQ.filter(q => q.prova === p).sort((a,b) => a.numero - b.numero);
      for (let i = 0; i < qs.length; i++){
        const q = qs[i], k = chave(q.id), c = cmap.get(q.id);
        $('#imp-estado').textContent = `${p}: questão ${i + 1} de ${qs.length}…`;
        await gravar(db.collection('questoes').doc(k), {id: q.id, prova: p, banca: q.banca || null, ano: q.ano || null, numero: q.numero, texto: q.texto || '', tem_imagem: !!q.tem_imagem});
        if (c) for (const m of ['a','b']){ const x = c[m] || {}; await gravar(db.collection('respostas').doc(k + '~' + m), {prova: p, qkey: k, numero: q.numero, modelo: m, principal: x.principal || null, secundario: x.secundario || null, bruto: x.principal || '', valido: true, modelo_usado: 'importado', em: Date.now()}); }
      }
      await gravar(db.collection('provas').doc(chave(p)), {prova: p, banca: qs[0]?.banca || null, ano: qs[0]?.ano || null, total: qs.length, modelos: {a: 'Claude', b: 'ChatGPT'}, origem: 'importada', criada_em: Date.now()});
    }
    $('#imp-estado').textContent = 'Pronto.';
  } catch(e){ $('#imp-estado').textContent = 'Parou: ' + erroTxt(e) + '. Pode importar de novo.'; }
  $('#imp-ok').disabled = false;
};

/* ================= conexão ================= */
function trocarProva(k){
  if (!db) return;
  if (P === k && unsubQ) return;
  P = k; questoes = []; cur = null; selDe = null; usoCache = null;
  unsubQ && unsubQ();
  const pd = provaDoc();
  unsubQ = db.collection('questoes').where('prova', '==', pd ? pd.prova : k).onSnapshot(s => {
    questoes = s.docs.map(d => ({key: d.id, ...d.data()})).sort((a,b) => a.numero - b.numero);
    usoCache = null; atualizar();
  }, e => aviso('Não consegui ler as questões: ' + erroTxt(e)));
}
function atualizar(){
  renderRota();
  if (etapa === 'inicio') renderLista();
  else if (etapa === 'class') renderClass();
  else if (etapa === 'rev') renderMesa();
  else if (etapa === 'res') renderRes();
}

/* Adaptação do fluxo original: armazenamento persistente, Codex local e conciliação. */
const store = window.CuradoriaStore, ponte = window.CuradoriaBridge;
const cloud=window.CuradoriaCloud;
let ultimoHeartbeat=0;
let rascunhoTimer = null, timerModelos = null, lendoModelos = false;
const marcarSalvo = (msg, erro=false) => {$('#save-status').textContent=msg;$('#save-status').classList.toggle('erro',erro);};
const agoraLegivel=()=>new Date().toLocaleTimeString('pt-BR');
addEventListener('curadoria-salvou',e=>{if(!e.detail?.shared)marcarSalvo('Rascunho salvo neste navegador às '+agoraLegivel()+'.');});
addEventListener('curadoria-base',e=>{const el=$('#shared-status');if(el){el.textContent=e.detail.text;el.classList.toggle('erro',e.detail.error);}if(cloud?.actor)me=cloud.actor.name;});
function agendarRascunho(){clearTimeout(rascunhoTimer);rascunhoTimer=setTimeout(()=>salvarRascunho().catch(e=>marcarSalvo(e.message,true)),500);}
async function salvarRascunho(){
  if(!nova)return;
  const d={id:nova.draftId,prova:nomeNova(),texto:$('#texto').value||nova.texto,paginas:nova.paginas,vazias:nova.vazias,banca:$('#f-banca').value,ano:$('#f-ano').value,etapa,esperado:$('#qs-esperado').value,em:Date.now()};
  await db.collection('rascunhos').doc(d.id).set(d);
  ls.set('cur.rascunho',d.id);
  if(ponte.info){try{await ponte.api('/api/v2/rascunho',d);marcarSalvo('Rascunho salvo no navegador e no computador às '+agoraLegivel()+'.');}catch(e){marcarSalvo('Salvo no navegador. Cópia no computador pendente: '+e.message,true);}}
  await mostrarRascunho();
}
async function mostrarRascunho(){
  const id=ls.get('cur.rascunho');const d=id&&(await db.collection('rascunhos').doc(id).get())?.data();
  $('#retomar-rascunho').innerHTML=d?`<button id="retomar">Retomar rascunho: ${esc(d.prova)}</button>`:'';
  $('#retomar')?.addEventListener('click',async()=>{
    const file=(await db.collection('originais').doc(id).get())?.data()?.arquivo;
    nova={draftId:id,arquivo:file,pdf:null,paginas:d.paginas||[],vazias:d.vazias||[],texto:d.texto||'',questoes:null};P=null;questoes=[];unsubQ?.();unsubQ=null;
    $('#f-banca').value=d.banca;$('#f-ano').value=d.ano;$('#qs-esperado').value=d.esperado||100;
    $('#texto').value=d.texto||'';$('#tx-tit').textContent=`Texto de ${nova.paginas.length} páginas`;
    $('#tx-pags').textContent=`${nova.paginas.length}/${nova.paginas.length}`;$('#tx-barra').style.width='100%';$('#tx-separar').disabled=!nova.texto.trim();
    $('#tx-ocr').innerHTML='';if(nova.vazias.length)mostrarOCR();ir('texto');
    marcarSalvo('Rascunho recuperado do navegador.');
  });
}
async function fazerOCR(){
  const bt=$('#tx-ocr-ir');if(!nova?.arquivo){aviso('Reabra o PDF original para executar OCR.');return;}
  try{
    await ponte.connect();if(!ponte.info.ocr)throw Error('Instale o Tesseract com Português conforme Como usar e reinicie o programa local.');
    bt.disabled=true;
    if(!nova.pdf){const lib=await pdfjs();nova.pdf=await lib.getDocument({data:await nova.arquivo.arrayBuffer(),isEvalSupported:false}).promise;}
    for(const numero of [...nova.vazias]){
      bt.textContent=`Fazendo OCR da página ${numero}…`;
      const pg=await nova.pdf.getPage(numero),vp=pg.getViewport({scale:2});const cv=document.createElement('canvas');cv.width=vp.width;cv.height=vp.height;
      await pg.render({canvasContext:cv.getContext('2d'),viewport:vp}).promise;
      const blob=await new Promise(resolve=>cv.toBlob(resolve,'image/png'));
      const r=await ponte.api('/api/v2/ocr',blob,true);
      if(r.texto.trim()){nova.paginas[numero-1]=r.texto;nova.vazias=nova.vazias.filter(n=>n!==numero);}
      montarTexto();await salvarRascunho();
    }
    if(nova.vazias.length)mostrarOCR();else $('#tx-ocr').innerHTML='<div class="certo">OCR salvo. Confira o texto antes de separar as questões.</div>';
  }catch(e){aviso(e.message);if(bt.isConnected){bt.disabled=false;bt.textContent='Tentar OCR local';}}
}
async function salvarQuestoes(){
  const esperado=Number($('#qs-esperado').value),qs=nova?.questoes||[];
  if(!Number.isInteger(esperado)||esperado<1||esperado>500||qs.length!==esperado||qs.some((q,i)=>q.numero!==i+1)){aviso('A quantidade e todos os números devem conferir antes de avançar.');return;}
  const nome=nomeNova(),k=chave(nome);
  if(!/^[\w-][\w.-]{0,119}$/.test(nome)){aviso('Use banca e ano sem espaços ou barras. Exemplo: USP-SP_2027.');return;}
  if(provas.some(p=>chave(p.prova)===k)){aviso('Essa prova já está salva. Abra a curadoria existente para continuar; nada foi substituído.');return;}
  $('#qs-salvar').disabled=true;
  try{
    await salvarRascunho();
    const banca=$('#f-banca').value.trim(),ano=Number($('#f-ano').value)||null;
    if(!banca)throw Error('Informe a banca.');
    if(cloud?.enabled){
      await cloud.ready;if(!cloud.active)throw Error('Conecte-se à base compartilhada antes de confirmar as questões.');
      await cloud.create({prova:{prova:nome,banca,ano,total:qs.length,esperado,pdf_id:nova.draftId,modelos:{a:'Sol',b:'Terra'}},questoes:qs,texto:nova.texto});
      provas=(await store.all('provas')).map(d=>d.data());ls.set('cur.rascunho','');nova=null;await mostrarRascunho();trocarProva(k);ir('class');marcarSalvo('Prova salva na base comum. Seu colaborador já pode abri-la.');return;
    }
    for(const q of qs){const id=`${nome}#${String(q.numero).padStart(3,'0')}`;await gravar(db.collection('questoes').doc(chave(id)),{...q,id,prova:nome,banca,ano,tem_imagem:!!q.tem_imagem});}
    const t=nova.texto,partes=Math.ceil(t.length/200000)||1;
    for(let i=0;i<partes;i++)await gravar(db.collection('textos').doc(`${k}~${i+1}`),{prova:nome,parte:i+1,texto:t.slice(i*200000,(i+1)*200000)});
    const pd={prova:nome,banca,ano,total:qs.length,esperado,pdf_id:nova.draftId,partes_texto:partes,modelos:{a:'Sol',b:'Terra'},origem:'pdf',criada_em:Date.now()};
    await gravar(db.collection('provas').doc(k),pd);provas=provas.filter(p=>p.prova!==nome).concat(pd);
    ls.set('cur.rascunho','');nova=null;await mostrarRascunho();trocarProva(k);ir('class');
  }catch(e){$('#qs-estado').textContent=e.message;}finally{$('#qs-salvar').disabled=false;}
}
async function prepararNoComputador(){
  await ponte.connect();if(!ponte.info.configurado)throw Error('Preencha seu nome e a pasta em Como usar.');
  me=cloud?.actor?.name||ponte.info.revisor;
  const pd=provaDoc();if(!pd||!questoes.length)throw Error('Confirme as questões primeiro.');
  const arquivo=(await db.collection('originais').doc(pd.pdf_id||'').get())?.data()?.arquivo;
  if(arquivo)await ponte.api('/api/v2/pdf?prova='+encodeURIComponent(pd.prova),arquivo,true);
  const tx=await db.collection('textos').where('prova','==',pd.prova).get();
  await ponte.api('/api/v2/preparar',{prova:pd.prova,banca:pd.banca,ano:pd.ano,esperado:pd.esperado||pd.total,questoes:questoes.map(q=>({numero:q.numero,texto:q.texto,tem_imagem:!!q.tem_imagem})),texto:tx.docs.map(d=>d.data()).sort((a,b)=>a.parte-b.parte).map(d=>d.texto).join(''),respostas_existentes:cloud?.active?[...resp.values()].filter(r=>r.prova===pd.prova):[]});
  marcarSalvo('PDF e questões confirmadas salvos no computador.');
}
async function carregarProvaRemota(nome){
  const d=await ponte.api('/api/v2/prova?prova='+encodeURIComponent(nome));
  const k=chave(nome),anterior=provas.find(p=>p.prova===nome);
  if(cloud?.active){
    const respostas=[];for(const q of d.questoes)for(const [m,map]of [['a',d.a],['b',d.b]]){const r=map[q.numero];if(r)respostas.push({...r,modelo:m,modelo_usado:r.modelo,numero:q.numero});}
    if(!anterior){
      await cloud.create({prova:{prova:nome,banca:d.banca||nome,ano:d.ano||null,total:d.questoes.length,modelos:{a:d.modelos[0],b:d.modelos[1]}},questoes:d.questoes,respostas,revisoes:Object.values(d.revisoes).map(r=>({...r,sincronizado:true})),texto:d.questoes.map(q=>q.texto).join('\n\n')},true);
    }else if(cloud.hasClaim(nome)){
      const compartilhadas=(await store.all('questoes')).map(r=>r.data()).filter(q=>q.prova===nome).sort((a,b)=>a.numero-b.numero);
      const locais=[...d.questoes].sort((a,b)=>a.numero-b.numero);
      if(compartilhadas.length!==locais.length||compartilhadas.some((q,i)=>q.numero!==locais[i].numero||q.texto!==locais[i].texto))throw Error('O texto local difere da base comum. Nenhuma classificação foi substituída.');
      const novas=respostas.filter(r=>!resp.has(qkeyFor(nome,r.numero)+'~'+r.modelo));
      if(novas.length)await cloud.publish(nome,novas);
    }
    await cloud.pull();return d;
  }
  const pd={...anterior,prova:nome,banca:d.banca,ano:d.ano,total:d.questoes.length,esperado:d.questoes.length,modelos:{a:d.modelos[0],b:d.modelos[1]},remota:true};
  for(const q of d.questoes){const id=q.id||`${nome}#${String(q.numero).padStart(3,'0')}`,key=chave(id);const atual=questoes.find(x=>x.key===key);
    if(!atual||atual.texto!==q.texto)await db.collection('questoes').doc(key).set({...q,id,prova:nome});
    for(const [m,map]of [['a',d.a],['b',d.b]]){const r=map[q.numero];if(!r)continue;const rkey=key+'~'+m,old=resp.get(rkey);if(old?.em===r.em&&old?.principal===r.principal)continue;
      await db.collection('respostas').doc(rkey).set({...r,prova:nome,qkey:key,modelo:m,modelo_usado:r.modelo,em:r.em||0});}
    const r=d.revisoes[q.numero],old=revs.get(key);
    if(r&&old?.sincronizado!==false&&(!old||old.em!==r.em)){
      const ra=d.a[q.numero],rb=d.b[q.numero],auto=ra&&rb&&ra.valido&&rb.valido&&ra.principal&&ra.principal===rb.principal;
      await db.collection('revisoes').doc(key).set({...r,id,prova:nome,sincronizado:true,ia_principal:auto?ra.principal:null,concordou_com_ia:auto?!r.descartar&&r.principal===ra.principal:null});
    }
  }
  if(JSON.stringify(pd)!==JSON.stringify(anterior)){await db.collection('provas').doc(k).set(pd);provas=provas.filter(p=>p.prova!==nome).concat(pd);}
  return d;
}
async function conferirModelos(){
  if(lendoModelos)return;lendoModelos=true;
  try{
    const job=await ponte.api('/api/v2/job');
    if(cloud?.active&&job.estado==='executando'&&job.prova&&Date.now()-ultimoHeartbeat>20000){await cloud.claim(job.prova);ultimoHeartbeat=Date.now();}
    if(job.prova&&provaDoc()?.prova===job.prova)await carregarProvaRemota(job.prova);
    $('#log-modelos').classList.remove('hide');$('#log-modelos').textContent=job.log||'Iniciando sessões independentes do Sol e do Terra…';
    if(job.estado!=='executando'){
      clearInterval(timerModelos);timerModelos=null;rodando=null;renderClass();renderRota();
      if(job.estado==='falhou')aviso('A classificação parou. Confira o log. As respostas já obtidas estão salvas; continuar envia só o que falta.');
      else if(job.estado==='concluido')marcarSalvo(cloud?.active?'Classificações salvas na base comum. Agora faça a conciliação.':'Classificações salvas. Agora faça a conciliação.');
      if(cloud?.active&&job.prova)await cloud.release(job.prova);
    }else{rodando={abort:()=>{}};renderClass();}
  }catch(e){clearInterval(timerModelos);timerModelos=null;rodando=null;renderClass();aviso('Conexão interrompida: '+e.message+' Reabra o programa local e verifique a operação antes de continuar.');}
  finally{lendoModelos=false;}
}
$('#cl-ir').onclick=async()=>{
  try{
    const pd=provaDoc();if(cloud?.enabled){await cloud.ready;if(!cloud.active)throw Error('A base compartilhada está desconectada.');await cloud.claim(pd.prova);ultimoHeartbeat=Date.now();}
    await prepararNoComputador();
    await ponte.api('/api/v2/classificar',{prova:pd.prova,esperado:pd.esperado||pd.total,confirmar_existente:$('#confirmar-existente').checked});
    rodando={abort:()=>{}};renderClass();aviso('');timerModelos=setInterval(conferirModelos,2500);await conferirModelos();
  }catch(e){if(cloud?.active&&provaDoc())await cloud.release(provaDoc().prova);aviso(e.message);}
};
$('#cl-parar').onclick=async()=>{try{await ponte.api('/api/v2/parar',{prova:provaDoc().prova});await conferirModelos();}catch(e){aviso(e.message);}};
$('#cl-desempate').onclick=()=>{if(!progresso().classOk){aviso('Espere as duas classificações terminarem.');return;}ir('rev');};
const renderClassOriginal=renderClass;
renderClass=function(){renderClassOriginal();$('#cl-ir').textContent=rodando?'Classificando…':progresso().ca||progresso().cb?'Continuar com Sol e Terra':'Classificar com Sol e Terra';};
const abrirProvaOriginal=abrirProva;
abrirProva=async function(k,etapaInicial){
  try{const p=provas.find(p=>chave(p.prova)===k);if(cloud?.active)await cloud.pull();else if(p?.remota&&ponte.info)await carregarProvaRemota(p.prova);abrirProvaOriginal(k,etapaInicial||(p?.finalizada?'res':undefined));}catch(e){aviso(e.message);}
};
const qkeyFor=(nome,num)=>chave(nome+'#'+String(num).padStart(3,'0'));
const iniciarSelOriginal=iniciarSel;
iniciarSel=function(q){const mudou=selDe!==q.key;iniciarSelOriginal(q);if(mudou)sel.baseVersion=store.versionSync('revisoes',q.key);};
const recarregarDecisao=document.createElement('button');recarregarDecisao.textContent='Carregar decisão atual';recarregarDecisao.className='hide';$('#estado').after(recarregarDecisao);
recarregarDecisao.onclick=async()=>{try{await cloud.pull();selDe=null;renderQ();recarregarDecisao.classList.add('hide');estado('Decisão atual carregada. Confira antes de salvar.');}catch(e){estado(e.message,true);}};
renderLista=function(){
  $('#provas-lista').innerHTML=provas.length?provas.map(p=>`<div class="pv"><div><b>${esc(p.prova)}</b><div class="mini"><span>${p.total} questões</span><span>${esc(p.modelos?.a||'')}${p.modelos?.b?' + '+esc(p.modelos.b):''}</span><span class="${p.finalizada?'ok':''}">${p.finalizada?'Concluída':'Andamento salvo'}</span>${p.responsavel?'<span>Responsável: '+esc(cloud?.claims.find(c=>c.prova===p.prova)?.owner_name||p.responsavel)+'</span>':''}</div></div><button class="pri" data-abrir="${esc(chave(p.prova))}">${p.finalizada?'Ver resultado':'Continuar'}</button></div>`).join(''):'<p class="mute">Nenhuma curadoria salva. Comece escolhendo um PDF.</p>';
};
async function salvarDecisao(q,corpo){
  if(cloud?.enabled){
    if(!cloud.active)throw Error('A base comum está desconectada. Sua decisão ainda não foi enviada.');
    corpo.request_id=crypto.randomUUID();await db.collection('preferencias').doc('decisao-pendente:'+q.key).set({corpo,baseVersion:sel.baseVersion,em:Date.now()});
    try{
      const saved=await cloud.decision(q,corpo,sel.baseVersion||0);Object.assign(corpo,saved.value);sel.baseVersion=saved.version;
      await db.collection('preferencias').doc('decisao-pendente:'+q.key).set({corpo,resolvida:true,em:Date.now()});
      marcarSalvo('Decisão salva na base compartilhada às '+agoraLegivel()+'.');
      if(ponte.info?.configurado){try{await ponte.api('/api/v2/revisao',{prova:q.prova,numero:q.numero,principal:corpo.principal,secundario:corpo.secundario,descartar:corpo.descartar,request_id:corpo.request_id});}catch{marcarSalvo('Decisão salva na base comum. A cópia dos arquivos poderá ser feita pelo resultado.');}}
      return;
    }catch(e){if(e.status===409){await cloud.pull().catch(()=>{});recarregarDecisao.classList.remove('hide');}marcarSalvo('A decisão não foi confirmada na base comum. Seu rascunho continua preservado neste navegador.',true);throw e;}
  }
  const ant=revDe(q);
  corpo.request_id=ant?.sincronizado===false&&ant.principal===corpo.principal&&ant.secundario===corpo.secundario&&ant.descartar===corpo.descartar?ant.request_id:crypto.randomUUID();
  corpo.sincronizado=false;
  await db.collection('revisoes').doc(q.key).set(corpo);
  try{
    const r=await ponte.api('/api/v2/revisao',{prova:q.prova,numero:q.numero,principal:corpo.principal,secundario:corpo.secundario,descartar:corpo.descartar,request_id:corpo.request_id});
    Object.assign(corpo,{sincronizado:true,revisor:r.registro.revisor,em:r.registro.em});
    await db.collection('revisoes').doc(q.key).set(corpo);
    marcarSalvo('Decisão salva no computador e no navegador às '+agoraLegivel()+'.');
  }catch(e){marcarSalvo('Decisão guardada no navegador, mas ainda NÃO salva no computador. Reconecte e clique em Salvar novamente.',true);throw e;}
}
const finish=document.createElement('button');finish.id='concluir';finish.textContent='Concluir conciliação e ver resultado';finish.className='hide';$('.top .dir').append(finish);
const irOriginal=ir;
ir=function(e){irOriginal(e);finish.classList.toggle('hide',e!=='rev');if(e==='rev'){
  for(const q of questoes){if(revDe(q)?.sincronizado===false)aviso('Há decisões guardadas só no navegador. Reconecte e salve novamente essas questões antes de concluir.');}
}};
async function concluir(){
  const pend=questoes.filter(q=>{const r=revDe(q);return r?r.sincronizado===false:statusDe(q).st!=='auto';});
  if(pend.length){aviso(`Faltam ${pend.length} questões para decidir ou sincronizar. Termine a conciliação.`);return;}
  try{if(cloud?.enabled){await cloud.ready;await cloud.finalize(provaDoc().prova);ir('res');marcarSalvo('Conciliação concluída. Resultados salvos para os dois.');}else{await ponte.api('/api/v2/resultados',{prova:provaDoc().prova});const pd={...provaDoc(),finalizada:true,finalizada_em:Date.now()};await db.collection('provas').doc(P).set(pd);ir('res');marcarSalvo('Conciliação concluída. Resultados salvos.');}}catch(e){aviso(e.message);}
}
finish.onclick=concluir;$('#gerar-arquivos').onclick=()=>cloud?.active?exportarDrive():concluir();
// A lista oficial permanece fechada. Os controles antigos de criação não gravam temas.
abrirNovo=function(){aviso('O catálogo é oficial e não pode ser alterado nesta página. Escolha um tema existente ou marque que nenhum serve.');};
$('#novo-ok').onclick=()=>aviso('O catálogo oficial não pode ser alterado.');
$('#arq')?.closest('details')?.remove();
$('#dl-temas').classList.add('hide');
function mostrarConexao(info){
  $('#conexao-status').textContent=info.configurado?`Programa conectado · ${info.drive_conectado?'Pasta do Drive selecionada':'Drive ainda não conectado'} · Sol + Terra · Codex ${info.codex?'disponível':'não encontrado'} · OCR ${info.ocr?'disponível':'não instalado'}`:'Programa conectado. Clique em Conectar Drive para escolher a pasta compartilhada.';
  $('#top-info').textContent='Computador conectado';$('#conectar-drive-topo').textContent=info.drive_conectado?'Drive conectado':'Conectar Drive';
  $('#revisor-local').value=info.revisor||cloud?.actor?.name||'';$('#pasta-local').value=info.pasta||'';me=cloud?.actor?.name||info.revisor||me;
}
async function conectarDrive(){
  const b=$('#conectar-drive-topo');b.disabled=true;
  try{await ponte.connect();const nome=cloud?.actor?.name||$('#revisor-local').value||ponte.info.revisor;if(!nome){$('#ajuda').showModal();throw Error('Preencha seu nome em Como usar antes de escolher a pasta.');}
    marcarSalvo('Escolha a pasta compartilhada na janela do seu computador.');
    await ponte.api('/api/v3/drive',{revisor:nome});mostrarConexao(await ponte.connect());marcarSalvo('Drive conectado. Os arquivos serão guardados na pasta que você escolheu.');
  }catch(e){$('#conexao-status').textContent=e.message;marcarSalvo(e.message,true);if(!$('#ajuda').open)$('#ajuda').showModal();}finally{b.disabled=false;}
}
$('#conectar-drive-topo').onclick=conectarDrive;$('#conectar-drive-ajuda').onclick=conectarDrive;
async function exportarDrive(){
  const b=$('#gerar-arquivos');b.disabled=true;
  try{await cloud.pull();const data=await window.lerBaseCuradoria();const {incidence,csv}=await import('/core.mjs');const p=data.provas.find(p=>p.id===provaDoc().prova);if(!p?.finalizada)throw Error('Conclua a conciliação antes de exportar.');
    const cell=v=>'"'+String(v??'').replaceAll('"','""')+'"';
    const classificacoes=[['Questão','Principal','Secundário','Origem'],...p.questoes.map(q=>[q.numero,q.principal,q.secundario,q.origem])].map(r=>r.map(cell).join(';')).join('\r\n');
    await ponte.connect();await ponte.api('/api/v3/exportar',{prova:p.id,arquivos:{'classificacoes.csv':classificacoes,'incidencia_prova.csv':csv(incidence(data,[p],{recency:false})),'incidencia_geral.csv':csv(incidence(data,data.provas.filter(p=>p.finalizada),{includePartial:false}))}});
    marcarSalvo('Arquivos exportados para o Drive. Aguarde a sincronização do aplicativo Google Drive.');
  }catch(e){aviso(e.message);}finally{b.disabled=false;}
}
$('#como-usar').onclick=()=>$('#ajuda').showModal();$('#fechar-ajuda').onclick=()=>$('#ajuda').close();
$('#testar-conexao').onclick=async()=>{try{mostrarConexao(await ponte.connect());}catch(e){$('#conexao-status').textContent=e.message;}};
$('#configurar-local').onsubmit=async e=>{
  e.preventDefault();const b=e.target.querySelector('button[type=submit]');b.disabled=true;
  try{await ponte.api('/api/v2/configurar',{revisor:$('#revisor-local').value,pasta:$('#pasta-local').value});mostrarConexao(await ponte.connect());$('#conexao-status').textContent+=' · Configuração salva.';}catch(err){$('#conexao-status').textContent=err.message;}finally{b.disabled=false;}
};
$('#backup-navegador').onclick=async()=>{try{await baixar('curadoria-andamento-'+new Date().toISOString().slice(0,10)+'.json',JSON.stringify({schema:'curadoria-backup/v2',registros:await store.export()},null,2));}catch(e){aviso(e.message);}};
$('#atualizar-arquivos').onclick=async()=>{
  try{
    mostrarConexao(await ponte.connect());const r=await ponte.api('/api/v2/provas');
    let novas=0;for(const p of r.provas){if(!provas.some(x=>x.prova===p.prova)){await carregarProvaRemota(p.prova);novas++;}}
    marcarSalvo(novas+' curadoria(s) importada(s). As provas já existentes foram preservadas.');
  }catch(e){aviso(e.message);}
};
$('#importar-navegador').onclick=async()=>{
  try{await cloud.ready;if(!cloud.active)throw Error('Abra o site compartilhado no ChatGPT Sites para importar.');
    const dados={};for(const name of ['provas','questoes','textos','respostas','revisoes'])dados[name]=(await store.rawAll(name)).map(d=>d.data());
    let n=0;for(const p of dados.provas){if(provas.some(x=>x.prova===p.prova))continue;
      const de=nome=>dados[nome].filter(x=>x.prova===p.prova);const revisoes=de('revisoes');if(revisoes.some(r=>r.sincronizado===false))throw Error('Há decisões antigas ainda não confirmadas nos arquivos. Preserve o backup e conclua essa sincronização antes de importar.');
      await cloud.create({prova:{...p,ano:p.ano||null},questoes:de('questoes'),respostas:de('respostas'),revisoes,texto:de('textos').sort((a,b)=>a.parte-b.parte).map(x=>x.texto).join('')},true);n++;
    }marcarSalvo(n+' curadoria(s) anterior(es) importada(s) na base comum.');
  }catch(e){aviso(e.message);}
};
$('#f-banca').addEventListener('input',agendarRascunho);$('#f-ano').addEventListener('input',agendarRascunho);$('#qs-esperado').addEventListener('input',agendarRascunho);
(async()=>{
  try{
    await store.ready;db=store.db;if(cloud?.enabled)await cloud.ready;provas=(await store.all('provas')).map(d=>d.data());
    dl={async save({filename,data}){const url=URL.createObjectURL(new Blob([data],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);}};
    db.collection('provas').onSnapshot(s=>{provas=s.docs.map(d=>d.data()).sort((a,b)=>String(a.prova).localeCompare(String(b.prova)));atualizar();},e=>aviso(e.message));
    db.collection('respostas').onSnapshot(s=>{resp=new Map(s.docs.map(d=>[d.id,d.data()]));usoCache=null;atualizar();},e=>aviso(e.message));
    db.collection('revisoes').onSnapshot(s=>{revs=new Map(s.docs.map(d=>[d.id,d.data()]));usoCache=null;atualizar();},e=>aviso(e.message));
    marcarSalvo(cloud?.active?'Base comum conectada. Curadorias e decisões salvas ficam disponíveis para os dois.':'Salvamento local ativo.');
    await mostrarRascunho();
    const parametros=new URLSearchParams(location.search);
    if(parametros.has('ajuda'))$('#ajuda').showModal();
    if(location.hostname==='127.0.0.1'||ponte.hasToken){
      try{mostrarConexao(await ponte.connect());if(!ponte.info.configurado)$('#ajuda').showModal();else{const job=await ponte.api('/api/v2/job');if(job.estado==='executando'){aviso('Há uma classificação em andamento. Abra a curadoria correspondente para acompanhar.');}}}catch(e){$('#conexao-status').textContent=e.message;}
    }
    if(parametros.has('prova'))await abrirProva(chave(parametros.get('prova')),'res');
  }catch(e){marcarSalvo(e.message,true);aviso(e.message);}
})();

}

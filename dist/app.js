import {validate, selectProvas, totals, incidence, csv} from './core.mjs';

const $ = id => document.getElementById(id);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
const n = (v, digits = 0) => Number(v).toLocaleString('pt-BR', {maximumFractionDigits: digits});
const labels = {consenso:'Consenso', humana:'Decisão humana', divergencia:'Para desempate', pendente:'Falta classificação', descartada:'Descartada'};
const names = {visao:'Visão geral', incidencia:'Incidência de temas'};
const titles = {visao:'O que mais cai, com evidência.', provas:'Cada prova, um percurso rastreável.', incidencia:'Prioridades que vêm das provas.', auditoria:'Da classificação à decisão final.', fluxo:'Seu fluxo de curadoria, reunido.'};
const descriptions = {visao:'Acompanhe a curadoria das provas e transforme questões em prioridades.', provas:'Veja o par de modelos, a cobertura e as questões que ainda precisam de revisão.', incidencia:'Compare os temas por banca e ano, com os mesmos pesos do projeto.', auditoria:'Confira as sugestões independentes e a origem de cada classificação.', fluxo:'Extraia, classifique, revise e gere resultados usando os scripts do repositório.'};
let data = {schema:'curadoria-painel/v1', gerado_em:null, temas:{}, provas:[], avisos:[], pesos:{peso_principal:1,peso_secundario:.5,decaimento_anual:.85}};
let local = null, source = '', jobTimer = null, polling = false;
let state = {view:'visao', banca:'', ano:'', area:'', search:'', recency:true, includePartial:true, prova:'', status:''};

function notice(text, error = false) { $('notice').hidden = false; $('notice').textContent = text; $('notice').className = error ? 'error' : ''; }
function pill(s, text = labels[s]) { return `<span class="pill ${esc(s)}">${esc(text)}</span>`; }
function selected() { return selectProvas(data, {banca:state.banca, ano:state.ano}); }
function ranking() { return incidence(data, selected(), state); }
function options(values, current, first) { return `<option value="">${first}</option>` + values.map(v => `<option value="${esc(v)}" ${String(v) === String(current) ? 'selected' : ''}>${esc(v)}</option>`).join(''); }
function filters() {
  $('banca').innerHTML = options([...new Set(data.provas.map(p => p.banca))].sort(), state.banca, 'Todas as bancas');
  $('ano').innerHTML = options([...new Set(data.provas.map(p => p.ano).filter(Boolean))].sort((a,b)=>b-a), state.ano, 'Todos os anos');
}
function metrics() {
  const t = totals(selected());
  return `<section class="metrics" aria-label="Resumo da base">${[
    ['Provas na base', t.provas, `${n(t.total)} questões no recorte`, 'BASE'],
    ['Por consenso', t.consenso, 'Tema principal igual nas duas IAs', 'IAs'],
    ['Decisões humanas', t.humana, `${n(t.descartada)} descartadas`, 'REVISÃO'],
    ['Aguardando decisão', t.divergencia + t.pendente, `${n(t.divergencia)} divergências · ${n(t.pendente)} sem par completo`, 'PENDÊNCIAS']
  ].map(([label, count, detail, tag]) => `<article class="metric"><span class="metric-label">${label}</span><span class="tag">${tag}</span><strong>${n(count)}</strong><small>${detail}</small></article>`).join('')}</section>`;
}
function empty(title = 'Sua próxima evidência começa aqui.', body = 'Faça uma curadoria na tela principal. Os resultados salvos aparecem automaticamente neste painel.') {
  return `<div class="empty"><span class="empty-icon" aria-hidden="true">▤</span><h3>${title}</h3><p>${body}</p><a class="secondary" href="/">Fazer curadoria</a></div>`;
}
function validationCard() {
  return `<article class="card validation"><div class="card-head"><h2>Método validado</h2><span class="pill">Piloto de referência</span></div><div class="card-body"><div class="large">94,8<small>%</small></div><p><strong>de acerto quando as IAs concordaram</strong></p><p>73 consensos corretos em 77.<br>USP-SP 2027 · Opus + Sonnet<br>Gabarito: Guilherme · 100 questões.</p><p class="divider">Meta do método: ≥ 90%. Cada novo par de modelos precisa de seu próprio piloto.</p><a href="https://drive.google.com/file/d/16R0JyYQFRebPykEVlvU_QYmfKiNwNr3T/view?usp=drivesdk" target="_blank" rel="noopener">Consultar relatório original</a></div></article>`;
}
function chart() {
  const rows = ranking().slice(0, 7);
  return rows.length ? `<div class="card-body"><div class="chart">${rows.map(r => `<div><div class="bar-label"><span title="${esc(r.tema)}">${esc(r.tema)}</span><b>${n(r.pct,1)}%</b></div><meter min="0" max="${rows[0].pct || 1}" value="${r.pct}" aria-label="${esc(r.tema)}: ${n(r.pct,1)} por cento"></meter></div>`).join('')}</div><p class="chart-note">Participação na pontuação total do recorte. Questões sem decisão não pontuam.</p></div>` : empty();
}
function provaTable(limit) {
  const ps = selected().slice(0, limit || undefined);
  if (!ps.length) return empty('Nenhuma prova neste recorte.', 'Carregue uma exportação ou ajuste os filtros para ver o progresso da curadoria.');
  return `<div class="table-wrap"><table><thead><tr><th>PROVA</th><th>QUESTÕES</th><th>CONSENSO</th><th>HUMANA</th><th>SITUAÇÃO</th><th></th></tr></thead><tbody>${ps.map(p => {
    const t = totals([p]), pend = t.divergencia + t.pendente;
    return `<tr><td class="name-cell">${esc(p.id)}<small>${esc(p.modelos.join(' + '))}</small></td><td class="numeric">${n(t.total)}</td><td class="numeric">${n(t.consenso)}</td><td class="numeric">${n(t.humana)}<small>${t.descartada ? `${n(t.descartada)} descartadas` : ''}</small></td><td>${pill(pend ? 'pendente' : 'consenso', pend ? `${n(pend)} pendentes` : 'Concluída')}${t.conflitos ? `<small>${n(t.conflitos)} conflitos entre revisores</small>` : ''}</td><td><button class="table-button" data-audit="${esc(p.id)}">Conferir</button></td></tr>`;
  }).join('')}</tbody></table></div>`;
}
function steps() { return `<article class="card"><div class="card-head"><h2>Um processo, quatro etapas</h2><a class="text-link" href="#fluxo">Ver o fluxo</a></div><div class="step-strip">${[
  ['EXTRAÇÃO', 'Do PDF às questões', 'Confira a contagem e faça OCR quando necessário.'],
  ['CLASSIFICAÇÃO', 'Duas leituras independentes', 'Cada modelo recebe as questões em sua própria sessão.'],
  ['REVISÃO', 'A decisão é sua', 'Divergências seguem para o desempate humano.'],
  ['RESULTADOS', 'Incidência auditável', 'Tema principal, secundário e peso por recência.']
].map(([tag, title, body]) => `<div class="step"><span>${tag}</span><strong>${title}</strong><p>${body}</p></div>`).join('')}</div></article>`; }
function overview() {
  const salvas=selected().filter(p=>p.finalizada);
  return metrics() + `<div class="grid"><article class="card"><div class="card-head"><div><h2>Temas mais recorrentes</h2><p>O que se destaca nas provas selecionadas</p></div><a class="text-link" href="#incidencia">Explorar</a></div>${chart()}</article>${validationCard()}</div><article class="card"><div class="card-head"><h2>Resultados concluídos</h2><a class="text-link" href="/">Fazer curadoria</a></div><div class="card-body">${salvas.length?salvas.map(p=>`<p><a href="/?prova=${encodeURIComponent(p.id)}">${esc(p.id)}</a> · ${p.questoes.length} questões</p>`).join(''):'Os resultados aparecem aqui quando você conclui uma curadoria na tela principal.'}</div></article>`;
}
function incidenceView() {
  const rows = ranking(), t = totals(selected());
  return `${t.pendente + t.divergencia ? `<div class="info data-warning">Há ${n(t.pendente + t.divergencia)} questões pendentes no recorte. Elas ficam fora da pontuação. Provas parciais: ${state.includePartial ? 'incluídas com suas decisões disponíveis' : 'excluídas integralmente'}.</div>` : ''}<article class="card"><div class="card-head"><div><h2>Ranking de temas</h2><p>Principal: ${n(data.pesos.peso_principal,2)} · Secundário: ${n(data.pesos.peso_secundario,2)} · Decaimento anual: ${n(data.pesos.decaimento_anual,2)}</p></div><button class="secondary" id="csv" ${rows.length ? '' : 'disabled'}>Exportar CSV</button></div><div class="subfilters"><label>Área<select id="area">${options([...new Set(Object.values(data.temas).map(t=>t.area))].sort(),state.area,'Todas as áreas')}</select></label><label>Buscar tema<input type="search" id="search" placeholder="Nome ou código do tema" value="${esc(state.search)}"></label><label class="check"><input id="recency" type="checkbox" ${state.recency?'checked':''}>Ponderar por recência</label><label class="check"><input id="partial" type="checkbox" ${state.includePartial?'checked':''}>Incluir provas parciais</label></div>${rows.length ? `<div class="table-wrap"><table><thead><tr><th>TEMA</th><th>PRINCIPAL</th><th>SECUNDÁRIO</th><th>PONTUAÇÃO</th><th>% DO TOTAL</th><th>BANCAS</th></tr></thead><tbody>${rows.map(r=>`<tr><td class="name-cell">${esc(r.tema)}<small>${esc(r.code)} · ${esc(r.area)}</small></td><td>${n(r.principal)}</td><td>${n(r.secundario)}</td><td>${n(r.score,2)}</td><td>${n(r.pct,1)}%</td><td>${r.bancas}</td></tr>`).join('')}</tbody></table></div>` : empty('Sem temas para este recorte.', 'Importe os resultados ou ajuste os filtros. Somente questões finalizadas entram no ranking.')}<div class="card-tail">O percentual usa toda a pontuação do recorte de banca e ano; buscar um tema ou filtrar uma área não muda esse denominador. A recência usa a prova pontuada mais recente de cada banca dentro do recorte.</div></article>`;
}
function auditView() {
  const ps = selected(), p = ps.find(p=>p.id===state.prova) || ps[0]; if(p) state.prova=p.id;
  const qs = p?.questoes.filter(q=>!state.status || q.estado === state.status) || [];
  return `<div class="info">Este painel permite conferir decisões existentes. O desempate é feito por uma pessoa na página local original; o site de consulta não salva nem altera classificações.</div><article class="card"><div class="card-head"><h2>Histórico por questão</h2>${p?pill('neutral',p.modelos.join(' + ')):''}</div><div class="subfilters"><label>Prova<select id="audit-prova">${ps.map(p=>`<option ${state.prova===p.id?'selected':''} value="${esc(p.id)}">${esc(p.id)}</option>`).join('')}</select></label><label>Situação<select id="audit-status">${options(Object.keys(labels),state.status,'Todas as situações').replace(/>(consenso|humana|divergencia|pendente|descartada)</g,(_,key)=>'>'+labels[key]+'<')}</select></label></div>${qs.length ? `<div class="table-wrap"><table><thead><tr><th>QUESTÃO</th><th>${esc(p.modelos[0])}</th><th>${esc(p.modelos[1])}</th><th>DECISÃO FINAL</th><th>ORIGEM</th><th></th></tr></thead><tbody>${qs.map(q=>`<tr><td class="name-cell">${q.numero}${q.tem_imagem?'<small>Contém imagem</small>':''}</td><td>${esc(q.a)||'—'}</td><td>${esc(q.b)||'—'}</td><td>${esc(q.principal)||'—'}<small>${esc(data.temas[q.principal]?.tema)||''}</small></td><td>${pill(q.estado)}${q.conflito?'<small>Revisores discordaram</small>':''}</td><td><button class="table-button" data-question="${q.numero}">Detalhes</button></td></tr>`).join('')}</tbody></table></div>` : empty('Nenhuma questão para conferir.', 'Selecione uma prova e uma situação, ou importe uma exportação do repositório.')}</article>`;
}
function workflow() {
  return `${!local ? `<div class="info">Você está na versão hospedada de consulta. Para executar o fluxo com o Codex ou Claude Code do seu computador, abra o repositório e rode <code>python servidor.py</code>. Essa instalação usa o Drive para computador configurado por você.</div>` : `<div class="info">Painel local · Revisor: <strong>${esc(local.revisor)}</strong> · Par configurado: ${esc(local.modelos.map(m=>m.rotulo+' ('+m.modelo+')').join(' + '))}. Cada novo par exige piloto próprio. ${Object.entries(local.motores_disponiveis).filter(([,v])=>!v).map(([k])=>`Programa ${esc(k)} não encontrado no PATH.`).join(' ')}</div>`}
  <div class="grid"><article class="card"><div class="card-head"><h2>${local?'Executar uma etapa':'Como começar no computador'}</h2></div><div class="card-body">${local?`<form id="job-form" class="workflow-form"><label>Etapa<select name="acao" id="action"><option value="extrair">Extrair PDF</option><option value="classificar">Classificar com duas IAs</option><option value="desempate">Abrir desempate humano</option><option value="resultados">Gerar resultados</option><option value="piloto">Avaliar piloto</option></select></label><label>Identificador da prova<input type="text" name="prova" required placeholder="USP-SP_2027" pattern="[\w.-]+" list="provas-list"><datalist id="provas-list">${data.provas.map(p=>`<option value="${esc(p.id)}">`).join('')}</datalist></label><label class="full" id="pdf-field">Caminho completo do PDF<input type="text" name="pdf" placeholder="G:\Meu Drive\Banco de provas de residência\USP-SP\prova.pdf"></label><label id="count-field" hidden>Quantidade do caderno<input type="number" name="esperado" min="1" max="500" placeholder="100"></label><label id="reference-field" hidden>Revisor do gabarito<input name="gabarito" type="text" value="Guilherme"></label><label class="check full" id="existing-field" hidden><input type="checkbox" name="confirmar_existente">Conversei com o responsável e autorizo continuar classificações existentes.</label><p class="help full" id="action-help">Não sobrescreve provas já extraídas. Se houver aviso de extração, resolva antes de classificar. Para PDF escaneado, faça OCR pelo roteiro abaixo.</p><button class="primary" type="submit">Executar etapa</button></form>`:`<div class="help"><p>1. Instale as dependências do repositório:</p><p><code>pip install -r requirements.txt</code></p><p>2. Configure seu revisor, modelos e pasta sincronizada:</p><p><code>python configurar.py</code></p><p>3. Abra o painel com processamento:</p><p><code>python servidor.py</code></p><p>O painel local reúne os botões das etapas e abre a página original no desempate. O artefato do Claude continua independente.</p></div>`}</div></article><article class="card"><div class="card-head"><h2>Conexões e arquivos</h2></div><div class="card-body help"><p><strong>Drive no computador</strong><br>Os scripts usam a pasta compartilhada configurada no <code>config_local.json</code>. O Google Drive para computador faz a sincronização.</p><p><strong>Drive no site hospedado</strong><br>A conexão direta ainda não está implementada. Aqui, importe um JSON gerado pelos scripts; nada é enviado ao servidor pelo painel.</p><p><strong>Atualizar este painel</strong><br><code>python exportar_site.py --saida trabalho/painel-01.json</code><br>Use um nome novo a cada exportação. Depois, clique em Importar resultados.</p><p><strong>PDF escaneado</strong><br><code>ocrmypdf -l por entrada.pdf saida_ocr.pdf</code><br>Preserve o original e extraia o arquivo novo. OCR não está embutido neste painel.</p><a href="https://github.com/guipms200-debug/curadoria-incidencia" target="_blank" rel="noopener">Abrir repositório</a></div></article></div>${local?'<article class="card"><div class="card-head"><h2>Operação atual</h2><span id="job-state" class="pill neutral">Aguardando</span></div><div class="card-body"><pre class="job-log" id="job-log" aria-live="polite">Nenhuma operação iniciada.</pre></div></article>':''}`;
}
function render() {
  state.view = location.hash.slice(1) in names ? location.hash.slice(1) : 'visao';
  $('title').textContent = titles[state.view]; $('subtitle').textContent=descriptions[state.view]; $('crumb').textContent=names[state.view];
  document.querySelectorAll('[data-view]').forEach(a=>{const active=a.dataset.view===state.view;a.classList.toggle('active',active);active?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current');});
  $('filters').hidden=state.view==='fluxo';
  $('source').textContent = data.gerado_em ? `${source?'Cópia importada: '+source:'Base compartilhada da curadoria'} · ${data.provas.length} provas` : 'Nenhuma base de provas carregada · Comece na tela Fazer curadoria';
  $('content').innerHTML = ({visao:overview,provas:()=>metrics()+`<article class="card"><div class="card-head"><h2>Base de provas</h2><span class="pill neutral">${selected().length} provas</span></div>${provaTable()}</article>`,incidencia:incidenceView,auditoria:auditView,fluxo:workflow})[state.view]();
  if(state.view==='fluxo'&&local) pollJob();
}
function download(text, filename, type) { const url=URL.createObjectURL(new Blob([text],{type}));const a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000); }
function showQuestion(num) {
  const p=data.provas.find(p=>p.id===state.prova), q=p?.questoes.find(q=>q.numero===num); if(!q)return;
  $('detail-content').innerHTML=`<p class="eyebrow">${esc(p.id)} · AUDITORIA</p><h2>Questão ${num}</h2><p>${pill(q.estado)} ${q.conflito?pill('pendente','Conflito entre revisores'):''}</p><pre>${esc(q.texto)||'Texto não incluído nesta exportação. Use --incluir-textos para incluir os enunciados.'}</pre><div class="comparison"><div><small>${esc(p.modelos[0])}</small>${esc(q.a)||'Sem resposta'}</div><div><small>${esc(p.modelos[1])}</small>${esc(q.b)||'Sem resposta'}</div></div><p class="help"><strong>Final:</strong> ${esc(q.principal)||'—'} ${esc(data.temas[q.principal]?.tema)||''}<br><strong>Secundário:</strong> ${esc(q.secundario)||'—'}<br><strong>Origem:</strong> ${esc(q.origem)}${q.consenso_acertou?'<br><strong>Consenso conferido:</strong> '+esc(q.consenso_acertou):''}</p>`;
  $('detail').showModal();
}
async function loadLocal() {
  const r=await fetch('/api/data',{cache:'no-store'});const body=await r.json();if(!r.ok)throw Error(body.erro||'Falha ao ler a base.');data=validate(body);source='';filters();render();
  if(data.avisos?.length)notice(data.avisos.join(' '),true);
}
async function pollJob() {
  if(!local||polling)return;polling=true;
  try{const r=await fetch('/api/job',{cache:'no-store'});if(!r.ok)throw Error('Não foi possível consultar a operação.');const j=await r.json();if($('job-log')){$('job-log').textContent=j.log||'Nenhuma operação iniciada.';$('job-state').textContent=j.estado;}
    if(jobTimer&&j.estado!=='executando'){clearInterval(jobTimer);jobTimer=null;notice(j.estado==='concluido'?'Etapa concluída. Confira o relatório e a base atualizada.':'A etapa falhou. Confira o log antes de continuar.',j.estado!=='concluido');await loadLocal();}
  }catch(e){notice(e.message,true);if(jobTimer){clearInterval(jobTimer);jobTimer=null;}}finally{polling=false;}
}
function actionFields() {
  const a=$('action').value;for(const [id,enabled]of [['pdf-field',a==='extrair'],['count-field',a==='classificar'],['existing-field',a==='classificar'],['reference-field',a==='piloto']])$(id).hidden=!enabled;
  $('action-help').textContent={extrair:'Não sobrescreve provas já extraídas. Confira a contagem antes de classificar. PDFs escaneados precisam de OCR externo.',classificar:'Confirme a quantidade do caderno. Se a extração estiver incompleta, o processamento será bloqueado. Cada IA é chamada em sua própria sessão.',desempate:'Abre a página original para você decidir. Use 1 e 2, busca de tema e Enter. Clique em Terminei quando concluir. Não use esta etapa durante o piloto.',resultados:'Gera os CSVs usando decisões existentes; pendências ficam fora da incidência.',piloto:'Compara o par configurado com o gabarito completo do revisor. Não abre desempate nem altera decisões.'}[a];
}
window.addEventListener('hashchange',render);
$('import').onclick=()=>$('file').click();
$('file').onchange=async()=>{const f=$('file').files[0];if(!f)return;try{if(f.size>30*1024*1024)throw Error('O arquivo excede o limite de 30 MB.');const d=validate(JSON.parse(await f.text()));data=d;source=f.name;state.banca='';state.ano='';state.prova='';filters();render();notice('Cópia carregada neste navegador. Importe novamente quando os resultados mudarem.');}catch(e){notice(e.message,true);}finally{$('file').value='';}};
$('banca').onchange=e=>{state.banca=e.target.value;state.prova='';render();};$('ano').onchange=e=>{state.ano=e.target.value;state.prova='';render();};$('reset').onclick=()=>{Object.assign(state,{banca:'',ano:'',area:'',search:'',prova:'',status:''});filters();render();};
$('refresh').onclick=async()=>{try{if(window.CuradoriaCloud?.enabled){await window.CuradoriaCloud.ready;await window.CuradoriaCloud.pull();data=validate(await window.lerBaseCuradoria());source='';filters();render();notice('Base compartilhada atualizada.');}else{data=validate(await window.lerBaseCuradoria());filters();render();}}catch(e){notice(e.message,true);}};
$('content').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-import'))$('file').click();if(b.dataset.audit){state.prova=b.dataset.audit;state.status='';location.hash='auditoria';if(state.view==='auditoria')render();}if(b.dataset.question)showQuestion(Number(b.dataset.question));if(b.id==='csv')download(csv(ranking()),'incidencia-recorte.csv','text/csv;charset=utf-8');});
$('content').addEventListener('change',e=>{const id=e.target.id;if(id==='action')return actionFields();if(id==='area')state.area=e.target.value;else if(id==='search')state.search=e.target.value;else if(id==='recency')state.recency=e.target.checked;else if(id==='partial')state.includePartial=e.target.checked;else if(id==='audit-prova')state.prova=e.target.value;else if(id==='audit-status')state.status=e.target.value;else return;render();});
$('content').addEventListener('submit',async e=>{if(e.target.id!=='job-form')return;e.preventDefault();const form=e.target,button=form.querySelector('button[type=submit]');button.disabled=true;try{const f=new FormData(form);const payload=Object.fromEntries(f);payload.esperado=f.get('esperado')?Number(f.get('esperado')):null;payload.confirmar_existente=f.has('confirmar_existente');const r=await fetch('/api/job',{method:'POST',headers:{'Content-Type':'application/json','X-Curadoria-Token':local.token},body:JSON.stringify(payload)});const result=await r.json();if(!r.ok)throw Error(result.erro||'Falha ao iniciar.');notice('Etapa iniciada. Acompanhe o log abaixo.');if(!jobTimer)jobTimer=setInterval(pollJob,2000);await pollJob();}catch(err){notice(err.message,true);}finally{if(button.isConnected)button.disabled=false;}});
filters();render();
try{data=validate(await window.lerBaseCuradoria());filters();render();}catch(e){notice(e.message,true);}
addEventListener('curadoria-salvou',async()=>{try{data=validate(await window.lerBaseCuradoria());filters();render();}catch(e){notice(e.message,true);}});
if(location.hostname==='127.0.0.1'){
  try{const r=await fetch('/api/session',{cache:'no-store'});if(r.ok){local=await r.json();$('mode').textContent='Processamento local';$('refresh').hidden=false;await loadLocal();const j=await(await fetch('/api/job')).json();if(j.estado==='executando'&&!jobTimer)jobTimer=setInterval(pollJob,2000);}}catch(e){notice('O painel local não respondeu. '+e.message,true);}
}

addEventListener('curadoria-base',e=>{$('mode').textContent=e.detail.error?'Sincronização pendente':'Base compartilhada';if(e.detail.error)notice(e.detail.text,true);});

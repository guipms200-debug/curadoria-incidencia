/* Adaptação do fluxo original: armazenamento persistente, Codex local e conciliação. */
const store = window.CuradoriaStore, ponte = window.CuradoriaBridge;
let rascunhoTimer = null, timerModelos = null, lendoModelos = false;
const marcarSalvo = (msg, erro=false) => {$('#save-status').textContent=msg;$('#save-status').classList.toggle('erro',erro);};
const agoraLegivel=()=>new Date().toLocaleTimeString('pt-BR');
addEventListener('curadoria-salvou',()=>marcarSalvo('Salvo neste navegador às '+agoraLegivel()+'.'));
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
  me=ponte.info.revisor;
  const pd=provaDoc();if(!pd||!questoes.length)throw Error('Confirme as questões primeiro.');
  const arquivo=(await db.collection('originais').doc(pd.pdf_id||'').get())?.data()?.arquivo;
  if(arquivo)await ponte.api('/api/v2/pdf?prova='+encodeURIComponent(pd.prova),arquivo,true);
  const tx=await db.collection('textos').where('prova','==',pd.prova).get();
  await ponte.api('/api/v2/preparar',{prova:pd.prova,banca:pd.banca,ano:pd.ano,esperado:pd.esperado||pd.total,questoes:questoes.map(q=>({numero:q.numero,texto:q.texto,tem_imagem:!!q.tem_imagem})),texto:tx.docs.map(d=>d.data()).sort((a,b)=>a.parte-b.parte).map(d=>d.texto).join('')});
  marcarSalvo('PDF e questões confirmadas salvos no computador.');
}
async function carregarProvaRemota(nome){
  const d=await ponte.api('/api/v2/prova?prova='+encodeURIComponent(nome));
  const k=chave(nome),anterior=provas.find(p=>p.prova===nome);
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
    if(job.prova&&provaDoc()?.prova===job.prova)await carregarProvaRemota(job.prova);
    $('#log-modelos').classList.remove('hide');$('#log-modelos').textContent=job.log||'Iniciando sessões independentes do Sol e do Terra…';
    if(job.estado!=='executando'){
      clearInterval(timerModelos);timerModelos=null;rodando=null;renderClass();renderRota();
      if(job.estado==='falhou')aviso('A classificação parou. Confira o log. As respostas já obtidas estão salvas; continuar envia só o que falta.');
      else if(job.estado==='concluido')marcarSalvo('Classificações salvas no computador e no navegador. Agora faça a conciliação.');
    }else{rodando={abort:()=>{}};renderClass();}
  }catch(e){clearInterval(timerModelos);timerModelos=null;rodando=null;renderClass();aviso('Conexão interrompida: '+e.message+' Reabra o programa local e verifique a operação antes de continuar.');}
  finally{lendoModelos=false;}
}
$('#cl-ir').onclick=async()=>{
  try{
    await prepararNoComputador();const pd=provaDoc();
    await ponte.api('/api/v2/classificar',{prova:pd.prova,esperado:pd.esperado||pd.total,confirmar_existente:$('#confirmar-existente').checked});
    rodando={abort:()=>{}};renderClass();aviso('');timerModelos=setInterval(conferirModelos,2500);await conferirModelos();
  }catch(e){aviso(e.message);}
};
$('#cl-parar').onclick=async()=>{try{await ponte.api('/api/v2/parar',{prova:provaDoc().prova});await conferirModelos();}catch(e){aviso(e.message);}};
$('#cl-desempate').onclick=()=>{if(!progresso().classOk){aviso('Espere as duas classificações terminarem.');return;}ir('rev');};
const renderClassOriginal=renderClass;
renderClass=function(){renderClassOriginal();$('#cl-ir').textContent=rodando?'Classificando…':progresso().ca||progresso().cb?'Continuar com Sol e Terra':'Classificar com Sol e Terra';};
const abrirProvaOriginal=abrirProva;
abrirProva=async function(k,etapaInicial){
  try{const p=provas.find(p=>chave(p.prova)===k);if(p?.remota&&ponte.info)await carregarProvaRemota(p.prova);abrirProvaOriginal(k,etapaInicial);}catch(e){aviso(e.message);}
};
renderLista=function(){
  $('#provas-lista').innerHTML=provas.length?provas.map(p=>`<div class="pv"><div><b>${esc(p.prova)}</b><div class="mini"><span>${p.total} questões</span><span>${esc(p.modelos?.a||'')}${p.modelos?.b?' + '+esc(p.modelos.b):''}</span><span class="${p.finalizada?'ok':''}">${p.finalizada?'Concluída':'Andamento salvo'}</span></div></div><button class="pri" data-abrir="${esc(chave(p.prova))}">${p.finalizada?'Ver resultado':'Continuar'}</button></div>`).join(''):'<p class="mute">Nenhuma curadoria salva. Comece escolhendo um PDF.</p>';
};
async function salvarDecisao(q,corpo){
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
  try{await ponte.api('/api/v2/resultados',{prova:provaDoc().prova});const pd={...provaDoc(),finalizada:true,finalizada_em:Date.now()};await db.collection('provas').doc(P).set(pd);ir('res');marcarSalvo('Conciliação concluída. Resultados salvos.');}catch(e){aviso(e.message);}
}
finish.onclick=concluir;$('#gerar-arquivos').onclick=concluir;
// A lista oficial permanece fechada. Os controles antigos de criação não gravam temas.
abrirNovo=function(){aviso('O catálogo é oficial e não pode ser alterado nesta página. Escolha um tema existente ou marque que nenhum serve.');};
$('#novo-ok').onclick=()=>aviso('O catálogo oficial não pode ser alterado.');
$('#arq')?.closest('details')?.remove();
$('#dl-temas').classList.add('hide');
function mostrarConexao(info){
  $('#conexao-status').textContent=info.configurado?`Conectado · ${info.revisor} · ${info.pasta} · Sol + Terra · Codex ${info.codex?'disponível':'não encontrado'} · OCR ${info.ocr?'disponível':'não instalado'}`:'Conectado. Preencha seu nome e a pasta para começar.';
  $('#top-info').textContent='Computador conectado';
  $('#revisor-local').value=info.revisor||'';$('#pasta-local').value=info.pasta||'';me=info.revisor||me;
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
    for(const p of r.provas){if(!provas.some(x=>x.prova===p.prova))await db.collection('provas').doc(chave(p.prova)).set({...p,remota:true,modelos:{a:p.modelos?.[0]||'Sol',b:p.modelos?.[1]||'Terra'}});}
    marcarSalvo('Lista de curadorias atualizada a partir do computador. Abra uma para carregar seus dados.');
  }catch(e){aviso(e.message);}
};
$('#f-banca').addEventListener('input',agendarRascunho);$('#f-ano').addEventListener('input',agendarRascunho);$('#qs-esperado').addEventListener('input',agendarRascunho);
(async()=>{
  try{
    await store.ready;db=store.db;provas=(await store.all('provas')).map(d=>d.data());
    dl={async save({filename,data}){const url=URL.createObjectURL(new Blob([data],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);}};
    db.collection('provas').onSnapshot(s=>{provas=s.docs.map(d=>d.data()).sort((a,b)=>String(a.prova).localeCompare(String(b.prova)));atualizar();},e=>aviso(e.message));
    db.collection('respostas').onSnapshot(s=>{resp=new Map(s.docs.map(d=>[d.id,d.data()]));usoCache=null;atualizar();},e=>aviso(e.message));
    db.collection('revisoes').onSnapshot(s=>{revs=new Map(s.docs.map(d=>[d.id,d.data()]));usoCache=null;atualizar();},e=>aviso(e.message));
    marcarSalvo('Salvamento automático ativo neste navegador. Conecte o programa local para usar Sol e Terra e salvar nos arquivos.');
    await mostrarRascunho();
    const parametros=new URLSearchParams(location.search);
    if(parametros.has('ajuda'))$('#ajuda').showModal();
    if(location.hostname==='127.0.0.1'||ponte.hasToken){
      try{mostrarConexao(await ponte.connect());if(!ponte.info.configurado)$('#ajuda').showModal();else{const job=await ponte.api('/api/v2/job');if(job.estado==='executando'){aviso('Há uma classificação em andamento. Abra a curadoria correspondente para acompanhar.');}}}catch(e){$('#conexao-status').textContent=e.message;}
    }
    if(parametros.has('prova'))await abrirProva(chave(parametros.get('prova')),'res');
  }catch(e){marcarSalvo(e.message,true);aviso(e.message);}
})();

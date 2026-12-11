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

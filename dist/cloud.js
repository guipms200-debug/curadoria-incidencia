/* Sincronização da base única. PDFs e rascunhos privados continuam no dispositivo/Drive. */
(() => {
  const store=window.CuradoriaStore;
  const enabled=location.protocol==='https:'||new URLSearchParams(location.search).has('shared');
  let actor=null,active=false,seq=0,pulling=false,poll=null,claims=[],lastError='';
  const localTokens=new Map();
  const status=(text,error=false)=>{dispatchEvent(new CustomEvent('curadoria-base',{detail:{text,error,actor}}));};
  async function api(path,body){
    const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),20000);
    try{
      const r=await fetch('/api/shared/'+path,{method:body===undefined?'GET':'POST',headers:body===undefined?{}:{'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body),credentials:'same-origin',cache:'no-store',signal:controller.signal});
      let d;try{d=await r.json();}catch{throw Error('A base compartilhada não respondeu. Atualize o site.');}
      if(!r.ok||d.ok!==true){const e=Error(d.erro||'Não foi possível acessar a base compartilhada.');e.status=r.status;e.current=d.current;throw e;}
      return d;
    }catch(e){if(e.name==='AbortError')throw Error('A gravação demorou a responder. Atualize a base antes de tentar novamente.');throw e;}finally{clearTimeout(timeout);}
  }
  async function apply(documents){for(const d of documents)await store.applyDocument(d);}
  async function pull(){
    if(!active||pulling)return;pulling=true;
    try{
      let more;do{const d=await api('changes?after='+seq);await apply(d.documents);seq=d.seq;more=d.more;}while(more);
      claims=(await api('claims')).claims;lastError='';status('Base compartilhada atualizada.');
    }catch(e){lastError=e.message;status('Sem sincronização: '+e.message,true);throw e;}finally{pulling=false;}
  }
  const ready=(async()=>{
    await store.ready;if(!enabled)return false;store.setSharedMode(true);
    const session=await api('session');actor=session.actor;
    let cursor='',watermark=null;
    do{const r=await api('snapshot?cursor='+encodeURIComponent(cursor)+(watermark===null?'':'&seq='+watermark));if(watermark===null)watermark=r.seq;await apply(r.documents);cursor=r.cursor;}while(cursor);
    seq=watermark;active=true;await pull();poll=setInterval(()=>{if(!document.hidden)pull().catch(()=>{});},7000);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)pull().catch(()=>{});});return true;
  })();
  ready.catch(e=>{lastError=e.message;status(e.message,true);});
  async function create(payload,importing=false){
    if(!active)throw Error('A base compartilhada precisa estar conectada.');
    const result=await api(importing?'import':'create',{...payload,op_id:crypto.randomUUID()});await store.applyDocument(result.prova);await pull();return result;
  }
  function token(prova){if(!localTokens.has(prova)){let value=sessionStorage.getItem('curadoria-claim-'+prova);if(!value){value=crypto.randomUUID();sessionStorage.setItem('curadoria-claim-'+prova,value);}localTokens.set(prova,value);}return localTokens.get(prova);}
  async function claim(prova){const r=await api('claim',{prova,token:token(prova)});await pull();return r;}
  async function publish(prova,respostas){if(!active)return;await api('classifications',{prova,token:token(prova),respostas,op_id:crypto.randomUUID()});await pull();}
  async function release(prova){try{await api('release',{prova,token:token(prova)});localTokens.delete(prova);sessionStorage.removeItem('curadoria-claim-'+prova);await pull();}catch(e){status(e.message,true);}}
  async function decision(q,value,version){
    const r=await api('decision',{prova:q.prova,numero:q.numero,principal:value.principal,secundario:value.secundario||null,descartar:!!value.descartar,expected_version:version,op_id:value.request_id});
    await store.applyDocument(r.document);await pull();return r.document;
  }
  async function finalize(prova){const version=await store.version('provas',String(prova).replace(/#/g,'~').replace(/[^A-Za-z0-9_\-.~:@+]/g,'_'));const r=await api('finalize',{prova,expected_version:version,op_id:crypto.randomUUID()});await store.applyDocument(r.document);await pull();return r.document;}
  window.CuradoriaCloud={ready,enabled,get active(){return active;},get actor(){return actor;},get error(){return lastError;},get claims(){return claims;},hasClaim(prova){return localTokens.has(prova)||!!sessionStorage.getItem('curadoria-claim-'+prova);},api,pull,create,claim,publish,release,decision,finalize};
})();

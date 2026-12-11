/* Armazenamento persistente do fluxo e ligação restrita ao programa local. */
(() => {
  const listeners = new Set();
  const ready = new Promise((resolve, reject) => {
    const req = indexedDB.open('curadoria-fluxo-v2', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('registros', {keyPath:'key'});
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(Error('O navegador não permitiu salvar. Habilite armazenamento para este site.'));
  });
  async function transaction(mode, action) {
    const db = await ready;
    return new Promise((resolve, reject) => {
      const tx = db.transaction('registros', mode); let value;
      action(tx.objectStore('registros'), v => value = v);
      tx.oncomplete = () => resolve(value);
      tx.onerror = tx.onabort = () => reject(tx.error || Error('Não foi possível salvar no navegador.'));
    });
  }
  async function rawAll(name) {
    return transaction('readonly', (s, done) => {
      const req = s.getAll(IDBKeyRange.bound(name+'/', name+'/\uffff'));
      req.onsuccess = () => done(req.result.map(r=>({id:r.id,version:r.version||0,data:()=>r.value})));
    });
  }
  let sharedMode=false;
  const versions=new Map();
  const sharedNames=new Set(['provas','questoes','respostas','revisoes','textos']);
  async function all(name){return rawAll(sharedMode&&sharedNames.has(name)?'shared/'+name:name);}
  async function notify(name){for(const l of listeners)if(l.name===name)queueMicrotask(()=>l.run());dispatchEvent(new CustomEvent('curadoria-salvou',{detail:{collection:name,shared:sharedMode&&sharedNames.has(name)}}));}
  async function applyDocument(d){
    if(!sharedNames.has(d.collection))return;
    const current=await transaction('readonly',(s,done)=>{const req=s.get('shared/'+d.collection+'/'+d.id);req.onsuccess=()=>done(req.result);});
    versions.set(d.collection+'/'+d.id,Math.max(current?.version||0,d.version));
    if(current&&current.version>=d.version)return;
    await transaction('readwrite',s=>s.put({key:'shared/'+d.collection+'/'+d.id,id:d.id,value:d.value,version:d.version}));
    await notify(d.collection);
  }
  async function put(name,id,value) {
    if(sharedMode&&sharedNames.has(name))throw Error('Esta gravação precisa ser confirmada na base compartilhada.');
    if (!['provas','questoes','respostas','revisoes','textos','rascunhos','originais','preferencias','historico'].includes(name)) throw Error('O catálogo oficial não pode ser alterado.');
    await transaction('readwrite',(s)=>{
      if(name==='revisoes')s.put({key:`historico/${id}~${Date.now()}~${crypto.randomUUID()}`,id,value});
      s.put({key:`${name}/${id}`,id,value});
    });
    await notify(name);
  }
  function collection(name, filter=null) {
    const read = async()=>({docs:(await all(name)).filter(d=>!filter||d.data()[filter[0]]===filter[1]),metadata:{fromCache:false}});
    return {
      doc(id){return {set:value=>put(name,id,value),get:async()=>{const docs=await all(name);return docs.find(d=>d.id===id);}};},
      where(field,op,value){if(op!=='==')throw Error('Filtro inválido.');return collection(name,[field,value]);},
      get:read,
      onSnapshot(next,error){let active=true;const l={name,run:async()=>{try{const snap=await read();if(active)next(snap);}catch(e){if(active)error?.(e);}}};listeners.add(l);l.run();return()=>{active=false;listeners.delete(l);};}
    };
  }
  const base='http://127.0.0.1:8766';
  let token=sessionStorage.getItem('curadoria-ponte-token')||'';
  const fragment=new URLSearchParams(location.hash.slice(1));
  if(fragment.has('conectar')){token=fragment.get('conectar');sessionStorage.setItem('curadoria-ponte-token',token);history.replaceState(null,'',location.pathname);}
  let info=null;
  function origin(){return location.hostname==='127.0.0.1'?location.origin:base;}
  async function api(path, body, raw=false) {
    if(!token)throw Error('Abra o programa local para conectar Sol e Terra. Veja Como usar.');
    const ctrl=new AbortController();const timer=setTimeout(()=>ctrl.abort(),path.includes('/ocr')?150000:path.includes('/drive')?240000:20000);
    try{
      const r=await fetch(origin()+path,{method:body===undefined?'GET':'POST',headers:{'X-Curadoria-Token':token,...(body===undefined?{}:{'Content-Type':raw?'application/octet-stream':'application/json'})},body:body===undefined?undefined:raw?body:JSON.stringify(body),signal:ctrl.signal,cache:'no-store'});
      const d=await r.json();if(!r.ok)throw Error(d.erro||'Falha na comunicação com o computador.');return d;
    }catch(e){if(e instanceof TypeError)throw Error('Não consegui acessar o programa local. Abra INICIAR-PAINEL.cmd e permita acesso à rede local se o navegador perguntar.');if(e.name==='AbortError')throw Error('O computador demorou a responder. Confira a janela do programa local.');throw e;}finally{clearTimeout(timer);}
  }
  async function connect(){
    if(location.hostname==='127.0.0.1'){const r=await fetch('/api/bootstrap',{cache:'no-store'});if(r.ok){token=(await r.json()).token;sessionStorage.setItem('curadoria-ponte-token',token);}}
    info=await api('/api/v2/session');dispatchEvent(new CustomEvent('curadoria-conexao',{detail:info}));return info;
  }
  const facade={collection};
  window.CuradoriaStore={ready,db:facade,all,put,rawAll,applyDocument,versionSync(name,id){return versions.get(name+'/'+id)||0;},setSharedMode(v){sharedMode=!!v;},async version(name,id){return (await all(name)).find(r=>r.id===id)?.version||0;},async export(){const records=await transaction('readonly',(s,done)=>{const r=s.getAll();r.onsuccess=()=>done(r.result);});return records.filter(r=>r.key.split('/')[0]!=='originais');}};
  window.CuradoriaBridge={api,connect,get info(){return info;},get hasToken(){return !!token;},setToken(value){token=value.trim();sessionStorage.setItem('curadoria-ponte-token',token);}};
})();

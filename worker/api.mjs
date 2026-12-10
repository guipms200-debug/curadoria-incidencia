/* Base comum. Identidade é fornecida pela hospedagem; decisões vêm de cliques humanos. */
const HEADERS={'Content-Type':'application/json; charset=utf-8','Cache-Control':'private, no-store','Vary':'Cookie','X-Content-Type-Options':'nosniff'};
const reply=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:HEADERS});
class ApiError extends Error {constructor(message,status=400,extra={}){super(message);this.status=status;this.extra=extra;}}
const fail=(message,status=400,extra)=>{throw new ApiError(message,status,extra);};
const plain=o=>o&&typeof o==='object'&&!Array.isArray(o);
const keyOf=s=>String(s).replace(/#/g,'~').replace(/[^A-Za-z0-9_\-.~:@+]/g,'_');
const qkey=(prova,n)=>keyOf(prova+'#'+String(n).padStart(3,'0'));
const validName=s=>typeof s==='string'&&/^[\w-][\w.-]{0,119}$/.test(s);
const opOf=d=>{if(typeof d.op_id!=='string'||!/^[-\w]{8,100}$/.test(d.op_id))fail('Identificador de gravação inválido.');return d.op_id;};
const expectedOf=d=>{if(!Number.isInteger(d.expected_version)||d.expected_version<0)fail('Versão de edição inválida.');return d.expected_version;};
async function fingerprint(v){const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(v)));return [...new Uint8Array(hash)].map(b=>b.toString(16).padStart(2,'0')).join('');}
function identity(request,env){
  const id=request.headers.get('oai-authenticated-user-id'),email=request.headers.get('oai-authenticated-user-email')?.trim().toLowerCase();
  if(!id||!email)fail('Entre no site com sua conta ChatGPT.',401);
  let allowed=[];try{allowed=JSON.parse(env.MEMBER_EMAILS||'[]');}catch{}
  if(!allowed.map(s=>String(s).toLowerCase()).includes(email))fail('Sua conta não tem acesso à base desta curadoria.',403);
  let name=request.headers.get('oai-authenticated-user-full-name')||email.split('@')[0];
  if(request.headers.get('oai-authenticated-user-full-name-encoding')==='percent-encoded-utf-8'){try{name=decodeURIComponent(name);}catch{}}
  return {id,email,name:name.slice(0,100)};
}
async function body(request){
  if(Number(request.headers.get('Content-Length')||0)>2_000_000)fail('O envio excede 2 MB.',413);
  const raw=await request.text();if(raw.length>2_000_000)fail('O envio excede 2 MB.',413);
  let d;try{d=JSON.parse(raw);}catch{fail('Pedido JSON inválido.');}if(!plain(d))fail('Pedido inválido.');return d;
}
const doc=async(db,key)=>db.prepare('SELECT * FROM documents WHERE key=?1').bind(key).first();
const watermark=async db=>(await db.prepare('SELECT COALESCE(MAX(seq),0) AS seq FROM events').first()).seq;
const asDoc=r=>({key:r.key,collection:r.collection,id:r.id,prova:r.prova,value:JSON.parse(r.value),version:r.version,actor_name:r.actor_name});
function entry(collection,id,prova,value){return {key:collection+'/'+id,collection,id,prova,value};}
async function replay(db,op,key,actor,fp){
  const r=await db.prepare('SELECT * FROM events WHERE op_id=?1 AND record_key=?2').bind(op,key).first();
  if(!r)return null;
  if(r.actor_id!==actor.id||r.fingerprint!==fp)fail('Este identificador já pertence a outra gravação.',409);
  return {key:r.record_key,collection:r.collection,id:r.id,prova:r.prova,value:JSON.parse(r.value),version:r.version,actor_name:r.actor_name};
}
const auditSql=`INSERT OR IGNORE INTO events(record_key,collection,id,prova,value,version,actor_id,actor_name,em,op_id,fingerprint) SELECT key,collection,id,prova,value,version,actor_id,actor_name,updated_at,last_op,?2 FROM documents WHERE last_op=?1`;
async function insertMany(db,items,actor,op,fp){
  const now=Date.now(),rows=items.map(x=>({...x,value:JSON.stringify(x.value)}));
  const sql=`INSERT INTO documents(key,collection,id,prova,value,version,updated_at,actor_id,actor_name,last_op) SELECT json_extract(j.value,'$.key'),json_extract(j.value,'$.collection'),json_extract(j.value,'$.id'),json_extract(j.value,'$.prova'),json_extract(j.value,'$.value'),1,?2,?3,?4,?5 FROM json_each(?1) AS j`;
  await db.batch([db.prepare(sql).bind(JSON.stringify(rows),now,actor.id,actor.name,op),db.prepare(auditSql).bind(op,fp)]);
}
async function compareAndSwap(db,item,expected,actor,op,fp,guardSeq=null,extra=[]){
  const prior=await replay(db,op,item.key,actor,fp);if(prior)return prior;
  const now=Date.now();
  const query=expected===0
    ? `INSERT INTO documents(key,collection,id,prova,value,version,updated_at,actor_id,actor_name,last_op) VALUES(?1,?2,?3,?4,?5,1,?6,?7,?8,?9) ON CONFLICT(key) DO NOTHING RETURNING *`
    : `UPDATE documents SET value=?5,version=version+1,updated_at=?6,actor_id=?7,actor_name=?8,last_op=?9 WHERE key=?1 AND collection=?2 AND id=?3 AND prova=?4 AND version=?10 ${guardSeq===null?'':'AND (SELECT COALESCE(MAX(seq),0) FROM events)=?11'} RETURNING *`;
  const values=[item.key,item.collection,item.id,item.prova,JSON.stringify(item.value),now,actor.id,actor.name,op];if(expected!==0){values.push(expected);if(guardSeq!==null)values.push(guardSeq);}
  const out=await db.batch([db.prepare(query).bind(...values),...extra.map(f=>f(op,now)),db.prepare(auditSql).bind(op,fp)]);
  const r=out[0].results?.[0];if(!r)fail('Outra pessoa alterou este registro. Atualize e confira a decisão antes de salvar novamente.',409,{current:await doc(db,item.key).then(r=>r?asDoc(r):null)});
  return asDoc(r);
}
function validateProof(d,catalog){
  const p=d.prova,qs=d.questoes;
  if(!plain(p)||!validName(p.prova)||typeof p.banca!=='string'||!p.banca.trim()||p.banca.length>100||!Array.isArray(qs))fail('Dados da prova inválidos.');
  const n=p.esperado||p.total;if(!Number.isInteger(n)||n<1||n>500||qs.length!==n)fail('A quantidade de questões não confere.');
  if(p.ano!==null&&(!Number.isInteger(p.ano)||p.ano<1900||p.ano>2200))fail('Ano inválido.');
  const nums=new Set();for(const q of qs){if(!plain(q)||!Number.isInteger(q.numero)||q.numero<1||q.numero>n||nums.has(q.numero)||typeof q.texto!=='string'||!q.texto.trim()||q.texto.length>100000)fail('Questões incompletas, repetidas ou inválidas.');nums.add(q.numero);}
  const models=p.modelos||{a:'Sol',b:'Terra'};if(!plain(models)||!['a','b'].every(m=>typeof models[m]==='string'&&models[m].length<80)||models.a===models.b)fail('O par de modelos é inválido.');
  if(d.texto!==undefined&&(typeof d.texto!=='string'||d.texto.length>1_000_000))fail('Texto da prova muito grande.');
  return {p,qs,n,models};
}
function responseEntry(prova,q,r,m,modelName,catalog){
  if(!plain(r)||r.numero!==q.numero||!['a','b'].includes(m))fail('Classificação inválida.');
  if(r.valido!==false&&r.principal!==null&&!Object.hasOwn(catalog,r.principal))fail('Classificação fora do catálogo oficial.');
  if(r.secundario!==null&&r.secundario!==undefined&&!Object.hasOwn(catalog,r.secundario))fail('Tema secundário fora do catálogo.');
  const id=qkey(prova,q.numero),v={numero:q.numero,prova,qkey:id,modelo:m,principal:r.principal||null,secundario:r.secundario||null,valido:!!r.valido,bruto:String(r.bruto||'').slice(0,1000),modelo_usado:String(r.modelo_usado||r.modelo||modelName).slice(0,100),em:Number(r.em)||Date.now()};
  return entry('respostas',id+'~'+m,prova,v);
}
async function createProof(db,d,actor,catalog,importing=false){
  const {p,qs,n,models}=validateProof(d,catalog),prova=p.prova,key='provas/'+keyOf(prova),op=opOf(d),fp=await fingerprint(d);
  const prior=await replay(db,op,key,actor,fp);if(prior)return {ok:true,prova:prior};
  if(await doc(db,key))fail('Essa prova já está na base comum. Abra a curadoria existente; nada foi substituído.',409);
  if(!importing&&(models.a!=='Sol'||models.b!=='Terra'))fail('O fluxo novo usa Sol e Terra.');
  const meta={prova,banca:p.banca.trim(),ano:p.ano,total:n,esperado:n,modelos:models,pdf_id:p.pdf_id||null,origem:importing?'importada':'pdf',criada_em:Date.now(),responsavel:actor.name,responsavel_id:actor.id,finalizada:false,drive_folder_url:'https://drive.google.com/drive/folders/1CU_gxeoi0-y6mCw9QxqOvWJ62RRo4xe2'};
  const rows=[entry('provas',keyOf(prova),prova,meta)];
  for(const q of qs){const id=prova+'#'+String(q.numero).padStart(3,'0');rows.push(entry('questoes',keyOf(id),prova,{id,prova,banca:meta.banca,ano:meta.ano,numero:q.numero,texto:q.texto,tem_imagem:!!q.tem_imagem}));}
  const text=d.texto||'';for(let i=0;i<Math.max(1,Math.ceil(text.length/200000));i++)rows.push(entry('textos',keyOf(prova)+'~'+(i+1),prova,{prova,parte:i+1,texto:text.slice(i*200000,(i+1)*200000)}));
  if(importing){
    for(const q of qs)for(const m of ['a','b']){const r=d.respostas?.find(r=>r.numero===q.numero&&r.modelo===m);if(r)rows.push(responseEntry(prova,q,r,m,models[m],catalog));}
    for(const r of d.revisoes||[]){
      if(!plain(r)||!numsHas(qs,r.numero)||r.sincronizado===false||(!r.descartar&&(!Object.hasOwn(catalog,r.principal)||(r.secundario&&!Object.hasOwn(catalog,r.secundario)))))fail('Há uma revisão pendente ou inválida. Importe somente decisões já confirmadas.');
      rows.push(entry('revisoes',qkey(prova,r.numero),prova,{...r,prova,id:prova+'#'+String(r.numero).padStart(3,'0'),sincronizado:true,importada:true,importada_por:actor.name,revisor:String(r.revisor||'Revisor do arquivo').slice(0,100)}));
    }
  }
  try{await insertMany(db,rows,actor,op,fp);}catch(e){if(/UNIQUE|constraint/i.test(e.message))fail('Outra pessoa já adicionou esta prova. Atualize a lista.',409);throw e;}
  return {ok:true,prova:asDoc(await doc(db,key))};
}
const numsHas=(qs,n)=>Number.isInteger(n)&&qs.some(q=>q.numero===n);
async function claim(db,d,actor){
  if(!validName(d.prova)||typeof d.token!=='string'||!/^[-\w]{8,100}$/.test(d.token))fail('Pedido de responsabilidade inválido.');
  const pd=await doc(db,'provas/'+keyOf(d.prova));if(!pd)fail('Prova não encontrada.',404);
  const p=JSON.parse(pd.value);if(p.modelos.a!=='Sol'||p.modelos.b!=='Terra')fail('Essa prova usa outro par oficial. O original deve ser preservado.');
  const now=Date.now(),until=now+30*60*1000;
  const r=await db.prepare(`INSERT INTO claims(prova,owner_id,owner_name,token,until_ms) VALUES(?1,?2,?3,?4,?5) ON CONFLICT(prova) DO UPDATE SET owner_id=excluded.owner_id,owner_name=excluded.owner_name,token=excluded.token,until_ms=excluded.until_ms WHERE claims.until_ms<?6 OR (claims.owner_id=?2 AND claims.token=?4) RETURNING prova,owner_id,owner_name,until_ms`).bind(d.prova,actor.id,actor.name,d.token,until,now).first();
  if(!r){const current=await db.prepare('SELECT owner_name,until_ms FROM claims WHERE prova=?1').bind(d.prova).first();fail('A classificação desta prova está com '+(current?.owner_name||'outra pessoa')+'.',409,{claim:current});}
  return {ok:true,claim:r};
}
async function requireClaim(db,prova,token,actor){const c=await db.prepare('SELECT * FROM claims WHERE prova=?1 AND owner_id=?2 AND token=?3 AND until_ms>?4').bind(prova,actor.id,token,Date.now()).first();if(!c)fail('A responsabilidade por esta classificação expirou ou está com outra pessoa. Atualize antes de continuar.',409);return c;}
async function publishResponses(db,d,actor,catalog){
  if(!validName(d.prova)||!Array.isArray(d.respostas)||d.respostas.length>1000)fail('Envio de classificações inválido.');
  await requireClaim(db,d.prova,d.token,actor);
  const pd=await doc(db,'provas/'+keyOf(d.prova));if(!pd)fail('Prova não encontrada.',404);const p=JSON.parse(pd.value);
  const qs=(await db.prepare("SELECT value FROM documents WHERE prova=?1 AND collection='questoes'").bind(d.prova).all()).results.map(r=>JSON.parse(r.value));
  const op=opOf(d),fp=await fingerprint(d),rows=[];
  const savedResponses=new Map((await db.prepare("SELECT key,value FROM documents WHERE prova=?1 AND collection='respostas'").bind(d.prova).all()).results.map(r=>[r.key,JSON.parse(r.value)]));
  for(const r of d.respostas){const q=qs.find(q=>q.numero===r.numero);if(!q)fail('Classificação de questão desconhecida.');const m=r.modelo;const item=responseEntry(d.prova,q,r,m,p.modelos[m],catalog);
    const existing=savedResponses.get(item.key);if(existing){if(existing.principal!==item.value.principal||existing.secundario!==item.value.secundario||existing.valido!==item.value.valido)fail('Já existe outra resposta salva para esta questão e modelo. Nada foi substituído.',409);continue;}rows.push(item);savedResponses.set(item.key,item.value);}
  if(rows.length){
    // A verificação e a inserção são seriadas pelo banco. A trava precisa continuar válida no mesmo lote.
    const insert=`INSERT OR IGNORE INTO documents(key,collection,id,prova,value,version,updated_at,actor_id,actor_name,last_op) SELECT json_extract(j.value,'$.key'),json_extract(j.value,'$.collection'),json_extract(j.value,'$.id'),?2,json_extract(j.value,'$.value'),1,?3,?4,?5,?6 FROM json_each(?1) j WHERE EXISTS(SELECT 1 FROM claims WHERE prova=?2 AND owner_id=?4 AND token=?7 AND until_ms>?3)`;
    await db.batch([db.prepare(insert).bind(JSON.stringify(rows.map(r=>({...r,value:JSON.stringify(r.value)}))),d.prova,Date.now(),actor.id,actor.name,op,d.token),db.prepare(auditSql).bind(op,fp)]);
    await requireClaim(db,d.prova,d.token,actor);
  }
  return {ok:true,adicionadas:rows.length};
}
async function decision(db,d,actor,catalog){
  if(!validName(d.prova)||!Number.isInteger(d.numero))fail('Questão inválida.');
  const id=qkey(d.prova,d.numero),question=await doc(db,'questoes/'+id);if(!question)fail('Questão não encontrada.',404);
  const discard=d.descartar===true;if(!discard&&(!Object.hasOwn(catalog,d.principal)||(d.secundario&&!Object.hasOwn(catalog,d.secundario))))fail('Escolha somente temas do catálogo oficial.');
  const op=opOf(d),expected=expectedOf(d),fp=await fingerprint({prova:d.prova,numero:d.numero,principal:d.principal,secundario:d.secundario,descartar:discard,expected_version:expected});
  const responses=await Promise.all(['a','b'].map(m=>doc(db,'respostas/'+id+'~'+m).then(r=>r?JSON.parse(r.value):null)));
  const [a,b]=responses,auto=a&&b&&a.valido&&b.valido&&a.principal&&a.principal===b.principal;
  const value={id:d.prova+'#'+String(d.numero).padStart(3,'0'),prova:d.prova,numero:d.numero,principal:discard?null:d.principal,secundario:discard||d.secundario===d.principal?null:d.secundario||null,descartar:discard,revisor:actor.name,actor_id:actor.id,em:Date.now(),request_id:op,sincronizado:true,ia_principal:auto?a.principal:null,concordou_com_ia:auto?!discard&&d.principal===a.principal:null};
  const invalidate=(op,now)=>db.prepare(`UPDATE documents SET value=json_set(value,'$.finalizada',json('false')),version=version+1,updated_at=?2,actor_id=?3,actor_name=?4,last_op=?1 WHERE key=?5 AND EXISTS(SELECT 1 FROM documents WHERE key=?6 AND last_op=?1) AND json_extract(value,'$.finalizada')=1`).bind(op,now,actor.id,actor.name,'provas/'+keyOf(d.prova),'revisoes/'+id);
  const saved=await compareAndSwap(db,entry('revisoes',id,d.prova,value),expected,actor,op,fp,null,[invalidate]);return {ok:true,document:saved};
}
async function finalize(db,d,actor){
  if(!validName(d.prova))fail('Prova inválida.');const seq=await watermark(db),key='provas/'+keyOf(d.prova),pd=await doc(db,key);if(!pd)fail('Prova não encontrada.',404);
  const p=JSON.parse(pd.value),rows=(await db.prepare('SELECT collection,id,value FROM documents WHERE prova=?1').bind(d.prova).all()).results;
  const questions=rows.filter(r=>r.collection==='questoes').map(r=>JSON.parse(r.value)),map=new Map(rows.map(r=>[r.collection+'/'+r.id,JSON.parse(r.value)]));
  if(questions.length!==p.total)fail('A prova está incompleta.');
  const pending=questions.filter(q=>{const id=qkey(d.prova,q.numero),a=map.get('respostas/'+id+'~a'),b=map.get('respostas/'+id+'~b'),r=map.get('revisoes/'+id);return !a||!b||(!r&&!(a.valido&&b.valido&&a.principal&&a.principal===b.principal));});
  if(pending.length)fail(`Ainda há ${pending.length} questões sem classificação completa ou decisão humana.`);
  const op=opOf(d),fp=await fingerprint(d),saved=await compareAndSwap(db,entry('provas',keyOf(d.prova),d.prova,{...p,finalizada:true,finalizada_em:Date.now(),finalizada_por:actor.name}),expectedOf(d),actor,op,fp,seq);
  return {ok:true,document:saved};
}
export async function sharedApi(request,env,catalog){
  try{
    const actor=identity(request,env);if(!env.DB)fail('A base compartilhada está indisponível.',503);
    const u=new URL(request.url),path=u.pathname.replace('/api/shared/','');
    if(request.method==='GET'){
      if(path==='session')return reply({ok:true,actor,versao:3});
      if(path==='snapshot'){
        const cursor=u.searchParams.get('cursor')||'',seq=u.searchParams.has('seq')?Number(u.searchParams.get('seq')):await watermark(env.DB);
        if(cursor.length>300||!Number.isSafeInteger(seq)||seq<0)fail('Cursor inválido.');
        const rows=(await env.DB.prepare('SELECT * FROM documents WHERE key>?1 ORDER BY key LIMIT 201').bind(cursor).all()).results;
        return reply({ok:true,documents:rows.slice(0,200).map(asDoc),cursor:rows.length>200?rows[199].key:null,seq});
      }
      if(path==='changes'){
        const after=Number(u.searchParams.get('after')||0);if(!Number.isSafeInteger(after)||after<0)fail('Cursor inválido.');
        const rows=(await env.DB.prepare('SELECT * FROM events WHERE seq>?1 ORDER BY seq LIMIT 201').bind(after).all()).results,selected=rows.slice(0,200);
        return reply({ok:true,documents:selected.map(r=>({key:r.record_key,collection:r.collection,id:r.id,prova:r.prova,value:JSON.parse(r.value),version:r.version,actor_name:r.actor_name})),seq:selected.at(-1)?.seq||after,more:rows.length>200});
      }
      if(path==='claims'){const rows=(await env.DB.prepare('SELECT prova,owner_id,owner_name,until_ms FROM claims WHERE until_ms>?1').bind(Date.now()).all()).results;return reply({ok:true,claims:rows});}
      if(path==='history'){
        const prova=u.searchParams.get('prova');if(!validName(prova))fail('Prova inválida.');
        const rows=(await env.DB.prepare("SELECT seq,id,value,version,actor_name,em FROM events WHERE prova=?1 AND collection='revisoes' ORDER BY seq DESC LIMIT 50").bind(prova).all()).results;
        return reply({ok:true,history:rows.map(r=>({...r,value:JSON.parse(r.value)}))});
      }
      fail('Rota não encontrada.',404);
    }
    if(request.method!=='POST')fail('Método não permitido.',405);
    if(request.headers.get('Origin')!==u.origin)fail('Origem não autorizada.',403);
    const d=await body(request);
    if(path==='create')return reply(await createProof(env.DB,d,actor,catalog),201);
    if(path==='import')return reply(await createProof(env.DB,d,actor,catalog,true),201);
    if(path==='claim')return reply(await claim(env.DB,d,actor));
    if(path==='release'){await env.DB.prepare('DELETE FROM claims WHERE prova=?1 AND owner_id=?2 AND token=?3').bind(d.prova,actor.id,d.token).run();return reply({ok:true});}
    if(path==='classifications')return reply(await publishResponses(env.DB,d,actor,catalog));
    if(path==='decision')return reply(await decision(env.DB,d,actor,catalog));
    if(path==='finalize')return reply(await finalize(env.DB,d,actor));
    fail('Rota não encontrada.',404);
  }catch(e){return reply({ok:false,erro:e instanceof ApiError?e.message:'Não foi possível concluir a operação na base comum.',...(e instanceof ApiError?e.extra:{})},e.status||500);}
}

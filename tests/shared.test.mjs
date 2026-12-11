import test from 'node:test';
import assert from 'node:assert/strict';
import {sharedApi} from '../worker/api.mjs';
import {database} from './d1-local.mjs';
const catalog={'CM-10':{area:'Clínica',tema:'Exemplo A'},'CM-11':{area:'Clínica',tema:'Exemplo B'}};
function setup(){const DB=database(),env={DB,MEMBER_EMAILS:JSON.stringify(['a@example.test','b@example.test'])};
 const call=async(path,data,user='a',extra={})=>{const headers={'oai-authenticated-user-id':user,'oai-authenticated-user-email':user+'@example.test','oai-authenticated-user-full-name':user==='a'?'Pessoa A':'Pessoa B',...extra};if(data!==undefined)Object.assign(headers,{'Content-Type':'application/json',Origin:'https://curadoria.test'});const r=await sharedApi(new Request('https://curadoria.test/api/shared/'+path,{method:data===undefined?'GET':'POST',headers,body:data===undefined?undefined:JSON.stringify(data)}),env,catalog);return {status:r.status,...await r.json()};};return {DB,call};}
const proof=()=>({op_id:crypto.randomUUID(),prova:{prova:'SINTETICA_2027',banca:'SINTETICA',ano:2027,total:2,modelos:{a:'Sol',b:'Terra'}},questoes:[{numero:1,texto:'Questão sintética A'},{numero:2,texto:'Questão sintética B'}],texto:'Texto sintético'});
const answers=()=>[1,2].flatMap(numero=>['a','b'].map(modelo=>({numero,modelo,principal:'CM-10',secundario:null,valido:true})));
test('identidade, origem e criação atômica sem sobrescrever',async()=>{const {DB,call}=setup();try{
 assert.equal((await call('session',undefined,'intruso')).status,403);
 assert.equal((await call('session',undefined,'a',{'oai-authenticated-user-id':''})).status,401);
 const d=proof();assert.equal((await call('create',{...d,questoes:[d.questoes[0],d.questoes[0]]})).status,400);
 assert.equal((await call('snapshot')).documents.length,0);
 assert.equal((await call('create',d)).status,201);assert.equal((await call('create',d)).status,201);
 assert.equal((await call('create',proof(),'b')).status,409);
 assert.equal((await call('snapshot',undefined,'b')).documents.length,4);
 const r=await sharedApi(new Request('https://curadoria.test/api/shared/create',{method:'POST',headers:{'oai-authenticated-user-id':'a','oai-authenticated-user-email':'a@example.test',Origin:'https://outro.test'},body:JSON.stringify(d)}),{DB,MEMBER_EMAILS:'["a@example.test"]'},catalog);assert.equal(r.status,403);
}finally{DB.close();}});
test('responsável único e respostas imutáveis; ambos veem o mesmo resultado',async()=>{const {DB,call}=setup();try{
 await call('create',proof());const claim={prova:'SINTETICA_2027',token:'token-pessoa-a'};assert.equal((await call('claim',claim)).status,200);
 assert.equal((await call('claim',{...claim,token:'token-pessoa-b'},'b')).status,409);
 assert.equal((await call('classifications',{...claim,op_id:crypto.randomUUID(),respostas:answers()},'b')).status,409);
 assert.equal((await call('classifications',{...claim,op_id:crypto.randomUUID(),respostas:answers()})).status,200);
 const other=answers();other[0].principal='CM-11';assert.equal((await call('classifications',{...claim,op_id:crypto.randomUUID(),respostas:other})).status,409);
 const final=await call('finalize',{prova:claim.prova,expected_version:1,op_id:crypto.randomUUID()},'b');assert.equal(final.status,200);assert.equal(final.document.value.finalizada,true);
 const a=await call('snapshot'),b=await call('snapshot',undefined,'b');assert.deepEqual(a.documents,b.documents);
 assert.equal(b.documents.find(d=>d.collection==='provas').value.finalizada_por,'Pessoa B');
}finally{DB.close();}});
test('concorrência por questão preserva autor, histórico e rascunho antigo; apenas banco efêmero',async()=>{const {DB,call}=setup();try{
 await call('create',proof());const d={prova:'SINTETICA_2027',numero:1,principal:'CM-10',secundario:null,descartar:false,expected_version:0,op_id:crypto.randomUUID()};
 assert.equal((await call('decision',d)).document.value.revisor,'Pessoa A');assert.equal((await call('decision',d)).document.version,1);
 const conflict=await call('decision',{...d,principal:'CM-11',op_id:crypto.randomUUID()},'b');assert.equal(conflict.status,409);assert.equal(conflict.current.value.principal,'CM-10');
 assert.equal((await call('decision',{...d,principal:'CM-11',expected_version:1,op_id:crypto.randomUUID()},'b')).document.version,2);
 const history=await call('history?prova=SINTETICA_2027');assert.equal(history.history.length,2);assert.deepEqual(history.history.map(r=>r.actor_name),['Pessoa B','Pessoa A']);
 assert.equal((await call('finalize',{prova:d.prova,expected_version:1,op_id:crypto.randomUUID()})).status,400);
}finally{DB.close();}});
test('importação mantém autoria e não aceita decisão pendente',async()=>{const {DB,call}=setup();try{
 const d=proof();d.prova.modelos={a:'Opus',b:'Sonnet'};d.respostas=answers();d.revisoes=[{numero:1,principal:'CM-11',secundario:null,revisor:'Autor anterior',sincronizado:false}];assert.equal((await call('import',d)).status,400);assert.equal((await call('snapshot')).documents.length,0);
 d.revisoes[0].sincronizado=true;const r=await call('import',d);assert.equal(r.status,201);const snapshot=await call('snapshot');assert.equal(snapshot.documents.find(r=>r.collection==='revisoes').value.revisor,'Autor anterior');assert.equal((await call('claim',{prova:d.prova.prova,token:'token-qualquer'})).status,400);
}finally{DB.close();}});

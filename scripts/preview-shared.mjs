// Servidor de QA restrito a loopback, com identidade sintética. Nunca é empacotado.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {sharedApi} from '../worker/api.mjs';
import {database} from '../tests/d1-local.mjs';
const DB=database(),catalog=JSON.parse(fs.readFileSync('dist/catalogo.json','utf8'));
const env={DB,MEMBER_EMAILS:'["a@example.test","b@example.test"]'};
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.css':'text/css'};
const server=http.createServer(async(req,res)=>{try{
 if(req.url.startsWith('/api/shared/')){const chunks=[];for await(const c of req)chunks.push(c);const headers={...req.headers,'oai-authenticated-user-id':'a','oai-authenticated-user-email':'a@example.test','oai-authenticated-user-full-name':'Pessoa de teste'};const response=await sharedApi(new Request('http://127.0.0.1:8790'+req.url,{method:req.method,headers,body:req.method==='POST'?Buffer.concat(chunks):undefined}),env,catalog);res.writeHead(response.status,Object.fromEntries(response.headers));return res.end(await response.text());}
 const url=new URL(req.url,'http://127.0.0.1');let p=path.resolve('dist','.'+(url.pathname==='/'?'/index.html':url.pathname));if(!p.startsWith(path.resolve('dist')+path.sep)||!fs.existsSync(p)||fs.statSync(p).isDirectory()){res.writeHead(404);return res.end();}res.writeHead(200,{'Content-Type':types[path.extname(p)]||'text/plain','Cache-Control':'no-store'});res.end(fs.readFileSync(p));
 }catch(e){console.error(e);res.writeHead(500);res.end('Erro no preview');}});
server.listen(8790,'127.0.0.1',()=>console.log('Local: http://127.0.0.1:8790/?shared=1'));

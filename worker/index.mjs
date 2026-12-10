import {sharedApi} from './api.mjs';
import {ASSETS, CATALOG} from './generated-assets.mjs';
export default {
  async fetch(request,env){
    const u=new URL(request.url);
    if(u.pathname.startsWith('/api/shared/'))return sharedApi(request,env,CATALOG);
    if(!['GET','HEAD'].includes(request.method))return new Response('Método não permitido.',{status:405});
    const path=u.pathname==='/'?'/index.html':u.pathname;
    const a=ASSETS[path];if(!a)return new Response('Não encontrado.',{status:404});
    return new Response(request.method==='HEAD'?null:a.body,{headers:{'Content-Type':a.type,'Cache-Control':'private, no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin'}});
  }
};

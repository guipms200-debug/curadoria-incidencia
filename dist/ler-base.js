/* A visão geral e a incidência usam o mesmo andamento persistente da curadoria. */
window.lerBaseCuradoria=async function(){
  const s=window.CuradoriaStore;await s.ready;if(window.CuradoriaCloud?.enabled)await window.CuradoriaCloud.ready;
  const docs=async name=>(await s.all(name)).map(d=>({key:d.id,...d.data()}));
  const [provas,questoes,respostas,revisoes,temas]=await Promise.all([docs('provas'),docs('questoes'),docs('respostas'),docs('revisoes'),fetch('/catalogo.json').then(r=>r.json())]);
  const mapR=new Map(respostas.map(r=>[r.key,r])),mapV=new Map(revisoes.map(r=>[r.key,r]));
  return {schema:'curadoria-painel/v1',gerado_em:new Date().toISOString(),temas,pesos:{peso_principal:1,peso_secundario:.5,decaimento_anual:.85},avisos:[],provas:provas.map(p=>({id:p.prova,banca:p.banca||p.prova,ano:p.ano||null,modelos:[p.modelos?.a||'Sol',p.modelos?.b||'Terra'],finalizada:!!p.finalizada,questoes:questoes.filter(q=>q.prova===p.prova).map(q=>{
    const a=mapR.get(q.key+'~a'),b=mapR.get(q.key+'~b'),r=mapV.get(q.key);
    const st=!a||!b?'pendente':a.valido&&b.valido&&a.principal&&a.principal===b.principal?'auto':'revisar';
    const final=r?.sincronizado===false?null:r;
    const estado=final?final.descartar?'descartada':'humana':st==='auto'?'consenso':st==='revisar'?'divergencia':'pendente';
    const principal=final?final.descartar?null:final.principal:st==='auto'?a.principal:null;
    const secundario=final?final.descartar?null:final.secundario||null:st==='auto'&&a.secundario===b.secundario?a.secundario||null:null;
    return {numero:q.numero,estado,status_ias:st,principal,secundario,a:a?.principal||'',b:b?.principal||'',origem:final?'decisão humana':st==='auto'?'consenso das IAs':'pendente',conflito:!!r?.conflito};
  })}))};
};

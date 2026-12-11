import {test} from 'node:test';
import assert from 'node:assert/strict';
import {validate, incidence, totals, csv} from '../dist/core.mjs';
function fixture() {
  const q=(numero,p,s=null,estado='consenso')=>({numero,principal:p,secundario:s,estado,status_ias:'auto'});
  return {schema:'curadoria-painel/v1',temas:{'CM-01':{area:'Clínica',tema:'Tema A'},'CM-02':{area:'Clínica',tema:'Tema B'}},pesos:{peso_principal:1,peso_secundario:.5,decaimento_anual:.85},provas:[
    {id:'B_2027',banca:'B',ano:2027,modelos:['A','B'],questoes:[q(1,'CM-01','CM-02'),q(2,null,null,'divergencia')]},
    {id:'B_2026',banca:'B',ano:2026,modelos:['A','B'],questoes:[q(1,'CM-02')]},
    {id:'C_2024',banca:'C',ano:2024,modelos:['A','B'],questoes:[q(1,'CM-02')]}
  ]};
}
test('principal, secundário, pendências e recência por banca',()=>{
  const d=validate(fixture()),r=incidence(d,d.provas);
  assert.equal(r[0].code,'CM-02');assert.equal(r[0].score,2.35);assert.equal(r[1].score,1);
  assert.equal(r[0].principal,2);assert.equal(r[0].secundario,1);
  assert.equal(totals(d.provas).divergencia,1);
  assert.equal(incidence(d,d.provas,{recency:false})[0].score,2.5);
});
test('filtros de tema preservam denominador e exclusão de prova parcial é integral',()=>{
  const d=fixture(),all=incidence(d,d.provas),search=incidence(d,d.provas,{search:'Tema A'});
  assert.equal(search.length,1);assert.equal(search[0].pct,all[1].pct);
  const r=incidence(d,d.provas,{includePartial:false});assert.equal(r.length,1);assert.equal(r[0].score,2);
});
test('importação rejeita duplicatas, códigos inventados e estados com pontuação indevida',()=>{
  const d=fixture();d.provas[0].questoes.push({...d.provas[0].questoes[0]});assert.throws(()=>validate(d));
  const e=fixture();e.provas[0].questoes[0].principal='X-99';assert.throws(()=>validate(e));
  const f=fixture();f.provas[0].questoes[0].estado='pendente';assert.throws(()=>validate(f));
});
test('CSV protege fórmulas, aspas e separadores',()=>{
  const text=csv([{code:'CM-01',area:'Clínica',tema:'=SUM(1;2) "nome"',principal:1,secundario:0,score:1,pct:100}]);
  assert.ok(text.includes(`"'=SUM(1;2) ""nome"""`));assert.ok(text.startsWith('\ufeff'));
});

// Adaptador somente para testes locais. Nunca fornece identidade ao Worker publicado.
import {DatabaseSync} from 'node:sqlite';
import fs from 'node:fs';
export function database(file=':memory:'){
  const db=new DatabaseSync(file);
  const statements=fs.readFileSync(new URL('../drizzle/0000_base_compartilhada.sql',import.meta.url),'utf8').split('--> statement-breakpoint');
  if(!db.prepare("SELECT name FROM sqlite_master WHERE name='documents'").get())for(const s of statements)if(s.trim())db.exec(s);
  const prepare=sql=>{
    const stmt=db.prepare(sql);stmt.setAllowBareNamedParameters(true);let args=[];
    const params=()=>Object.fromEntries(args.map((v,i)=>[String(i+1),v]));
    const wrapper={bind(...values){args=values;return wrapper;},async first(){return stmt.get(params())||null;},async all(){return {results:stmt.all(params())};},async run(){return {meta:stmt.run(params())};},_execute(){if(stmt.columns().length)return {results:stmt.all(params())};return {results:[],meta:stmt.run(params())};}};return wrapper;
  };
  return {prepare,async batch(qs){db.exec('BEGIN');try{const out=qs.map(q=>q._execute());db.exec('COMMIT');return out;}catch(e){db.exec('ROLLBACK');throw e;}},close(){db.close();}};
}

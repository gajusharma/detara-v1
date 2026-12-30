// Shared private PostgreSQL storage. All ERP requests execute in one DB transaction.
import postgres from 'postgres';
import { AsyncLocalStorage } from 'node:async_hooks';
const context = new AsyncLocalStorage();
let pool;
export const db = () => {
 const tx = context.getStore();
 if (!tx) throw new Error('ERP transaction required');
 return tx;
};
export async function transaction(fn, override) {
 if (!override && !process.env.DATABASE_URL) throw new Error('Database connection missing');
 const sql=override|| (pool ??= postgres(process.env.DATABASE_URL,{prepare:false,ssl:'require',max:2,idle_timeout:10}));
 return sql.begin(async tx=>{
  await tx`select pg_advisory_xact_lock(hashtext('detara-erp-v1'))`;
  return context.run(tx,fn);
 });
}
export const blobConfigured=()=>true;
export const persistenceMode=()=> 'postgres';
export const withLock=fn=>fn();
export async function loadDoc(path){const tx=db();return (await tx`select doc from erp_documents where path=${path}`)[0]?.doc??null;}
export async function saveDoc(path,doc){const tx=db();await tx`insert into erp_documents(path,doc) values(${path},${tx.json(doc)}) on conflict(path) do update set doc=excluded.doc,updated=now()`;return doc;}
export async function putFile(path,buffer,contentType){const tx=db();await tx`insert into erp_files(path,bytes,content_type) values(${path},${buffer},${contentType||'application/octet-stream'}) on conflict(path) do update set bytes=excluded.bytes,content_type=excluded.content_type`;return path;}
export async function getFile(path){const tx=db();const r=(await tx`select bytes,content_type from erp_files where path=${path}`)[0];return r?{buffer:r.bytes,contentType:r.content_type}:null;}

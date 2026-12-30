import { transaction,db,loadDoc,getFile } from '../../../../erp/store.mjs';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export async function GET(req,{params}){
 const {id}=await params;
 if(!/^[A-Za-z0-9-]+$/.test(id))return new Response(null,{status:404});
 try{return await transaction(async()=>{
  const tx=db();
  if(!(await tx`select 1 from products where active and (erp_listing->'images' ? ${'/api/erp-media/'+id} or erp_listing->'videos' @> ${tx.json([{src:'/api/erp-media/'+id}])}::jsonb) limit 1`).length)return new Response(null,{status:404});
  const state=await loadDoc('detara-erp-demo/state-v2.json');
  const rec=state?.files?.find(x=>x.id===id);
  if(!rec)return new Response(null,{status:404});
  const data=await getFile(rec.path);
  if(!data||!['image/jpeg','image/png','image/webp','image/gif','video/mp4'].includes(data.contentType))return new Response(null,{status:404});
  return new Response(data.buffer,{headers:{'content-type':data.contentType,'cache-control':'public, max-age=300','x-content-type-options':'nosniff'}});
 });}catch{return new Response(null,{status:503});}
}

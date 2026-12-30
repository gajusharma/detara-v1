import { handleApi } from '../../../../erp/backend.mjs';
import { transaction } from '../../../../erp/store.mjs';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export const maxDuration=60;
async function route(request){
 let response;
 try{
  const url=new URL(request.url); url.pathname=url.pathname.replace(/^\/api\/erp\//,'/api/');
  const method=request.method;
  const raw=['GET','HEAD'].includes(method)?null:await request.text();
  if(raw && raw.length>4_000_000)return Response.json({ok:false,error:'File or request too large'},{status:413});
  const body=raw?JSON.parse(raw.replaceAll('/api/erp/files/','/api/files/')):undefined;
  const req={url:url.pathname+url.search,method,headers:Object.fromEntries(request.headers),body};
  await transaction(async()=>{
   const headers=new Headers({'cache-control':'no-store','x-content-type-options':'nosniff'});
   let payload='';
   const res={statusCode:200,setHeader:(k,v)=>headers.set(k,k.toLowerCase()==='set-cookie'&&url.protocol==='https:'?v+'; Secure':v),writeHead(n,h){this.statusCode=n;for(const [k,v] of Object.entries(h))this.setHeader(k,v)},end(v){payload=v??''}};
   if(!await handleApi(req,res,url)) {response=Response.json({ok:false,error:'Not found'},{status:404});return;}
   // Translate original ERP URLs only in responses, never binary files.
   if(typeof payload==='string' && /json|html/.test(headers.get('content-type')||''))payload=payload.replace(/\/api\/(?!erp\/)/g,'/api/erp/');
   response=new Response(payload,{status:res.statusCode,headers});
   if(res.statusCode>=400)throw new Error('rollback-response');
  });
  return response;
 }catch(error){
  if(error.message==='rollback-response'&&response)return response;
  if(error instanceof SyntaxError)return Response.json({ok:false,error:'Invalid JSON'},{status:400});
  console.error('ERP request failed:',error.code||error.name);
  return Response.json({ok:false,error:'ERP database request failed. No changes were saved.'},{status:503});
 }
}
export const GET=route;
export const POST=route;

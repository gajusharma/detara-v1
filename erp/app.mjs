import { handleApi } from './backend.mjs';
import { HTML } from './html.mjs';
export function createApp(){ return { handler: async (req,res)=>{
  const url=new URL(req.url,'http://x');
  try{
    if(await handleApi(req,res,url)) return;
    res.statusCode=200; res.setHeader('content-type','text/html; charset=utf-8'); res.setHeader('cache-control','no-cache'); res.end(HTML);
  }catch(e){ res.statusCode=500; res.setHeader('content-type','application/json');
    res.end(JSON.stringify({error:String(e?.message||e)})); }
}};}

import { HTML } from '../../erp/html.mjs';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export function GET(){return new Response(HTML.replaceAll('/api/','/api/erp/'),{headers:{'content-type':'text/html; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'}});}

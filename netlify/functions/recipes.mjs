const pages='https://emelkhovsky.github.io';
const server='https://ng-stol-api.kittie52nn.chatgpt.site';
const routes={
 GET:/^\/api\/(auth\/me|links\/[a-f0-9-]{36})$/,
 POST:/^\/api\/(auth\/(register|login)|login|save|share|public\/table)$/,
 DELETE:/^\/api\/auth\/session$/
};
export const config={path:'/api/*'};
export default async function handle(request){
 const {origin,pathname}=new URL(request.url);
 const source=request.headers.get('origin');
 const method=request.method;
 const cors={'Access-Control-Allow-Origin':pages,'Access-Control-Allow-Methods':'GET, POST, DELETE, OPTIONS','Access-Control-Allow-Headers':'Content-Type, Authorization','Access-Control-Max-Age':'3600','Cache-Control':'no-store','Content-Type':'application/json','X-Content-Type-Options':'nosniff','Vary':'Origin'};
 const error=status=>Response.json({error:'Запрос не выполнен'},{status,headers:cors});
 if(source!==pages&&source!==origin&&!(method==='GET'&&!source))return error(403);
 if(method==='OPTIONS')return new Response(null,{status:204,headers:cors});
 if(!Object.hasOwn(routes,method)||!routes[method].test(pathname))return error(404);
 const headers={Origin:pages};
 const auth=request.headers.get('authorization');
 if(auth){
  if(!/^Bearer [a-f0-9]{64}$/.test(auth))return error(401);
  headers.Authorization=auth
 }
 let body;
 if(method==='POST'){
  if(request.headers.get('content-type')?.split(';')[0]!=='application/json')return error(415);
  if(Number(request.headers.get('content-length'))>705000)return error(413);
  body=await request.arrayBuffer();
  if(body.byteLength>705000)return error(413);
  headers['Content-Type']='application/json'
 }
 try{
  const result=await fetch(server+pathname,{method,headers,body,redirect:'error',signal:AbortSignal.timeout(22000)});
  if(!result.headers.get('content-type')?.includes('application/json'))return error(502);
  return new Response(result.body,{headers:cors,status:result.status})
 }catch{return error(502)}
}

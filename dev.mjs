import './build.mjs';
import {localDB} from './server/local.mjs';
import http from 'node:http';
const worker=(await import('./dist/server/index.js')).default;
const env={DB:localDB(),INBOX_OWNER_EMAIL:'preview@example.test'};
const port=Number(process.env.PORT||process.argv[process.argv.indexOf('--port')+1])||4173;
http.createServer(async (req,res)=>{
  if(req.url==="/layout"){res.setHeader("content-type","text/html");res.end('<style>body{display:flex;margin:0;gap:8px}iframe{border:none;flex-shrink:0}</style><iframe width="390" height="844" src="/"></iframe><iframe width="820" height="844" src="/"></iframe>');return}
  const data=[];for await(const chunk of req)data.push(chunk);
  const headers=new Headers(req.headers);
  headers.set('oai-authenticated-user-email',env.INBOX_OWNER_EMAIL);
  headers.set('oai-authenticated-user-id','local-demo');
  const request=new Request('http://'+req.headers.host+req.url,{headers,method:req.method,body:data.length?Buffer.concat(data):undefined});
  const r=await worker.fetch(request,env);
  res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()));
}).listen(port,'0.0.0.0',()=>console.log('Preview ready on',port));

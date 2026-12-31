const response=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
const error=(message,status)=>response({error:message},status);
const configured=e=>({
  email:!!(e.RESEND_API_KEY && e.RESEND_FROM),
  whatsapp:!!(e.WA_TOKEN && /^\d+$/.test(e.WA_PHONE_ID||'') && /^v\d+\.\d+$/.test(e.WA_GRAPH_VERSION||'') &&
    /^[a-z0-9_]+$/.test(e.WA_TEMPLATE||'') && e.WA_ALERT_OPT_IN==='confirmed')
});
const fields={person:70,contact:180,city:80,company:100,topic:100,message:2400};
function parse(input){
  if(input?.permission!==true||input.website||!/^([0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})$/i.test(input?.id||''))return null;
  const out={id:input.id};
  for(const [key,limit] of Object.entries(fields)){
    const v=input[key];
    if(typeof v!=='string'||v.length>limit||(!v.trim()&&key!=='company')||(key!=='message'&&/[\r\n]/.test(v)))return null;
    out[key]=v.trim();
  }
  return /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(out.contact)?out:null;
}
async function dispatch(url,key,payload,headers,success,send){
  try{
    const res=await send(url,{method:'POST',redirect:'error',signal:AbortSignal.timeout(7000),
      headers:{Authorization:'Bearer '+key,'Content-Type':'application/json',...headers},body:JSON.stringify(payload)});
    return res.ok&&success(await res.json())?'accepted':'failed';
  }catch{return 'unconfirmed'}
}
async function notify(e,p,ref,send){
  const ready=configured(e);
  // The WhatsApp template receives just the opaque enquiry reference.
  const mail=ready.email?dispatch('https://api.resend.com/emails',e.RESEND_API_KEY,{
    from:e.RESEND_FROM,to:['info@amazepharma.com'],reply_to:p.contact,subject:'Amaze website enquiry '+ref,
    text:['Website enquiry '+ref,'Subject: '+p.topic,'Name: '+p.person,'Reply to: '+p.contact,'City: '+p.city,'Company: '+(p.company||'—'),'',p.message].join('\n')
  },{'Idempotency-Key':'amaze-'+ref},r=>!!r.id,send):'off';
  const wa=ready.whatsapp?dispatch('https://graph.facebook.com/'+e.WA_GRAPH_VERSION+'/'+e.WA_PHONE_ID+'/messages',e.WA_TOKEN,{
    messaging_product:'whatsapp',to:'919014262850',type:'template',template:{name:e.WA_TEMPLATE,language:{code:e.WA_LANGUAGE||'en_US'},
      components:[{type:'body',parameters:[{type:'text',text:ref}]}]}
  },{},r=>!!r.messages?.[0]?.id,send):'off';
  return Promise.all([mail,wa]);
}
const reference=id=>'AMZ-'+id.slice(0,8).toUpperCase();
const owner=(request,env)=>Boolean(env.INBOX_OWNER_EMAIL && request.headers.get('oai-authenticated-user-id') &&
  request.headers.get('oai-authenticated-user-email')?.toLowerCase()===env.INBOX_OWNER_EMAIL.toLowerCase());
export async function api(request,env,send=fetch){
  const url=new URL(request.url), path=url.pathname;
  try{
    if(path==='/api/inbox'&&request.method==='GET'){
      if(!owner(request,env))return error('Only the site owner can open this inbox.',403);
      const offset=Math.max(0,Math.trunc(Number(url.searchParams.get('offset'))||0));
      const {results}=await env.DB.prepare('SELECT id,submitted,person,contact,city,company,topic,message,email_state,whatsapp_state FROM enquiries ORDER BY submitted DESC,id LIMIT 26 OFFSET ?').bind(offset).all();
      return response({ready:configured(env),more:results.length>25,items:results.slice(0,25).map(r=>({...r,id:reference(r.id)}))});
    }
    if(path!=='/api/enquiries'||request.method!=='POST')return error('Not found',404);
    if(request.headers.get('origin')!==url.origin||!request.headers.get('content-type')?.startsWith('application/json'))return error('Use the form on this site.',403);
    if(Number(request.headers.get('content-length'))>14000)return error('Message too long.',413);
    const raw=await request.text();
    if(raw.length>14000)return error('Message too long.',413);
    let p;
    try{p=parse(JSON.parse(raw))}catch{}
    if(!p)return error('Enter a valid email and complete all required fields.',400);
    const now=Date.now(),db=env.DB;
    const visitor=request.headers.get('oai-authenticated-user-id')||request.headers.get('cf-connecting-ip')||'anonymous';
    const limiter=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(Math.floor(now/86400000)+'|'+visitor)))).join('.');
    const ready=configured(env);
    const result=await db.prepare(`INSERT OR IGNORE INTO enquiries
      (id,submitted,limiter,person,contact,city,company,topic,message,email_state,whatsapp_state)
      SELECT ?,?,?,?,?,?,?,?,?,?,? WHERE (SELECT count(*) FROM enquiries WHERE limiter=? AND submitted>?)<5
`)
      .bind(p.id,now,limiter,p.person,p.contact,p.city,p.company,p.topic,p.message,ready.email?'pending':'off',ready.whatsapp?'pending':'off',limiter,now-600000).run();
    const ref=reference(p.id);
    if(!result.meta.changes){
      const prior=await db.prepare('SELECT * FROM enquiries WHERE id=?').bind(p.id).first();
      if(!prior)return error('The enquiry limit has been reached. Please email info@amazepharma.com.',429);
      if(!Object.keys(fields).every(k=>p[k]===prior[k]))return error('This reference was already used. Reopen the form.',409);
      return response({ref,email:prior.email_state,whatsapp:prior.whatsapp_state});
    }
    const [email,whatsapp]=await notify(env,p,ref,send);
    await db.prepare('UPDATE enquiries SET email_state=?,whatsapp_state=? WHERE id=?').bind(email,whatsapp,p.id).run();
    return response({ref,email,whatsapp},201);
  }catch{return error('Unable to confirm receipt. Retry here or contact info@amazepharma.com.',503)}
}

import test from 'node:test';
import assert from 'node:assert/strict';
import {localDB} from './local.mjs';
import {api} from './api.mjs';
import site from '../dist/server/index.js';
import {readFileSync} from 'node:fs';
const env=()=>({DB:localDB(),INBOX_OWNER_EMAIL:'owner@example.test'});
const form=()=>({id:crypto.randomUUID(),topic:'Test enquiry',message:'Sample only',company:'',contact:'demo@example.test',person:'Example',city:'City',permission:true});
const root='https://example.test';
const req=(p,origin=root)=>new Request(root+'/api/enquiries',{method:'POST',headers:{'content-type':'application/json',origin},body:JSON.stringify(p)});
const inbox=(email='owner@example.test')=>new Request(root+'/api/inbox',{headers:{'oai-authenticated-user-id':'abc','oai-authenticated-user-email':email}});
const configured=()=>({...env(),RESEND_API_KEY:'fake',RESEND_FROM:'from@example.test',WA_PHONE_ID:'1111',WA_TEMPLATE:'demo',WA_TOKEN:'fake',WA_ALERT_OPT_IN:'confirmed',WA_GRAPH_VERSION:'v23.0'});
test('save once without credentials, enforce owner access',async()=>{
 const db=env(),p=form();
 const fail=()=>assert.fail('no dispatch expected');
 assert.equal((await api(req(p),db,fail)).status,201);
 assert.equal((await api(req(p),db,fail)).status,200);
 assert.equal((await api(req({...p,message:'other'}),db,fail)).status,409);
 assert.equal((await api(inbox('other@example.test'),db)).status,403);
 assert.equal((await api(new Request(root+'/api/inbox'),db)).status,403);
 const {items}=await (await api(inbox(),db)).json();
 assert.equal(items.length,1);assert.equal(items[0].email_state,'off');assert.equal(items[0].message,p.message);
});
test('both providers get the right payload only once',async()=>{
 const db=configured(),p=form(),calls=[];
 const send=async(url,init)=>{
   const body=JSON.parse(init.body);calls.push(body);
   return Response.json(url.includes('resend')?{id:'email-test'}:{messages:[{id:'mock'}]})
 };
 const first=await(await api(req(p),db,send)).json();await api(req(p),db,send);
 assert.equal(calls.length,2);assert.equal(first.whatsapp,'accepted');assert.equal(first.email,'accepted');
 assert.equal(calls[0].reply_to,p.contact);assert.equal(calls[0].to[0],'info@amazepharma.com');
 assert.equal(calls[1].to,'919014262850');
 assert.deepEqual(calls[1].template.components[0].parameters,[{type:'text',text:first.ref}]);
 assert(!JSON.stringify(calls[1]).includes(p.person));
});
test('a failed email does not suppress WhatsApp or lose the entry',async()=>{
 const db=configured(),p=form();
 const res=await api(req(p),db,async url=>url.includes('resend')?new Response(null,{status:403}):Response.json({messages:[{id:'ok'}]}));
 assert.equal(res.status,201);const row=(await(await api(inbox(),db)).json()).items[0];
 assert.equal(row.whatsapp_state,'accepted');assert.equal(row.email_state,'failed');
});
test('invalid input, cross-origin, opt-in, throttling',async()=>{
 const db=configured();db.WA_ALERT_OPT_IN='';
 assert.equal((await api(req(form(),'https://other.test'),db)).status,403);
 for(const data of [{contact:'bad'},{person:' '},{permission:false},{website:'bot'},{topic:'a\nb'},{id:'bad'}])assert.equal((await api(req({...form(),...data}),db)).status,400);
 for(let i=0;i<5;i++){const r=await api(req(form()),db,async()=>Response.json({id:'test'}));assert.equal((await r.json()).whatsapp,'off')}
 assert.equal((await api(req(form()),db)).status,429);
});
test('43 distinct items, 7 groups, assets included, no internal source available',async()=>{
 const {products,groups}=Function(readFileSync('web/portfolio.js','utf8')+';return {products,groups}')();
 assert.equal(new Set(products.map(p=>p.key)).size,43);assert.equal(groups.length,7);
 for(const path of ['/','/app.js','/amaze.css','/inbox.js','/assets/hero.webp',...products.filter(p=>p.image).map(p=>'/assets/'+p.image+'.jpg')]){
   assert.equal((await site.fetch(new Request(root+path),{})).status,200);
 }
 assert.equal((await site.fetch(new Request(root+'/server/api.mjs'),{})).status,404);
});

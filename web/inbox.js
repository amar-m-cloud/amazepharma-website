'use strict';
function connectForm(form,status){
 const f=form.elements;
 let id=crypto.randomUUID(),busy=false;
 const submit=$('[type="submit"]',form);
 const data=()=>({id,person:f.person.value,contact:f.contact.value,city:f.region.value,company:f.company.value,
   topic:f.subject.value,message:f.message.value,website:f.website.value,permission:f.permission.checked});
 form.oninput=()=>{if(!busy)id=crypto.randomUUID()};
 $('#copyDraft').onclick=async()=>{
   const p=data();
   const text=[p.topic,p.message,'',p.person,p.contact,p.company,p.city].join('\n');
   try{await navigator.clipboard.writeText(text);status.textContent='Draft copied. You can email it to info@amazepharma.com.'}
   catch{status.textContent='Copy your draft below.\n\n'+text}
 };
 form.onsubmit=async event=>{
   event.preventDefault();if(busy)return;
   const p=data();
   if(![p.topic,p.message,p.person,p.city,p.contact].every(v=>v.trim())){status.textContent='Please complete all required fields.';return}
   busy=true;submit.disabled=true;status.textContent='Submitting your enquiry…';
   for(const el of form.elements)el.disabled=true;
   try{
     const r=await fetch('/api/enquiries',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(p)});
     const json=await r.json();
     if(!r.ok){status.textContent=json.error||'Please try again.';return}
     if(!/^AMZ-[A-F0-9]{8}$/.test(json.ref))throw Error();
     if(!form.isConnected)return;
     const alertText=[json.email==='accepted'?'Email notification accepted.':'',json.whatsapp==='accepted'?'WhatsApp alert accepted.':''].filter(Boolean).join(' ');
     openDialog('Enquiry received','<p>Your enquiry is saved in the Amaze inbox. Keep this reference for follow-up.</p><strong class="ref"></strong><p class="note"></p><div class="actions"><button class="button" id="done">Done</button><a class="button secondary" id="follow" target="_blank" rel="noopener noreferrer">Follow up on WhatsApp</a></div>');
     $('.ref',content).textContent=json.ref;
     $('.note',content).textContent=alertText||'For urgent enquiries, call +91 93472 62850 or follow up with this reference.';
     $('#done').onclick=()=>modal.close();
     $('#follow').href='https://wa.me/919014262850?text='+encodeURIComponent('Hello Amaze, could you check my website enquiry '+json.ref+'?');
     if(p.topic==='Product enquiry'){picked.clear();syncPicks()}
   }catch{status.textContent='Receipt could not be confirmed. Retry this form or email info@amazepharma.com.'}
   finally{busy=false;for(const el of form.elements)el.disabled=false}
 };
}
async function showInbox(offset=0){
 openDialog('Enquiry inbox','<p role="status">Opening the private inbox…</p>');
 const waiting=$('p',content);
 try{
   const r=await fetch('/api/inbox?offset='+offset,{cache:'no-store'});
   const data=await r.json();if(!waiting.isConnected)return;
   if(!r.ok){waiting.textContent=data.error;return}
   const {items,ready,more}=data;
   waiting.textContent='Email alerts '+(ready.email?'configured':'off')+' · WhatsApp alerts '+(ready.whatsapp?'configured':'off');
   const add=(type,t,parent=content)=>{const el=document.createElement(type);el.textContent=t;parent.append(el);return el};
   if(!items.length)add('p','No enquiries yet. New submissions will appear here.');
   for(const row of items){
     const el=add('details','');el.className='request';
     add('summary',row.id+' · '+row.topic,el);
     add('small',new Date(row.submitted).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})+' IST',el);
     add('p',[row.person,row.company,row.city].filter(Boolean).join(' · '),el);
     const a=add('a',row.contact,el);a.href='mailto:'+encodeURIComponent(row.contact)+'?subject='+encodeURIComponent('Amaze enquiry '+row.id);
     add('p',row.message,el);
     add('small','Email '+row.email_state+' · WhatsApp '+row.whatsapp_state,el);
   }
   const controls=add('div','');controls.className='actions';
   if(offset)add('button','Newer enquiries',controls).onclick=()=>showInbox(offset-25);
   if(more)add('button','Older enquiries',controls).onclick=()=>showInbox(offset+25);
   add('button','Refresh',controls).onclick=()=>showInbox(offset);
   for(const b of controls.children)b.className='button secondary';
 }catch{waiting.textContent='Could not open the inbox. Check your sign-in and try again.'}
}
function inboxRoute(){if(location.hash==='#inbox')showInbox()}
window.addEventListener('hashchange',inboxRoute);
modal.addEventListener('close',()=>{if(location.hash==='#inbox')history.replaceState(null,'',location.pathname)});
inboxRoute();

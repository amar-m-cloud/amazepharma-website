'use strict';
const $ = (selector, root=document) => root.querySelector(selector);
const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
const nav = $('nav'), menuButton = $('#menuButton');
function showMenu(open) {
  nav.classList.toggle('open',open);
  if(!open)menu(false);
  menuButton.setAttribute('aria-expanded',String(open));
  menuButton.setAttribute('aria-label',open?'Close menu':'Open menu');
  $('use',menuButton).setAttribute('href',open?'#close':'#menu');
}
menuButton.onclick = () => showMenu(!nav.classList.contains('open'));
const links = $$('nav a');
function markSection(){
  const sections = $$('main section');
  const active = sections.filter(s=>s.getBoundingClientRect().top <= innerHeight*.32).pop() || sections[0];
  for(const a of links){
    if(a.hash==='#'+active.id) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll',markSection,{passive:true});
markSection();

const modal=$('#modal'), content=$('#dialogContent');
function openDialog(title,html) {
  $('#dialogTitle').textContent=title;
  content.innerHTML=html;
  if (!modal.open) modal.showModal();
  modal.scrollTop=0;
  ($('input',content)||$('.close')).focus({preventScroll:true});
}
$('.close').onclick=()=>modal.close();
modal.addEventListener('click',e=>{
  if(e.target===modal && !content.querySelector('form')){
    const box=modal.getBoundingClientRect();
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)modal.close();
  }
});
function enquiry(topic,items=[]){
  openDialog('Business enquiry',$('#enquiry').innerHTML);
  const form=$('form',content),fields=form.elements,status=$('#status');
  fields.subject.value=topic;
  fields.message.value=topic==='Distribution partnership'?'I’m interested in distribution opportunities in my region. Please share the available territories and partnership requirements.':topic==='General enquiry'?'':'Please share the current catalogue and availability for '+topic+'.';
  if(items.length)fields.message.value='Please confirm current pack sizes and availability in my region for the following products.\n\n'+items.map(name=>'• '+name).join('\n');
  if(topic==='Product catalogue')fields.message.value='Please send the current Amaze product catalogue and pack sizes available in my region.';
  if(topic==='Careers')fields.message.value='I’m interested in opportunities at Amaze. My preferred role and relevant experience are ';
  fields.person.focus();
  connectForm(form,status);
}
$$('[data-topic]').forEach(b=>b.onclick=()=>enquiry(b.dataset.topic));
const icons={
 Tablets:'<circle cx="16" cy="16" r="12"/><path d="M8 24 24 8"/>',
 Capsules:'<rect x="9" y="2" width="14" height="28" rx="7" transform="rotate(45 16 16)"/><path d="m11 11 10 10"/>',
 Liquids:'<path d="M12 8v3c0 2-4 2-4 6v10q0 2 2 2h12q2 0 2-2V17c0-4-4-4-4-6V8M8 18h16M8 24h16"/><rect x="10" y="3" width="12" height="5" rx="1"/>',
 Injectables:'<path d="M10 3h12v4H10zM12 7v4q-4 3-4 5v11q0 2 2 2h12q2 0 2-2V16q0-2-4-5V7M13 21h6m-3-3v6M9 14h14"/>',
 'Other brands':'<path d="M3 8 16 2l13 6v16l-13 6-13-6zM3 8l13 6 13-6M16 14v16M10 5l13 6"/>'
};
icons['Dry syrups']=icons.Liquids;
const shapes=[
  '<g transform="rotate(40 32 32)"><rect x="19" y="5" width="26" height="54" rx="13"/><path class="fill" d="M19 32h26v14a13 13 0 0 1-26 0Z"/><path d="M25 20q0-7 7-8"/></g>',
  '<path d="M15 55l2-25q0-6 7-9a9 9 0 1 1 16 0q7 3 7 9l2 25M25 55l1-14m13 14-1-14"/><path class="fill" d="m34 25-10 13h7l-2 10 11-15h-8Z"/><path d="M11 22l-5-3m7-3-2-5m42 11 5-3m-7-3 2-5"/>',
  '<path d="M25 5v10c0 7 5 9 10 5 10-9 23-3 22 13-1 15-12 23-27 19-9-3-13-1-13 6H8c0-14 6-18 16-18 5 0 7-7 2-11-6-5-9-8-9-15V5Z"/><path class="fill" d="M34 44q6-6 6-13 4 4 10 1 0 15-16 12Z"/>',
  '<path d="M32 6v17m0-2-9 12m9-12 9 12M24 20Q12 19 7 40T22 53q5-2 5-8V29m13-9q12-1 17 20T42 53q-5-2-5-8V29"/><path class="accent" d="M23 31 15 41m4-5-1-5m1 5 2 7m20-12 8 10m-4-5 1-5m-1 5-2 7"/>',
  '<path d="M13 39c4 0 6-2 9-5l12-12c4-4 4-5 4-10 0-9 14-10 15 0 10 1 9 15 0 15-6 0-7 1-11 5L30 44c-3 3-4 4-4 9 0 9-15 9-15 0C2 52 3 39 13 39Z"/><path class="accent" d="m26 39 12-12M13 20l4 4m-8 4 5 1m8-13 1 5m21 22 5 4m-9 0 1 5m7-14 6 1"/>',
  '<path d="M11 28a21 21 0 0 1 42 0c10 0 9 15-1 14-7 21-33 21-40 0C2 43 1 28 11 28Z"/><path d="M22 31v3m20-3v3"/><path class="accent" d="M25 43q7 8 14 0M34 8c-12 0-11 14-3 13 5 0 6-6 2-7"/>',
  '<path d="M31 57V36Q31 13 56 9c1 19-5 29-25 27M31 48Q32 24 7 21q-2 22 24 27Z"/><path class="accent" d="m31 36 15-16M31 48 17 33M19 57h25"/>'
];
const category=$('#category'), formFilter=$('#form'), options=$('#options'), productMenu=$('#productMenu');
const clean=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
function hasMatch(p,term){
  if(!term)return true;
  const fields=[p.name,p.form,p.group,p.ingredients,p.name+' '+p.form,p.name.replaceAll('+',' plus ')];
  return fields.some(value=>clean(value).includes(term));
}
const query=$('#productSearch'),catalog=$('#catalog');
const review=$('#review'),expand=$('#expandList'),clearFilters=$('#clearFilters');
const picked=new Set();
let full=false;
function choose(group=''){
  query.value='';formFilter.value='';category.value=group;full=false;renderProducts();
  $('#products').scrollIntoView();
  if(matchMedia("(pointer:fine)").matches) query.focus({preventScroll:true});
}
options.firstElementChild.onclick=()=>choose();
groups.forEach(([group,entries],i)=>{
  category.add(new Option(group,group));
  const card=document.createElement('button');
  card.innerHTML='<svg aria-hidden="true" viewBox="0 0 64 64">'+shapes[i]+'</svg><span>'+group+'</span>';
  card.onclick=()=>choose(group);
  card.setAttribute('aria-label',group+' · '+entries.length+' products');
  card.classList.add('area'+i);
  $('.specialties').append(card);
  const b=document.createElement('button');
  b.textContent=group;b.onclick=()=>choose(group);options.append(b);
});
for (const form of [...new Set(products.map(p=>p.form))].sort()) formFilter.add(new Option(form,form));
function menu(open){
  options.hidden=!open;productMenu.setAttribute('aria-expanded',String(open));
}
productMenu.onclick=()=>menu(options.hidden);
document.addEventListener('click',e=>{
  if (!productMenu.contains(e.target)) menu(false);
  if (!menuButton.contains(e.target)&&!productMenu.contains(e.target)) showMenu(false);
});
document.addEventListener('focusin',e=>{
  if(!nav.contains(e.target)&&!menuButton.contains(e.target)){menu(false);showMenu(false);}
});
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return;
  if(!options.hidden){menu(false);productMenu.focus()}
  else if(nav.classList.contains('open')){showMenu(false);menuButton.focus()}
  else if(!$('#guide').hidden){showGuide(false);$('#help').focus()}
});
function askProduct(p){
  const check=['Amazyme','Vitamez Forte','Menuro+','Menuro','Vitamez'].includes(p.name);
  openDialog(p.name,'<p class="eyebrow">'+p.group+' · '+p.form+'</p>'+
    (p.image&&!check?'<img class="pack" src="assets/'+p.image+'.jpg" alt="'+p.name+' range packaging">':'')+
    '<p><strong>Leaflet summary</strong><br>'+p.ingredients+'</p>'+(check?'<p class="flag">Online listings differ from the leaflet. Ask Amaze for the latest pack label before relying on these details.</p>':'')+'<p class="note">For trade reference. Please confirm the full composition, strength and pack size against the current product label.</p><div class="actions"><button class="button">Enquire Now</button><button class="button secondary">'+(picked.has(p.key)?'Remove from List':'Add to List')+'</button></div>');
  $('button',content).onclick=()=>enquiry(p.key);
  $('.secondary',content).onclick=()=>{toggleProduct(p.key);modal.close()};
}
function toggleProduct(name){
  if(picked.has(name))picked.delete(name);else picked.add(name);
  syncPicks();
}
function syncPicks(){
  review.textContent=picked.size?'Review Enquiry ('+picked.size+')':'Request Catalogue';
  $$('.pick').forEach(button=>{
    const active=picked.has(button.dataset.name);
    button.textContent=active?'✓ Added':'+ Add';
    button.setAttribute('aria-pressed',String(active));
    button.setAttribute('aria-label',(active?'Remove ':'Add ')+button.dataset.name+(active?' from':' to')+' enquiry');
  });
}
function reviewList(){
  if(!picked.size){enquiry('Product catalogue');return}
  openDialog('Your product enquiry','<p>Review your selection before sending an enquiry to Amaze.</p>'+[...picked].map(name=>'<div class="choice">'+name+'<button aria-label="Remove '+name+'">Remove</button></div>').join('')+'<div class="actions"><button class="button">Continue to Form</button><button class="button secondary">Keep Browsing</button></div>');
  $$('.choice button',content).forEach((b,i)=>b.onclick=()=>{
    toggleProduct([...picked][i]);
    if(picked.size)reviewList();else modal.close();
  });
  $('.actions button',content).onclick=()=>enquiry('Product enquiry', [...picked]);
  $('.secondary',content).onclick=()=>modal.close();
}
review.onclick=reviewList;
function renderProducts(){
  const term=clean(query.value),group=category.value,form=formFilter.value;
  const matches=products.filter(p=>(!group||p.group===group)&&(!form||p.form===form)&&hasMatch(p,term));
  const filtered=!!query.value||!!group||!!form;
  const visible=full||filtered?matches:matches.slice(0,8);
  clearFilters.hidden=!filtered;
  expand.hidden=filtered||matches.length<=8;
  expand.textContent=full?'Show fewer products':'Show all '+products.length+' products';
  $('#count').textContent=visible.length+' of '+products.length+' products';
  catalog.replaceChildren();
  for(const p of visible){
    const row=document.createElement('div');row.className='product';
    const icon=({Tablet:'Tablets',Capsule:'Capsules','Softgel capsule':'Capsules',Injection:'Injectables',Powder:'Other brands',Gel:'Other brands'})[p.form]||'Liquids';
    row.innerHTML='<button class="name" aria-label="View '+p.key+' details"><svg aria-hidden="true" viewBox="0 0 32 32">'+icons[icon]+'</svg><span>'+p.name+'<small>'+p.form+' · '+p.group+'</small></span></button><button class="pick"></button>';
    $('.name',row).onclick=()=>askProduct(p);
    $('.pick',row).dataset.name=p.key;
    $('.pick',row).onclick=()=>toggleProduct(p.key);
    catalog.append(row);
  }
  if(!matches.length)catalog.innerHTML='<p>No matching products. Try another name or clear the filters.</p>';
  syncPicks();
}
clearFilters.onclick=()=>choose();
expand.onclick=()=>{
  full=!full;renderProducts();
  if(!full)$('.catalogTools').scrollIntoView();
  else $$('.name',catalog)[8].focus({preventScroll:true});
};
for(const el of [category,formFilter,query])el.oninput=()=>{full=false;renderProducts()};
renderProducts();
const guide=$('#guide'), help=$('#help');
// Keep the help launcher clear of controls on narrow screens.
function keepControlsClear(){
  const box=$('#products').getBoundingClientRect();
  const nearList=box.top < innerHeight && box.bottom > innerHeight-110;
  help.classList.toggle('outOfWay',nearList && guide.hidden);
}
window.addEventListener('scroll',keepControlsClear,{passive:true});
window.addEventListener('resize',keepControlsClear);
keepControlsClear();
function showGuide(open){
  guide.hidden=!open;help.setAttribute('aria-expanded',String(open));
  help.setAttribute('aria-label',open?'Close Amaze Bot':'Open Amaze Bot');
  keepControlsClear();
  if(open)$('#hideGuide').focus({preventScroll:true});
}
help.onclick=()=>showGuide(guide.hidden);
$('#hideGuide').onclick=()=>{showGuide(false);help.focus()};
$$('[data-go]').forEach(b=>b.onclick=()=>{
  showGuide(false);if(b.dataset.go==='products')choose();else location.hash=b.dataset.go;
});
document.addEventListener('click',e=>{if(!help.contains(e.target)&&!guide.contains(e.target))showGuide(false)});
$('#openSearch').onclick=()=>{
  openDialog('Search Amaze','<label class="field"><svg><use href="#search"/></svg><input type="search" aria-label="Search Amaze" placeholder="Products, specialties or company information"></label><div id="results" aria-live="polite"></div>');
  const field=$('input',content),results=$('#results');
  const entries=[['About Us','#about'],['Therapeutic Areas','#areas'],['Products','#products'],['Partnerships','#partnerships'],['Careers','#careers'],['FAQs','#faq'],['Contact Us','#contact']].map(([name,hash])=>[name,'Section',()=>{modal.close();location.hash=hash}]);
  entries.push(...groups.map(([g])=>[g,'Therapeutic area',()=>{modal.close();choose(g)}]),...products.map(p=>[p.name,p.form,()=>askProduct(p),p.ingredients]));
  function search(){
    const term=clean(field.value);
    const found=term?entries.filter(r=>clean(r[0]+r[1]+(r[3]||'')).includes(term)):entries.slice(0,5);
    results.replaceChildren();
    found.forEach(([name,type,action])=>{
      const b=document.createElement('button');b.className='result';
      b.innerHTML='<span>'+name+'</span><span>'+type+'</span>';b.onclick=action;results.append(b);
    });
    if(!found.length)results.innerHTML='<p>No results. Try a brand name or specialty.</p>';
  }
  field.oninput=search;search();
};
$('#privacy').onclick=()=>openDialog('Privacy & Terms','<p>Product information is for professional and trade reference. Confirm the current label with Amaze. Images are illustrative.</p><p>Searches and drafts stay in your browser until you submit or copy them. Submitted enquiries are stored in the private Amaze inbox with your contact details, message and time of submission. The site uses a daily request identifier to limit spam.</p><p>When notifications are enabled, our email service processes your enquiry for the company inbox. WhatsApp alerts include only a reference number. WhatsApp and Maps links open separate services.</p><p>Do not send medical records. For privacy questions or deletion requests, email <a href="mailto:info@amazepharma.com">info@amazepharma.com</a>.</p>');

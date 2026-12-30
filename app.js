'use strict';
const $ = (selector, root=document) => root.querySelector(selector);
const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
const nav = $('nav'), menuButton = $('#menuButton');
function showMenu(open) {
  nav.classList.toggle('open',open);
  menuButton.setAttribute('aria-expanded',String(open));
  menuButton.setAttribute('aria-label',open?'Close menu':'Open menu');
  $('use',menuButton).setAttribute('href',open?'#close':'#menu');
}
menuButton.onclick = () => showMenu(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if (!menuButton.contains(e.target)) showMenu(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && nav.classList.contains('open')){showMenu(false);menuButton.focus()}
});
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

const message = $('#message');
const slides = [
  [$('.eyebrow',message).textContent,$('h1',message).innerHTML,$('.intro',message).textContent,'Explore Products','#products','Partner With Us','#partnerships'],
  ['Our formulations','Many forms.<em>One portfolio.</em>','From tablets and capsules to syrups and injectables, explore the formulations available through Amaze.','View Products','#products','Our Specialties','#areas'],
  ['Distribution partnerships','Local roots.<em>Wider reach.</em>','Work with our Hyderabad team to bring Amaze products to pharmacies and healthcare professionals in your region.','Partner With Us','#partnerships','Contact Us','#contact']
];
let current = 0;
const dots = $$('.dots button');
function slide(n){
  current=(n+slides.length)%slides.length;
  const [tag,title,desc,first,link,second,other]=slides[current];
  $$('.scenes img').forEach((img,i)=>img.classList.toggle('show',i===current));
  dots.forEach((dot,i)=>dot.setAttribute('aria-pressed',String(i===current)));
  $('.eyebrow',message).textContent=tag;
  $('h1',message).innerHTML=title;
  $('.intro',message).textContent=desc;
  const [a,b]=$$('a',message);
  a.textContent=first; a.href=link; b.textContent=second; b.href=other;
}
dots.forEach((dot,i)=>dot.onclick=()=>slide(i));
$('.slideControl>button:first-child').onclick=()=>slide(current-1);
$('.slideControl>button:last-child').onclick=()=>slide(current+1);
let touch;
$('.hero').addEventListener('touchstart',e=>touch=e.touches[0],{passive:true});
$('.hero').addEventListener('touchend',e=>{
  if(!touch)return;
  const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;
  if(Math.abs(dx)>60 && Math.abs(dx)>Math.abs(dy)*2)slide(current+(dx<0?1:-1));
  touch=null;
},{passive:true});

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
  fields.person.focus();
  const body=()=>['Hello Amaze team,','',fields.message.value.trim(),'','Regards,',fields.person.value.trim(),fields.company.value.trim(),fields.region.value.trim()].join('\n').replace(/\n{3,}/g,'\n\n');
  const email='info@amazepharma.com';
  form.onsubmit=e=>{
    e.preventDefault();
    status.textContent='Complete sending in your email app. If it didn’t open, copy your draft and email '+email+'.';
    location.href='mailto:'+email+'?subject='+encodeURIComponent(fields.subject.value.trim())+'&body='+encodeURIComponent(body());
  };
  $('#copyDraft').onclick=async()=>{
    if(!form.reportValidity())return;
    const text='To: '+email+'\nSubject: '+fields.subject.value+'\n\n'+body();
    try {await navigator.clipboard.writeText(text);status.textContent='Draft copied. Paste it into your email app and send it to '+email+'.'}
    catch {status.textContent='Select and copy your draft below.\n\n'+text;}
  };
}
$$('[data-topic]').forEach(b=>b.onclick=()=>enquiry(b.dataset.topic));
const areas=$$('.specialties button').map(b=>b.textContent.trim());
const descriptions=[
 'For cardiovascular care, ask for the current cardiology range and pack options available to your pharmacy.',
 'For diabetes care, request the list of formulations and pack sizes distributed in your state.',
 'Ask about our neurology range, including which oral and injectable formulations are available locally.',
 'Request a product list for orthopaedic practice, including information on our joint health range.',
 'For paediatric practice, ask about oral liquids, drops and dry syrups in the current catalogue.',
 'Request the latest women’s health range for gynaecology practices and pharmacies in your area.',
 'Ask for the general practice catalogue, covering oral formulations and other dosage forms for your territory.'
];
function specialty(i){
  openDialog(areas[i],'<p class="eyebrow">Therapeutic area</p><p>'+descriptions[i]+'</p><div class="actions"><button class="button">Request Product List</button><a class="button secondary" href="tel:+919347262850">Call Us</a></div>');
  $('button',content).onclick=()=>enquiry(areas[i]+' products');
}
$$('.specialties button').forEach((b,i)=>b.onclick=()=>specialty(i));

const products=[
 ['Amazyme','Liquids','Syrup','amazyme','200 ml'],
 ['Azimez-500','Tablets','Tablet','azimez','10 × 3 blister pack'],
 ['B Neuro L','Liquids','Syrup','b-neuro-l','200 ml'],
 ['Clavz-DS','Dry syrups','Dry syrup'],
 ['Joint G','Tablets','Tablet','joint-g','5 × 6'],
 ['Menuro','Tablets','Tablet','menuro'],
 ['Menuro +','Injectables','Injection','menuro'],
 ['Ompra 20','Capsules','Capsule',null,'10 × 10 strips'],
 ['Ompra-D','Capsules','Capsule',null,'10 × 10 strips'],
 ['Pantamaze-DSR','Capsules','Capsule','dsr','10 × 10'],
 ['Raboze-DSR','Capsules','Capsule','dsr','10 × 10'],
 ['Vitamez Drops','Liquids','Oral drops','vitamez'],
 ['Vitamez Forte','Capsules','Softgel capsule','vitamez','1 × 10 × 10'],
 ['Vitamez Syrup','Liquids','Syrup','vitamez'],
 ...['Amfer-XT','CARBO-BZF','Ciproze-500','Ciproze-TZ','Clavz-625','Lequin-500','Oflaze-200','Oflaze-O','Pantamaze-40','Paramez-650','Pmogesic MR','SUFIX-O','Vitamez Gold'].map(name=>[name,'Other brands','Ask for details'])
];
const icons={
 Tablets:'<circle cx="16" cy="16" r="12"/><path d="M8 24 24 8"/>',
 Capsules:'<rect x="9" y="2" width="14" height="28" rx="7" transform="rotate(45 16 16)"/><path d="m11 11 10 10"/>',
 Liquids:'<path d="M12 8v3c0 2-4 2-4 6v10q0 2 2 2h12q2 0 2-2V17c0-4-4-4-4-6V8M8 18h16M8 24h16"/><rect x="10" y="3" width="12" height="5" rx="1"/>',
 Injectables:'<path d="M10 3h12v4H10zM12 7v4q-4 3-4 5v11q0 2 2 2h12q2 0 2-2V16q0-2-4-5V7M13 21h6m-3-3v6M9 14h14"/>',
 'Other brands':'<path d="M3 8 16 2l13 6v16l-13 6-13-6zM3 8l13 6 13-6M16 14v16M10 5l13 6"/>'
};
icons['Dry syrups']=icons.Liquids;
const clean=s=>s.toLowerCase().replaceAll('+','plus').replace(/[^a-z0-9]/g,'');
const query=$('#productSearch'),catalog=$('#catalog'),filters=$$('#filters button');
const review=$('#review'),expand=$('#expandList'),clearFilters=$('#clearFilters');
const picked=new Set();
let selected='All',full=false;
function askProduct([name,category,form,photo,pack]){
  const info=category==='Other brands'?'Contact our team to confirm the current formulation and pack size.':form+(pack?' · Listed pack of '+pack:'');
  openDialog(name,(photo?'<img class="pack" src="assets/'+photo+'.jpg" alt="'+name+' packaging">':'')+'<p><strong>'+info+'</strong></p><p class="note">Please confirm current packaging and availability with our team.</p><div class="actions"><button class="button">Enquire Now</button><button class="button secondary">'+(picked.has(name)?'Remove from List':'Add to List')+'</button></div>');
  $('button',content).onclick=()=>enquiry(name);
  $('button:last-child',content).onclick=()=>{toggleProduct(name);modal.close()};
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
  openDialog('Your product enquiry','<p>Review your selection before preparing an email.</p>'+[...picked].map(name=>'<div class="choice">'+name+'<button aria-label="Remove '+name+'">Remove</button></div>').join('')+'<div class="actions"><button class="button">Prepare Email</button><button class="button secondary">Keep Browsing</button></div>');
  $$('.choice button',content).forEach((b,i)=>b.onclick=()=>{
    toggleProduct([...picked][i]);
    if(picked.size)reviewList();else modal.close();
  });
  $('.actions button',content).onclick=()=>enquiry('Product enquiry', [...picked]);
  $('.secondary',content).onclick=()=>modal.close();
}
review.onclick=reviewList;
function renderProducts(){
  const term=clean(query.value);
  const matches=products.filter(p=>(selected==='All'||p[1]===selected) && [p[0],p[1],p[2],p[0]+p[2]].some(s=>clean(s).includes(term)));
  const filtered=!!term||selected!=='All';
  const visible=full||filtered?matches:matches.slice(0,8);
  clearFilters.hidden=!filtered;
  expand.hidden=filtered||matches.length<=8;
  expand.textContent=full?'Show fewer products':'Show all '+products.length+' products';
  $('#count').textContent=visible.length+' of '+products.length+' products';
  catalog.replaceChildren();
  for(const p of visible){
    const row=document.createElement('div');row.className='product';
    row.innerHTML='<button class="name" aria-label="View '+p[0]+' details"><svg aria-hidden="true" viewBox="0 0 32 32">'+icons[p[1]]+'</svg><span>'+p[0]+'<small>'+p[2]+'</small></span></button><button class="pick"></button>';
    $('.name',row).onclick=()=>askProduct(p);
    $('.pick',row).dataset.name=p[0];
    $('.pick',row).onclick=()=>toggleProduct(p[0]);
    catalog.append(row);
  }
  if(!matches.length)catalog.innerHTML='<p>No matching products. Try another name or clear the filters.</p>';
  syncPicks();
}
function applyFilter(b){
  selected=b.textContent;
  filters.forEach(btn=>btn.setAttribute('aria-pressed',String(btn===b)));
  full=false;renderProducts();
}
filters.forEach(b=>b.onclick=()=>applyFilter(b));
clearFilters.onclick=()=>{query.value='';applyFilter(filters[0]);query.focus()};
expand.onclick=()=>{
  full=!full;renderProducts();
  if(!full)$('.catalogTools').scrollIntoView();
  else $$('.name',catalog)[8].focus({preventScroll:true});
};
$$('[data-brand]').forEach(b=>b.onclick=()=>{
  query.value=b.dataset.brand;applyFilter(filters[0]);$('.catalogTools').scrollIntoView();
});
query.oninput=()=>{full=false;renderProducts()};
renderProducts();
$('#openSearch').onclick=()=>{
  openDialog('Search Amaze','<label class="field"><svg><use href="#search"/></svg><input type="search" aria-label="Search Amaze" placeholder="Products, specialties or company information"></label><div id="results" aria-live="polite"></div>');
  const field=$('input',content),results=$('#results');
  const entries=[['About Us','#about'],['Therapeutic Areas','#areas'],['Products','#products'],['Partnerships','#partnerships'],['Contact Us','#contact']].map(([name,hash])=>[name,'Section',()=>{modal.close();location.hash=hash}]);
  entries.push(...areas.map((a,i)=>[a,'Therapeutic area',()=>specialty(i)]),...products.map(p=>[p[0],p[2],()=>askProduct(p)]));
  function search(){
    const term=clean(field.value);
    const found=term?entries.filter(r=>clean(r[0]+r[1]).includes(term)):entries.slice(0,5);
    results.replaceChildren();
    found.forEach(([name,type,action])=>{
      const b=document.createElement('button');b.className='result';
      b.innerHTML='<span>'+name+'</span><span>'+type+'</span>';b.onclick=action;results.append(b);
    });
    if(!found.length)results.innerHTML='<p>No results. Try a brand name or specialty.</p>';
  }
  field.oninput=search;search();
};
$('#privacy').onclick=()=>openDialog('Privacy & Terms','<p>This site does not set advertising cookies or save enquiry forms. Searches and drafts stay in your browser. Copy Draft places text on your clipboard. Open Email App passes the draft to your email application.</p><p>When you send an email or call, the team will use your details to respond. Please avoid sharing medical records or patient information. The hosting provider may process technical access logs.</p><p>Product references are for identification and trade enquiries only. Availability can change. The people and settings shown are illustrative.</p><p>For privacy questions, email <a href="mailto:info@amazepharma.com">info@amazepharma.com</a>.</p>');

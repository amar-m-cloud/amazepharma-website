export default {
  async fetch(request,env){
    let path=new URL(request.url).pathname;
    if(path.startsWith('/api/'))return api(request,env);
    if(path==='/')path='/index.html';
    const file=files[path];
    if(!file||!['GET','HEAD'].includes(request.method))return new Response('Not found',{status:404});
    const headers={'content-type':file[0],'cache-control':'private, no-cache','x-content-type-options':'nosniff','referrer-policy':'no-referrer',
      'content-security-policy':"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'self'"};
    return new Response(request.method==='HEAD'?null:Uint8Array.from(atob(file[1]),c=>c.charCodeAt(0)),{headers});
  }
};

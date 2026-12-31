import {readFileSync as read,writeFileSync as write,readdirSync,mkdirSync,copyFileSync} from 'node:fs';
const types={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css',jpg:'image/jpeg',webp:'image/webp',woff:'font/woff',xml:'application/xml',txt:'text/plain'};
const files={};
for(const key of readdirSync('web',{recursive:true})){
  const type=types[key.split('.').pop()];
  if(type)files['/'+key.replace(/\\/g,'/')]=[type,read('web/'+key).toString('base64')];
}
mkdirSync('dist/server',{recursive:true});mkdirSync('dist/.openai',{recursive:true});
copyFileSync('.openai/hosting.json','dist/.openai/hosting.json');
write('dist/server/index.js',read('server/api.mjs','utf8')+'\nconst files='+JSON.stringify(files)+';\n'+read('server/site.mjs','utf8'));

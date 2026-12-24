import fs from 'node:fs';
const files={};
for (const file of fs.readdirSync('dist',{withFileTypes:true})){
 if(!file.isFile())continue;
 const name=file.name;
 const type=({html:'text/html',js:'text/javascript',css:'text/css',xml:'application/xml',txt:'text/plain',svg:'image/svg+xml',webp:'image/webp'})[name.split('.').pop()];
 if(!type)throw Error(name);
 files['/'+name]=[type,fs.readFileSync('dist/'+name,type==='image/webp'?'base64':'utf8')];
}
fs.mkdirSync('dist/server',{recursive:true});
fs.mkdirSync('dist/.openai',{recursive:true});
fs.copyFileSync('.openai/hosting.json','dist/.openai/hosting.json');
fs.writeFileSync('dist/server/index.js','const assets='+JSON.stringify(files)+';\n'+files['/prices.js'][1]+'\n'+fs.readFileSync('worker.mjs','utf8'));


const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=__dirname,out=path.join(root,'dist');
const api='https://audesc-events-api-testes.onrender.com',sb='https://vdtwfqnjfqswliefwccx.supabase.co';
const key='sb_publishable_tWszpsCEaIPcM3BDbqls1A_ULBnfV_H';
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out);
const csp="default-src 'self'; connect-src 'self' "+api+' '+sb+" https://nominatim.openstreetmap.org; script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net https://cdn.paddle.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; media-src 'self' blob: data: "+sb+" "+api+"; font-src 'self' data:; object-src 'none'; base-uri 'self'; form-action 'self'";
function copy(dir){for(const item of fs.readdirSync(path.join(root,dir),{withFileTypes:true})){
 const rel=path.join(dir,item.name);if(item.isDirectory()){if(['data','live'].includes(rel))copy(rel);continue;}
 if(!/\.(html|css|js|webmanifest|png|jpg|jpeg|svg|ico|woff2?)$/.test(item.name))continue;
 if(item.name.startsWith('test-'))continue;
 let text=fs.readFileSync(path.join(root,rel));
 if(/\.(html|js|webmanifest)$/.test(item.name)){
  text=text.toString().replaceAll('https://audesc-events-api.onrender.com',api).replaceAll('https://xcmeirgmpbiwodkvuaus.supabase.co',sb).replaceAll('sb_publishable_0O38-ahRI_iRA-oyKIaOew_QgWjBpkW',key).replaceAll('wss://audesc-live-dh77x30o.livekit.cloud','');
  if(item.name.endsWith('.html')){
   text=text.replace(/<head[^>]*>/i,m=>m+'<meta name="robots" content="noindex,nofollow"><meta http-equiv="Content-Security-Policy" content="'+csp+'">');
   text=text.replace(/<body[^>]*>/i,m=>m+'<aside aria-label="Ambiente de testes" style="padding:12px;background:#fff3b0;color:#111;border:2px solid #333;font:1rem system-ui"><strong>AUDESC — AMBIENTE DE TESTES.</strong> Use somente dados fictícios e a senha exclusiva de testes. Pagamentos, e-mails e transmissão ao vivo ainda não estão habilitados.</aside>');
   text=text.replace(/<title>/i,'<title>TESTES — ');
  }
  assert(!text.includes('https://audesc-events-api.onrender.com'),rel);
  assert(!text.includes('xcmeirgmpbiwodkvuaus.supabase.co'),rel);
 }
 const dest=path.join(out,rel);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,text);
}}
copy('');fs.writeFileSync(path.join(out,'robots.txt'),'User-agent: *\nDisallow: /\n');
console.log('Audesc test build: isolated API/Auth, production connections blocked, LiveKit disabled.');

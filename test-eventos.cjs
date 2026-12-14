'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {parseHTML}=require('linkedom');

function carregarPagina(file,agora){
 const {window}=parseHTML(fs.readFileSync(file,'utf8'));
 const storage=new Map();
 const contexto={window,document:window.document,URLSearchParams,
  Date:class extends Date{static now(){return Date.parse(agora);}},
  localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},
  setTimeout(){},location:{search:''}};
 vm.createContext(contexto);
 const script=[...window.document.querySelectorAll('script')].find(s=>s.textContent.includes('function isPast'));
 vm.runInContext(script.textContent.replace('aplicarEstadoInicial().then(load);',''),contexto);
 return contexto;
}

for(const file of ['index.html','eventos.html']){
 test(file+': os dois eventos de julho sem duração aparecem em anteriores',()=>{
  const c=carregarPagina(file,'2026-12-14T17:57:00Z');
  c.fixtures=[
   {id:'851b62d7-1b7d-4940-883e-dfabb00ca0c0',titulo_publicado:'Notificações',data_evento:'2026-07-31T11:20:00+00:00',duracao_horas:null},
   {id:'25afe209-a75c-4a76-a6c9-db0112724b0b',titulo_publicado:'Transmissão a distância',data_evento:'2026-07-31T17:11:00+00:00',duracao_horas:null}
  ];
  vm.runInContext('eventos=fixtures;render();',c);
  assert.equal(c.document.querySelectorAll('#listaAnteriores a').length,2);
  assert.equal(c.document.querySelectorAll('#listaProximos a').length,0);
  assert.equal(c.document.querySelectorAll('#listaLive a').length,0);
  assert.match(c.document.querySelector('#summary').textContent,/Futuros: 0\. Ao vivo: 0\./);
 });

 test(file+': classificação respeita início e encerramento, com e sem duração',()=>{
  const c=carregarPagina(file,'2026-12-14T17:00:00Z');
  for(const [data,duracao,esperado] of [
   ['2026-12-14T18:00:00Z',null,'futuro'],
   ['2026-12-14T16:00:00Z',undefined,'anterior'],
   ['2026-12-14T16:00:00Z','','anterior'],
   ['2026-12-14T16:00:00Z',0,'anterior'],
   ['2026-12-14T16:00:00Z','inválida','anterior'],
   ['2026-12-14T16:00:00Z',2,'ao vivo'],
   ['2026-12-14T16:00:00Z','2','ao vivo'],
   ['2026-12-14T15:00:00Z',2,'ao vivo'],
   ['2026-12-14T14:59:59Z',2,'anterior'],
   ['2026-12-14T18:00:00Z',2,'futuro']
  ]){
   c.eventoTeste={data_evento:data,duracao_horas:duracao};
   const resultado=vm.runInContext('isLive(eventoTeste)?"ao vivo":isPast(eventoTeste)?"anterior":"futuro"',c);
   assert.equal(resultado,esperado,JSON.stringify(c.eventoTeste));
  }
 });
}

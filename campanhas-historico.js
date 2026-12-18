/* ============================================================
   HISTÓRICO DE CONTATOS NO CARD
   Mostra, dentro do card, cada tentativa registrada: número, data,
   canal, o que foi feito, observação e quem registrou.
   Lê a tabela de interações (window.CAMP_TBL.interacoes; padrão 'campanha_interacoes').
   ============================================================ */
(function(){
const TI=(window.CAMP_TBL&&window.CAMP_TBL.interacoes)||'campanha_interacoes';
const HIST={};
const st=document.createElement('style');st.textContent=`
.hist{margin-top:18px;border-top:1px solid var(--borda);padding-top:14px}
.hist h4{font-family:'Barlow Condensed',sans-serif;font-size:17px;margin:0 0 8px;display:flex;align-items:center;gap:8px}
.hist h4 small{font-family:inherit;font-size:12px;color:var(--texto2);font-weight:400}
.hist-it{display:grid;grid-template-columns:44px 1fr;gap:10px;padding:9px 0;border-bottom:1px dashed var(--borda)}
.hist-it:last-child{border-bottom:none}
.hist-n{width:40px;height:40px;border-radius:50%;background:var(--fundo3);border:1px solid var(--borda);display:flex;align-items:center;justify-content:center;font-family:'Barlow Condensed',sans-serif;font-weight:700;font-size:14px;color:var(--laranja)}
.hist-n.cp{width:26px;height:26px;margin:7px 0 0 14px;font-size:13px;color:var(--texto2)}
.hist-n.c{color:var(--azul);font-size:16px}
.hist-l1{font-size:13px;color:var(--texto2)}.hist-l1 b{color:var(--texto)}
.hist-l2{font-size:13.5px;margin-top:2px}
.hist-l3{font-size:12.5px;color:var(--texto2);margin-top:3px;font-style:italic}
.hist-vazio{font-size:13px;color:var(--texto2);padding:6px 0}`;
document.head.appendChild(st);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
function rotulo(k){
  const a=(typeof ACOES_CONTATO!=='undefined'&&ACOES_CONTATO.find(x=>x.k===k))||(typeof ACOES_COMPROMISSO!=='undefined'&&ACOES_COMPROMISSO.find(x=>x.k===k));
  return a?a.l:k;
}
function quem(i){
  if(i.registrado_por)return i.registrado_por;
  if(i.treinador_id&&typeof nomeTreinador==='function'){const t=nomeTreinador(i.treinador_id);if(t&&t!=='-')return t+' (treinador)'}
  if(i.consultora_id&&typeof nomeConsultora==='function'){const c=nomeConsultora(i.consultora_id);if(c&&c!=='-')return c}
  return '';
}
function dataBR(d,ms){
  try{if(d)return new Date(d+'T12:00:00').toLocaleDateString('pt-BR',{weekday:'short',day:'2-digit',month:'2-digit',year:'2-digit'});if(ms)return new Date(Number(ms)).toLocaleDateString('pt-BR')}catch(e){}
  return '-';
}
function hora(ms){try{return ms?new Date(Number(ms)).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}):''}catch(e){return''}}
window.histHtml=function(lista){
  if(!lista)return `<div class="hist"><h4>📜 Histórico de contatos</h4><div class="hist-vazio">Carregando...</div></div>`;
  // Vários contatos no mesmo dia: o 1º conta a tentativa, os seguintes são complemento dela
  const chave=i=>i.data+'|'+(i.tentativa_numero||'');
  const tent=new Set(lista.filter(i=>i.canal!=='compromisso').map(chave)).size;
  const compl=i=>i.canal!=='compromisso'&&i.tentativa_numero&&lista.some(o=>o!==i&&o.canal!=='compromisso'&&chave(o)===chave(i)&&Number(o.created_at||0)<Number(i.created_at||0));
  return `<div class="hist"><h4>📜 Histórico de contatos <small>${lista.length?`${tent} tentativa(s)${lista.length>tent?' · '+(lista.length-tent)+' registro(s) de compromisso':''}`:''}</small></h4>
    ${lista.length?lista.map(i=>{const comp=i.canal==='compromisso';const cp=compl(i);
      const acoes=String(i.resultado||'').split(',').filter(Boolean).map(rotulo);
      const q=quem(i);
      return `<div class="hist-it"><div class="hist-n ${comp?'c':''} ${cp?'cp':''}">${comp?'📅':(cp?'+':(i.tentativa_numero?i.tentativa_numero+'ª':'•'))}</div><div>
        <div class="hist-l1"><b>${dataBR(i.data,i.created_at)}</b>${hora(i.created_at)?' às '+hora(i.created_at):''}${q?' · por <b>'+esc(q)+'</b>':''}${!comp&&i.canal?' · '+esc(i.canal):''}${comp?' · compromisso':''}${cp?' · <span style="color:var(--laranja)">complemento da '+i.tentativa_numero+'ª tentativa</span>':''}</div>
        <div class="hist-l2">${acoes.length?acoes.map(a=>'✓ '+esc(a)).join(' &nbsp; '):'<span style="color:var(--texto2)">sem ação marcada</span>'}</div>
        ${i.nota?`<div class="hist-l3">"${esc(i.nota)}"</div>`:''}</div></div>`}).join(''):'<div class="hist-vazio">Nenhum contato registrado ainda. A 1ª tentativa aparece aqui assim que for registrada.</div>'}
  </div>`;
};
window.histCarregar=async function(cardId,forcar){
  if(HIST[cardId]&&!forcar)return HIST[cardId];
  try{HIST[cardId]=await sbGet(TI,`card_id=eq.${encodeURIComponent(cardId)}&canal=neq.registro&order=created_at.desc&limit=200`)}catch(e){console.error(e);HIST[cardId]=[]}
  return HIST[cardId];
};
function anexar(cardId){
  const body=document.getElementById('cardModalBody');if(!body)return;
  let el=body.querySelector('.hist-wrap');if(!el){el=document.createElement('div');el.className='hist-wrap';body.appendChild(el)}
  el.innerHTML=histHtml(HIST[cardId]);
  if(!HIST[cardId])histCarregar(cardId).then(()=>{if(typeof cardAberto!=='undefined'&&cardAberto&&cardAberto.id===cardId){const e2=document.querySelector('#cardModalBody .hist-wrap');if(e2)e2.innerHTML=histHtml(HIST[cardId])}});
}
// Segurança: se o banco ainda não tem a coluna registrado_por, grava o contato sem ela (nunca perde o registro)
const origPost=window.sbPost;
if(typeof origPost==='function'){window.sbPost=async function(t,b){try{return await origPost.apply(this,arguments)}catch(e){
  if(t===TI&&/registrado_por/.test(String(e&&e.message))){const sem=Array.isArray(b)?b.map(x=>{const y={...x};delete y.registrado_por;return y}):(()=>{const y={...b};delete y.registrado_por;return y})();return origPost.call(this,t,sem)}
  throw e}}}
// Depois de desenhar o card, acrescenta o histórico no fim
const origRender=window.renderCardModalBody;
if(typeof origRender==='function'){window.renderCardModalBody=function(){const r=origRender.apply(this,arguments);try{if(cardAberto)anexar(cardAberto.id)}catch(e){console.warn(e)}return r}}
// Ao abrir o card, sempre busca o histórico atualizado
const origAbrir=window.abrirCardModal;
if(typeof origAbrir==='function'){window.abrirCardModal=async function(id){delete HIST[id];return origAbrir.apply(this,arguments)}}
// Depois de registrar um contato ou compromisso, atualiza o histórico
['registrarContatoCard','registrarCompromissoCard'].forEach(fn=>{
  const o=window[fn];if(typeof o!=='function')return;
  window[fn]=async function(){const id=cardAberto&&cardAberto.id;const r=await o.apply(this,arguments);if(id){delete HIST[id];await histCarregar(id);if(document.getElementById('cardModalBody')&&cardAberto&&cardAberto.id===id)anexar(id)}return r};
});
})();

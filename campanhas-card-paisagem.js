/* ============================================================
   CARD EM PAISAGEM (computador)
   Abre o card da campanha em 3 colunas, numa tela só:
   1 · Cliente (dados, classificação, qualificação, observações)
   2 · O que fazer agora (tentativa, scripts da cadência, registro)
   3 · Histórico de contatos (rola por dentro)
   A tela não rola: cada coluna rola sozinha se precisar.
   Em tela estreita (menos de 900 px) o card continua no formato antigo.
   ============================================================ */
(function(){
if(window.CARD_PAISAGEM===false)return;
const st=document.createElement('style');st.textContent=`
#m-card.pais .modal{max-width:1380px!important;width:96vw!important;height:90vh;max-height:90vh;display:flex;flex-direction:column;overflow:hidden;padding:0}
#m-card.pais .modal-hd{padding:14px 22px 12px;margin-bottom:0;border-bottom:1px solid var(--borda);flex-wrap:wrap;gap:8px}
#m-card.pais #cardModalBody{flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.45fr) minmax(0,1fr)}
.pc-col{overflow-y:auto;min-height:0;padding:16px 20px 20px}
.pc-col+.pc-col{border-left:1px solid var(--borda)}
.pc-col.c2{background:rgba(255,255,255,.015)}
.pc-tit{font-family:'Barlow Condensed',sans-serif;font-size:13px;letter-spacing:.09em;text-transform:uppercase;color:var(--texto2);margin:0 0 12px;display:flex;align-items:center;gap:8px}
.pc-tit b{display:inline-flex;width:20px;height:20px;border-radius:50%;align-items:center;justify-content:center;background:var(--laranja);color:#0E0E0E;font-size:12px}
.pc-col .at-perfil-box{flex-wrap:wrap}
.pc-col.c3 .hist{margin-top:0;border-top:none;padding-top:0}
.pc-col.c3 .hist h4{display:none}
.pc-head{display:flex;flex-wrap:wrap;align-items:center;gap:6px;flex:1;margin-left:14px}
.pc-pill{font-size:12px;padding:4px 10px;border-radius:20px;border:1px solid var(--borda);color:var(--texto2);background:var(--fundo3);white-space:nowrap}
.pc-pill.et{border-color:var(--laranja);color:var(--laranja);cursor:pointer}
.pc-pill.et:hover{background:color-mix(in srgb,var(--laranja) 12%,transparent)}
.pc-tabs{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px}
.pc-tab{font-size:11.5px;padding:5px 9px;border-radius:8px;border:1px solid var(--borda);background:var(--fundo3);color:var(--texto2);cursor:pointer;font-family:inherit}
.pc-tab:hover{color:var(--texto)}
.pc-tab.sug{border-color:var(--laranja);color:var(--laranja)}
.pc-tab.on{background:var(--laranja);border-color:var(--laranja);color:#0E0E0E;font-weight:700}
.pc-tab.feita{opacity:.55}
.pc-col .at-checks{display:grid;grid-template-columns:1fr 1fr;gap:0 6px}
.pc-col .at-check-item{padding:7px 10px}
.pc-aqui summary{cursor:pointer;font-size:12px;color:var(--texto2);margin:-4px 0 12px}

/* Tema "cartões": três blocos separados, o do meio em destaque */
#m-card.tm-cartoes .modal{background:#0B0B0B}
#m-card.tm-cartoes #cardModalBody{gap:14px;padding:14px}
#m-card.tm-cartoes .pc-col{border:1px solid var(--borda);border-radius:14px}
#m-card.tm-cartoes .pc-col.c1{background:#141414}
#m-card.tm-cartoes .pc-col.c2{background:color-mix(in srgb,var(--laranja) 6%,var(--fundo2));border-color:color-mix(in srgb,var(--laranja) 50%,transparent);--fundo3:color-mix(in srgb,var(--laranja) 9%,var(--fundo2))}
#m-card.tm-cartoes .pc-col.c3{background:#11151A;border-color:rgba(74,159,224,.28)}
#m-card.tm-cartoes .pc-col.c3 .pc-tit b{background:var(--azul)}
#m-card.tm-cartoes .pc-col.c1 .pc-tit b{background:#8f897f}
#m-card.tm-cartoes .pc-col.c2 .pc-tit{color:var(--laranja)}
#m-card.tm-cartoes .pc-col.c3 .pc-tit{color:var(--azul)}
/* Tema "claro": tela clara, meio em branco, laterais em tons suaves */
#m-card.tm-claro .modal{--fundo2:#EFECE6;--fundo3:#FFFFFF;--texto:#1D1B18;--texto2:#6A645A;--borda:rgba(29,27,24,.13);--azul:#2F7FC0;--verde:#1E9A5E;background:#E9E5DD;color:var(--texto)}
#m-card.tm-claro .modal-hd{background:#FFFFFF}
#m-card.tm-claro .modal-hd h3,#m-card.tm-claro .btn-x{color:#1D1B18}
#m-card.tm-claro #cardModalBody{gap:14px;padding:14px}
#m-card.tm-claro .pc-col{border:1px solid var(--borda);border-radius:14px}
#m-card.tm-claro .pc-col.c1{background:#F6F4EF}
#m-card.tm-claro .pc-col.c2{background:#FFFFFF;border-color:color-mix(in srgb,var(--laranja) 55%,transparent);box-shadow:0 2px 10px rgba(0,0,0,.06);--fundo3:#FAF8F4}
#m-card.tm-claro .pc-col.c3{background:#EEF3F8}
#m-card.tm-claro .pc-col.c3 .pc-tit b{background:var(--azul);color:#fff}
#m-card.tm-claro .pc-col.c1 .pc-tit b{background:#8f897f;color:#fff}
#m-card.tm-claro .pc-col.c2 .pc-tit{color:var(--laranja)}
#m-card.tm-claro .pc-col.c3 .pc-tit{color:var(--azul)}
#m-card.tm-claro .at-perfil-btn.ativo{color:#1D1B18}
#m-card.tm-claro .pc-tab.on{color:#fff}
#m-card.tm-claro .hist-n{background:#fff}
#m-card.tm-claro .at-proxima{background:color-mix(in srgb,var(--laranja) 10%,transparent)}
.pc-aviso{font-size:12px;color:var(--azul,#5aa9e6);margin:-6px 0 12px}
@media(max-width:1180px){#m-card.pais #cardModalBody{grid-template-columns:minmax(0,1fr) minmax(0,1.35fr);grid-auto-rows:max-content;align-content:start;overflow-y:auto}
 .pc-col{overflow:visible;min-height:auto}.pc-col.c3{grid-column:1/-1;border-left:none;border-top:1px solid var(--borda)}}`;
document.head.appendChild(st);

const ativo=()=>window.innerWidth>=900;
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const PERFIL_NOME={leads:'Leads',renovacao:'Renovação',rematricula:'Rematrícula',sucesso:'Sucesso do Cliente'};

function cabecalho(c){
  const hd=document.querySelector('#m-card .modal-hd');if(!hd)return;
  hd.querySelectorAll('.pc-head').forEach(e=>e.remove());
  if(!ativo())return;
  const et=((typeof ETAPAS!=='undefined'&&ETAPAS[c.perfil])||[]).find(e=>e.k===c.etapa_atual);
  const total=(typeof ehEspacoGefit==='function'&&ehEspacoGefit())?scriptsDoPerfil(c.perfil).length:c.cadencia_total;
  const d=document.createElement('div');d.className='pc-head';
  d.innerHTML=`<span class="pc-pill">${esc(PERFIL_NOME[c.perfil]||c.perfil)}</span>
    <span class="pc-pill et" title="Mudar a etapa manualmente" onclick="pcMudarEtapa()">Etapa: ${esc(et?et.l:c.etapa_atual)} ▾</span>
    ${c.status==='ativo'?`<span class="pc-pill">${c.cadencia_atual} de ${total||'-'} tentativas</span>`:`<span class="pc-pill">${esc(c.status)}</span>`}
    <span class="pc-pill">👤 ${esc(typeof nomeConsultora==='function'?nomeConsultora(c.consultora_id):'-')}</span>
    ${typeof kbCampanha!=='undefined'&&kbCampanha?`<span class="pc-pill">${esc(kbCampanha.nome)}</span>`:''}`;
  const x=hd.querySelector('.btn-x');hd.insertBefore(d,x);
}
window.pcMudarEtapa=function(){
  const w=document.getElementById('dadosCardWrap');
  if(w&&w.style.display==='none'&&typeof toggleDadosCard==='function')toggleDadosCard();
  const s=document.getElementById('moverEtapaSel');if(s){s.scrollIntoView({behavior:'smooth',block:'center'});setTimeout(()=>s.focus(),300)}
};

function abasScripts(c,col2){
  if(typeof scriptsDoPerfil!=='function'||typeof textoScript!=='function')return;
  const box=col2.querySelector('.at-script-box');const prox=col2.querySelector('.at-proxima');
  if(!box||!prox||!/Tentativa/.test(prox.textContent))return; // só no modo cadência
  const scripts=scriptsDoPerfil(c.perfil);const sug=c.cadencia_atual;
  const total=Math.min(scripts.length,(typeof ehEspacoGefit==='function'&&ehEspacoGefit())?scripts.length:(c.cadencia_total||scripts.length));
  const curto=t=>String(t||'').replace(/^D-?\d+\s*·\s*/,'').split('·')[0].trim().slice(0,26);
  const tabs=document.createElement('div');tabs.className='pc-tabs';
  tabs.innerHTML=scripts.slice(0,total).map((s,k)=>`<button class="pc-tab ${k===sug?'sug on':''} ${k<sug?'feita':''}" data-k="${k}" title="${esc(s.tipo)}">T${k+1} · ${esc(curto(s.tipo))}</button>`).join('')
    +(typeof abrirBibliotecaAcademia==='function'?`<button class="pc-tab" onclick="abrirBibliotecaAcademia({funil:(typeof FUNIL_POR_PERFIL!=='undefined'&&FUNIL_POR_PERFIL['${c.perfil}'])||'leads'})">📚 Outros scripts</button>`:'');
  prox.after(tabs);
  const aviso=document.createElement('div');aviso.className='pc-aviso';aviso.style.display='none';tabs.after(aviso);
  const tipoEl=box.querySelector('.at-script-tipo');const tipoOrig=tipoEl?tipoEl.textContent:'';
  const txtEl=box.querySelector('#scriptAtendimentoTexto');const txtOrig=txtEl?txtEl.innerHTML:'';
  tabs.querySelectorAll('.pc-tab[data-k]').forEach(b=>b.onclick=()=>{
    const k=+b.dataset.k;tabs.querySelectorAll('.pc-tab[data-k]').forEach(x=>x.classList.toggle('on',x===b));
    if(k===sug){if(tipoEl)tipoEl.textContent=tipoOrig;if(txtEl)txtEl.innerHTML=txtOrig;aviso.style.display='none';return}
    if(tipoEl)tipoEl.textContent=`Tentativa ${k+1} · ${scripts[k].tipo}`;
    if(txtEl)txtEl.innerHTML=textoScript(scripts[k].texto,c.nome);
    aviso.style.display='block';aviso.textContent=`Você está consultando a tentativa ${k+1}. O registro abaixo continua sendo da tentativa ${sug+1}.`;
  });
}

function montar(){
  const modal=document.getElementById('m-card');const body=document.getElementById('cardModalBody');
  if(!modal||!body||typeof cardAberto==='undefined'||!cardAberto)return;
  const c=cardAberto;
  modal.classList.toggle('pais',ativo());
  ['tm-cartoes','tm-claro'].forEach(k=>modal.classList.remove(k));const tm=window.CARD_PAISAGEM_TEMA||(window.temaClaro&&temaClaro()?'claro':'cartoes');if(ativo()&&tm)modal.classList.add('tm-'+tm);cabecalho(c);
  const faixa=(window.GFCamp&&window.GFCamp.faixaCard)?window.GFCamp.faixaCard(c,typeof kbCampanha!=='undefined'?kbCampanha:null):null;
  const missao=(window.GFCamp&&window.GFCamp.missaoCard)?(window.GFCamp.missaoCard(c,typeof kbCampanha!=='undefined'?kbCampanha:null)||(window.GFCamp.resgateCard&&window.GFCamp.resgateCard(c,typeof kbCampanha!=='undefined'?kbCampanha:null))):null;
  if(!ativo()){if(missao)body.prepend(missao);if(faixa)body.prepend(faixa);return;}
  const col=(cls,n,t)=>{const d=document.createElement('div');d.className='pc-col '+cls;d.innerHTML=`<div class="pc-tit"><b>${n}</b>${t}</div>`;return d};
  const c1=col('c1',1,'Cliente'),c2=col('c2',2,'O que fazer agora'),c3=col('c3',3,'Histórico de contatos');
  const fim1=[];let inicioAcao=false;
  [...body.children].forEach(el=>{
    if(el.tagName==='BR')return el.remove();
    if(el.classList.contains('hist-wrap'))return c3.appendChild(el);
    const oc=el.getAttribute('onclick')||'';
    if(el.id==='btnToggleDados'||el.id==='dadosCardWrap'||/abrirModalPerda/.test(oc))return fim1.push(el);
    if(!inicioAcao&&(el.classList.contains('at-perfil-box')||el.classList.contains('at-qual-box')))return c1.appendChild(el);
    inicioAcao=true;c2.appendChild(el);
  });
  if(fim1.length){const sep=document.createElement('div');sep.style.cssText='border-top:1px solid var(--borda);margin:16px 0 10px';c1.appendChild(sep);fim1.forEach(e=>c1.appendChild(e))}
  body.innerHTML='';body.append(c1,c2,c3);
  abasScripts(c,c2);
  if(missao)c2.prepend(missao);
  if(faixa)c2.prepend(faixa);
  // Bloco do AQÚI vira um "ver como aplica", fechado, para o script ficar à vista
  [...c2.children].forEach(el=>{if(el.tagName==='DIV'&&/aplica o AQ/.test(el.textContent)&&!el.querySelector('.at-script-box')){const d=document.createElement('details');d.className='pc-aqui';d.innerHTML='<summary>Como esta mensagem aplica o AQÚI ▸</summary>';el.before(d);d.appendChild(el)}});
}
const orig=window.renderCardModalBody;
if(typeof orig==='function')window.renderCardModalBody=function(){const r=orig.apply(this,arguments);try{montar()}catch(e){console.warn('card paisagem',e)}return r};
// Só redesenha quando cruza o limite de largura (para não apagar o que está sendo digitado)
let ult=ativo();
window.addEventListener('resize',()=>{if(ativo()===ult)return;ult=ativo();const m=document.getElementById('m-card');if(m&&m.classList.contains('open')&&typeof renderCardModalBody==='function')renderCardModalBody()});
})();

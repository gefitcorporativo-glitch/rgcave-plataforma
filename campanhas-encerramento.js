/* ============================================================
   ENCERRAMENTO DE CAMPANHA
   - Só gestor(a)/admin encerra.
   - Fotografia do fechamento salva na campanha (não editável): por coluna,
     por consultor(a), convertidos, vendas, cadência futura e perdas.
   - Campanha encerrada fica travada (só consulta).
   - Envio de cards por coluna (e por card) para uma campanha nova ou ativa.
     O card MUDA de campanha (não fica em duas).
   - Tela de fechamento para TV e impressão em PDF.
   Depende das globais de campanhas.html: sessao, kbCampanha, kbCards, kbPerfilAtivo,
   vendasCampanha, minhasCampanhas, ETAPAS, PERFIL_LABEL, consultoras, sbGet, sbPost,
   toast, nomeConsultora, ehRestrito, carregarCardsKanban, renderKanbanBoard, renderKbSummary.
   Nomes de tabela: window.CAMP_TBL (as cópias dos clientes usam prefixo).
   ============================================================ */
(function(){
const T=Object.assign({campanhas:'campanhas',cards:'campanha_cards'},window.CAMP_TBL||{});
const css=`
.enc-ov{position:fixed;inset:0;background:rgba(0,0,0,.72);z-index:600;display:flex;align-items:flex-start;justify-content:center;padding:28px 16px;overflow-y:auto}
.enc-box{background:var(--fundo2);border:1px solid var(--borda);border-radius:16px;width:100%;max-width:860px;padding:24px 26px;color:var(--texto)}
.enc-box h3{font-family:'Barlow Condensed',sans-serif;font-size:26px;margin:0 0 4px}
.enc-sub{color:var(--texto2);font-size:13.5px;margin-bottom:16px;line-height:1.5}
.enc-steps{display:flex;gap:6px;margin-bottom:18px;flex-wrap:wrap}
.enc-steps span{font-size:12px;padding:5px 11px;border-radius:20px;border:1px solid var(--borda);color:var(--texto2)}
.enc-steps span.on{background:var(--laranja);border-color:var(--laranja);color:#111;font-weight:700}
.enc-steps span.ok{color:var(--verde);border-color:var(--verde)}
.enc-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:10px;margin:10px 0 16px}
.enc-kpi{background:var(--fundo3);border:1px solid var(--borda);border-radius:12px;padding:12px}
.enc-kpi b{display:block;font-family:'Barlow Condensed',sans-serif;font-size:28px;line-height:1}
.enc-kpi span{font-size:11px;color:var(--texto2);text-transform:uppercase;letter-spacing:.5px}
.enc-tab{width:100%;border-collapse:collapse;font-size:13px;margin-top:6px}
.enc-tab th{font-size:10.5px;text-transform:uppercase;letter-spacing:.5px;color:var(--texto2);text-align:center;padding:7px 6px;border-bottom:1px solid var(--borda)}
.enc-tab td{padding:8px 6px;border-bottom:1px solid var(--borda);text-align:center}
.enc-tab th:first-child,.enc-tab td:first-child{text-align:left}
.enc-perfil{font-family:'Barlow Condensed',sans-serif;font-size:18px;color:var(--laranja);margin:16px 0 4px}
.enc-col{border:1px solid var(--borda);border-radius:10px;margin-bottom:8px;background:var(--fundo3)}
.enc-col-hd{display:flex;align-items:center;gap:10px;padding:10px 12px;cursor:pointer}
.enc-col-hd input{width:18px;height:18px;accent-color:var(--laranja)}
.enc-col-hd b{flex:1;font-size:14px}
.enc-col-hd .q{font-size:12px;color:var(--texto2)}
.enc-col-hd .ver{font-size:12px;color:var(--azul);background:none;border:none;cursor:pointer}
.enc-col-list{display:none;padding:4px 12px 10px 40px;max-height:220px;overflow:auto}
.enc-col-list.open{display:block}
.enc-col-list label{display:flex;gap:8px;font-size:13px;padding:3px 0;color:var(--texto2);cursor:pointer}
.enc-col-list input{accent-color:var(--laranja)}
.enc-opt{display:flex;gap:10px;align-items:flex-start;border:1px solid var(--borda);border-radius:10px;padding:12px;margin-bottom:8px;cursor:pointer;background:var(--fundo3)}
.enc-opt input{margin-top:3px;accent-color:var(--laranja)}
.enc-opt.on{border-color:var(--laranja)}
.enc-opt small{display:block;color:var(--texto2);font-size:12px;margin-top:2px}
.enc-fi{width:100%;padding:9px 11px;border-radius:8px;border:1px solid var(--borda);background:var(--fundo);color:var(--texto);font-size:14px;margin-top:6px}
.enc-acts{display:flex;gap:10px;justify-content:flex-end;margin-top:18px;flex-wrap:wrap}
.enc-acts .esq{margin-right:auto}
.enc-aviso{background:rgba(224,82,82,.08);border:1px solid rgba(224,82,82,.35);border-radius:10px;padding:10px 12px;font-size:13px;margin-top:12px}
.enc-at{background:var(--fundo3);border:1px solid var(--borda);border-radius:12px;padding:12px 14px;margin:4px 0 14px}
.enc-at-t{font-family:'Barlow Condensed',sans-serif;font-size:18px;margin-bottom:6px}
.enc-at-i{font-size:13.5px;padding:7px 0;border-top:1px solid var(--borda);line-height:1.5}
.enc-at-i:first-of-type{border-top:none}
.enc-at-i.r{color:var(--texto)}.enc-at-i.r b{color:var(--vermelho)}.enc-at-i.o b{color:#F0A44B}.enc-at-i.ok{color:var(--verde)}
.enc-dist{display:inline-block;margin:2px 10px 2px 0;font-size:12.5px;color:var(--texto2)}.enc-dist b{color:var(--texto)}
.enc-conf{border:1px solid var(--vermelho);background:rgba(224,82,82,.07);border-radius:12px;padding:12px 14px;margin-top:12px;font-size:13.5px;line-height:1.6}
.enc-conf label{display:flex;gap:8px;align-items:flex-start;margin:6px 0;cursor:pointer}
.enc-conf input{margin-top:4px;accent-color:var(--vermelho)}
#kbEncAlerta{display:none;flex-wrap:wrap;gap:6px 16px;align-items:center;background:rgba(224,82,82,.06);border:1px solid rgba(224,82,82,.3);border-radius:12px;padding:10px 14px;margin:-4px 0 14px;font-size:13.5px}
.fch .enc-at{font-size:15px}.fch .enc-at-i{font-size:15px}
.enc-res{background:var(--fundo3);border:1px dashed var(--laranja);border-radius:10px;padding:12px;font-size:13.5px;margin-top:12px;line-height:1.6}
#kbEncBanner{display:none;align-items:center;gap:12px;flex-wrap:wrap;background:rgba(74,159,224,.08);border:1px solid rgba(74,159,224,.35);border-radius:12px;padding:12px 16px;margin-bottom:14px;font-size:14px}
#kbEncBanner b{color:var(--azul)}
#kbEncBanner .sp{margin-left:auto;display:flex;gap:8px;flex-wrap:wrap}
.kb-enc .kb-card{cursor:pointer;opacity:.92}
/* Tela de fechamento (TV e impressão) */
.fch-ov{position:fixed;inset:0;z-index:700;background:var(--fundo);overflow-y:auto;color:var(--texto)}
.fch{max-width:1180px;margin:0 auto;padding:28px 26px 60px}
.fch-top{display:flex;align-items:flex-start;gap:14px;flex-wrap:wrap}
.fch-top h1{font-family:'Barlow Condensed',sans-serif;font-size:42px;line-height:1;margin:0}
.fch-top .tag{display:inline-block;margin-top:8px;font-size:12px;padding:4px 10px;border-radius:20px;background:rgba(74,159,224,.15);color:var(--azul)}
.fch-top .bts{margin-left:auto;display:flex;gap:8px;flex-wrap:wrap}
.fch-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin:22px 0}
.fch-kpi{background:var(--fundo2);border:1px solid var(--borda);border-radius:16px;padding:18px}
.fch-kpi b{display:block;font-family:'Barlow Condensed',sans-serif;font-size:46px;line-height:1}
.fch-kpi span{font-size:12px;color:var(--texto2);text-transform:uppercase;letter-spacing:.6px}
.fch-bloco{background:var(--fundo2);border:1px solid var(--borda);border-radius:16px;padding:18px 20px;margin-bottom:16px}
.fch-bloco h2{font-family:'Barlow Condensed',sans-serif;font-size:24px;margin:0 0 10px}
.fch-bar{display:grid;grid-template-columns:230px 1fr 60px;gap:12px;align-items:center;font-size:14px;margin:7px 0}
.fch-bar .t{height:14px;border-radius:10px;background:var(--fundo3);overflow:hidden}
.fch-bar .t i{display:block;height:100%;background:var(--laranja);border-radius:10px}
.fch-bar .t i.v{background:var(--verde)}.fch-bar .t i.r{background:var(--vermelho)}.fch-bar .t i.c{background:var(--texto2)}
.fch-bar b{text-align:right;font-family:'Barlow Condensed',sans-serif;font-size:20px}
.fch .enc-tab{font-size:14.5px}
.fch-rod{text-align:center;font-size:12px;color:var(--texto2);margin-top:20px}
@media print{
  body.fch-imprimindo>*:not(.fch-ov){display:none!important}
  body.fch-imprimindo .fch-ov{position:static;overflow:visible}
  body.fch-imprimindo .fch-top .bts{display:none}
  body.fch-imprimindo .fch-bloco,body.fch-imprimindo .fch-kpi{break-inside:avoid}
}
@media(max-width:640px){.fch-bar{grid-template-columns:120px 1fr 44px}.fch-top h1{font-size:30px}}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const brl=v=>'R$ '+(Number(v)||0).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
const dataBR=ms=>ms?new Date(Number(ms)).toLocaleDateString('pt-BR'):'-';
const ehGestao=()=>sessao&&(sessao.role==='gestor'||sessao.role==='admin');
async function sbPatchIn(tabela,ids,body){
  for(let i=0;i<ids.length;i+=60){
    const lote=ids.slice(i,i+60).map(x=>`"${String(x).replace(/"/g,'')}"`).join(',');
    const r=await fetch(`${SB_URL}/rest/v1/${tabela}?id=in.(${encodeURIComponent(lote)})`,{method:'PATCH',headers:{'Content-Type':'application/json',apikey:SB_KEY,Authorization:'Bearer '+SB_KEY},body:JSON.stringify(body)});
    if(!r.ok)throw new Error(await r.text());
  }
}
async function sbPatchUm(tabela,id,body){
  const r=await fetch(`${SB_URL}/rest/v1/${tabela}?id=eq.${encodeURIComponent(id)}`,{method:'PATCH',headers:{'Content-Type':'application/json',apikey:SB_KEY,Authorization:'Bearer '+SB_KEY},body:JSON.stringify(body)});
  if(!r.ok)throw new Error(await r.text());
}

/* ---------- trava ---------- */
window.encTravada=function(){return !!(typeof kbCampanha!=='undefined'&&kbCampanha&&kbCampanha.status==='encerrada')};
window.encAtualizarKanban=function(){
  const trav=encTravada();
  let ban=document.getElementById('kbEncBanner');
  if(!ban){const sum=document.getElementById('kbSummary');ban=document.createElement('div');ban.id='kbEncBanner';sum.parentNode.insertBefore(ban,sum)}
  const fch=kbCampanha&&kbCampanha.fechamento;
  if(trav){
    ban.style.display='flex';
    ban.innerHTML=`🔒 <span>Campanha <b>encerrada</b> em ${dataBR(kbCampanha.encerrada_em||kbCampanha.updated_at)}${fch&&fch.por_nome?' por '+esc(fch.por_nome):''}. Só consulta: os cards não podem ser movidos nem editados. Os números abaixo mostram só o que ficou nesta campanha; o resultado completo está em <b>Ver fechamento</b>.</span>
      <span class="sp"><button class="btn-gh" onclick="encVerFechamento()">🏁 Ver fechamento</button>${ehGestao()?'<button class="btn-gh" onclick="encAbrirEnvio()">📤 Enviar cards para outra campanha</button>':''}</span>`;
  }else ban.style.display='none';
  const board=document.getElementById('kbBoard');if(board)board.classList.toggle('kb-enc',trav);
  // botões de edição
  const bar=document.getElementById('kbSearch')&&document.getElementById('kbSearch').parentNode;
  if(bar){
    bar.querySelectorAll('button').forEach(b=>{
      const t=b.textContent;
      if(/Adicionar Card|Atribuir Carteira|Jornada|Tags/.test(t)){if(trav){b.dataset.encOculto='1';b.style.display='none'}else if(b.dataset.encOculto){delete b.dataset.encOculto;b.style.display=''}}
    });
    let be=document.getElementById('btnEncerrar');
    if(!be){be=document.createElement('button');be.id='btnEncerrar';be.className='btn-gh';be.textContent='🏁 Encerrar campanha';be.onclick=()=>encAbrir();be.title='Fecha a campanha, salva o resultado e envia os cards que você escolher para uma nova campanha';bar.appendChild(be)}
    be.style.display=(!trav&&ehGestao()&&kbCampanha&&kbCampanha.status==='ativa')?'':'none';
  }
};
(function(){const orig=window.renderKbSummary;if(typeof orig==='function'){window.renderKbSummary=function(){const r=orig.apply(this,arguments);try{encAlertaKanban()}catch(e){}return r}}})();
window.encVerCard=function(id){
  const c=(kbCards||[]).find(x=>x.id===id);if(!c)return;
  const et=(ETAPAS[c.perfil]||[]).find(e=>e.k===c.etapa_atual);
  abrirModalGenerico(`<div class="auth-box" style="max-width:520px;text-align:left;max-height:88vh;overflow:auto">
    <h3 style="margin-bottom:6px">${esc(c.nome)}</h3>
    <div style="font-size:12.5px;color:var(--texto2);margin-bottom:12px">🔒 Campanha encerrada: só consulta.</div>
    <div style="font-size:14px;line-height:1.8">
      <div>Etapa ao encerrar: <b>${esc(c.status==='perdido'?'Perdas':(et?et.l:c.etapa_atual||'-'))}</b></div>
      <div>Consultor(a): <b>${esc(nomeConsultora(c.consultora_id)||'-')}</b></div>
      ${c.telefone?`<div>Telefone: <b>${esc(c.telefone)}</b></div>`:''}
      ${c.codigo_matricula?`<div>Matrícula: <b>${esc(c.codigo_matricula)}</b></div>`:''}
      ${c.observacoes?`<div style="margin-top:8px;color:var(--texto2)">${esc(c.observacoes)}</div>`:''}
    </div>
    <div id="encHist">${window.histHtml?histHtml(null):''}</div>
    <button class="btn-primary" style="width:100%;margin-top:16px" onclick="fecharModalGenerico()">Fechar</button></div>`);
  if(window.histCarregar)histCarregar(id,true).then(l=>{const e=document.getElementById('encHist');if(e)e.innerHTML=histHtml(l)});
};

/* ---------- pontos de atenção ---------- */
const COMPROMISSO=['exp_agendada','agendada_matricula','consultoria_agendada','feedback_matricula','exp_iniciada'];
const tent=c=>Number(c.cadencia_atual)||0;
// sem 1º contato: ativo, nenhuma tentativa e sem compromisso marcado
const semContato=c=>c.status==='ativo'&&tent(c)===0&&!COMPROMISSO.includes(c.etapa_atual);
// parado na 1ª tentativa: ativo, só 1 tentativa e sem compromisso marcado
const so1=c=>c.status==='ativo'&&tent(c)===1&&!COMPROMISSO.includes(c.etapa_atual);
function atencao(cards){
  const sc=cards.filter(semContato),s1=cards.filter(so1);
  const porC=(arr)=>{const o={};arr.forEach(c=>{const n=nomeConsultora(c.consultora_id)||'Sem consultor(a)';o[n]=(o[n]||0)+1});return Object.entries(o).sort((a,b)=>b[1]-a[1]).map(([nome,qtd])=>({nome,qtd}))};
  const dist={'0':0,'1':0,'2':0,'3':0,'4+':0};cards.forEach(c=>{const t=tent(c);dist[t>=4?'4+':String(t)]++});
  const media=cards.length?cards.reduce((a,c)=>a+tent(c),0)/cards.length:0;
  return{sem_contato:{total:sc.length,por_consultora:porC(sc),nomes:sc.map(c=>({nome:c.nome,consultora:nomeConsultora(c.consultora_id)||''}))},
    so_1:{total:s1.length,por_consultora:porC(s1),nomes:s1.map(c=>({nome:c.nome,consultora:nomeConsultora(c.consultora_id)||''}))},
    dist,media:Math.round(media*10)/10};
}
const fmtMedia=m=>String(m).replace('.',',');
function htmlAtencao(a,comNomes){
  if(!a)return'';
  const lista=(x)=>comNomes&&x.nomes.length?`<details style="margin-top:6px"><summary style="cursor:pointer;font-size:12.5px;color:var(--azul)">Ver nomes</summary><div style="font-size:12.5px;color:var(--texto2);margin-top:4px;line-height:1.6">${x.nomes.map(n=>esc(n.nome)+' <small>('+esc(n.consultora)+')</small>').join(' · ')}</div></details>`:'';
  const pc=x=>x.por_consultora.map(o=>`${esc(o.nome)} <b>${o.qtd}</b>`).join(' · ');
  return `<div class="enc-at">
    <div class="enc-at-t">⚠️ Pontos de atenção</div>
    <div class="enc-at-i ${a.sem_contato.total?'r':'ok'}">${a.sem_contato.total?`🔴 <b>${a.sem_contato.total}</b> oportunidade(s) <b>sem o 1º contato</b> da campanha: ${pc(a.sem_contato)}`:'✅ Todas as oportunidades receberam o 1º contato.'}${lista(a.sem_contato)}</div>
    <div class="enc-at-i ${a.so_1.total?'o':'ok'}">${a.so_1.total?`🟠 <b>${a.so_1.total}</b> <b>parada(s) na 1ª tentativa</b> (só 1 contato e nada depois): ${pc(a.so_1)}`:'✅ Ninguém ficou parado na 1ª tentativa.'}${lista(a.so_1)}</div>
    <div class="enc-at-i">📞 <b>Tentativas por oportunidade</b> · média <b>${fmtMedia(a.media)}</b> · ${Object.entries(a.dist).map(([k,v])=>`<span class="enc-dist"><b>${v}</b> com ${k} tentativa${k==='1'?'':'s'}</span>`).join('')}</div>
  </div>`;
}
window.encAlertaKanban=function(){
  let el=document.getElementById('kbEncAlerta');
  const sum=document.getElementById('kbSummary');if(!sum)return;
  if(!el){el=document.createElement('div');el.id='kbEncAlerta';sum.parentNode.insertBefore(el,sum.nextSibling)}
  if(!kbCampanha||encTravada()){el.style.display='none';return}
  let cs=(kbCards||[]).filter(c=>c.perfil===kbPerfilAtivo);
  if(typeof kbFiltroConsultor!=='undefined'&&kbFiltroConsultor)cs=cs.filter(c=>c.consultora_id===kbFiltroConsultor);
  const a=atencao(cs);
  if(!a.sem_contato.total&&!a.so_1.total){el.style.display='none';return}
  el.style.display='flex';
  el.innerHTML=`⚠️ ${a.sem_contato.total?`<span><b style="color:var(--vermelho)">${a.sem_contato.total} sem 1º contato</b>${a.sem_contato.por_consultora.length>1||!ehRestrito()?' ('+a.sem_contato.por_consultora.map(o=>esc(o.nome.split(' ')[0])+' '+o.qtd).join(' · ')+')':''}</span>`:''}
    ${a.so_1.total?`<span><b style="color:#F0A44B">${a.so_1.total} parada(s) na 1ª tentativa</b>${!ehRestrito()?' ('+a.so_1.por_consultora.map(o=>esc(o.nome.split(' ')[0])+' '+o.qtd).join(' · ')+')':''}</span>`:''}
    <span style="color:var(--texto2)">média de ${fmtMedia(a.media)} tentativas por oportunidade</span>`;
};

/* ---------- fotografia ---------- */
function fotografar(){
  const cards=kbCards||[];
  const idsConv=new Set(cards.filter(c=>c.status==='convertido').map(c=>c.id));
  const vendas=(vendasCampanha||[]).filter(v=>idsConv.has(v.card_id));
  const vendaDoCard={};vendas.forEach(v=>{vendaDoCard[v.card_id]=(vendaDoCard[v.card_id]||0)+(parseFloat(v.valor)||0)});
  const perfis={};
  (kbCampanha.perfis||[]).forEach(p=>{
    const cs=cards.filter(c=>c.perfil===p);
    const etapas=ETAPAS[p]||[];
    const colunas=etapas.map(e=>({k:e.k,l:e.l,qtd:cs.filter(c=>c.status!=='perdido'&&c.etapa_atual===e.k).length}));
    const porCons={};
    cs.forEach(c=>{const n=nomeConsultora(c.consultora_id)||'Sem consultor(a)';const o=porCons[n]=porCons[n]||{nome:n,total:0,convertidos:0,espera:0,perdidos:0,andamento:0,vendido:0};
      o.total++;if(semContato(c))o.sem_contato=(o.sem_contato||0)+1;if(so1(c))o.so_1=(o.so_1||0)+1;o.tent=(o.tent||0)+tent(c);if(c.status==='convertido'){o.convertidos++;o.vendido+=vendaDoCard[c.id]||0}else if(c.status==='espera')o.espera++;else if(c.status==='perdido')o.perdidos++;else o.andamento++});
    const conv=cs.filter(c=>c.status==='convertido').length;
    perfis[p]={label:PERFIL_LABEL[p]||p,total:cs.length,colunas,
      convertidos:conv,espera:cs.filter(c=>c.status==='espera').length,perdidos:cs.filter(c=>c.status==='perdido').length,
      andamento:cs.filter(c=>c.status!=='convertido'&&c.status!=='espera'&&c.status!=='perdido').length,
      vendido:cs.reduce((s,c)=>s+(vendaDoCard[c.id]||0),0),
      por_consultora:Object.values(porCons).map(o=>Object.assign(o,{sem_contato:o.sem_contato||0,so_1:o.so_1||0,media:o.total?Math.round((o.tent||0)/o.total*10)/10:0})).sort((a,b)=>b.total-a.total),
      atencao:atencao(cs)};
  });
  const tot=Object.values(perfis).reduce((o,p)=>{o.total+=p.total;o.convertidos+=p.convertidos;o.espera+=p.espera;o.perdidos+=p.perdidos;o.andamento+=p.andamento;o.vendido+=p.vendido;return o},{total:0,convertidos:0,espera:0,perdidos:0,andamento:0,vendido:0});
  const invest=Number(kbCampanha.investimento_trafego)||0;
  const leads=(perfis.leads&&perfis.leads.total)||0;
  return{versao:1,em:Date.now(),por_id:sessao.id||null,por_nome:sessao.nome||'',
    campanha:{nome:kbCampanha.nome,mes_referencia:kbCampanha.mes_referencia,inicio:kbCampanha.created_at||null},
    totais:tot,atencao:atencao(cards),confirmacao:null,investimento:invest,cpl:leads&&invest?invest/leads:null,roas:invest?tot.vendido/invest:null,
    perfis,cards:cards.map(c=>({id:c.id,nome:c.nome,perfil:c.perfil,etapa:c.status==='perdido'?'perdido':c.etapa_atual,status:c.status,consultora:nomeConsultora(c.consultora_id)||''})),
    envios:[]};
}

/* ---------- modal de encerrar / enviar ---------- */
let E=null; // estado do modal
function grupos(){
  // colunas com cards, por funil; Perdas como coluna à parte
  const out=[];
  (kbCampanha.perfis||[]).forEach(p=>{
    const cs=(kbCards||[]).filter(c=>c.perfil===p);if(!cs.length)return;
    (ETAPAS[p]||[]).forEach(e=>{const l=cs.filter(c=>c.status!=='perdido'&&c.etapa_atual===e.k);if(l.length)out.push({key:p+'|'+e.k,perfil:p,etapa:e.k,label:e.l,cards:l,padrao:e.k!=='convertido'})});
    const per=cs.filter(c=>c.status==='perdido');if(per.length)out.push({key:p+'|perdido',perfil:p,etapa:'perdido',label:'Perdas',cards:per,padrao:false});
    // card com etapa que não existe mais na jornada
    const conhecidas=new Set((ETAPAS[p]||[]).map(e=>e.k));const orf=cs.filter(c=>c.status!=='perdido'&&!conhecidas.has(c.etapa_atual));
    if(orf.length)out.push({key:p+'|outros',perfil:p,etapa:'outros',label:'Outras etapas',cards:orf,padrao:true});
  });
  return out;
}
function proximoMes(ref){const [a,m]=String(ref||'').split('-').map(Number);const d=a&&m?new Date(a,m,1):new Date(new Date().getFullYear(),new Date().getMonth()+1,1);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')}
function abrirOv(){let ov=document.getElementById('encOv');if(!ov){ov=document.createElement('div');ov.id='encOv';ov.className='enc-ov';ov.onclick=e=>{if(e.target===ov&&!E.salvando)encFechar()};document.body.appendChild(ov)}ov.style.display='flex';return ov}
window.encFechar=function(){const ov=document.getElementById('encOv');if(ov)ov.style.display='none';E=null};

window.encAbrir=async function(){
  if(!ehGestao()){toast('Só gestor(a) pode encerrar a campanha.',true);return}
  if(encTravada()){toast('Esta campanha já está encerrada.',true);return}
  try{await carregarCardsKanban()}catch(e){}
  const gs=grupos();const sel=new Set();gs.forEach(g=>{if(g.padrao)g.cards.forEach(c=>sel.add(c.id))});
  E={modo:'encerrar',passo:1,foto:fotografar(),gs,sel,abertos:{},destino:'nova',entrada:'manter',
     novaNome:sugerirNome(),novaMes:proximoMes(kbCampanha.mes_referencia),existente:'',salvando:false};
  render();
};
window.encAbrirEnvio=async function(){
  if(!ehGestao())return;
  try{await carregarCardsKanban()}catch(e){}
  const gs=grupos();
  if(!gs.length){toast('Não sobrou nenhum card nesta campanha para enviar.');return}
  E={modo:'enviar',passo:2,gs,sel:new Set(),abertos:{},destino:'nova',entrada:'lista',novaNome:sugerirNome(),novaMes:proximoMes(kbCampanha.mes_referencia),existente:'',salvando:false};
  render();
};
function sugerirNome(){
  const n=String(kbCampanha.nome||'Campanha');const [a,m]=proximoMes(kbCampanha.mes_referencia).split('-');
  const mes=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'][Number(m)-1];
  const base=n.split(/\s+/)[0];return `${base} ${mes} ${a}`;
}
function passos(){
  const ls=E.modo==='encerrar'?['1 · Fechamento','2 · Cards que seguem','3 · Para onde vão','4 · Confirmar']:['Cards que seguem','Para onde vão','Confirmar'];
  const atual=E.modo==='encerrar'?E.passo:E.passo-1;
  return `<div class="enc-steps">${ls.map((l,i)=>`<span class="${i+1===atual?'on':(i+1<atual?'ok':'')}">${l}</span>`).join('')}</div>`;
}
function htmlFoto(f,compacto){
  const t=f.totais;const pc=t.total?Math.round(t.convertidos/t.total*100):0;
  return `<div class="enc-kpis">
    <div class="enc-kpi"><b>${t.total}</b><span>Oportunidades</span></div>
    <div class="enc-kpi"><b style="color:var(--verde)">${t.convertidos}</b><span>Convertidos · ${pc}%</span></div>
    <div class="enc-kpi"><b style="color:var(--verde);font-size:21px;padding-top:5px">${brl(t.vendido)}</b><span>Total vendido</span></div>
    <div class="enc-kpi"><b>${t.andamento}</b><span>Em andamento</span></div>
    <div class="enc-kpi"><b style="color:var(--texto2)">${t.espera}</b><span>Cadência futura</span></div>
    <div class="enc-kpi"><b style="color:var(--vermelho)">${t.perdidos}</b><span>Perdas</span></div></div>
  ${htmlAtencao(f.atencao,true)}
  ${Object.values(f.perfis).filter(p=>p.total).map(p=>`<div class="enc-perfil">${esc(p.label)} · ${p.total}</div>
    <table class="enc-tab"><thead><tr><th>Coluna</th><th>Cards</th></tr></thead><tbody>
    ${p.colunas.map(c=>`<tr><td>${esc(c.l)}</td><td><b>${c.qtd}</b></td></tr>`).join('')}<tr><td>Perdas</td><td><b>${p.perdidos}</b></td></tr></tbody></table>
    ${compacto?'':''}
    <table class="enc-tab" style="margin-top:10px"><thead><tr><th>Consultor(a)</th><th>Total</th><th>Convertidos</th><th>Em andamento</th><th>Cadência futura</th><th>Perdas</th><th>Sem contato</th><th>Só 1 tentativa</th><th>Média tentativas</th><th>Vendido</th></tr></thead><tbody>
    ${p.por_consultora.map(o=>`<tr><td>${esc(o.nome)}</td><td>${o.total}</td><td style="color:var(--verde)"><b>${o.convertidos}</b> <small style="color:var(--texto2)">${o.total?Math.round(o.convertidos/o.total*100):0}%</small></td><td>${o.andamento}</td><td>${o.espera}</td><td>${o.perdidos}</td><td style="${o.sem_contato?'color:var(--vermelho);font-weight:700':''}">${o.sem_contato||0}</td><td style="${o.so_1?'color:#F0A44B;font-weight:700':''}">${o.so_1||0}</td><td>${fmtMedia(o.media||0)}</td><td>${brl(o.vendido)}</td></tr>`).join('')}</tbody></table>`).join('')}`;
}
function render(){
  const ov=abrirOv();
  let corpo='',acts='';
  const nSel=E.sel.size;
  if(E.passo===1){
    const sc=E.foto.atencao.sem_contato.total,cf=E.conf||{};
    corpo=`<div class="enc-sub">Esta é a fotografia da campanha agora. Ao encerrar, ela fica salva assim e não pode mais ser editada. Depois você abre o fechamento quando quiser, na TV ou em PDF.</div>${htmlFoto(E.foto)}
      ${sc?`<div class="enc-conf"><b>🔴 Confirmação obrigatória:</b> ${sc} oportunidade(s) não receberam o 1º contato desta campanha. O que aconteceu?
        <label><input type="radio" name="encconf" ${cf.tipo==='erro'?'checked':''} onchange="encConf('tipo','erro')"> Foi <b>erro de lançamento</b> (o contato foi feito, mas não foi registrado)</label>
        <label><input type="radio" name="encconf" ${cf.tipo==='sem_contato'?'checked':''} onchange="encConf('tipo','sem_contato')"> Essas pessoas <b>realmente não foram contatadas</b></label>
        <textarea class="enc-fi" rows="2" placeholder="Observação (obrigatória): o que aconteceu e o que muda na próxima campanha" oninput="encConf('obs',this.value)">${esc(cf.obs||'')}</textarea>
        <small style="color:var(--texto2)">Essa resposta fica gravada no fechamento.</small></div>`:''}`;
    acts=`<button class="btn-gh esq" onclick="encFechar()">Cancelar</button><button class="btn-primary" onclick="encIr(2)">Próximo: cards que seguem →</button>`;
  }
  if(E.passo===2){
    corpo=`<div class="enc-sub">Marque as colunas que seguem para a próxima campanha. Em <b>Ver nomes</b> você desmarca um ou outro card. O que não for marcado fica nesta campanha encerrada, como histórico.</div>
      ${E.gs.map(g=>{const n=g.cards.filter(c=>E.sel.has(c.id)).length;const all=n===g.cards.length;
        return `<div class="enc-col"><div class="enc-col-hd" onclick="if(event.target.tagName!=='BUTTON'&&event.target.tagName!=='INPUT')encCol('${g.key}')">
          <input type="checkbox" ${all?'checked':''} onclick="encCol('${g.key}')" ${n&&!all?'data-parcial="1"':''}>
          <b>${esc((kbCampanha.perfis||[]).length>1?(PERFIL_LABEL[g.perfil]+' · '):'')}${esc(g.label)}</b>
          <span class="q">${n} de ${g.cards.length}</span><button class="ver" onclick="encVer('${g.key}')">${E.abertos[g.key]?'Ocultar nomes':'Ver nomes'}</button></div>
          <div class="enc-col-list ${E.abertos[g.key]?'open':''}">${g.cards.map(c=>`<label><input type="checkbox" ${E.sel.has(c.id)?'checked':''} onchange="encCard('${c.id}',this.checked)"> ${esc(c.nome)} <small>· ${esc(nomeConsultora(c.consultora_id)||'')}</small></label>`).join('')}</div></div>`}).join('')}
      <div class="enc-res">✅ <b>${nSel}</b> card(s) marcados para seguir.${E.modo==='encerrar'?' Pode deixar zero se você só quer encerrar e guardar o resultado.':''}</div>`;
    acts=`${E.modo==='encerrar'?'<button class="btn-gh esq" onclick="encIr(1)">← Voltar</button>':'<button class="btn-gh esq" onclick="encFechar()">Cancelar</button>'}<button class="btn-primary" onclick="encIr(${nSel?3:4})">${nSel?'Próximo: para onde vão →':'Próximo: confirmar →'}</button>`;
  }
  if(E.passo===3){
    const ativas=(minhasCampanhas||[]).filter(c=>c.status==='ativa'&&c.id!==kbCampanha.id);
    corpo=`<div class="enc-sub">Para onde vão os <b>${nSel}</b> card(s)? Eles <b>mudam</b> de campanha (não ficam nas duas). Cada um leva o(a) consultor(a), as anotações e o histórico de contatos.</div>
      <label class="enc-opt ${E.destino==='nova'?'on':''}"><input type="radio" name="encd" ${E.destino==='nova'?'checked':''} onchange="encSet('destino','nova')"><div><b>Criar uma nova campanha a partir desta</b><small>Depois você pode subir uma lista nova nela (ex.: quem vence no próximo mês), no ✎ da campanha › 📤 Adicionar mais nomes.</small>
        ${E.destino==='nova'?`<input class="enc-fi" id="enc-nome" value="${esc(E.novaNome)}" oninput="E_set('novaNome',this.value)" placeholder="Nome da nova campanha"><input class="enc-fi" type="month" id="enc-mes" value="${esc(E.novaMes)}" onchange="E_set('novaMes',this.value)">`:''}</div></label>
      <label class="enc-opt ${E.destino==='existente'?'on':''}" ${ativas.length?'':'style="opacity:.5"'}><input type="radio" name="encd" ${E.destino==='existente'?'checked':''} ${ativas.length?'':'disabled'} onchange="encSet('destino','existente')"><div><b>Mandar para uma campanha que já está ativa</b><small>${ativas.length?'Escolha a campanha:':'Não há outra campanha ativa agora.'}</small>
        ${E.destino==='existente'?`<select class="enc-fi" onchange="E_set('existente',this.value)"><option value="">Escolha...</option>${ativas.map(c=>`<option value="${c.id}" ${E.existente===c.id?'selected':''}>${esc(c.nome)} (${esc(c.mes_referencia||'')})</option>`).join('')}</select>`:''}</div></label>
      <div style="font-size:12px;text-transform:uppercase;letter-spacing:.6px;color:var(--texto2);margin:16px 0 8px">Em qual coluna eles entram?</div>
      <label class="enc-opt ${E.entrada==='manter'?'on':''}"><input type="radio" name="ence" ${E.entrada==='manter'?'checked':''} onchange="encSet('entrada','manter')"><div><b>Na mesma coluna em que estão</b><small>Ex.: quem está em "Consultoria agendada" continua agendado, com a data. Perdas voltam para a coluna inicial.</small></div></label>
      <label class="enc-opt ${E.entrada==='lista'?'on':''}"><input type="radio" name="ence" ${E.entrada==='lista'?'checked':''} onchange="encSet('entrada','lista')"><div><b>Começar do zero, na primeira coluna</b><small>A cadência recomeça do 1º contato. As anotações continuam no card.</small></div></label>`;
    acts=`<button class="btn-gh esq" onclick="encIr(2)">← Voltar</button><button class="btn-primary" onclick="encIr(4)">Próximo: confirmar →</button>`;
  }
  if(E.passo===4){
    const dest=E.destino==='nova'?`a nova campanha <b>"${esc(E.novaNome)}"</b>`:`a campanha <b>"${esc(((minhasCampanhas||[]).find(c=>c.id===E.existente)||{}).nome||'')}"</b>`;
    corpo=`<div class="enc-res">
      ${E.modo==='encerrar'?`🏁 <b>Encerrar "${esc(kbCampanha.nome)}"</b> e salvar o fechamento (${E.foto.totais.total} oportunidades, ${E.foto.totais.convertidos} convertidos, ${brl(E.foto.totais.vendido)} vendidos).<br>🔒 A campanha fica travada: só consulta.<br>`:''}
      ${nSel?`📤 Enviar <b>${nSel}</b> card(s) para ${dest}, ${E.entrada==='manter'?'<b>na mesma coluna</b> em que estão':'<b>começando na primeira coluna</b>'}.`:'📌 Nenhum card será enviado: todos ficam nesta campanha, como histórico.'}
      </div>
      ${E.modo==='encerrar'&&E.foto.confirmacao?`<div class="enc-aviso">🔴 Registrado no fechamento: ${E.foto.atencao.sem_contato.total} sem 1º contato · ${E.foto.confirmacao.tipo==='erro'?'erro de lançamento':'não foram contatadas'} · "${esc(E.foto.confirmacao.obs)}"</div>`:''}
      ${E.modo==='encerrar'?'<div class="enc-aviso">⚠️ Encerrar não tem volta pelo sistema. Confira antes de confirmar.</div>':''}`;
    acts=`<button class="btn-gh esq" onclick="encIr(${nSel?3:2})">← Voltar</button><button class="btn-primary" id="enc-ok" onclick="encConfirmar()">${E.modo==='encerrar'?'🏁 Encerrar campanha':'📤 Enviar cards'}</button>`;
  }
  ov.innerHTML=`<div class="enc-box"><h3>${E.modo==='encerrar'?'🏁 Encerrar campanha':'📤 Enviar cards para outra campanha'}</h3>
    <div class="enc-sub" style="margin-bottom:10px">${esc(kbCampanha.nome)}</div>${passos()}${corpo}<div class="enc-acts">${acts}</div></div>`;
  ov.querySelectorAll('input[data-parcial]').forEach(i=>i.indeterminate=true);
}
window.E_set=function(k,v){E[k]=v};
window.encConf=function(k,v){E.conf=Object.assign({},E.conf||{},{[k]:v})};
window.encSet=function(k,v){E[k]=v;render()};
window.encIr=function(p){
  if(E.modo==='encerrar'&&E.passo===1&&p===2&&E.foto.atencao.sem_contato.total){
    const cf=E.conf||{};
    if(!cf.tipo){toast('Responda o que aconteceu com quem ficou sem o 1º contato.',true);return}
    if(!String(cf.obs||'').trim()){toast('Escreva a observação sobre quem ficou sem o 1º contato.',true);return}
    E.foto.confirmacao={tipo:cf.tipo,obs:String(cf.obs).trim(),por_nome:sessao.nome||'',em:Date.now()};
  }
  if(p===4&&E.passo===3&&E.sel.size){
    if(E.destino==='nova'){const n=(document.getElementById('enc-nome')||{}).value;E.novaNome=(n!=null?n:E.novaNome).trim();if(!E.novaNome){toast('Dê um nome para a nova campanha.',true);return}const m=(document.getElementById('enc-mes')||{}).value;if(m)E.novaMes=m;if(!E.novaMes){toast('Escolha o mês de referência.',true);return}}
    if(E.destino==='existente'&&!E.existente){toast('Escolha a campanha de destino.',true);return}
  }
  E.passo=p;render();
};
window.encCol=function(key){const g=E.gs.find(x=>x.key===key);if(!g)return;const all=g.cards.every(c=>E.sel.has(c.id));g.cards.forEach(c=>all?E.sel.delete(c.id):E.sel.add(c.id));render()};
window.encVer=function(key){E.abertos[key]=!E.abertos[key];render()};
window.encCard=function(id,on){on?E.sel.add(id):E.sel.delete(id);
  const box=document.querySelector('.enc-res');if(box)box.innerHTML=`✅ <b>${E.sel.size}</b> card(s) marcados para seguir.`;};

async function enviarCards(){
  const ids=[...E.sel];if(!ids.length)return null;
  const cards=(kbCards||[]).filter(c=>ids.includes(c.id));
  const perfisUsados=[...new Set(cards.map(c=>c.perfil))];
  let destId,destNome;
  if(E.destino==='nova'){
    const r=await sbPost(T.campanhas,{academia_id:sessao.academia_id,nome:E.novaNome,mes_referencia:E.novaMes,status:'ativa',perfis:perfisUsados,
      config_renovacao:kbCampanha.config_renovacao||null,config_sucesso:kbCampanha.config_sucesso||null,investimento_trafego:0,created_at:Date.now(),updated_at:Date.now()});
    destId=r[0].id;destNome=E.novaNome;
  }else{
    const d=(minhasCampanhas||[]).find(c=>c.id===E.existente);destId=d.id;destNome=d.nome;
    const faltam=perfisUsados.filter(p=>!(d.perfis||[]).includes(p));
    if(faltam.length)await sbPatchUm(T.campanhas,destId,{perfis:[...(d.perfis||[]),...faltam],updated_at:Date.now()});
  }
  const base={campanha_id:destId,onda_id:null,origem_campanha_id:kbCampanha.id,origem_campanha_nome:kbCampanha.nome,movido_em:Date.now()};
  const zero={etapa_atual:'lista',etapa_maxima:'lista',status:'ativo',cadencia_atual:0,proxima_acao_data:null,data_agendamento:null,hora_agendamento:null};
  const perdidos=cards.filter(c=>c.status==='perdido').map(c=>c.id);
  const demais=cards.filter(c=>c.status!=='perdido').map(c=>c.id);
  // a primeira coluna de cada funil (normalmente "lista")
  const primeira={};perfisUsados.forEach(p=>{primeira[p]=((ETAPAS[p]||[])[0]||{k:'lista'}).k});
  const porPerfil=(lista)=>{const g={};lista.forEach(id=>{const c=cards.find(x=>x.id===id);(g[c.perfil]=g[c.perfil]||[]).push(id)});return g};
  if(E.entrada==='manter'){
    if(demais.length)await sbPatchIn(T.cards,demais,base);
    const gp=porPerfil(perdidos);for(const p in gp)await sbPatchIn(T.cards,gp[p],{...base,...zero,etapa_atual:primeira[p],etapa_maxima:primeira[p]});
  }else{
    const gp=porPerfil(ids);for(const p in gp)await sbPatchIn(T.cards,gp[p],{...base,...zero,etapa_atual:primeira[p],etapa_maxima:primeira[p]});
  }
  return{em:Date.now(),por_nome:sessao.nome||'',destino_id:destId,destino_nome:destNome,qtd:ids.length,entrada:E.entrada,
    colunas:E.gs.map(g=>({label:(PERFIL_LABEL[g.perfil]||g.perfil)+' · '+g.label,qtd:g.cards.filter(c=>E.sel.has(c.id)).length})).filter(x=>x.qtd)};
}
window.encConfirmar=async function(){
  if(E.salvando)return;const modo=E.modo;E.salvando=true;const b=document.getElementById('enc-ok');if(b){b.disabled=true;b.textContent='Salvando...'}
  try{
    let fch=E.modo==='encerrar'?E.foto:Object.assign({envios:[]},kbCampanha.fechamento||{});
    if(E.modo==='encerrar'){
      // 1. salva a fotografia e trava ANTES de mover (se a mudança falhar, dá para reenviar depois)
      await sbPatchUm(T.campanhas,kbCampanha.id,{status:'encerrada',fechamento:fch,encerrada_em:fch.em,encerrada_por:sessao.nome||'',updated_at:Date.now()});
      Object.assign(kbCampanha,{status:'encerrada',fechamento:fch,encerrada_em:fch.em});
    }
    const envio=await enviarCards();
    if(envio){fch=Object.assign({},fch,{envios:[...(fch.envios||[]),envio]});await sbPatchUm(T.campanhas,kbCampanha.id,{fechamento:fch,updated_at:Date.now()});kbCampanha.fechamento=fch}
    encFechar();
    toast(modo==='enviar'?'Cards enviados.':(envio?`Campanha encerrada. ${envio.qtd} card(s) seguiram para "${envio.destino_nome}".`:'Campanha encerrada e fechamento salvo.'));
    try{const cs=await sbGet(T.campanhas,`academia_id=eq.${sessao.academia_id}&order=created_at.desc`);minhasCampanhas.length=0;cs.forEach(c=>minhasCampanhas.push(c))}catch(e){}
    await carregarCardsKanban();renderKanbanBoard();renderKbSummary();encAtualizarKanban();
    encVerFechamento();
  }catch(e){
    console.error(e);E.salvando=false;if(b){b.disabled=false;b.textContent='Tentar de novo'}
    toast('Não foi possível concluir: '+(String(e.message||e).includes('column')?'falta rodar o SQL do encerramento de campanha.':'verifique a internet e tente de novo.'),true);
  }
};

/* ---------- tela de fechamento (TV / PDF) ---------- */
window.encVerFechamento=function(camp){
  const c=camp||kbCampanha;const f=c&&c.fechamento;
  if(!f){toast('Esta campanha ainda não tem fechamento salvo.',true);return}
  let ov=document.getElementById('fchOv');if(!ov){ov=document.createElement('div');ov.id='fchOv';ov.className='fch-ov';document.body.appendChild(ov)}
  const t=f.totais,pc=t.total?Math.round(t.convertidos/t.total*100):0,max=Math.max(1,...Object.values(f.perfis).flatMap(p=>p.colunas.map(x=>x.qtd)),...Object.values(f.perfis).map(p=>p.perdidos));
  ov.innerHTML=`<div class="fch">
    <div class="fch-top"><div><div style="font-size:12px;text-transform:uppercase;letter-spacing:1px;color:var(--texto2)">Fechamento de campanha</div><h1>${esc(f.campanha.nome)}</h1>
      <span class="tag">🔒 Encerrada em ${dataBR(f.em)}${f.por_nome?' por '+esc(f.por_nome):''} · início ${dataBR(f.campanha.inicio)}${f.campanha.mes_referencia?' · ref. '+esc(f.campanha.mes_referencia):''}</span></div>
      <div class="bts"><button class="btn-gh" onclick="encTelaCheia()">⛶ Tela cheia (TV)</button><button class="btn-gh" onclick="encImprimir()">🖨 Imprimir / PDF</button><button class="btn-primary" onclick="encFecharFechamento()">Fechar</button></div></div>
    <div class="fch-kpis">
      <div class="fch-kpi"><b>${t.total}</b><span>Oportunidades</span></div>
      <div class="fch-kpi"><b style="color:var(--verde)">${t.convertidos}</b><span>Convertidos · ${pc}%</span></div>
      <div class="fch-kpi"><b style="color:var(--verde);font-size:32px;padding-top:10px">${brl(t.vendido)}</b><span>Total vendido</span></div>
      <div class="fch-kpi"><b>${t.andamento}</b><span>Em andamento ao encerrar</span></div>
      <div class="fch-kpi"><b style="color:var(--texto2)">${t.espera}</b><span>Cadência futura</span></div>
      <div class="fch-kpi"><b style="color:var(--vermelho)">${t.perdidos}</b><span>Perdas</span></div>
      ${f.investimento?`<div class="fch-kpi"><b style="font-size:30px;padding-top:12px">${f.roas!=null?f.roas.toFixed(2).replace('.',',')+'x':'-'}</b><span>ROAS · invest. ${brl(f.investimento)}</span></div>`:''}
    </div>
    ${f.atencao?`<div class="fch-bloco">${htmlAtencao(f.atencao,true)}${f.confirmacao?`<div class="enc-aviso" style="margin-top:10px">📝 <b>Justificativa registrada no encerramento</b> (${esc(f.confirmacao.por_nome||'')}, ${dataBR(f.confirmacao.em)}): ${f.confirmacao.tipo==='erro'?'foi <b>erro de lançamento</b>':'essas pessoas <b>não foram contatadas</b>'}. "${esc(f.confirmacao.obs)}"</div>`:''}</div>`:''}
    ${Object.values(f.perfis).filter(p=>p.total).map(p=>`<div class="fch-bloco"><h2>${esc(p.label)} · como terminou cada coluna</h2>
      ${p.colunas.map(x=>`<div class="fch-bar"><span>${esc(x.l)}</span><span class="t"><i class="${x.k==='convertido'?'v':(x.k==='cadencia_futura'?'c':'')}" style="width:${x.qtd/max*100}%"></i></span><b>${x.qtd}</b></div>`).join('')}
      <div class="fch-bar"><span>Perdas</span><span class="t"><i class="r" style="width:${p.perdidos/max*100}%"></i></span><b>${p.perdidos}</b></div></div>
      <div class="fch-bloco"><h2>${esc(p.label)} · resultado por consultor(a)</h2>
      <table class="enc-tab"><thead><tr><th>Consultor(a)</th><th>Oportunidades</th><th>Convertidos</th><th>Conversão</th><th>Em andamento</th><th>Cadência futura</th><th>Perdas</th><th>Sem contato</th><th>Só 1 tentativa</th><th>Média tentativas</th><th>Vendido</th></tr></thead><tbody>
      ${p.por_consultora.map(o=>`<tr><td><b>${esc(o.nome)}</b></td><td>${o.total}</td><td style="color:var(--verde)"><b>${o.convertidos}</b></td><td>${o.total?Math.round(o.convertidos/o.total*100):0}%</td><td>${o.andamento}</td><td>${o.espera}</td><td>${o.perdidos}</td><td style="${o.sem_contato?'color:var(--vermelho);font-weight:700':''}">${o.sem_contato||0}</td><td style="${o.so_1?'color:#F0A44B;font-weight:700':''}">${o.so_1||0}</td><td>${fmtMedia(o.media||0)}</td><td>${brl(o.vendido)}</td></tr>`).join('')}</tbody></table></div>`).join('')}
    ${(f.envios||[]).length?`<div class="fch-bloco"><h2>Para onde foram os cards</h2>${f.envios.map(e=>`<div style="font-size:15px;margin:6px 0">📤 <b>${e.qtd}</b> card(s) seguiram para <b>"${esc(e.destino_nome)}"</b> em ${dataBR(e.em)} (${e.entrada==='manter'?'na mesma coluna':'começando na primeira coluna'}): ${e.colunas.map(x=>esc(x.label)+' '+x.qtd).join(' · ')}</div>`).join('')}</div>`:''}
    <div class="fch-rod">Fotografia salva no encerramento. Os números não mudam depois.</div></div>`;
  ov.style.display='block';
};
window.encFecharFechamento=function(){const ov=document.getElementById('fchOv');if(ov)ov.style.display='none';if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})};
window.encTelaCheia=function(){const ov=document.getElementById('fchOv');if(ov&&ov.requestFullscreen)ov.requestFullscreen().catch(()=>{})};
window.encImprimir=function(){document.body.classList.add('fch-imprimindo');setTimeout(()=>{window.print();setTimeout(()=>document.body.classList.remove('fch-imprimindo'),400)},60)};
window.encVerFechamentoPorId=async function(id){
  try{const r=await sbGet(T.campanhas,`id=eq.${id}&select=*`);if(r[0])encVerFechamento(r[0])}catch(e){toast('Não foi possível abrir o fechamento.',true)}
};
})();

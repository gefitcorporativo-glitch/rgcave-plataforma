/* ============================================================
   CAMPANHAS · TRABALHO ENTRE TIMES (técnico e comercial)
   1. Histórico único do aluno: no card, "Outros contatos com este aluno"
      junta o que o outro time registrou (cards ligados por matrícula ou telefone).
   2. Passar para o comercial: no card de Sucesso do cliente, cria o card
      do comercial numa campanha escolhida, com o motivo.
   3. Meus cartões (treinador): mostra só os cards do treinador logado.
   4. Contatos novos do dia: quantos 1º contatos cada pessoa fez hoje.
   5. Respostas pendentes: destaca os cards na coluna "Respondeu".
   6. Detalhe real: no card de Rematrícula, a caixa de Qualificação vira
      "Detalhe real" (fica no mesmo campo, sem coluna nova).
   Sem tabela nova e sem mudar o banco: só lê e grava nas tabelas que já existem.
   ============================================================ */
(function(){
const T=window.CAMP_TBL||{campanhas:'campanhas',cards:'campanha_cards',interacoes:'campanha_interacoes'};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const hoje=()=>(typeof hojeLocal==='function'?hojeLocal():new Date().toISOString().slice(0,10));
const ehTrein=()=>typeof sessao!=='undefined'&&sessao&&sessao.role==='treinador';
const demo=()=>{try{return !!sessionStorage.getItem('gefit_demo')}catch(e){return false}};
const PERFIL_NOME={leads:'Leads',rematricula:'Rematrícula',renovacao:'Renovação',sucesso_cliente:'Sucesso do cliente'};

const css=document.createElement('style');css.textContent=`
.tm-barra{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:0 0 12px}
.tm-chip{display:inline-flex;gap:6px;align-items:center;font-size:12.5px;padding:6px 11px;border-radius:999px;border:1px solid var(--borda);background:var(--fundo2,transparent);color:var(--texto)}
.tm-chip b{font-size:13.5px}
.tm-chip.on{background:var(--or,#F5B800);color:#111;border-color:var(--or,#F5B800);font-weight:700;cursor:pointer}
.tm-chip.btn{cursor:pointer;font-weight:700}
.tm-pend{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:10px 14px;border-radius:10px;border:2px solid #e6473e;background:rgba(230,71,62,.10);margin:0 0 12px;font-size:13.5px}
.tm-pend button{font:inherit;font-size:12.5px;font-weight:700;padding:5px 10px;border-radius:7px;border:1px solid #e6473e;background:transparent;color:inherit;cursor:pointer}
.kcard.tm-destaque,.kb-card.tm-destaque{outline:2px solid #e6473e;outline-offset:1px}
.tm-outros{margin-top:16px;border-top:1px solid var(--borda);padding-top:12px}
.tm-outros h4{font-size:15px;margin:0 0 6px}
.tm-outros .tm-sub{font-size:12px;color:var(--texto2);margin-bottom:6px}
.tm-it{padding:8px 0;border-bottom:1px dashed var(--borda);font-size:13px}
.tm-it:last-child{border-bottom:none}
.tm-it .l1{color:var(--texto2);font-size:12.5px}.tm-it .l1 b{color:var(--texto)}
.tm-it .l3{font-style:italic;color:var(--texto2);font-size:12.5px;margin-top:2px}
.tm-tag{display:inline-block;font-size:10.5px;font-weight:700;padding:1px 7px;border-radius:999px;border:1px solid var(--borda);margin-left:4px}
.tm-ov{position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:3000;display:flex;align-items:center;justify-content:center;padding:16px}
.tm-box{background:var(--fundo2,#1a1a1a);color:var(--texto,#fff);border:1px solid var(--borda);border-radius:14px;max-width:480px;width:100%;padding:18px 20px;max-height:92vh;overflow:auto}
.tm-box h3{margin:0 0 4px;font-size:19px}.tm-box p{font-size:13px;color:var(--texto2);margin:0 0 12px}
.tm-box label{display:block;font-size:12px;font-weight:700;color:var(--texto2);margin:10px 0 4px}
.tm-box select,.tm-box textarea{width:100%;font:inherit;font-size:13.5px;padding:8px 10px;border-radius:8px;border:1px solid var(--borda);background:var(--fundo3,#111);color:inherit}
.tm-box .acoes{display:flex;gap:8px;justify-content:flex-end;margin-top:16px}
.tm-box .acoes button{font:inherit;font-weight:700;font-size:13.5px;padding:9px 14px;border-radius:8px;cursor:pointer;border:1px solid var(--borda);background:transparent;color:inherit}
.tm-box .acoes .pri{background:var(--or,#F5B800);color:#111;border-color:var(--or,#F5B800)}
.tm-aviso{font-size:12.5px;padding:8px 10px;border-radius:8px;background:rgba(245,184,0,.12);border:1px solid rgba(245,184,0,.4);margin-top:10px}`;
document.head.appendChild(css);

/* ---------- 3. Meus cartões (treinador) e listas do Sucesso do cliente ---------- */
let soMeus=true,tmLista='';
const LISTAS=['Ausentes','A vencer','Novos','Ativos'];
const listaDe=c=>{const o=String(c.origem_lead||'').trim();return LISTAS.includes(o)?o:'';};
function filtraMeus(){return ehTrein()&&soMeus&&sessao.treinador_id&&kbCards.some(c=>c.treinador_id===sessao.treinador_id);}

/* ---------- 4 e 5. Barra acima do quadro ---------- */
const contagem={chave:'',em:0,dados:null};
async function contarHoje(){
  if(typeof kbCampanha==='undefined'||!kbCampanha||!kbCards.length)return null;
  const chave=kbCampanha.id+'|'+hoje();
  if(contagem.chave===chave&&Date.now()-contagem.em<90000)return contagem.dados;
  contagem.chave=chave;contagem.em=Date.now();
  if(demo()){contagem.dados={};return contagem.dados;}
  const ids=kbCards.map(c=>c.id),por={};
  try{
    for(let i=0;i<ids.length;i+=120){
      const lote=ids.slice(i,i+120).join(',');
      const rs=await sbGet(T.interacoes,`card_id=in.(${lote})&data=eq.${hoje()}&tentativa_numero=eq.1&select=card_id,registrado_por,consultora_id`);
      rs.forEach(r=>{let q=r.registrado_por;if(!q&&r.consultora_id&&typeof nomeConsultora==='function')q=nomeConsultora(r.consultora_id);q=q||'Sem nome';por[q]=(por[q]||0)+1;});
    }
  }catch(e){console.warn('contatos do dia',e);}
  contagem.dados=por;return por;
}
function colunasRespondeu(){return (ETAPAS[kbPerfilAtivo]||[]).filter(e=>!e.end&&/respond|iniciou atendimento/i.test(e.l||e.k));}
function barra(){
  const board=document.getElementById('kbBoard');if(!board)return;
  let el=document.getElementById('tm-barra');
  if(!el){el=document.createElement('div');el.id='tm-barra';board.parentNode.insertBefore(el,board);}
  let h='<div class="tm-barra">';
  if(ehTrein()&&sessao.treinador_id)h+=`<span class="tm-chip ${soMeus?'on':'btn'}" onclick="tmMeus(true)">👤 Meus cartões</span><span class="tm-chip ${!soMeus?'on':'btn'}" onclick="tmMeus(false)">👥 Todos do time técnico</span>`;
  h+=`<span class="tm-chip" id="tm-hoje">📞 Contatos novos hoje: carregando...</span>`;
  if(typeof ehRestrito==='function'&&!ehRestrito())h+=`<span class="tm-chip btn" onclick="tmSubirLista()" title="Subir mais uma lista do SCA nesta campanha (ex.: Ausentes, A vencer)">📥 Subir mais uma lista</span>`;
  h+='</div>';
  if(kbPerfilAtivo==='sucesso_cliente'){
    const base=kbCards.filter(c=>c.perfil==='sucesso_cliente'&&c.status!=='perdido'&&(!filtraMeus()||c.treinador_id===sessao.treinador_id));
    const n=l=>base.filter(c=>listaDe(c)===l).length,sem=base.filter(c=>!listaDe(c)).length;
    h+=`<div class="tm-barra"><span style="font-size:12.5px;font-weight:700;color:var(--texto2)">Lista:</span>`
      +`<span class="tm-chip ${!tmLista?'on':'btn'}" onclick="tmFiltroLista('')">Todas <b>${base.length}</b></span>`
      +LISTAS.map(l=>`<span class="tm-chip ${tmLista===l?'on':'btn'}" onclick="tmFiltroLista('${l}')">${l} <b>${n(l)}</b></span>`).join('')
      +(sem?`<span class="tm-chip ${tmLista==='_sem'?'on':'btn'}" onclick="tmFiltroLista('_sem')">Sem lista <b>${sem}</b></span>`:'')+`</div>`;
  }
  const cols=colunasRespondeu();
  const pend=kbCards.filter(c=>c.perfil===kbPerfilAtivo&&c.status!=='perdido'&&cols.some(e=>e.k===c.etapa_atual)&&(!filtraMeus()||c.treinador_id===sessao.treinador_id));
  if(cols.length&&pend.length)h+=`<div class="tm-pend">🔴 <b>${pend.length} ${pend.length===1?'pessoa respondeu':'pessoas responderam'} e ${pend.length===1?'espera':'esperam'} retorno.</b> Responda antes de começar conversa nova. <button onclick="tmIrRespondeu()">Ver na coluna ${esc(cols[0].l)}</button></div>`;
  el.innerHTML=h;
  board.querySelectorAll('.kb-card').forEach(el=>{const m=(el.getAttribute('onclick')||'').match(/abrirCardModal\('([^']+)'\)/);if(!m)return;const c=kbCards.find(x=>x.id===m[1]);if(!c)return;
    let tg='';const l=listaDe(c);if(c.perfil==='sucesso_cliente'&&l)tg+=`<span class="tm-tag">${esc(l)}</span>`;
    const ct=CART.pronto?carteiraDe(c):null;if(ct&&ct.st==='sem')tg+=`<span class="tm-tag" style="border-color:#e6473e;color:#e6473e">5%</span>`;
    if(tg&&!el.querySelector('.tm-tags')){const d=document.createElement('div');d.className='tm-tags';d.style.cssText='margin-top:4px';d.innerHTML=tg;el.appendChild(d);}});
  if(!CART.pronto&&!CART.carregando)carregarCarteira().then(()=>{if(CART.pronto&&typeof renderKanbanBoard==='function')renderKanbanBoard();});
  board.querySelectorAll('[data-etapa]').forEach(col=>{if(cols.some(e=>e.k===col.dataset.etapa))col.querySelectorAll('.kcard,.kb-card').forEach(k=>k.classList.add('tm-destaque'));});
  contarHoje().then(por=>{const s=document.getElementById('tm-hoje');if(!s||!por)return;
    const it=Object.entries(por).sort((a,b)=>b[1]-a[1]);const tot=it.reduce((a,b)=>a+b[1],0);
    s.innerHTML=`📞 Contatos novos hoje: <b>${tot}</b>${it.length?' · '+it.map(([n,q])=>`${esc(String(n).split(' ')[0])} <b>${q}</b>`).join(' · '):''}`;});
}
window.tmMeus=v=>{soMeus=v;if(typeof renderKanbanBoard==='function')renderKanbanBoard();};
window.tmFiltroLista=v=>{tmLista=v;if(typeof renderKanbanBoard==='function')renderKanbanBoard();};
// Sobe mais uma lista (planilha do SCA) na campanha aberta, no funil aberto
window.tmSubirLista=function(){
  if(!kbCampanha||!kbPerfilAtivo)return;
  wiz={campanhaId:kbCampanha.id,perfisFila:[kbPerfilAtivo],perfilAtual:null,csvHeaders:[],csvRows:[],cardsProntos:[],bloqueados:0,alertas:[]};
  if(typeof fecharKanban==='function')try{fecharKanban()}catch(e){}
  switchITab('nova');prepararProximoUpload();irParaStep(2);
  toast(`Subindo mais uma lista em "${kbCampanha.nome}" (${PERFIL_NOME[kbPerfilAtivo]||kbPerfilAtivo}).`);
};
window.tmIrRespondeu=()=>{const cols=colunasRespondeu();const c=cols[0]&&document.querySelector(`#kbBoard [data-etapa="${cols[0].k}"]`);if(c)c.scrollIntoView({behavior:'smooth',inline:'center',block:'nearest'});};

const origBoard=window.renderKanbanBoard;
if(typeof origBoard==='function')window.renderKanbanBoard=function(){
  let r;const todos=kbCards;
  try{let f=todos;
    if(filtraMeus())f=f.filter(c=>c.perfil!=='sucesso_cliente'||c.treinador_id===sessao.treinador_id);
    if(tmLista&&kbPerfilAtivo==='sucesso_cliente')f=f.filter(c=>c.perfil!=='sucesso_cliente'||(tmLista==='_sem'?!listaDe(c):listaDe(c)===tmLista));
    kbCards=f;r=origBoard.apply(this,arguments);}
  finally{kbCards=todos;}
  try{barra()}catch(e){console.warn('barra times',e)}
  return r;
};

/* ---------- 7. Carteira dos treinadores (Área do Treinador) e situação técnica ---------- */
const CART={pronto:false,carregando:false,motivo:'',alunos:[],treins:[],planners:[],meuRetId:null,acad:null};
const normN=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().replace(/\s+/g,' ');
const digs=s=>String(s||'').replace(/\D/g,'').slice(-10);
async function carregarCarteira(forcar){
  if(CART.carregando||(CART.pronto&&!forcar))return;
  CART.carregando=true;
  try{
    if(demo()||!window.DR||!DR.client()){CART.motivo='sem_ponte';return;}
    const ses=await DR.sessao();if(!ses){CART.motivo='desconectado';return;}
    const c=DR.client(),uid=ses.user.id;
    let acad=null,meu=null;
    for(const t of ['gestores','treinadores','consultores']){
      const{data}=await c.from(t).select('id,academia_id').eq('user_id',uid).maybeSingle();
      if(data&&data.academia_id){acad=data.academia_id;if(t==='treinadores')meu=data.id;break;}
    }
    if(!acad){CART.motivo='sem_academia';return;}
    const [al,tr,pl]=await Promise.all([
      c.from('alunos').select('id,nome,matricula,telefone,treinador_id,ativo,tipo_vinculo').eq('academia_id',acad).then(r=>{if(r.error)throw r.error;return r.data||[]}),
      c.from('treinadores').select('id,nome,email').eq('academia_id',acad).then(r=>r.data||[]),
      c.from('planners').select('aluno_id,criado_em,revisao_treino_data,treinador_resp_id').eq('academia_id',acad).then(r=>r.data||[]).catch(()=>[])
    ]);
    Object.assign(CART,{pronto:true,motivo:'',alunos:al,treins:tr,planners:pl,meuRetId:meu,acad});
  }catch(e){console.warn('carteira',e);CART.motivo='erro';}
  finally{CART.carregando=false;}
}
function acharAluno(c){
  const m=String(c.codigo_matricula||'').trim(),t=digs(c.telefone),n=normN(c.nome);
  return (m&&CART.alunos.find(a=>String(a.matricula||'').trim()===m))||(t.length>=10&&CART.alunos.find(a=>digs(a.telefone)===t))||(n&&CART.alunos.find(a=>normN(a.nome)===n))||null;
}
function carteiraDe(c){
  const a=acharAluno(c);if(!a)return{st:'fora'};
  if(!a.treinador_id)return{st:'sem',a};
  const t=CART.treins.find(x=>x.id===a.treinador_id);return{st:'com',a,trein:t?t.nome:'treinador'};
}
const dBR=d=>{try{return new Date(String(d).length<=10?d+'T12:00:00':d).toLocaleDateString('pt-BR')}catch(e){return d}};
function situacaoTecnica(c,alvo){
  const box=document.createElement('div');box.className='tm-sit';
  box.style.cssText='border:1px solid var(--borda);border-radius:10px;padding:10px 12px;margin:0 0 12px;font-size:13px;line-height:1.55';
  const render=()=>{
    let h='<div style="font-weight:800;margin-bottom:4px">🏋️ Situação técnica do aluno</div>';
    if(!CART.pronto){
      h+=CART.carregando?'<div style="color:var(--texto2)">Carregando a carteira...</div>'
        :`<div style="color:var(--texto2)">${CART.motivo==='desconectado'?'A carteira fica na Área do Treinador. Entre de novo no Hub (mesmo e-mail e senha) para conectar e ver se este aluno está encarteirado.':'Não foi possível ler a carteira agora.'}</div>`;
    }else{
      const ct=carteiraDe(c);
      if(ct.st==='com')h+=`<div>✅ <b>Encarteirado com ${esc(ct.trein)}</b></div>`;
      else if(ct.st==='sem')h+=`<div style="color:#e6473e">⚠️ <b>5% · aluno não encarteirado</b> (treina sem treinador responsável)</div>`;
      else h+=`<div style="color:var(--texto2)">❔ Não encontrado na carteira importada da Área do Treinador.</div>`;
      if(ct.a){
        const ps=CART.planners.filter(p=>p.aluno_id===ct.a.id).sort((a,b)=>String(b.criado_em).localeCompare(String(a.criado_em)));
        h+=ps.length?`<div>📋 Consultoria (planner) feita em <b>${dBR(ps[0].criado_em)}</b></div>`:`<div>📋 <b>Ainda sem consultoria registrada.</b> Dá para convidar: "você ainda não fez sua consultoria, a gente quer te apresentar o método".</div>`;
        const rev=ps.find(p=>p.revisao_treino_data);if(rev)h+=`<div>🔁 Revisão de treino: <b>${dBR(rev.revisao_treino_data)}</b></div>`;
        if(ct.a.ativo===false)h+=`<div style="color:var(--texto2)">Marcado como inativo na carteira.</div>`;
      }
      const eu=ehTrein()&&CART.meuRetId;
      if(eu&&ct.st==='sem')h+=`<button class="btn-gh" style="margin-top:6px;font-weight:700;border-color:var(--or,#F5B800)" onclick="tmEncarteirar('${ct.a.id}')">➕ Encarteirar comigo</button>`;
      if(eu&&ct.st==='fora')h+=`<button class="btn-gh" style="margin-top:6px;font-weight:700;border-color:var(--or,#F5B800)" onclick="tmEncarteirar(null)">➕ Adicionar à minha carteira</button>`;
      if(!ehTrein()&&typeof ehRestrito==='function'&&!ehRestrito()&&ct.st!=='com'&&CART.treins.length)h+=`<div style="margin-top:6px;display:flex;gap:6px;align-items:center;flex-wrap:wrap"><select id="tm-enc-tr" class="fsel" style="width:auto;font-size:12.5px;padding:5px 8px">${CART.treins.map(t=>`<option value="${t.id}">${esc(t.nome)}</option>`).join('')}</select><button class="btn-gh" style="font-weight:700" onclick="tmEncarteirar(${ct.a?`'${ct.a.id}'`:'null'},document.getElementById('tm-enc-tr').value)">Encarteirar</button></div>`;
    }
    // fase no Sucesso do cliente (card do time técnico)
    const fase=c.perfil==='sucesso_cliente'?c:(OUTROS[c.id]&&OUTROS[c.id].cards||[]).find(k=>k.perfil==='sucesso_cliente');
    if(fase)h+=`<div>⭐ Fase no Sucesso do cliente: <b>${esc(etapaNome('sucesso_cliente',fase.etapa_atual))}</b>${fase.etapa_maxima&&fase.etapa_maxima!==fase.etapa_atual?` (já chegou em ${esc(etapaNome('sucesso_cliente',fase.etapa_maxima))})`:''}</div>`;
    box.innerHTML=h;
  };
  render();alvo.prepend(box);
  if(!CART.pronto&&!CART.carregando)carregarCarteira().then(()=>{if(document.body.contains(box))render();});
  if(c.perfil!=='sucesso_cliente')outrosContatos(c).then(()=>{if(document.body.contains(box))render();}).catch(()=>{});
  return box;
}
window.tmEncarteirar=async function(alunoId,treinId){
  const c=cardAberto;if(!c)return;
  const tid=treinId||CART.meuRetId;if(!tid)return;
  const cli=DR.client();
  try{
    let r;
    if(alunoId)r=await cli.from('alunos').update({treinador_id:tid}).eq('id',alunoId).select('id');
    else r=await cli.from('alunos').insert([{academia_id:CART.acad,nome:c.nome,matricula:c.codigo_matricula||null,telefone:String(c.telefone||'').replace(/\D/g,'')||null,plano:'mensal',status_contato:'ativo',ativo:true,tipo_vinculo:'matricula',treinador_id:tid}]).select('id');
    if(r.error||!r.data||!r.data.length)throw r.error||new Error('sem permissão');
    toast('Aluno encarteirado! Já aparece na carteira da Área do Treinador.');
    await carregarCarteira(true);
  }catch(e){
    console.warn('encarteirar',e);
    const nomeT=(CART.treins.find(t=>t.id===tid)||{}).nome||(sessao&&sessao.nome)||'treinador';
    const linha=`[${new Date().toLocaleDateString('pt-BR')}] Pedido de encarteiramento: ${nomeT} (feito por ${(sessao&&sessao.nome)||'equipe'}). A gestão confirma na Área do Treinador.`;
    try{await sbPatch(T.cards,c.id,{observacoes:(c.observacoes?c.observacoes+'\n':'')+linha,updated_at:Date.now()});c.observacoes=(c.observacoes?c.observacoes+'\n':'')+linha;}catch(_){}
    toast('A Área do Treinador não deixou gravar daqui. Anotei o pedido no card para a gestão confirmar.',true);
  }
  if(typeof renderCardModalBody==='function')renderCardModalBody();
};

/* ---------- 1. Histórico único do aluno ---------- */
const OUTROS={};
async function outrosContatos(c){
  if(OUTROS[c.id])return OUTROS[c.id];
  const cond=[];
  if(c.codigo_matricula&&String(c.codigo_matricula).trim())cond.push(`codigo_matricula.eq.${encodeURIComponent(String(c.codigo_matricula).trim())}`);
  const tel=String(c.telefone||'').replace(/\D/g,'');
  if(tel.length>=10)cond.push(`telefone.eq.${tel}`);
  if(!cond.length||demo())return (OUTROS[c.id]={cards:[],its:[]});
  const cards=await sbGet(T.cards,`or=(${cond.join(',')})&id=neq.${c.id}&select=id,campanha_id,perfil,etapa_atual,status,consultora_id,treinador_id`);
  if(!cards.length)return (OUTROS[c.id]={cards:[],its:[]});
  const its=await sbGet(T.interacoes,`card_id=in.(${cards.map(x=>x.id).join(',')})&order=created_at.desc&limit=40`);
  const campIds=[...new Set(cards.map(x=>x.campanha_id))];
  let camps=[];try{camps=await sbGet(T.campanhas,`id=in.(${campIds.join(',')})&select=id,nome`)}catch(e){}
  return (OUTROS[c.id]={cards,its,camps});
}
function quem(i,card){
  if(i.registrado_por)return i.registrado_por;
  if(card&&card.treinador_id&&typeof nomeTreinador==='function'){const t=nomeTreinador(card.treinador_id);if(t&&t!=='-')return t+' (treinador)';}
  if(i.consultora_id&&typeof nomeConsultora==='function'){const n=nomeConsultora(i.consultora_id);if(n&&n!=='-')return n;}
  return '';
}
function rot(k){const a=(typeof ACOES_CONTATO!=='undefined'&&ACOES_CONTATO.find(x=>x.k===k))||(typeof ACOES_COMPROMISSO!=='undefined'&&ACOES_COMPROMISSO.find(x=>x.k===k));return a?a.l:k;}
function blocoOutros(c,alvo){
  const box=document.createElement('div');box.className='tm-outros';
  box.innerHTML=`<h4>🔗 Outros contatos com este aluno</h4><div class="tm-sub">O que o outro time (técnico ou comercial) registrou, em outras campanhas. Ligado pela matrícula ou pelo telefone.</div><div class="tm-sub">Carregando...</div>`;
  alvo.appendChild(box);
  outrosContatos(c).then(o=>{
    if(!document.body.contains(box))return;
    const nomeCamp=id=>((o.camps||[]).find(x=>x.id===id)||{}).nome||'outra campanha';
    const lst=box.querySelectorAll('.tm-sub')[1];
    if(!o.cards.length){lst.textContent='Nenhum outro card deste aluno. Os contatos aparecem aqui quando ele estiver também numa campanha do outro time.';return;}
    const cardsH=o.cards.map(k=>`<div class="tm-it"><div class="l1"><b>${esc(nomeCamp(k.campanha_id))}</b><span class="tm-tag">${esc(PERFIL_NOME[k.perfil]||k.perfil)}</span>${k.treinador_id&&typeof nomeTreinador==='function'?` · treinador: ${esc(nomeTreinador(k.treinador_id))}`:''}${k.consultora_id&&typeof nomeConsultora==='function'?` · consultor(a): ${esc(nomeConsultora(k.consultora_id))}`:''}</div><div>Etapa: ${esc(etapaNome(k.perfil,k.etapa_atual))}${k.status&&k.status!=='ativo'?' · '+esc(k.status):''}</div></div>`).join('');
    const itsH=o.its.length?o.its.map(i=>{const k=o.cards.find(x=>x.id===i.card_id);const d=i.data?new Date(i.data+'T12:00:00').toLocaleDateString('pt-BR'):'';
      const res=String(i.resultado||'').split(/[,;]/).filter(Boolean).map(x=>rot(x.trim())).join(', ');
      return `<div class="tm-it"><div class="l1">${d} · <b>${esc(quem(i,k)||'equipe')}</b> · ${esc(i.canal||'')}${k?`<span class="tm-tag">${esc(PERFIL_NOME[k.perfil]||k.perfil)}</span>`:''}</div>${res?`<div>${esc(res)}</div>`:''}${i.nota?`<div class="l3">${esc(i.nota)}</div>`:''}</div>`;}).join(''):'<div class="tm-sub">Ainda sem contatos registrados pelo outro time.</div>';
    lst.outerHTML=`<div>${cardsH}</div><div style="font-size:12.5px;font-weight:700;margin:10px 0 2px">Contatos registrados</div>${itsH}`;
  }).catch(e=>{console.warn(e);const lst=box.querySelectorAll('.tm-sub')[1];if(lst)lst.textContent='Não foi possível carregar agora.';});
}
function etapaNome(perfil,k){const e=(ETAPAS[perfil]||[]).find(x=>x.k===k);return e?e.l:k;}

/* ---------- 2. Passar para o comercial ---------- */
const MOTIVOS=[['renovacao','Renovação do plano','renovacao'],['pagamento','Pagamento ou pendência financeira','renovacao'],['plano','Interesse em plano ou mudança de plano','renovacao'],['ex_aluno','Ex-aluno quer voltar','rematricula'],['outro','Outro motivo','']];
let campsCache=null;
async function campanhasComerciais(){
  if(campsCache)return campsCache;
  let cs=[];
  try{cs=await sbGet(T.campanhas,`academia_id=eq.${sessao.academia_id}&order=created_at.desc`);}catch(e){cs=(typeof minhasCampanhas!=='undefined'?minhasCampanhas:[]);}
  cs=(cs||[]).filter(c=>!c.encerrada_em&&c.status!=='encerrada'&&(c.perfis||[]).some(p=>p!=='sucesso_cliente'));
  return (campsCache=cs);
}
window.tmPassarComercial=async function(){
  const c=cardAberto;if(!c)return;
  const cs=await campanhasComerciais();
  const ov=document.createElement('div');ov.className='tm-ov';ov.id='tm-passar';
  const opCamp=cs.map(x=>`<option value="${x.id}">${esc(x.nome)}</option>`).join('');
  const cons=(typeof consultoras!=='undefined'?consultoras:[]);
  ov.innerHTML=`<div class="tm-box"><h3>➡️ Passar para o comercial</h3><p>${esc(c.nome)} vai para o Kanban do comercial. Este card continua aqui com o treinador, e os dois times veem o histórico um do outro.</p>
   <label>Motivo</label><select id="tm-mot">${MOTIVOS.map(m=>`<option value="${m[0]}">${m[1]}</option>`).join('')}</select>
   ${cs.length?`<label>Campanha do comercial</label><select id="tm-camp">${opCamp}</select>
   <label>Funil</label><select id="tm-perf"></select>
   <label>Consultor(a)</label><select id="tm-cons"><option value="">Deixar para a gestão distribuir</option>${cons.map(k=>`<option value="${k.id}">${esc(k.nome)}</option>`).join('')}</select>`
   :`<div class="tm-aviso">Não há campanha ativa do comercial. Peça para a gestão criar uma (por exemplo, Renovação) e tente de novo.</div>`}
   <label>Recado para o comercial</label><textarea id="tm-nota" rows="3" placeholder="Ex.: vence dia 20, gostou da revisão do treino, quer saber do anual"></textarea>
   <div id="tm-dup"></div>
   <div class="acoes"><button onclick="document.getElementById('tm-passar').remove()">Cancelar</button>${cs.length?'<button class="pri" id="tm-ok" onclick="tmConfirmarPassar()">Passar para o comercial</button>':''}</div></div>`;
  ov.addEventListener('click',e=>{if(e.target===ov)ov.remove();});
  document.body.appendChild(ov);
  if(!cs.length)return;
  const perf=()=>{const camp=cs.find(x=>x.id===document.getElementById('tm-camp').value)||{};const m=MOTIVOS.find(x=>x[0]===document.getElementById('tm-mot').value);
    const ps=(camp.perfis||[]).filter(p=>p!=='sucesso_cliente');const pref=m&&m[2]&&ps.includes(m[2])?m[2]:ps[0];
    document.getElementById('tm-perf').innerHTML=ps.map(p=>`<option value="${p}" ${p===pref?'selected':''}>${esc(PERFIL_NOME[p]||p)}</option>`).join('');};
  document.getElementById('tm-camp').onchange=perf;document.getElementById('tm-mot').onchange=perf;perf();
};
window.tmConfirmarPassar=async function(){
  const c=cardAberto;if(!c)return;
  const btn=document.getElementById('tm-ok');btn.disabled=true;btn.textContent='Passando...';
  const campId=document.getElementById('tm-camp').value,perfil=document.getElementById('tm-perf').value;
  const motK=document.getElementById('tm-mot').value,mot=(MOTIVOS.find(x=>x[0]===motK)||[])[1]||motK;
  const nota=document.getElementById('tm-nota').value.trim(),cons=document.getElementById('tm-cons').value||null;
  const quemPassou=(sessao&&sessao.nome)||'equipe técnica';
  const dataBR=new Date().toLocaleDateString('pt-BR');
  try{
    if(demo()){toast('Modo demonstração: nada é salvo de verdade.');document.getElementById('tm-passar').remove();return;}
    const tel=String(c.telefone||'').replace(/\D/g,'');
    const cond=[];if(c.codigo_matricula)cond.push(`codigo_matricula.eq.${encodeURIComponent(c.codigo_matricula)}`);if(tel.length>=10)cond.push(`telefone.eq.${tel}`);
    if(cond.length){const ja=await sbGet(T.cards,`campanha_id=eq.${campId}&perfil=eq.${perfil}&status=eq.ativo&or=(${cond.join(',')})&select=id,consultora_id`);
      if(ja.length){const k=ja[0];const obs=`[${dataBR}] ${quemPassou} (treinador) pediu atenção: ${mot}${nota?'. '+nota:''}`;
        const atual=await sbGet(T.cards,`id=eq.${k.id}&select=observacoes`);
        await sbPatch(T.cards,k.id,{observacoes:((atual[0]&&atual[0].observacoes)?atual[0].observacoes+'\n':'')+obs,updated_at:Date.now()});
        document.getElementById('tm-passar').remove();delete OUTROS[c.id];
        toast('Este aluno já estava no Kanban do comercial. O recado foi anotado no card dele.');
        if(typeof renderCardModalBody==='function')renderCardModalBody();return;}}
    const et=(ETAPAS[perfil]&&ETAPAS[perfil][0]&&ETAPAS[perfil][0].k)||'lista';
    const obs=`Passado pelo treinador ${quemPassou} em ${dataBR}. Motivo: ${mot}.${nota?' Recado: '+nota:''}${c.observacoes?'\n'+c.observacoes:''}`;
    await sbPost(T.cards,{campanha_id:campId,onda_id:null,perfil,nome:c.nome,codigo_matricula:c.codigo_matricula||'',telefone:tel,idade:c.idade||null,
      plano_atual:c.plano_atual||'',plano_inicio:c.plano_inicio||null,plano_termino:c.plano_termino||null,ticket_medio:c.ticket_medio||0,
      observacoes:obs,qualificacao:c.qualificacao||null,etapa_atual:et,etapa_maxima:et,consultora_id:cons,
      cadencia_atual:0,cadencia_total:(typeof CADENCIA_TOTAL_PADRAO_MANUAL!=='undefined'&&CADENCIA_TOTAL_PADRAO_MANUAL[perfil])||5,
      status:'ativo',created_at:Date.now(),updated_at:Date.now()});
    const linha=`[${dataBR}] Passado para o comercial (${PERFIL_NOME[perfil]||perfil}) por ${quemPassou}. Motivo: ${mot}.${nota?' '+nota:''}`;
    await sbPatch(T.cards,c.id,{observacoes:(c.observacoes?c.observacoes+'\n':'')+linha,updated_at:Date.now()});
    c.observacoes=(c.observacoes?c.observacoes+'\n':'')+linha;delete OUTROS[c.id];
    document.getElementById('tm-passar').remove();
    toast('Pronto! O comercial já recebeu o card.');
    if(typeof renderCardModalBody==='function')renderCardModalBody();
  }catch(e){console.error(e);toast('Não foi possível passar agora. Tente de novo.',true);btn.disabled=false;btn.textContent='Passar para o comercial';}
};

/* ---------- 6. Detalhe real + montagem no card ---------- */
function ajustaCard(){
  const c=typeof cardAberto!=='undefined'&&cardAberto;if(!c)return;
  const body=document.getElementById('cardModalBody');if(!body)return;
  if(c.perfil==='rematricula'){
    const t=body.querySelector('.at-qual-tipo');if(t)t.textContent='📋 Detalhe real (entra no roteiro da campanha)';
    const ta=body.querySelector('#qualificacaoTexto');if(ta)ta.placeholder='Ex.: treinou de março a agosto de 2025; na última avaliação queria perder 6 kg; treinava de manhã com o Bruno; parou por causa do joelho';
    const bt=body.querySelector('.at-qual-box button');if(bt)bt.textContent='💾 Salvar detalhe real';
  }
  if(c.perfil==='sucesso_cliente'&&!body.querySelector('#tm-btn-passar')){
    const perda=[...body.querySelectorAll('button')].find(b=>/abrirModalPerda/.test(b.getAttribute('onclick')||''));
    const b=document.createElement('button');b.id='tm-btn-passar';b.className='btn-gh';b.type='button';
    b.style.cssText='width:100%;margin-top:6px;border-color:var(--or,#F5B800);font-weight:700';
    b.textContent='➡️ Passar para o comercial';b.onclick=()=>tmPassarComercial();
    if(perda)perda.before(b);else body.appendChild(b);
  }
  if(!body.querySelector('.tm-sit')){const c1=body.querySelector('.pc-col.c1');if(c1){const tit=c1.querySelector('.pc-tit');const tmp=document.createElement('div');situacaoTecnica(c,tmp);const sit=tmp.firstChild;if(tit)tit.after(sit);else c1.prepend(sit);}else situacaoTecnica(c,body);}
  const hist=body.querySelector('.hist-wrap');
  if(!body.querySelector('.tm-outros'))blocoOutros(c,hist?hist.parentNode:body);
}
const origCard=window.renderCardModalBody;
if(typeof origCard==='function')window.renderCardModalBody=function(){const r=origCard.apply(this,arguments);try{ajustaCard()}catch(e){console.warn('card times',e)}return r};
})();

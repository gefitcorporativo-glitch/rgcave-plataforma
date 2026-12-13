/* ============================================================
   SCRIPTS POR CAMPANHA · Biblioteca de scripts do Hub
   Lê campanhas/index.json e campanhas/<id>.json (formato hub-campanha/1,
   gerado do arquivo do Estúdio GeFit por campanhas/preparar-campanha.py).
   Sem Supabase: os arquivos são publicados junto com o Hub.
   Campanha nova = novo arquivo + linha no index.json (o script faz isso).
   Encerrada (fim já passou ou "arquivada": true) sai do seletor e fica
   em "Ver arquivadas", só para consulta.
   ============================================================ */
(function(){
const st={lista:null,carregando:false,id:'',quem:null,arquivadas:false,dados:{},erro:'',frentes:null};
// Funil do Kanban -> frentes da campanha que valem para ele
const FRENTES_DO_PERFIL={rematricula:['ex-alunos','treinadores'],renovacao:['a-vencer'],sucesso_cliente:['sucesso-do-cliente','pos-venda'],leads:[]};
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const hoje=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
const dataBR=s=>s?s.split('-').reverse().join('/'):'';
const sess=()=>{try{return (typeof sessao!=='undefined'&&sessao)?sessao:null}catch(e){return null}};
const papel=()=>{const s=sess();return s&&s.role||'';};
const veOferta=()=>papel()!=='treinador';
const encerrada=c=>!!(c.arquivada||(c.fim&&c.fim<hoje()));
const ACAO={ligacao:'📞 Ligar',audio:'🎙 Áudio',texto:'💬 Texto',imagem:'🖼 Imagem',video:'🎬 Vídeo',status:'🟢 Status'};
const PARA={'todos':'Todos','quem-leu':'Quem leu','quem-nao-respondeu':'Quem não respondeu','quem-leu-e-nao-respondeu':'Quem leu e não respondeu','quem-respondeu':'Quem respondeu','quem-nao-disse-nao':'Quem não disse não'};
const TIPO={'mensagem':'Texto','roteiro-audio':'Roteiro de áudio','roteiro-ligacao':'Roteiro de ligação'};
const ROT=new Set(['mensagem','roteiro-audio','roteiro-ligacao']);
const quemDe=p=>{const q=String(p&&p.quem||'').toLowerCase();return q.startsWith('consult')?'consultor':q.startsWith('treinad')?'treinador':q.startsWith('equipe')?'equipe':'';};
const QUEM_LBL={consultor:'Consultor(a)',treinador:'Treinador(a)',equipe:'Equipe toda'};
const ofertaTxt=o=>typeof o==='string'?{resumo:o}:(o||{});

function carregar(cb){
  if(st.lista||st.carregando)return;
  st.carregando=true;
  fetch('campanhas/index.json',{cache:'no-store'}).then(r=>r.ok?r.json():{campanhas:[]}).then(j=>{
    st.lista=(j&&j.campanhas)||[];st.carregando=false;cb&&cb();
  }).catch(()=>{st.lista=[];st.carregando=false;cb&&cb();});
}
function abrirCampanha(id,cb){
  st.id=id;st.erro='';
  if(!id||st.dados[id]){cb&&cb();return;}
  const item=(st.lista||[]).find(x=>x.id===id);if(!item){cb&&cb();return;}
  fetch('campanhas/'+item.arquivo,{cache:'no-store'}).then(r=>{if(!r.ok)throw new Error(r.status);return r.json();})
    .then(j=>{st.dados[id]=j;cb&&cb();})
    .catch(()=>{st.erro='Não foi possível abrir o arquivo desta campanha.';cb&&cb();});
}

function barra(){
  if(!st.lista)return '';
  const ativas=st.lista.filter(c=>!encerrada(c)),arq=st.lista.filter(encerrada);
  if(!st.lista.length)return '';
  const opt=c=>`<option value="${esc(c.id)}" ${c.id===st.id?'selected':''}>${esc(c.nome)} · ${dataBR(c.inicio)} a ${dataBR(c.fim)}</option>`;
  const atualArq=arq.some(c=>c.id===st.id);
  return `<div class="gc-barra">
    <label>Campanha<select onchange="GFCamp.escolher(this.value)">
      <option value="" ${!st.id?'selected':''}>Scripts do dia a dia (todos os funis)</option>
      ${ativas.length?`<optgroup label="Campanhas ativas">${ativas.map(opt).join('')}</optgroup>`:''}
      ${(st.arquivadas||atualArq)&&arq.length?`<optgroup label="Arquivadas (só consulta)">${arq.map(opt).join('')}</optgroup>`:''}
    </select></label>
    ${arq.length?`<label class="gc-chk"><input type="checkbox" ${st.arquivadas?'checked':''} onchange="GFCamp.verArquivadas(this.checked)"> Ver arquivadas (${arq.length})</label>`:''}
  </div>`;
}

function blocoTexto(uid,txt){
  return `<div class="gc-msg"><button class="gc-copiar" onclick="GFCamp.copiar('${uid}',event)">Copiar</button><div class="gc-txt" id="gc-${uid}">${esc(txt)}</div></div>`;
}
function trocaNome(t){
  const s=sess();const n=s&&s.nome?String(s.nome).split(' ')[0]:'';
  return String(t||'').replace(/\[Consultora\]|\[Consultor\(a\)\]|\[Consultor\]/g,n||'[seu nome]');
}
function roteiro(p,uid,rotulo){
  if(!p)return '';
  const vs=[p.texto].concat(p.variacoes||[]).filter(Boolean);
  const qn=quemDe(p);
  let h=`<div class="gc-rot"><div class="gc-rot-tit">${rotulo?`<span class="gc-tag gc-tag-esc">${esc(rotulo)}</span>`:''}<b>${esc(p.titulo||'')}</b>
    <span class="gc-tag">${TIPO[p.tipo]||p.tipo}</span>${qn?`<span class="gc-tag">${QUEM_LBL[qn]}</span>`:''}${p.estado&&p.estado!=='aprovado'?`<span class="gc-tag gc-tag-rev">${esc(p.estado)}</span>`:''}</div>`;
  vs.forEach((t,i)=>{h+=(vs.length>1?`<div class="gc-ver">Versão ${i+1} de ${vs.length}${i===0?' · alterne entre as versões':''}</div>`:'')+blocoTexto(uid+'-'+i,trocaNome(t));});
  if(p.observacao)h+=`<div class="gc-obs"><b>Observação:</b> ${esc(p.observacao)}</div>`;
  return h+'</div>';
}

function html(){
  if(st.erro)return `<div class="gc-vazio">${esc(st.erro)}</div>`;
  const d=st.dados[st.id];
  if(!d)return `<div class="gc-vazio">Carregando a campanha...</div>`;
  const c=d.campanha||{},P={};(d.pecas||[]).forEach(p=>P[p.id]=p);
  const canal=id=>((d.canais||[]).find(x=>x.id===id)||{}).nome||id||'';
  if(st.quem===null)st.quem=papel()==='treinador'?'treinador':(papel()==='consultor'?'consultor':'todos');
  const passa=p=>p&&ROT.has(p.tipo)&&(st.quem==='todos'||quemDe(p)===st.quem||quemDe(p)==='equipe');
  const usados=new Set();
  const item=(st.lista||[]).find(x=>x.id===st.id)||{};
  let h=`<div class="gc-topo">
    <div class="gc-nome">${esc(c.nome)}${encerrada(item)?' <span class="gc-tag gc-tag-rev">arquivada · só consulta</span>':''}${d.aprovacao&&d.aprovacao.estado&&d.aprovacao.estado!=='aprovado'?` <span class="gc-tag gc-tag-rev">plano ${esc(String(d.aprovacao.estado).replace('-',' '))}</span>`:''}</div>
    <div class="gc-lin"><b>Período:</b> ${dataBR(c.inicio)} a ${dataBR(c.fim)}${(c.blocos||[]).length?' · '+c.blocos.map(b=>`${esc(b.nome)} (${dataBR(b.inicio).slice(0,5)} a ${dataBR(b.fim).slice(0,5)})`).join(' · '):''}</div>
    <div class="gc-lin"><b>Objetivo:</b> ${esc(c.objetivo)}</div>
    ${veOferta()&&c.oferta?(o=>`<div class="gc-oferta"><b>Oferta (só para a equipe interna, não copie para o aluno):</b> ${esc(o.resumo||'')}${o.prazo?`<br><b>Prazo:</b> ${esc(o.prazo)}`:''}${o.regra?`<br><b>Regra:</b> ${esc(o.regra)}`:''}</div>`)(ofertaTxt(c.oferta)):''}
    <div class="gc-regras"><b>Regras de envio</b><ul>${(d.canais||[]).filter(x=>x.limiteDia||x.observacao).map(x=>`<li><b>${esc(x.nome)}</b>${x.limiteDia?` · até ${x.limiteDia} contatos por dia`:''}${x.observacao?` · ${esc(x.observacao)}`:''}${(x.aquecimento||[]).length?`<div class="gc-sub">Aquecimento do número: ${x.aquecimento.map(a=>`${esc(a.de)} a ${esc(a.ate)}: até ${a.limiteDia} por dia (${esc(a.uso)})`).join(' · ')}</div>`:''}</li>`).join('')}</ul></div>
  </div>
  <div class="gc-filtro"><span>Quem usa:</span>${[['todos','Todos'],['consultor','Consultor(a)'],['treinador','Treinador(a)']].map(([k,l])=>`<button class="${st.quem===k?'fa-on':'fa-off'}" onclick="GFCamp.quem('${k}')">${l}</button>`).join('')}</div>`;
  const missao=d.missaoTreinadores&&(d.missaoTreinadores.regras||[]).length&&st.quem==='treinador'&&!(st.frentes&&st.frentes.length);
  if(missao)h+=`<div class="gc-missao"><div class="gc-nome">🎯 Missão dos treinadores</div><ol>${d.missaoTreinadores.regras.map(r=>`<li>${esc(r)}</li>`).join('')}</ol><div class="gc-sub">Os roteiros da missão estão logo abaixo, na ordem: Sucesso do cliente primeiro. No Kanban "Sucesso do cliente", cada cartão já mostra o roteiro da lista do aluno.</div></div>`;
  if((d.combinados||[]).length&&st.quem!=='treinador'&&!(st.frentes&&st.frentes.length))h+=`<div class="gc-missao gc-comb"><div class="gc-nome">🤝 Combinados da campanha</div><ul>${d.combinados.map(r=>`<li>${esc(r)}</li>`).join('')}</ul></div>`;
  const nomesF=(d.frentes||[]).filter(f=>st.frentes&&st.frentes.includes(f.id)).map(f=>f.nome);
  if(st.frentes&&nomesF.length)h+=`<div class="gc-filtro"><span>Frente do card:</span><button class="fa-on" disabled>${esc(nomesF.join(' + '))}</button><button class="fa-off" onclick="GFCamp.todasFrentes()">Ver todas as frentes</button></div>`;
  let algum=false;
  const ordem=(d.frentes||[]).map((f,fi)=>({f,fi}));
  if(st.quem==='treinador')ordem.sort((a,b)=>(b.f.id==='sucesso-do-cliente')-(a.f.id==='sucesso-do-cliente'));
  ordem.forEach(({f,fi})=>{
    if(st.frentes&&nomesF.length&&!st.frentes.includes(f.id))return;
    const passos=(f.cadencia||[]).map((s,si)=>{
      const pp=P[s.peca],pm=s.mensagem&&P[s.mensagem],sn=s.seNaoAtender||null,ps=sn&&P[sn.peca],pa=sn&&sn.alternativa&&P[sn.alternativa];
      [s.peca,s.mensagem,sn&&sn.peca,sn&&sn.alternativa].forEach(x=>x&&usados.add(x));
      const temRot=[pp,pm,ps,pa].some(passa);
      return {s,si,pp,pm,sn,ps,pa,temRot};
    });
    if(!passos.some(x=>x.temRot))return;
    algum=true;
    h+=`<div class="gc-frente"><div class="gc-frente-cab"><b>${esc(f.nome)}</b>${f.publico?`<div class="gc-sub">${esc(f.publico)}</div>`:''}${f.observacao?`<div class="gc-obs">${esc(f.observacao)}</div>`:''}</div>`;
    passos.forEach(({s,si,pp,pm,sn,ps,pa})=>{
      const uid=fi+'-'+si;
      const midia=pp&&!ROT.has(pp.tipo);
      h+=`<div class="gc-passo"><div class="gc-passo-cab"><span class="gc-dia">${esc(s.dia)}</span><span class="gc-acao">${ACAO[s.acao]||esc(s.acao)}</span><span class="gc-para">${esc(PARA[s.para]||s.para)}</span><span class="gc-canal">${esc(canal(s.canal))}</span>${s.lista?`<span class="gc-lista">Lista: ${esc(s.lista)}</span>`:''}</div>`;
      if(midia)h+=`<div class="gc-midia">${s.acao==='video'?'🎬':'🖼'} Peça do Estúdio: <b>${esc(pp.titulo)}</b></div>`;
      if(passa(pp))h+=roteiro(pp,uid+'-p');
      if(passa(pm))h+=roteiro(pm,uid+'-m',midia?'Texto que acompanha':'');
      if(sn&&(passa(ps)||passa(pa))){
        h+=`<div class="gc-senao">Se não atender: ${ACAO[sn.acao]||esc(sn.acao)}${pa?' (ou texto, como alternativa)':''}</div>`;
        if(passa(ps))h+=roteiro(ps,uid+'-s','Se não atender');
        if(passa(pa))h+=roteiro(pa,uid+'-a','Alternativa');
      }
      if(!passa(pp)&&!passa(pm)&&!(sn&&(passa(ps)||passa(pa)))&&!midia)h+=`<div class="gc-sub">Roteiro deste passo é de outra pessoa da equipe.</div>`;
      h+='</div>';
    });
    h+='</div>';
  });
  const outros=(st.frentes&&nomesF.length)?[]:(d.pecas||[]).filter(p=>!usados.has(p.id)&&passa(p));
  if(outros.length){algum=true;
    const grupos=[];outros.forEach(p=>{const g=p.grupo||'';let G=grupos.find(x=>x.g===g);if(!G){G={g,itens:[]};grupos.push(G);}G.itens.push(p);});
    grupos.sort((a,b)=>(a.g?1:0)-(b.g?1:0));
    grupos.forEach((G,gi)=>{const tit=G.g?G.g.charAt(0).toUpperCase()+G.g.slice(1):'Outros roteiros da campanha';
      const sub=G.g?`${G.itens.length} roteiros para gravar ou postar nos stories e no status. Use um por dia, sem repetir na semana.`:'Usados em qualquer momento (respostas, fechos, apoio).';
      h+=`<details class="gc-frente gc-banco" ${G.g?'':'open'}><summary class="gc-frente-cab"><b>${esc(tit)}</b> <span class="gc-tag">${G.itens.length}</span><div class="gc-sub">${sub}</div></summary>${G.itens.map((p,i)=>`<div class="gc-passo">${roteiro(p,'o-'+gi+'-'+i)}</div>`).join('')}</details>`;});}
  if(!algum)h+=`<div class="gc-vazio">Nenhum roteiro para quem usa: ${st.quem==='todos'?'todos':QUEM_LBL[st.quem]}.</div>`;
  const campos=(d.medicao&&d.medicao.campos)||[];
  if(campos.length)h+=`<div class="gc-medir"><b>O que marcar no Kanban:</b> ${campos.map(x=>esc(String(x).replace(/-/g,' '))).join(' · ')}</div>`;
  return h+`<div class="fa-rodape">Troque [nome], [dia e hora] e o que estiver entre colchetes antes de enviar. Vídeos e imagens ficam no Estúdio GeFit. Lista de alunos não fica aqui: sobe no Kanban de Campanhas.</div>`;
}

let rerender=null;
function copiar(uid,ev){ev&&ev.stopPropagation();const t=document.getElementById('gc-'+uid);if(!t)return;
  const ok=()=>{try{toast('Mensagem copiada!')}catch(e){}};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t.innerText).then(ok,ok);else ok();}

const CSS=`#fa-ov .gc-barra{display:flex;gap:14px;align-items:flex-end;flex-wrap:wrap;margin-bottom:14px;padding:12px 14px;background:var(--fa-s1);border:1px solid var(--fa-bd);border-left:4px solid var(--fa-cor);border-radius:10px}
#fa-ov .gc-barra label{font-size:11px;color:var(--fa-td);text-transform:uppercase;letter-spacing:.5px;font-weight:700}
#fa-ov .gc-barra select{display:block;min-width:300px;margin-top:4px;padding:8px 10px;border:1px solid var(--fa-bd);border-radius:8px;background:#fff;color:var(--fa-tx);font-size:13.5px;font-family:inherit}
#fa-ov .gc-chk{display:flex;gap:6px;align-items:center;text-transform:none!important;letter-spacing:0!important;font-size:12.5px!important;padding-bottom:8px;cursor:pointer}
#fa-ov .gc-topo{background:var(--fa-s1);border:1px solid var(--fa-bd);border-radius:10px;padding:14px 16px;margin-bottom:12px;font-size:13px;line-height:1.55}
#fa-ov .gc-nome{font-size:17px;font-weight:800;margin-bottom:6px}
#fa-ov .gc-lin{margin:2px 0}
#fa-ov .gc-oferta{margin-top:10px;padding:9px 12px;border-radius:8px;background:#FFF4D6;border:1px solid #F0D48A;color:#5C3D00;font-size:12.5px}
#fa-ov .gc-regras{margin-top:10px;font-size:12.5px}#fa-ov .gc-regras ul{margin:4px 0 0;padding-left:18px}#fa-ov .gc-regras li{margin:3px 0}
#fa-ov .gc-filtro{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:12px;font-size:12.5px;color:var(--fa-td);font-weight:700}
#fa-ov .gc-frente{border:1px solid var(--fa-bd);border-radius:10px;background:var(--fa-s1);margin-bottom:14px;overflow:hidden}
#fa-ov .gc-frente-cab{padding:11px 14px;background:var(--fa-s2);border-bottom:1px solid var(--fa-bd);font-size:14px}
#fa-ov .gc-passo{padding:11px 14px;border-top:1px solid var(--fa-bd)}#fa-ov .gc-frente-cab+.gc-passo{border-top:0}
#fa-ov .gc-passo-cab{display:flex;gap:10px;flex-wrap:wrap;align-items:center;font-size:12.5px;margin-bottom:6px}
#fa-ov .gc-dia{font-weight:800;background:var(--fa-esc);color:#fff;border-radius:6px;padding:2px 8px}
#fa-ov .gc-acao{font-weight:700}#fa-ov .gc-para{color:var(--fa-cort);font-weight:700}#fa-ov .gc-canal{color:var(--fa-td)}
#fa-ov .gc-midia{font-size:12.5px;margin:4px 0 6px;color:var(--fa-tx)}
#fa-ov .gc-rot{margin-top:8px}#fa-ov .gc-rot-tit{font-size:12.5px;margin-bottom:5px}
#fa-ov .gc-ver{font-size:11px;color:var(--fa-td);margin:6px 0 3px;font-weight:700}
#fa-ov .gc-msg{position:relative;background:var(--fa-s2);border:1px solid var(--fa-bd);border-radius:8px;padding:10px 12px;margin-top:4px}
#fa-ov .gc-txt{white-space:pre-line;font-size:13.5px;line-height:1.55;padding-right:70px}
#fa-ov .gc-copiar{position:absolute;top:8px;right:8px;font-size:11px;padding:5px 11px;background:var(--fa-cor);color:var(--fa-ontx);border:0;border-radius:6px;font-weight:700;cursor:pointer;font-family:inherit}
#fa-ov .gc-obs{font-size:12px;color:var(--fa-td);margin-top:5px}
#fa-ov .gc-senao{font-size:12px;font-weight:700;margin-top:10px;color:var(--fa-cort)}
#fa-ov .gc-sub{font-size:11.5px;color:var(--fa-td);font-weight:400}
#fa-ov .gc-tag{display:inline-block;margin:0 4px;font-size:10.5px;padding:1px 7px;border-radius:999px;border:1px solid var(--fa-bd);color:var(--fa-td);font-weight:600;vertical-align:1px}
#fa-ov .gc-tag-esc{margin-left:0;background:var(--fa-esc);color:#fff;border-color:var(--fa-esc)}
#fa-ov .gc-tag-rev{background:#FFF4D6;color:#8A5A00;border-color:#F0D48A}
#fa-ov .gc-lista{font-size:12px;background:var(--fa-s2);border:1px solid var(--fa-bd);border-radius:999px;padding:1px 9px}
#fa-ov .gc-missao{background:var(--fa-s1);border:2px solid var(--fa-cor);border-radius:10px;padding:12px 16px;margin-bottom:12px;font-size:13.5px;line-height:1.55}#fa-ov .gc-missao ol{margin:6px 0 6px;padding-left:20px}#fa-ov .gc-missao li{margin:3px 0}
#fa-ov .gc-comb{border-color:var(--fa-bd);border-left:4px solid var(--fa-cor)}#fa-ov .gc-comb ul{margin:6px 0 0;padding-left:20px}#fa-ov .gc-comb li{margin:3px 0}
#fa-ov details.gc-banco>summary{cursor:pointer;list-style:none}#fa-ov details.gc-banco>summary::after{content:' ▾ abrir';font-size:11.5px;color:var(--fa-cort);font-weight:700}#fa-ov details.gc-banco[open]>summary::after{content:' ▴ fechar'}
#fa-ov .gc-medir{font-size:12.5px;padding:10px 12px;border:1px dashed var(--fa-bd);border-radius:8px;margin-bottom:8px}
#fa-ov .gc-vazio{padding:24px;text-align:center;color:var(--fa-td);border:1px dashed var(--fa-bd);border-radius:10px}
@media(max-width:700px){#fa-ov .gc-barra select{min-width:0;width:100%}#fa-ov .gc-barra label{width:100%}}`;
function css(){if(document.getElementById('gc-css'))return;const c=document.createElement('style');c.id='gc-css';c.textContent=CSS;document.head.appendChild(c);}

window.GFCamp={
  iniciar:cb=>{rerender=cb;css();carregar(cb);},
  ativa:()=>!!st.id,
  barra, html, copiar,
  escolher:id=>{st.quem=null;st.frentes=null;abrirCampanha(id,rerender);rerender&&rerender();},
  todasFrentes:()=>{st.frentes=null;rerender&&rerender();},
  abrir:(id,opts)=>{st.frentes=(opts&&opts.frentes&&opts.frentes.length)?opts.frentes:null;st.quem=null;const go=()=>{if((st.lista||[]).some(x=>x.id===id))abrirCampanha(id,rerender);rerender&&rerender();};if(st.lista)go();else{st.carregando=false;carregar(go);}},
  verArquivadas:v=>{st.arquivadas=v;rerender&&rerender();},
  quem:k=>{st.quem=k;rerender&&rerender();},
  lista:()=>st.lista||[],
  ativas:()=>(st.lista||[]).filter(c=>!encerrada(c)),
  frentesDoPerfil:p=>FRENTES_DO_PERFIL[p]||[],
  precarregar:cb=>carregar(cb)
};
// Faixa no card do Kanban de Campanhas: liga a campanha do Kanban à campanha de scripts.
// O vínculo fica guardado neste navegador (sem tabela nova). Se só existir uma campanha
// de scripts ativa, ela já vem escolhida.
function chaveVinc(kb){return 'gc-vinculo-'+(kb&&kb.id||'');}
function vinculo(kb){
  const at=window.GFCamp.ativas();if(!at.length)return '';
  let v='';try{v=localStorage.getItem(chaveVinc(kb))||''}catch(e){}
  if(v==='nenhuma')return '';
  if(v&&at.some(c=>c.id===v))return v;
  return at.length===1?at[0].id:'';
}
window.GFCamp.faixaCard=function(card,kb){
  const at=window.GFCamp.ativas();if(!at.length)return null;
  const v=vinculo(kb),fr=FRENTES_DO_PERFIL[card&&card.perfil]||[];
  const d=document.createElement('div');d.className='gc-faixa';
  d.innerHTML=`<style>.gc-faixa{border:1px solid var(--borda,#333);border-left:4px solid var(--or,#F5B800);border-radius:10px;padding:9px 11px;margin:0 0 12px;font-size:12.5px;display:flex;gap:8px;align-items:center;flex-wrap:wrap}.gc-faixa select{font:inherit;font-size:12.5px;padding:5px 8px;border-radius:7px;border:1px solid var(--borda,#333);background:var(--bg2,#1a1a1a);color:inherit;max-width:230px}.gc-faixa button{font:inherit;font-size:12.5px;font-weight:700;padding:6px 11px;border-radius:7px;border:0;background:var(--or,#F5B800);color:#111;cursor:pointer}</style>
    <b>📋 Scripts da campanha:</b>
    <select onchange="GFCamp.vincular(this.value)"><option value="nenhuma" ${!v?'selected':''}>Nenhuma (scripts do dia a dia)</option>${at.map(c=>`<option value="${esc(c.id)}" ${c.id===v?'selected':''}>${esc(c.nome)}</option>`).join('')}</select>
    ${v?`<button onclick="GFCamp.abrirDoCard()">Ver roteiros e orientações</button>`:''}`;
  window.GFCamp._card={perfil:card&&card.perfil,kb};
  return d;
};
window.GFCamp.vincular=function(v){
  const ctx=window.GFCamp._card||{};try{localStorage.setItem(chaveVinc(ctx.kb),v)}catch(e){}
  if(typeof renderCardModalBody==='function')renderCardModalBody();
};
window.GFCamp.abrirDoCard=function(){
  const ctx=window.GFCamp._card||{};const v=vinculo(ctx.kb);if(!v)return;
  if(typeof abrirBibliotecaAcademia!=='function')return;
  abrirBibliotecaAcademia({campanha:v,frentes:FRENTES_DO_PERFIL[ctx.perfil]||[]});
};
// Missão dos treinadores no card do Kanban "Sucesso do cliente": roteiro da lista do aluno
const LISTAS=[{k:'novos',nome:'Novos',peca:'r-tec-novo',re:/novo|boas.?vindas/i},{k:'sumidos',nome:'Ausentes',peca:'r-tec-sumido',re:/ausen|sumid|sem catraca|sem check/i},{k:'a-vencer',nome:'A vencer',peca:'r-tec-a-vencer',re:/venc|renova/i},{k:'ativos',nome:'Ativos',peca:'r-tec-checkin',re:/ativo|check.?in|atuais/i}];
function dadosDe(id,cb){
  if(st.dados[id])return st.dados[id];
  const item=(st.lista||[]).find(x=>x.id===id);if(!item||st['_c'+id])return null;
  st['_c'+id]=1;
  fetch('campanhas/'+item.arquivo,{cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{if(j){st.dados[id]=j;cb&&cb();}}).catch(()=>{});
  return null;
}
window.GFCamp.missaoCard=function(card,kb){
  if(typeof mcss==='function')mcss();
  if(!card||card.perfil!=='sucesso_cliente')return null;
  if(String(card.origem_lead||'')==='Agregadores')return null; // agregador tem jornada própria no bloco de score
  const v=vinculo(kb);if(!v)return null;
  const d=dadosDe(v,()=>{if(typeof renderCardModalBody==='function')renderCardModalBody();});
  if(!d)return null;
  const P={};(d.pecas||[]).forEach(p=>P[p.id]=p);
  const ls=LISTAS.filter(l=>P[l.peca]);if(!ls.length)return null;
  let k='';try{k=localStorage.getItem('gc-lista-'+card.id)||''}catch(e){}
  if(!ls.some(l=>l.k===k)){let l=card.origem_lead?ls.find(l=>l.re.test(card.origem_lead)):null;if(!l){const txt=[kb&&kb.nome,card.observacoes,card.qualificacao].filter(Boolean).join(' ');l=ls.find(l=>l.re.test(txt));}k=l?l.k:'';}
  const sel=ls.find(l=>l.k===k);
  const s=sess();const eu=s&&s.role==='treinador'&&s.nome?String(s.nome).split(' ')[0]:'';
  const pnome=String(card.nome||'').split(' ')[0];
  const troca=t=>String(t||'').replace(/\[nome\]/gi,pnome||'[nome]').replace(/\[treinador\]/gi,eu||'[treinador]');
  const box=document.createElement('div');box.className='gc-mcard';
  let h=`
   <div class="gm-t">🎯 Missão dos treinadores · roteiro da lista do aluno</div>
   <div class="gm-tabs">${ls.map(l=>`<button class="${l.k===k?'on':''}" onclick="GFCamp.listaCard('${card.id}','${l.k}')">${l.nome}</button>`).join('')}</div>`;
  if(!sel)h+=`<div class="gm-obs">Escolha a lista deste aluno para ver o roteiro.</div>`;
  else{const p=P[sel.peca];const vs=[p.texto].concat(p.variacoes||[]).filter(Boolean);
    h+=`<div style="font-weight:700">${esc(p.titulo)}</div>`+vs.map((t,i)=>`${vs.length>1?`<div class="gm-v">Versão ${i+1} de ${vs.length}</div>`:''}<div class="gm-msg"><button onclick="GFCamp.copiarTxt(this)">Copiar</button><span>${esc(troca(t))}</span></div>`).join('')
      +(p.observacao?`<div class="gm-obs"><b>Observação:</b> ${esc(p.observacao)}</div>`:'')
      +`<div class="gm-obs">Renovação, pagamento ou interesse em plano: passe para o comercial.</div>`;}
  box.innerHTML=h;return box;
};
const MCSS=`.gc-mcard{border:2px solid var(--or,#F5B800);border-radius:10px;padding:10px 12px;margin:0 0 12px;font-size:13px}.gc-mcard .gm-t{font-weight:800;margin-bottom:6px}.gc-mcard .gm-tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px}.gc-mcard .gm-tabs button{font:inherit;font-size:12px;font-weight:700;padding:5px 11px;border-radius:999px;border:1px solid var(--borda,#444);background:transparent;color:inherit;cursor:pointer}.gc-mcard .gm-tabs button.on{background:var(--or,#F5B800);color:#111;border-color:var(--or,#F5B800)}.gc-mcard .gm-msg{position:relative;background:rgba(127,127,127,.12);border:1px solid var(--borda,#444);border-radius:8px;padding:9px 11px;margin-top:5px;white-space:pre-line;line-height:1.5;padding-right:74px}.gc-mcard .gm-msg button{position:absolute;top:7px;right:7px;font:inherit;font-size:11px;font-weight:700;padding:4px 10px;border:0;border-radius:6px;background:var(--or,#F5B800);color:#111;cursor:pointer}.gc-mcard .gm-obs{font-size:11.5px;opacity:.75;margin-top:5px}.gc-mcard .gm-v{font-size:11px;opacity:.7;margin-top:6px;font-weight:700}`;
function mcss(){if(document.getElementById('gc-mcard-css'))return;const c=document.createElement('style');c.id='gc-mcard-css';c.textContent=MCSS;document.head.appendChild(c);}
window.GFCamp.resgateCard=function(card,kb){
  mcss();
  if(!card||card.perfil!=='rematricula')return null;
  const v=vinculo(kb);if(!v)return null;
  const d=dadosDe(v,()=>{if(typeof renderCardModalBody==='function')renderCardModalBody();});
  if(!d)return null;
  const f=(d.frentes||[]).find(x=>x.id==='ex-alunos');if(!f||!(f.cadencia||[]).length)return null;
  const P={};(d.pecas||[]).forEach(p=>P[p.id]=p);
  const canal=id=>((d.canais||[]).find(x=>x.id===id)||{}).nome||id||'';
  const n=f.cadencia.length;
  let i=null;try{const x=localStorage.getItem('gc-passo-'+card.id);if(x!==null&&x!=='')i=+x}catch(e){}
  if(i===null||isNaN(i)||i>=n)i=Math.max(0,Math.min(n-1,+card.cadencia_atual||0));
  const s=f.cadencia[i];
  const pnome=String(card.nome||'').split(' ')[0];const ss=sess();const eu=ss&&ss.nome?String(ss.nome).split(' ')[0]:'';
  const det=String(card.qualificacao||'').trim();
  const troca=t=>String(t||'').replace(/\[nome\]/gi,pnome||'[nome]').replace(/\[Consultora\]|\[Consultor\(a\)\]|\[Consultor\]/g,eu||'[seu nome]').replace(/\[detalhe real[^\]]*\]/gi,m=>det||m);
  const bloco=(p,rot)=>{if(!p||!ROT.has(p.tipo))return '';const vs=[p.texto].concat(p.variacoes||[]).filter(Boolean);
    return `<div style="margin-top:8px">${rot?`<span class="gm-rot">${esc(rot)}</span> `:''}<b>${esc(p.titulo||'')}</b>${vs.map((t,k)=>`${vs.length>1?`<div class="gm-v">Versão ${k+1} de ${vs.length}</div>`:''}<div class="gm-msg"><button onclick="GFCamp.copiarTxt(this)">Copiar</button><span>${esc(troca(t))}</span></div>`).join('')}${p.observacao?`<div class="gm-obs"><b>Observação:</b> ${esc(p.observacao)}</div>`:''}</div>`;};
  const pp=P[s.peca],sn=s.seNaoAtender||null;
  let h=`<style>.gm-rot{display:inline-block;font-size:10.5px;font-weight:700;padding:1px 7px;border-radius:999px;background:#111;color:#fff}</style><div class="gm-t">📋 Resgate de ex-alunos · roteiro do passo da cadência</div>
   <div class="gm-tabs">${f.cadencia.map((c,k)=>`<button class="${k===i?'on':''}" onclick="GFCamp.passoCard('${card.id}',${k})">${esc(c.dia)} · ${(ACAO[c.acao]||c.acao).replace(/^\S+\s/,'')}</button>`).join('')}</div>
   <div class="gm-obs" style="opacity:1"><b>${esc(s.dia)} · ${ACAO[s.acao]||esc(s.acao)}</b> · para: ${esc(PARA[s.para]||s.para)} · ${esc(canal(s.canal))}</div>`;
  if(pp&&!ROT.has(pp.tipo))h+=`<div class="gm-obs" style="opacity:1">${s.acao==='video'?'🎬':'🖼'} Peça do Estúdio: <b>${esc(pp.titulo)}</b></div>`;
  h+=bloco(pp)+bloco(P[s.mensagem],pp&&!ROT.has(pp.tipo)?'Texto que acompanha':'');
  if(sn){h+=`<div class="gm-obs" style="opacity:1;margin-top:8px"><b>Se não atender:</b> ${ACAO[sn.acao]||esc(sn.acao)}${sn.alternativa?' (ou texto, como alternativa)':''}</div>`+bloco(P[sn.peca],'Se não atender')+bloco(P[sn.alternativa],'Alternativa');}
  h+=det?`<div class="gm-obs" style="opacity:1">📌 <b>Detalhe real:</b> ${esc(det)}</div>`:`<div class="gm-obs" style="opacity:1">📌 Anote o <b>Detalhe real</b> no bloco Cliente: ele entra no roteiro.</div>`;
  h+=`<div class="gm-obs">Use sempre o nome e um detalhe real da pessoa. Respondeu: sai da cadência e vira conversa. Não quer: mova para Não quer na hora.</div>`;
  const box=document.createElement('div');box.className='gc-mcard';box.innerHTML=h;
  return box;
};
window.GFCamp.passoCard=function(id,k){try{localStorage.setItem('gc-passo-'+id,String(k))}catch(e){}if(typeof renderCardModalBody==='function')renderCardModalBody();};
window.GFCamp.listaCard=async function(id,k){
  try{localStorage.setItem('gc-lista-'+id,k)}catch(e){}
  // grava a lista no card (vira filtro no Kanban do treinador)
  const nomes={novos:'Novos',sumidos:'Ausentes','a-vencer':'A vencer',ativos:'Ativos'};
  try{if(typeof cardAberto!=='undefined'&&cardAberto&&cardAberto.id===id&&typeof salvarOrigemCard==='function'&&nomes[k]&&String(cardAberto.origem_lead||'')!==nomes[k])await salvarOrigemCard(nomes[k]);}catch(e){}
  if(typeof renderCardModalBody==='function')renderCardModalBody();};
window.GFCamp.copiarTxt=function(btn){const t=btn.nextElementSibling;if(!t)return;const ok=()=>{try{toast('Mensagem copiada!')}catch(e){}};if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t.innerText).then(ok,ok);else ok();};
window.GFCamp.precarregar(()=>{const m=document.getElementById('m-card');if(m&&m.classList.contains('open')&&typeof renderCardModalBody==='function')renderCardModalBody();});
})();

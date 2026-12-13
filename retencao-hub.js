/* ============================================================
   Ponte Hub ← Área do Treinador (Retenção) para os indicadores.
   A carteira (importada ou cadastrada na Retenção) e o Lançamento do dia
   ficam no banco da Retenção. Este arquivo lê esses dados (só leitura)
   com a sessão da Retenção que o Hub abre no login do gestor e liga cada
   treinador(a) da Retenção ao cadastro do Hub:
     1º pelo e-mail do acesso do Hub (cave_gestores.treinador_id),
     2º pelo nome igual, 3º pelo primeiro nome.
   Contas da Retenção sem par no Hub (ex.: contas de teste) ficam de fora
   dos cards e só aparecem quando o gestor pede.
   Requer: supabase-js, retencao/config.js e diario-retencao.js (DR).
   ============================================================ */
(function(){
const RH={};
const norm=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().trim().replace(/\s+/g,' ');
const isoLocal=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
let cache=null,cacheEm=0,emAndamento=null;

// Busca no Hub os e-mails de acesso ligados a cada treinador(a) do Hub
async function emailsHub(){
  try{
    const px=(window.APP_CONFIG&&APP_CONFIG.HUB_PREFIXO)||'';const url=(window.APP_CONFIG&&APP_CONFIG.HUB_URL)||window.SB_URL;const key=(window.APP_CONFIG&&APP_CONFIG.HUB_ANON)||window.SB_KEY;
    const r=await fetch(`${url}/rest/v1/${px}gestores?treinador_id=not.is.null&select=treinador_id,email`,{headers:{apikey:key,Authorization:'Bearer '+key}});
    if(!r.ok)return{};const rows=await r.json();const o={};
    rows.forEach(x=>{(o[x.treinador_id]=o[x.treinador_id]||[]).push(norm(x.email))});return o;
  }catch(e){return{}}
}

/* hubTreins: [{id,nome}] do Hub. Retorna:
   {conectado, motivo, porHub:{hubId:{ret,carteira,inativos,exp_mes,novos_mes,lanc_mes}}, alunos:[{hubId,ativo,vencimento}],
    semVinculo:[{nome,email,carteira,lanc_mes}], totais:{ativos,inativos,exp_mes,novos_mes}} */
RH.dados=async function(hubTreins,forcar){
  if(!forcar&&cache&&Date.now()-cacheEm<60000&&cache._ids===hubTreins.map(t=>t.id).join(','))return cache;
  if(emAndamento)return emAndamento;
  emAndamento=(async()=>{
    const vazio=m=>({conectado:false,motivo:m,porHub:{},alunos:[],semVinculo:[],totais:{ativos:0,inativos:0,exp_mes:0,novos_mes:0}});
    if(!window.DR)return vazio('sem_ponte');
    const ses=await DR.sessao();if(!ses)return vazio('desconectado');
    const g=await DR.gestor().catch(()=>null);if(!g||!g.academia_id)return vazio('sem_gestor');
    const c=DR.client();const hoje=new Date();
    const ini=isoLocal(new Date(hoje.getFullYear(),hoje.getMonth(),1)),fim=isoLocal(new Date(hoje.getFullYear(),hoje.getMonth()+1,0));
    const [rt,al,dia,mails]=await Promise.all([
      DR.treinadores(g.academia_id),
      c.from('alunos').select('id,treinador_id,ativo,vencimento,tipo_vinculo').eq('academia_id',g.academia_id).then(r=>{if(r.error)throw r.error;return r.data||[]}),
      DR.diario(g.academia_id,ini,fim).catch(()=>[]),
      emailsHub()
    ]);
    // dados por treinador(a) da Retenção
    const porRet={};rt.forEach(t=>porRet[t.id]={ret:t,carteira:0,inativos:0,exp_mes:0,novos_mes:0,lanc_mes:0});
    al.forEach(a=>{const p=porRet[a.treinador_id];if(!p)return;a.ativo===false?p.inativos++:p.carteira++});
    dia.forEach(d0=>{const p=porRet[d0.treinador_id];if(!p)return;const d=DR.normaliza?DR.normaliza(d0):d0;p.exp_mes+=Number(d.experiencias_iniciadas)||0;p.novos_mes+=Number(d.novos_alunos)||0;p.lanc_mes++});
    // liga Hub ↔ Retenção
    const peso=p=>p.carteira+p.lanc_mes;const usados=new Set();const porHub={};const retParaHub={};
    const escolhe=l=>l.filter(t=>!usados.has(t.id)).sort((a,b)=>peso(porRet[b.id])-peso(porRet[a.id]))[0];
    const passo=fn=>hubTreins.forEach(h=>{if(porHub[h.id])return;const t=fn(h);if(t){usados.add(t.id);porHub[h.id]=porRet[t.id];retParaHub[t.id]=h.id}});
    passo(h=>{const em=mails[h.id]||[];return escolhe(rt.filter(t=>em.includes(norm(t.email))))});
    passo(h=>escolhe(rt.filter(t=>norm(t.nome)===norm(h.nome))));
    passo(h=>{const p=norm(h.nome).split(' ')[0];return p?escolhe(rt.filter(t=>norm(t.nome).split(' ')[0]===p)):null});
    const semVinculo=rt.filter(t=>!usados.has(t.id)).map(t=>({nome:t.nome,email:t.email,carteira:porRet[t.id].carteira,lanc_mes:porRet[t.id].lanc_mes}));
    const alunos=al.map(a=>({hubId:retParaHub[a.treinador_id]||null,temTreinador:!!a.treinador_id,agregador:a.tipo_vinculo==='agregador',ativo:a.ativo!==false,vencimento:a.vencimento||null}));
    const totais={ativos:al.filter(a=>a.ativo!==false).length,inativos:al.filter(a=>a.ativo===false).length,
      exp_mes:Object.values(porRet).reduce((s,p)=>s+p.exp_mes,0),novos_mes:Object.values(porRet).reduce((s,p)=>s+p.novos_mes,0)};
    return {conectado:true,porHub,alunos,semVinculo,totais};
  })();
  try{const r=await emAndamento;r._ids=hubTreins.map(t=>t.id).join(',');if(r.conectado){cache=r;cacheEm=Date.now()}return r}
  catch(e){console.warn('Retenção indisponível',e);return{conectado:false,motivo:'erro',porHub:{},alunos:[],semVinculo:[],totais:{ativos:0,inativos:0,exp_mes:0,novos_mes:0}}}
  finally{emAndamento=null}
};
RH.limpar=()=>{cache=null};

// Aviso padrão quando o Hub não está conectado à Retenção
RH.aviso=function(motivo){
  const txt=motivo==='desconectado'?'A carteira e os lançamentos dos treinadores ficam na Área do Treinador. Conecte este navegador (mesmo e-mail e senha do Hub) para ver os números.'
    :motivo==='sem_gestor'?'A conta conectada na Área do Treinador não é de gestor(a) desta academia. Conecte com o e-mail da gestão.'
    :'Não foi possível ler a Área do Treinador agora. Tente atualizar a página.';
  return `<div style="grid-column:1/-1;display:flex;gap:12px;align-items:center;flex-wrap:wrap;padding:12px 14px;border:1px dashed var(--bdo,var(--bd));border-radius:10px;font-size:12.5px;color:var(--tm)">
    <span style="flex:1;min-width:220px">🔌 ${txt}</span>
    ${typeof atPedirSenha==='function'&&motivo!=='erro'?`<button class="btn-or btn-sm" style="font-size:12px;padding:6px 12px" onclick="atPedirSenha(null)">Conectar Área do Treinador</button>`:''}</div>`;
};
window.RH=RH;
})();

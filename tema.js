/* ============================================================
   TEMA CLARO / ESCURO (etapa 1: Hub e Campanhas)
   A escolha fica salva neste computador (localStorage 'pf_tema').
   No tema claro, o menu lateral e a barra do topo continuam escuros.
   ============================================================ */
(function(){
const CHAVE='tema_'+(location.pathname.split('/')[1]||'hub');
let tema='escuro';
try{tema=localStorage.getItem(CHAVE)||'escuro'}catch(e){}
const raiz=document.documentElement;
raiz.dataset.tema=tema;

// Cores usadas nos gráficos (Hub): grade e barras neutras
window.temaClaro=()=>raiz.dataset.tema==='claro';
window.pfCor=function(k){
  const c=temaClaro();
  return ({grade:c?'rgba(0,0,0,.06)':'rgba(255,255,255,.04)',neutro:c?'rgba(0,0,0,.12)':'rgba(255,255,255,.12)'})[k]||'#999';
};

const st=document.createElement('style');st.id='tema-css';st.textContent=`
html[data-tema=claro]{
  --bg:#F2F0EB;--s1:#FFFFFF;--s2:#F5F3EF;--s3:#E9E6E0;--bd:rgba(25,22,18,.11);
  --tx:#1C1A17;--tm:rgba(28,26,23,.74);--td:rgba(28,26,23,.50);
  --gr:#16A34A;--re:#DC2626;--am:#D97706;
  --fundo:#F2F0EB;--fundo2:#FFFFFF;--fundo3:#F7F5F1;--texto:#1C1A17;--texto2:#6A645A;--borda:rgba(25,22,18,.12);
  --verde:#1E9A5E;--vermelho:#D23F3F;--azul:#2F7FC0;--roxo:#8B4FD0;
  color-scheme:light;
}
/* Quadros que tinham fundo escuro fixo */
html[data-tema=claro] [style*="linear-gradient(135deg,#1a0a00"],html[data-tema=claro] [style*="linear-gradient(135deg,#001a00"]{background:var(--s1)!important}
html[data-tema=claro] [style*="color:rgba(255,255,255"]{color:var(--tm)!important}
html[data-tema=claro] .modal-ov{background:rgba(30,26,20,.45)}
/* Botão de tema */
.tema-btn{background:transparent;border:1px solid rgba(255,255,255,.14);color:rgba(255,255,255,.75);border-radius:7px;padding:5px 10px;font-size:12.5px;cursor:pointer;font-family:inherit;white-space:nowrap}
.tema-btn:hover{color:#fff;border-color:rgba(255,255,255,.3)}
`;
(document.head||raiz).appendChild(st);

// Lê as cores originais (escuras) da marca para: manter menu e topo escuros e escurecer o destaque no tema claro
const VARS_HUB=['--bg','--s1','--s2','--s3','--bd','--bdo','--tx','--tm','--td','--or'];
const VARS_CAMP=['--fundo','--fundo2','--fundo3','--texto','--texto2','--borda','--laranja'];
function coresDaMarca(){
  const t=raiz.dataset.tema;delete raiz.dataset.tema;
  const cs=getComputedStyle(raiz);const pega=l=>l.map(v=>[v,cs.getPropertyValue(v).trim()]).filter(x=>x[1]);
  const hub=pega(VARS_HUB),camp=pega(VARS_CAMP);raiz.dataset.tema=t;
  const dec=l=>l.map(([k,v])=>k+':'+v).join(';');
  const or=(hub.find(x=>x[0]==='--or')||[])[1],la=(camp.find(x=>x[0]==='--laranja')||[])[1];
  const st2=document.createElement('style');st2.id='tema-css-marca';st2.textContent=`
html[data-tema=claro]{${or?`--or:color-mix(in srgb,${or} 74%,#000);--or-d:color-mix(in srgb,${or} 14%,transparent);--or-m:color-mix(in srgb,${or} 32%,transparent);--bdo:color-mix(in srgb,${or} 45%,transparent);`:''}${la?`--laranja:color-mix(in srgb,${la} 74%,#000);`:''}}
html[data-tema=claro] .tabs,html[data-tema=claro] .topbar{${dec(hub)};color:var(--tx)}
html[data-tema=claro] header.top{${dec(camp)};color:var(--texto)}`;
  document.head.appendChild(st2);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',coresDaMarca);else coresDaMarca();

window.alternarTema=function(){
  tema=temaClaro()?'escuro':'claro';raiz.dataset.tema=tema;
  try{localStorage.setItem(CHAVE,tema)}catch(e){}
  document.querySelectorAll('.tema-btn').forEach(b=>b.innerHTML=rotulo());
  // Card aberto: redesenha com as cores do tema
  const m=document.getElementById('m-card');
  if(m&&m.classList.contains('open')&&typeof renderCardModalBody==='function')renderCardModalBody();
};
const rotulo=()=>temaClaro()?'🌙 Tema escuro':'☀️ Tema claro';
function botao(){
  if(document.querySelector('.tema-btn'))return;
  const alvo=document.querySelector('.topbar-r')||document.querySelector('header.top .user-chip');
  if(!alvo)return;
  const b=document.createElement('button');b.type='button';b.className='tema-btn';b.title='Trocar entre tema claro e escuro';b.innerHTML=rotulo();b.onclick=alternarTema;
  alvo.insertBefore(b,alvo.firstChild);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',botao);else botao();
})();

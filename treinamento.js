/* ============================================================
   TREINAMENTO RG CAVE · 3 trilhas (Time de vendas, Treinadores, Gestão)
   Slides do dia a dia, em qualquer tela (Hub, Campanhas, Experiências,
   Central de Leads, Área do Treinador). Botão "Ir para a tela" abre a tela
   certa e já começa a visita guiada dela (tour.js, ?tour=1).
   Uso: GFTrein.botao(seletorDoTopo, 'consultora'|'treinador'|'gestao')
        abrirTreinamento() · abrirTreinamento('treinador')
   ============================================================ */
(function(){
const BASE=/\/retencao\//.test(location.pathname)?'../':'';
const st=document.createElement('style');st.textContent=`
#pft-ov{display:none;position:fixed;inset:0;z-index:9800;background:rgba(10,8,6,.84);align-items:center;justify-content:center;padding:16px}
#pft-ov.show{display:flex}
#pft-box{background:#fff;color:#1A1A1A;width:min(1000px,100%);max-height:94vh;border-radius:20px;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 20px 70px rgba(0,0,0,.5);font-family:'Barlow',system-ui,sans-serif}
#pft-top{display:flex;align-items:center;gap:12px;padding:12px 18px;background:#111;color:#fff}
#pft-top b{font-family:'Barlow Condensed',sans-serif;font-size:18px;letter-spacing:.5px;flex:1}
#pft-top button{background:none;border:none;color:#fff;font-size:22px;cursor:pointer}
#pft-top .trilha{font-size:12px;background:#F5B800;color:#111;border-radius:20px;padding:3px 10px;font-weight:700;cursor:pointer;border:none}
#pft-bar{height:5px;background:#eee}#pft-bar i{display:block;height:100%;background:#F5B800;transition:width .25s}
#pft-body{padding:26px 34px;overflow:auto;flex:1;min-height:420px}
#pft-body h2{font-family:'Barlow Condensed',sans-serif;font-size:36px;line-height:1.05;margin:0 0 6px}
#pft-body .ic{font-size:44px}
#pft-body .lead{font-size:18px;color:#444;margin:4px 0 16px}
#pft-body ul{margin:8px 0 0;padding-left:0;list-style:none}
#pft-body li{font-size:16.5px;margin:8px 0;padding:10px 14px;background:#F8F6F1;border-radius:10px;border-left:4px solid #F5B800}
#pft-body li.ok{border-left-color:#2E9E5B}#pft-body li.no{border-left-color:#B3261E;background:#FDECEA}
#pft-body .tnota{margin-top:14px;padding:12px 14px;background:#FFF7E0;border-radius:10px;font-size:15px}
#pft-body .tflow{display:flex;align-items:stretch;gap:6px;flex-wrap:wrap;margin:14px 0}
#pft-body .tflow .b{flex:1;min-width:120px;background:#FFF8E6;border:2px solid #F5B800;border-radius:12px;padding:10px 12px;font-weight:700;font-size:15px;text-align:center}
#pft-body .tflow .b small{display:block;font-weight:500;color:#555;margin-top:3px;font-size:12.5px}
#pft-body .tflow .b.g{background:#EAF7EE;border-color:#2E9E5B}#pft-body .tflow .b.y{background:#FDF1E7;border-color:#D9822B}
#pft-body .tflow .a{align-self:center;font-size:22px;color:#B8860B;font-weight:800}
#pft-body .semana{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin:12px 0}
#pft-body .semana div{border:2px solid #F5B800;border-radius:12px;padding:10px;font-size:14px;background:#FFF8E6}
#pft-body .semana div b{display:block;font-family:'Barlow Condensed',sans-serif;font-size:19px}
#pft-body .semana div.off{border-color:#ccc;background:#f4f4f4;color:#555}
#pft-body .ir{margin-top:16px;display:inline-flex;gap:8px;align-items:center;background:#111;color:#fff;border:none;border-radius:10px;padding:11px 16px;font-size:15px;font-weight:700;cursor:pointer;font-family:inherit}
#pft-body .ir:hover{background:#333}
#pft-body .trilhas{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-top:18px}
#pft-body .trilhas button{text-align:left;border:2px solid #F5B800;background:#FFF8E6;border-radius:16px;padding:18px;cursor:pointer;font-family:inherit}
#pft-body .trilhas button:hover{background:#FFEFC2}
#pft-body .trilhas b{display:block;font-family:'Barlow Condensed',sans-serif;font-size:24px;margin:6px 0 4px}
#pft-body .trilhas span{font-size:14px;color:#555}
#pft-body .trilhas .ic2{font-size:34px}
#pft-nav{display:flex;align-items:center;gap:10px;padding:12px 18px;border-top:1px solid #eee}
#pft-nav .cnt{flex:1;text-align:center;font-size:13px;color:#777}
#pft-nav button{border:1px solid #ddd;background:#fff;border-radius:10px;padding:10px 16px;font-size:15px;cursor:pointer;font-family:inherit}
#pft-nav button.pri{background:#F5B800;border-color:#F5B800;color:#111;font-weight:700}
.gft-trein{background:transparent;border:1px solid rgba(245,184,0,.55);color:#F5B800;border-radius:8px;padding:6px 12px;font-size:12.5px;font-weight:700;cursor:pointer;font-family:inherit;white-space:nowrap}
.gft-trein:hover{background:rgba(245,184,0,.12)}
@media(max-width:700px){#pft-body{padding:18px}#pft-body h2{font-size:28px}#pft-body .trilhas,#pft-body .semana{grid-template-columns:1fr}}
`;document.head.appendChild(st);

const tf=arr=>'<div class="tflow">'+arr.map((x,i)=>(i?'<span class="a">→</span>':'')+'<div class="b '+(x[2]||'')+'">'+x[0]+(x[1]?'<small>'+x[1]+'</small>':'')+'</div>').join('')+'</div>';
const nota=t=>'<div class="tnota">'+t+'</div>';

/* ───────────── TRILHA 1 · TIME DE RELACIONAMENTO E VENDAS ───────────── */
const CONSULTORA=[
 {ic:'🛡️',t:'Você é quem cuida do cliente',l:'Cada pessoa que procura a RG Cave é uma chance de mudar a vida de alguém. Você é a primeira pessoa que ela encontra.',b:'<ul><li>Todo mundo que entra em contato é um <b>lead</b>.</li><li>Lead sem registro é lead perdido.</li><li>Seu trabalho todo dia: <b>atender bem, registrar e dar continuidade</b>.</li><li>Você cuida do lead <b>até ele virar aluno</b>: agenda, confirma, acompanha a experiência e fecha a matrícula.</li></ul>'+nota('Neste treinamento você vê, passo a passo, onde começa e onde termina a sua rotina. Os botões pretos "Ir para a tela" abrem o sistema e mostram onde clicar.')},
 {ic:'🗺️',t:'Sua rotina em um desenho',l:'É sempre a mesma ordem, todos os dias.',b:tf([['1 · Abrir o Meu dia','agendamentos e pendências'],['2 · Confirmar quem vem hoje','experiências e visitas'],['3 · Um funil por vez','ciclos de 1 hora'],['4 · Registrar cada contato','no card, na hora'],['5 · Lançar o dia','no fim do expediente','g']])+nota('Chegou <b>lead novo</b> a qualquer momento? Pare, atenda, registre e volte.')},
 {ic:'📅',t:'Comece pelo Meu dia',l:'É a sua lista do dia, já em ordem. Fica em Campanhas → 📅 Meu dia.',b:'<ul><li><b>1 · Agendamentos de dias anteriores</b> · veio ou não veio? Feedback ou reagendar.</li><li><b>2 · Agendamentos de hoje</b> · enviar a confirmação (afirmação, nunca pergunta).</li><li><b>3 · O resto do dia</b> · retornos, cadências e primeiras tentativas da lista.</li></ul>',ir:{url:'campanhas.html',txt:'Abrir o Meu dia e ver a visita guiada'}},
 {ic:'✅',t:'Regra de ouro do lead',l:'Quatro coisas, sempre, sem exceção:',b:'<ul><li class="ok"><b>1 · Registrar no mesmo dia.</b> Chegou hoje, entra no sistema hoje.</li><li class="ok"><b>2 · Ter consultor(a) responsável.</b> Todo lead tem dono: você.</li><li class="ok"><b>3 · Origem sempre clara.</b> Visita, WhatsApp, Instagram, indicação…</li><li class="ok"><b>4 · Próximo contato marcado.</b> Sem data, o lead some do seu Meu dia.</li></ul>'},
 {ic:'🆕',t:'O caminho do lead novo',l:'Chegou alguém? Siga este caminho:',b:tf([['1 · Atenda','texto no WhatsApp + áudio'],['2 · Cadastre no SCA','sistema da academia','y'],['3 · Cadastre no Kanban','Campanhas → + Adicionar card'],['4 · Marque a origem','de onde veio'],['5 · Próximo contato','data marcada','g']])+'<ul><li>Principalmente <b>visita pessoal</b>: quem está na sua frente é a prioridade número um.</li><li>Leads de anúncio e de links chegam pela <b>Central de Leads</b>: de lá você envia para a campanha.</li></ul>',ir:{url:'central-leads.html',txt:'Ver a Central de Leads'}},
 {ic:'🧭',t:'Os funis',l:'Cada pessoa está em um funil. Funil certo = script certo.',b:'<ul><li>🆕 <b>Leads novos</b> · chegou agora</li><li>↩️ <b>Reconexão / desconectados</b> · contato antigo que esfriou</li><li>🔁 <b>Ex-alunos</b> · quem já treinou e saiu</li><li>🔔 <b>Renovação</b> · aluno perto do vencimento</li><li>🌟 <b>Sucesso do cliente</b> · aluno ativo que precisa de atenção</li></ul>'+nota('Trabalhe <b>um funil por vez, em ciclos de 1 hora</b>. Foco rende mais do que pular de um lado para outro.')},
 {ic:'🗂️',t:'O card em 3 blocos',l:'No computador, o card abre numa tela só, sem rolar.',b:tf([['1 · Cliente','WhatsApp, classificação, programa, observações'],['2 · O que fazer agora','tentativa da vez, script e registro','y'],['3 · Histórico','tudo o que já foi feito, quem fez e quando','g']])+'<ul><li>No topo: funil, <b>etapa</b> (clique para mudar), tentativas e consultora.</li><li>As tentativas da cadência ficam em botões: a sugerida já vem marcada, mas você pode consultar outra. O botão <b>📚 Outros scripts</b> abre a biblioteca ali mesmo.</li></ul>',ir:{url:'campanhas.html',txt:'Abrir Campanhas'}},
 {ic:'📞',t:'Registrar contato de hoje',l:'Mensagem, ligação ou os dois. Todo contato fica no histórico.',b:tf([['Enviou mensagem','texto + áudio'],['Ligou e não atendeu','áudio na hora','y'],['Registrar','marque o que foi feito','g']])+'<ul><li class="ok">O <b>1º registro do dia</b> conta como tentativa e pede o próximo contato.</li><li class="ok">Falou de novo no mesmo dia? Registre também: entra como <b>complemento</b> da mesma tentativa, sem somar tentativa.</li><li class="ok">Anote no seu caderno: tentativas, contatos (quem respondeu) e agendamentos.</li></ul>'},
 {ic:'🎙️',t:'Texto + áudio, sempre',l:'São dois envios. Os dois.',b:'<ul><li class="ok">Lead novo ou reconexão: <b>texto no WhatsApp + áudio</b>.</li><li class="ok">O card mostra o script sugerido. Áudio curto: 20 a 30 segundos.</li><li class="no">Nunca "quer que eu te mande os planos?". Sempre propor horário: dois dias ou dois períodos para escolher.</li></ul>'},
 {ic:'🎯',t:'Como agendar uma Experiência',l:'Agendou? Registre no card, com data, hora e quantos dias.',b:tf([['1 · No card','marque Agendou ou mova para "Experiência agendada"'],['2 · Data e hora','do 1º dia'],['3 · Quantos dias','você escolhe','y'],['4 · Pronto','a experiência aparece sozinha no Controle de Experiências','g']])+'<ul><li><b>Perfil 5%</b> (já decidido, quer começar): de <b>3 a 5 dias</b>.</li><li><b>Perfil 95%</b> (precisa sentir, ganhar confiança): de <b>8 a 12 dias</b>.</li><li>O sistema sugere o padrão, mas <b>quem decide é você</b>, conforme a conversa.</li><li>Não precisa digitar de novo no Controle de Experiências: ele já recebe nome, telefone, objetivo e você como responsável.</li></ul>'},
 {ic:'👀',t:'Todo dia: onde ver o que está agendado',l:'Dois lugares, sempre os mesmos.',b:'<ul><li><b>📅 Meu dia</b> (Campanhas) · agendamentos de hoje e de dias anteriores, em ordem.</li><li><b>Controle de Experiências → Agenda</b> · calendário e lista de todas as experiências e tarefas. Use o filtro <b>Meus compromissos</b> para ver só os seus.</li><li><b>Kanban do Controle de Experiências</b> · cada experiência na sua etapa: agendada, iniciada, consultoria, convertida.</li></ul>',ir:{url:'controle-experiencias.html',txt:'Abrir o Controle de Experiências'}},
 {ic:'📣',t:'A confirmação é sua',l:'Quem confirma é o(a) consultor(a) que cuida do lead até ele virar aluno. Sempre afirmação, nunca pergunta.',b:tf([['Véspera','texto + áudio'],['No dia','de manhã ou 3h antes','y'],['Ela chega','o treinador recebe','g']])+'<ul><li class="ok">"Amanhã às 18h o <b>[nome do treinador] já está te esperando</b> pra começar. Contei pra ele o que você me falou sobre <b>[o objetivo dela]</b>, e ele já está preparando tudo pensando nisso."</li><li class="no">Nunca "você vem?", "confirma?", "ainda está de pé?".</li></ul>'+nota('Os scripts de confirmação estão no card (modo Compromisso) e na Biblioteca → Experiência → Confirmação.')},
 {ic:'🌅',t:'Durante e depois da Experiência',l:'Você acompanha junto com o treinador até a matrícula.',b:tf([['Dia 1','o treinador recebe e registra'],['Durante','você manda os toques da cadência','y'],['Consultoria','do treinador, no meio da experiência'],['Fechamento','matrícula com você','g']])+'<ul><li>Não veio no dia? Não está perdido: reconecte e marque nova data.</li><li>Veio? Peça o feedback no mesmo dia (mensagem pronta no Meu dia).</li></ul>'},
 {ic:'💰',t:'Fechou? Lance o recebimento na hora',l:'Todo plano recebido vira uma linha no caixa, com o nome de quem pagou.',b:'<ul><li class="ok"><b>Nome completo</b>, <b>tipo</b> (novo, renovação ou rematrícula), <b>plano</b>, <b>valor</b> e <b>forma de pagamento</b>.</li><li class="ok"><b>Quem recebeu</b> e o(a) <b>consultor(a) responsável</b>.</li><li>Botão <b>💰 Lançar recebimento</b> no Hub ou em Campanhas → Vendas. Primeiro no SCA, depois aqui.</li></ul>'},
 {ic:'✍️',t:'Fim do dia: lançar o dia',l:'Cada consultor(a) lança o seu relatório.',b:'<ul><li>Clique em <b>LANÇAR DIA</b> (botão dourado no topo do Hub).</li><li>Confira o <b>Resumo do seu dia</b> com o seu caderno: tentativas, contatos, agendamentos e vendas.</li><li>Marque "Conferi" e <b>envie para o relatório</b>. Se algo não bate, clique em Ajustar.</li><li>Depois acompanhe em <b>Meu resultado</b> como você está evoluindo.</li></ul>',ir:{url:'index.html',txt:'Ir para o Hub'}},
 {ic:'🏁',t:'Checklist do seu dia',l:'Se você leu até aqui, você já sabe o caminho:',b:'<ul><li class="ok">Abro o Meu dia e resolvo os agendamentos primeiro.</li><li class="ok">Confirmo quem vem hoje, afirmando, nunca perguntando.</li><li class="ok">Lead novo: SCA → Kanban → origem → próximo contato.</li><li class="ok">Registro cada contato no card, na hora.</li><li class="ok">Agendo a Experiência com data, hora e dias certos.</li><li class="ok">Vendeu? Lanço o recebimento na hora.</li><li class="ok">No fim do dia, LANÇAR DIA.</li></ul>'+nota('Dúvidas? Anote e leve para a reunião. 💪')}
];

/* ───────────── TRILHA 2 · TREINADORES ───────────── */
const TREINADOR=[
 {ic:'🏋️',t:'Seu papel: resultado e permanência',l:'O aluno fica quando se sente visto, acompanhado e evoluindo. Isso é você.',b:'<ul><li>Você recebe a <b>Experiência</b> e transforma a visita em vontade de ficar.</li><li>Você cuida da <b>sua carteira</b>: planner, revisões e contato com quem sumiu.</li><li>Você lança o <b>seu dia</b> no fim do expediente, para a gestão enxergar o seu trabalho.</li></ul>'},
 {ic:'🗺️',t:'Sua rotina em um desenho',l:'Todo dia, a mesma ordem.',b:tf([['1 · Ver as experiências de hoje','Controle de Experiências'],['2 · Tempo de gestão','10 a 15 min de áudios','y'],['3 · Treinar e revisar','planners e revisões'],['4 · Lançar o dia','computador da musculação','g']])},
 {ic:'🔐',t:'Entrar na Área do Treinador',l:'É o seu sistema: carteira, planner, agenda e lançamento do dia.',b:'<ul><li>Entre com o <b>seu e-mail e a sua senha</b>. Nunca use o acesso de outra pessoa.</li><li><b>🏠 Home</b> · resumo da sua carteira</li><li><b>📅 Minha Agenda</b> · revisões e compromissos</li><li><b>📋 Planners</b> · montar e acompanhar o treino de cada aluno</li><li><b>📋 Revisão</b> · revisão de treino</li></ul>',ir:{url:'retencao/index.html',txt:'Abrir a Área do Treinador'}},
 {ic:'👥',t:'Sua carteira',l:'Cada aluno tem um treinador responsável. A sua carteira é a sua lista.',b:'<ul><li>A carteira pode ser <b>importada em lista</b> (gestão) ou você inclui com <b>+ Aluno</b>.</li><li>Aluno novo matriculado: entra na sua carteira e você <b>inicia o planner</b>.</li><li>É dela que saem os números do seu card no Hub: alunos na carteira, experiências e alunos novos.</li></ul>'},
 {ic:'🎯',t:'Experiência de hoje: onde ver',l:'Antes de começar o turno, veja quem você vai receber.',b:'<ul><li><b>Controle de Experiências → Agenda → Meus compromissos</b>: quem começa hoje e as tarefas da experiência.</li><li>O card mostra nome, objetivo que a pessoa contou para o(a) consultor(a) e o perfil (5% ou 95%).</li><li>O(a) consultor(a) já confirmou com a pessoa que <b>você está esperando</b> por ela. Leia o objetivo antes de ela chegar.</li></ul>',ir:{url:'controle-experiencias.html',txt:'Abrir o Controle de Experiências'}},
 {ic:'✅',t:'Dia 1: receber e registrar',l:'No dia em que ela vem, você registra que atendeu.',b:tf([['Recebe','pelo nome, já sabendo o objetivo'],['Treina','no ritmo dela'],['Confirmar Dia 1','no card da experiência','y'],['Áudio de cuidado','à noite','g']])+'<ul><li>Clique em <b>Confirmar Dia 1</b> e marque o checklist do primeiro dia.</li><li>A cada toque com ela, use <b>Registrar toque de hoje</b>.</li></ul>'},
 {ic:'🤝',t:'Durante a Experiência e a consultoria',l:'A experiência dura de 3 a 5 dias (perfil 5%) ou de 8 a 12 dias (perfil 95%).',b:'<ul><li>No meio da experiência, você faz a <b>consultoria</b>: mostra o que o mapeamento revelou e o caminho até o objetivo.</li><li>Logo depois, o(a) <b>consultor(a)</b> conduz a matrícula. Você não fala de plano nem de preço.</li><li>Fechou? O aluno entra na sua carteira e você começa o planner.</li></ul>'},
 {ic:'🎙️',t:'Seus áudios: tempo de gestão',l:'Sempre áudio, sempre pelo celular da academia, no tempo de gestão do dia.',b:'<ul><li class="ok"><b>10 a 15 minutos por expediente</b>, no máximo.</li><li class="ok">Cada treinador fala <b>só com a própria carteira</b>.</li><li class="ok">Áudio curto (até 25 segundos), com o nome da pessoa e algo dela.</li><li class="no">Nunca falar de plano, preço ou renovação: isso é com vendas.</li></ul>'+nota('Os scripts estão na Biblioteca de scripts → <b>Treinador · áudios da carteira</b>.')},
 {ic:'📆',t:'A semana dos áudios',l:'Cada dia tem um foco.',b:'<div class="semana"><div><b>Segunda</b>Áudio de confirmação para todos da sua carteira com <b>revisão de treino</b> nesta semana.</div><div><b>Terça</b><b style="font-size:14px">Ausentes</b>Quem não veio de segunda a segunda da semana anterior: "senti sua falta, preparei um treino legal".</div><div><b>Quarta</b>Atenção da carteira: ajustes, quem vai renovar e ainda não fez consultoria, sucesso do cliente.</div><div class="off"><b>Quinta</b>Revisões de treino. Sem áudios.</div><div class="off"><b>Sexta</b>Revisões de treino. Sem áudios.</div></div>'+nota('Ausente há 2 semanas ou mais e não respondeu? Avise o(a) consultor(a) de Sucesso do Cliente.')},
 {ic:'📋',t:'Planner e revisão de treino',l:'Treino planejado é treino que dá resultado.',b:'<ul><li><b>+ Planner</b> para todo aluno novo. No fim, <b>Finalizar Planner</b> gera o App do Aluno.</li><li>Revisões ficam na <b>📅 Minha Agenda</b>. Quinta e sexta são os dias delas.</li><li>Fez a revisão? Marque <b>✓ Realizado</b>.</li></ul>'},
 {ic:'🖥️',t:'Lançamento do dia',l:'No fim do expediente, no computador da musculação.',b:'<ul><li><b>Experiências iniciadas</b> · quantas pessoas você recebeu no Dia 1</li><li><b>Alunos novos</b> · matrículas que entraram na sua carteira</li><li><b>Planners iniciados</b></li><li><b>Consultorias</b> · com leads e com alunos</li><li><b>Avaliações tecnológicas</b></li><li><b>Revisões agendadas</b> e <b>realizadas</b></li></ul>'+nota('Só dá para lançar <b>o dia de hoje</b>. Errou? Escreva na observação e peça ao seu líder para liberar a correção.'),ir:{url:'retencao/lancamento_dia.html',txt:'Abrir o Lançamento do dia'}},
 {ic:'📊',t:'Onde aparecem os seus números',l:'Tudo o que você lança alimenta o Hub.',b:'<ul><li><b>Card da Equipe</b> (Hub) · alunos na carteira, experiências no mês, alunos novos no mês e convertidas.</li><li><b>Seu perfil</b> · indicadores do ano e reuniões 1:1 com o seu líder.</li><li>Não lançou = não aparece. Lançou errado = número errado na reunião.</li></ul>'},
 {ic:'🏁',t:'Checklist do treinador',l:'Confira:',b:'<ul><li class="ok">Vejo as experiências de hoje antes do turno.</li><li class="ok">Confirmo o Dia 1 e mando o áudio de cuidado.</li><li class="ok">Faço os áudios da semana no tempo de gestão (seg, ter, qua).</li><li class="ok">Mantenho planners e revisões em dia.</li><li class="ok">Lanço o meu dia no computador da musculação.</li></ul>'+nota('Dúvidas? Leve para a reunião com o seu líder. 💪')}
];

/* ───────────── TRILHA 3 · GESTÃO ───────────── */
const GESTAO=[
 {ic:'🧭',t:'O que a gestão acompanha',l:'Você não precisa perguntar: os números chegam sozinhos, se a equipe lançar.',b:tf([['Time de vendas','Lançar dia + Kanban'],['Treinadores','Lançamento do dia + carteira','y'],['Hub','painéis e cards','g']])},
 {ic:'📈',t:'Visão Executiva e Painel',l:'O resumo do mês num lugar só.',b:'<ul><li>Vendas, alunos ativos, alunos novos, renovações e NPS.</li><li><b>Painel</b>: indicadores dos consultores por dia (tentativas, contatos, agendamentos, vendas).</li><li><b>Ranking</b> e <b>Relatório</b> para a reunião semanal.</li></ul>',ir:{url:'index.html',txt:'Abrir o Hub'}},
 {ic:'👥',t:'Cards da Equipe',l:'Cada consultor(a) e cada treinador com os próprios números.',b:'<ul><li><b>Time de vendas</b> · produtividade por dia e meta.</li><li><b>Treinadores</b> · alunos na carteira, experiências no mês, alunos novos e convertidas (vêm da Área do Treinador).</li><li>Card mostrando "Conectar Área do Treinador"? Conecte com o mesmo e-mail e senha do Hub.</li></ul>'},
 {ic:'🔁',t:'Aba Retenção',l:'A saúde da carteira.',b:'<ul><li>Planos a vencer em 30, 60 e 90 dias.</li><li>Carteira por treinador e % em dia.</li><li>Experiências por treinador.</li><li><b>Contas de teste</b> ficam ocultas. Use "Mostrar contas de teste" só quando precisar.</li></ul>'},
 {ic:'📤',t:'Subir uma lista nova',l:'Renovação, ex-alunos, leads antigos: toda lista entra por Campanhas e passa por 3 passos.',b:tf([['1 · Dados','nome, mês e prazo da 1ª tentativa'],['2 · Planilha','Excel do SCA ou CSV, mapeie as colunas','y'],['3 · Divisão','entre os consultores, por capacidade','g']])+'<ul><li>Quem já vem com consultor(a) na planilha vai direto para a carteira dela.</li><li>Quem pediu para não ser contatado sai sozinho. Quem já está na campanha não duplica.</li><li>Só a gestão sobe lista, divide e redistribui carteira.</li></ul>',ir:{url:'campanhas.html',txt:'Abrir Campanhas'}},
 {ic:'⏳',t:'Prazo da 1ª tentativa',l:'Em quantos dias úteis TODOS os nomes da lista precisam receber o primeiro contato.',b:tf([['120 nomes','prazo de 3 dias úteis'],['Cota do dia','40 por dia, no Meu dia','y'],['Reajuste diário','fez menos hoje? o resto se divide nos dias que faltam','g']])+'<ul><li>O Meu dia mostra a <b>cota de hoje</b>, quantas já foram feitas, quantas ainda estão sem 1ª tentativa e a data do prazo.</li><li>Prazo vencido com nomes sem contato: aparece em <b>vermelho</b>. É sinal para redistribuir ou dar reforço.</li><li>Campo vazio = <b>2 dias úteis</b> a partir de hoje.</li><li>Subiu nomes novos numa campanha que já existe? Edite a campanha e marque <b>Recomeçar a contagem a partir de hoje</b>.</li></ul>'+nota('Meta: a primeira coluna do Kanban zerada dentro do prazo. É o primeiro ponto de atenção para encerrar a campanha.')},
 {ic:'🚨',t:'Ninguém sem consultor(a)',l:'Card sem consultor(a) não aparece no Meu dia de ninguém. Ele simplesmente não é trabalhado.',b:'<ul><li class="no">Depois de subir a lista, o Kanban mostra um alerta vermelho: <b>"X card(s) sem consultor(a)"</b>. Clique em <b>📋 Atribuir carteira</b> e divida.</li><li class="ok"><b>Atribuir carteira</b> · escolha os nomes e o(a) consultor(a) (no Kanban, por funil).</li><li class="ok"><b>Redistribuir carteira</b> · passa os cards de um(a) consultor(a) para outro(a) (férias, saída, sobrecarga).</li><li class="ok"><b>Central de Leads</b> · o número <b>Sem consultor(a)</b> precisa terminar o dia em zero.</li></ul>'},
 {ic:'🗒️',t:'Lançamentos da equipe técnica',l:'Quem lançou, quem não lançou e as correções.',b:'<ul><li>Veja o lançamento de cada treinador por dia.</li><li>Treinador pediu correção na observação? <b>Libere</b> por ali.</li><li>Dia sem lançamento é conversa no 1:1.</li></ul>'},
 {ic:'🤝',t:'1:1 no Perfil do treinador',l:'Uma conversa por mês, com números na mesa.',b:'<ul><li>Indicadores do ano por quinzena, ata do 1:1 e perfil comportamental.</li><li>Combine 1 ou 2 ações e confira na próxima reunião.</li></ul>'},
 {ic:'🏁',t:'Encerrar uma campanha',l:'Só a gestão encerra.',b:'<ul><li>Primeira coluna zerada: todo mundo recebeu ao menos uma tentativa.</li><li>Confira os pontos de atenção por consultor(a) antes de encerrar.</li><li>O fechamento fica salvo para TV e PDF; os cards que continuam vão para a próxima campanha.</li></ul>',ir:{url:'campanhas.html',txt:'Abrir Campanhas'}},
 {ic:'📅',t:'Rotina semanal da gestão',l:'Uma reunião curta, sempre no mesmo dia.',b:tf([['Segunda','números da semana anterior'],['Equipe','o que funcionou e o que travou','y'],['Ações','1 por pessoa','g']])+'<ul><li>Confira se todos lançaram o dia (consultoras e treinadores).</li><li>Veja experiências agendadas × realizadas × convertidas.</li><li>Abra o Treinamento com quem chegou agora.</li></ul>'}
];

const TRILHAS={consultora:{nome:'Time de relacionamento e vendas',ic:'💬',desc:'Do lead novo à matrícula: Meu dia, card, agendamento, confirmação e lançar o dia.',sl:CONSULTORA},
  treinador:{nome:'Treinadores',ic:'🏋️',desc:'Experiência, carteira, áudios da semana, planner e lançamento do dia.',sl:TREINADOR},
  gestao:{nome:'Gestão',ic:'📊',desc:'Painéis, cards da equipe, retenção, 1:1 e encerramento de campanha.',sl:GESTAO}};
window.PF_TREINAMENTO=TRILHAS;

let trilha=null,idx=0;
function montar(){
  if(document.getElementById('pft-ov'))return;
  const d=document.createElement('div');
  d.innerHTML='<div id="pft-ov" onclick="if(event.target===this)fecharTreinamento()"><div id="pft-box"><div id="pft-top"><b id="pft-tit">🎓 Treinamento RG Cave</b><button class="trilha" id="pft-troca" onclick="abrirTreinamento(\'_escolher\')" style="display:none">Trocar trilha</button><button onclick="fecharTreinamento()" title="Fechar">✕</button></div><div id="pft-bar"><i id="pft-prog"></i></div><div id="pft-body"></div><div id="pft-nav"><button id="pft-v" onclick="treinIr(-1)">← Voltar</button><span class="cnt" id="pft-cnt"></span><button class="pri" id="pft-p" onclick="treinIr(1)">Próximo →</button></div></div></div>';
  document.body.appendChild(d.firstElementChild);
}
function escolher(){
  trilha=null;const body=document.getElementById('pft-body');
  document.getElementById('pft-tit').textContent='🎓 Treinamento RG Cave';document.getElementById('pft-troca').style.display='none';
  body.innerHTML='<div class="ic">🎓</div><h2>Escolha a sua trilha</h2><div class="lead">O caminho completo do dia a dia, por etapas. Leva uns 10 minutos.</div><div class="trilhas">'+Object.entries(TRILHAS).map(([k,t])=>`<button onclick="abrirTreinamento('${k}')"><div class="ic2">${t.ic}</div><b>${t.nome}</b><span>${t.desc}</span><div style="margin-top:8px;font-size:12.5px;color:#8a6a12">${t.sl.length} slides</div></button>`).join('')+'</div>';
  document.getElementById('pft-prog').style.width='0';document.getElementById('pft-cnt').textContent='';
  document.getElementById('pft-v').style.visibility='hidden';document.getElementById('pft-p').style.visibility='hidden';
}
function mostrar(){
  const T=TRILHAS[trilha],sl=T.sl[idx],n=T.sl.length,body=document.getElementById('pft-body');
  document.getElementById('pft-tit').textContent='🎓 Treinamento · '+T.nome;document.getElementById('pft-troca').style.display='';
  body.innerHTML='<div class="ic">'+sl.ic+'</div><h2>'+sl.t+'</h2><div class="lead">'+sl.l+'</div>'+sl.b+(sl.ir?'<div><button class="ir" onclick="treinIrTela('+idx+')">'+sl.ir.txt+' →</button></div>':'');
  body.scrollTop=0;
  document.getElementById('pft-prog').style.width=((idx+1)/n*100)+'%';
  document.getElementById('pft-cnt').textContent='Slide '+(idx+1)+' de '+n;
  document.getElementById('pft-v').style.visibility='visible';document.getElementById('pft-p').style.visibility='visible';
  document.getElementById('pft-p').textContent=idx===n-1?'Concluir ✔':'Próximo →';
  try{localStorage.setItem('pft-pos',JSON.stringify({trilha,idx}))}catch(e){}
}
function padrao(){
  const b=document.body.className||'';const s=(()=>{try{return JSON.parse(sessionStorage.getItem('qg90_sessao_roi')||'null')}catch(e){return null}})();
  if(/retencao\//.test(location.pathname)||/treinador/.test(b))return 'treinador';
  const r=(window.sessao&&sessao.role)||(s&&s.role)||'';
  if(r==='consultor')return 'consultora';if(r==='treinador')return 'treinador';
  return null;
}
window.abrirTreinamento=function(t){
  montar();document.getElementById('pft-ov').classList.add('show');
  if(typeof t==='number'){trilha=trilha||padrao()||'consultora';idx=t;return mostrar()}
  if(t==='_escolher'||(!t&&!padrao())){return escolher()}
  trilha=TRILHAS[t]?t:padrao();idx=0;
  // volta para onde parou, se veio de "Ir para a tela"
  try{const p=JSON.parse(localStorage.getItem('pft-volta')||'null');if(p&&p.trilha===trilha){idx=p.idx;localStorage.removeItem('pft-volta')}}catch(e){}
  mostrar();
};
window.fecharTreinamento=function(){const o=document.getElementById('pft-ov');if(o)o.classList.remove('show')};
window.treinIr=function(d){if(!trilha)return;const n=TRILHAS[trilha].sl.length;if(idx+d>=n){fecharTreinamento();return}if(idx+d<0){escolher();return}idx+=d;mostrar()};
window.treinIrTela=function(i){
  const sl=TRILHAS[trilha].sl[i];if(!sl||!sl.ir)return;
  try{localStorage.setItem('pft-volta',JSON.stringify({trilha,idx:Math.min(i+1,TRILHAS[trilha].sl.length-1)}))}catch(e){}
  const uid=new URLSearchParams(location.search).get('uid')||(()=>{try{return (JSON.parse(sessionStorage.getItem('qg90_sessao_roi')||'{}')||{}).id}catch(e){return null}})();
  let u=BASE+sl.ir.url;u+=(u.includes('?')?'&':'?')+'tour=1&trein='+trilha+(uid&&!/retencao\//.test(sl.ir.url)?'&uid='+encodeURIComponent(uid):'');
  location.href=u;
};
document.addEventListener('keydown',e=>{const o=document.getElementById('pft-ov');if(!o||!o.classList.contains('show'))return;if(e.key==='Escape')fecharTreinamento();if(e.key==='ArrowRight')treinIr(1);if(e.key==='ArrowLeft')treinIr(-1)});

window.GFTrein={botao(alvo,tr){
  montar();if(document.getElementById('gft-trein'))return;
  const b=document.createElement('button');b.id='gft-trein';b.className='gft-trein';b.type='button';b.textContent='🎓 Treinamento';b.title='Treinamento do dia a dia: abra quando quiser';
  b.onclick=()=>abrirTreinamento(tr||undefined);
  const h=typeof alvo==='string'?document.querySelector(alvo):alvo;
  if(h){const ref=h.querySelector('.user-chip,.uinfo,.user,[onclick*="logout"],[onclick*="doLogout"],[onclick*="sair"]');if(ref)ref.parentNode.insertBefore(b,ref);else h.appendChild(b)}
  else{b.style.cssText='position:fixed;top:12px;right:16px;z-index:9001;background:#111';document.body.appendChild(b)}
}};
})();

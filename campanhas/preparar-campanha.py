#!/usr/bin/env python3
"""Prepara um arquivo do Estúdio GeFit (contrato campanha-estudio/1) para o Hub.

Uso:  python3 campanhas/preparar-campanha.py caminho/campanha-v2.json

Guarda em campanhas/<id>.json só a parte de operação (campanha, canais,
frentes e cadência, roteiros de mensagem/áudio/ligação e o que medir) e
atualiza campanhas/index.json. Vídeos e imagens entram só com o nome.
Lista de alunos nunca entra aqui.
"""
import json, sys, os

ROTEIROS = {'mensagem', 'roteiro-audio', 'roteiro-ligacao'}
AQUI = os.path.dirname(os.path.abspath(__file__))

def pega(d, chaves):
    return {k: d[k] for k in chaves if k in d}

def preparar(orig):
    d = json.load(open(orig, encoding='utf-8'))
    if d.get('contrato') != 'campanha-estudio/1':
        sys.exit('Contrato diferente de campanha-estudio/1: ' + str(d.get('contrato')))
    c = d['campanha']
    out = {
        'contrato': 'hub-campanha/1',
        'origem': 'campanha-estudio/1',
        'versao': d.get('versao'),
        'aprovacao': pega(d.get('aprovacao') or {}, ['estado']),
        'campanha': pega(c, ['id', 'nome', 'objetivo', 'inicio', 'fim', 'blocos', 'oferta']),
        'canais': [pega(x, ['id', 'tipo', 'nome', 'limiteDia', 'observacao', 'aquecimento']) for x in d.get('canais', [])],
        'frentes': [pega(f, ['id', 'nome', 'publico', 'observacao', 'cadencia']) for f in d.get('frentes', [])],
        'pecas': [pega(p, ['id', 'tipo', 'quem', 'estado', 'titulo', 'texto', 'variacoes', 'observacao', 'grupo']) if p.get('tipo') in ROTEIROS
                  else pega(p, ['id', 'tipo', 'titulo']) for p in d.get('pecas', [])],
        'medicao': {'campos': (d.get('medicao') or {}).get('campos', [])},
    }
    if 'arquivada' in d: out['arquivada'] = bool(d['arquivada'])
    nome = c['id'] + '.json'
    # Missão dos treinadores: regras do topo. Vem do arquivo do Estúdio quando ele trouxer
    # (missaoTreinadores.regras); senão, mantém as que já estavam no Hub.
    anterior = os.path.join(AQUI, nome)
    if (d.get('missaoTreinadores') or {}).get('regras'):
        out['missaoTreinadores'] = {'regras': d['missaoTreinadores']['regras']}
    elif os.path.exists(anterior):
        m = json.load(open(anterior, encoding='utf-8')).get('missaoTreinadores')
        if m: out['missaoTreinadores'] = m
    # Combinados da campanha (regras do topo para o comercial): idem
    if d.get('combinados'):
        out['combinados'] = d['combinados']
    elif os.path.exists(anterior):
        cb = json.load(open(anterior, encoding='utf-8')).get('combinados')
        if cb: out['combinados'] = cb
    json.dump(out, open(os.path.join(AQUI, nome), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    ip = os.path.join(AQUI, 'index.json')
    idx = json.load(open(ip, encoding='utf-8')) if os.path.exists(ip) else {'campanhas': []}
    idx['campanhas'] = [x for x in idx['campanhas'] if x.get('id') != c['id']]
    idx['campanhas'].append({'id': c['id'], 'arquivo': nome, 'nome': c['nome'], 'inicio': c.get('inicio'), 'fim': c.get('fim'),
                             'arquivada': out.get('arquivada', False)})
    idx['campanhas'].sort(key=lambda x: x.get('inicio') or '', reverse=True)
    json.dump(idx, open(ip, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('ok:', nome, '|', len(out['frentes']), 'frentes |', sum(p['tipo'] in ROTEIROS for p in out['pecas']), 'roteiros')

if __name__ == '__main__':
    preparar(sys.argv[1])

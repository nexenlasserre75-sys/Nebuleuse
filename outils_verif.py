"""Vérifie pulse-data.json avant envoi : python3 outils_verif.py"""
import json, re, sys
d = json.load(open('pulse-data.json', encoding='utf-8')); e = []
def ok(c, m):
    if not c: e.append(m)
ok(re.match(r'\d{4}-\d\d-\d\dT', d['maj']), 'maj')
ok(5 <= len(d['actus']) <= 8, 'actus : 5 à 8')
for a in d['actus']: ok(len(a) == 4 and all(isinstance(x, str) and x for x in a) and a[3].startswith('https://') and len(a[0]) <= 95, f'actu {a}')
for k in ('levees', 'leveesFr'):
    ok(3 <= len(d[k]) <= 10, k)
    for l in d[k]: ok(len(l) == 6 and isinstance(l[1], (int, float)) and l[2] in ('M$', 'M€'), f'{k} {l}')
for a in d['agenda']: ok(len(a) == 3 and re.fullmatch(r'\d{4}-\d\d-\d\d', a[0]), f'agenda {a}')
ok(len(d['brief']) == 3, 'brief : 3 phrases'); ok(isinstance(d['leveesSrc'], str), 'leveesSrc')
for k in ('kpi', 'series', 'mois', 'secteurs', 'monde', 'gens', 'niches', 'modeles', 'idees', 'registre', 'produits', 'projets', 'changes', 'crypto', 'titre', 'jour', 'types', 'regions', 'ecom', 'ecomSrc', 'registreNO'): ok(k in d, 'clé absente ' + k)
print('\n'.join(e) or 'OK'); sys.exit(bool(e))

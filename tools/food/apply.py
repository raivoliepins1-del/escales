#!/usr/bin/env python3
"""Makes the food in public/guides local first. Safe to run again, and needed after tools/compose_guides.mjs.
review.json  places by name, per city. local: serves what the city is known for (loc 2). other: not local cooking, always ranked last (loc 0).
             drop: closed for good, a big international chain, or an empty listing. A place in none of the lists is plain (no loc).
dishes.txt   two dishes to try per city, in English and French, written to the top level "dishes" list."""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__)); G = os.path.join(HERE, '..', '..', 'public', 'guides')
R = json.load(open(os.path.join(HERE, 'review.json'), encoding='utf-8')); D, n = {}, [0, 0, 0, 0]
# dishes whose usual name is English get a French one
FR = dict(q.split('=') for q in '''Green-lipped mussels=Moules à lèvres vertes|Fried chicken=Poulet frit|Cantonese roast goose=Oie rôtie cantonaise|Roast goose=Oie rôtie|Boat noodles=Nouilles des bateaux|Injera platter=Assortiment sur injera|Pastrami on rye=Pastrami sur pain de seigle|New York slice=Part de pizza new‑yorkaise|Street tacos=Tacos de rue|Peking duck=Canard laqué|Grey peas with bacon=Pois gris au lard|Cedar plank salmon=Saumon sur planche de cèdre|Seattle clam chowder=Clam chowder de Seattle|Beef noodle soup=Soupe de nouilles au bœuf|Wonton noodles=Nouilles aux wontons|Spot prawns=Crevettes tachetées|Sydney rock oysters=Huîtres de roche de Sydney|Hainanese chicken rice=Riz au poulet hainanais|Deep dish pizza=Pizza deep dish|Butter tart=Tarte au beurre|Peameal bacon sandwich=Sandwich au bacon peameal'''.split('|'))
for l in open(os.path.join(HERE, 'dishes.txt'), encoding='utf-8'):
    if l.startswith('#') or not l.strip(): continue
    h, a, ae, af, b, be, bf = l.rstrip('\n').split('|')
    D[h] = {'en': [{'n': a, 'd': ae}, {'n': b, 'd': be}], 'fr': [{'n': FR.get(a, a), 'd': af}, {'n': FR.get(b, b), 'd': bf}]}
for f in sorted(os.listdir(G)):
    h, lg, _ = f.split('.'); p = os.path.join(G, f); d = json.load(open(p, encoding='utf-8')); r = R.get(h, {'local': [], 'other': [], 'drop': []}); E, seen = [], set()
    for x in d.get('eats') or []:
        if x['n'] in r['drop'] or x['n'] in seen: n[2] += 1; continue
        seen.add(x['n']); x.pop('loc', None)
        if x['n'] in r['local']: x['loc'] = 2; n[0] += 1
        elif x['n'] in r['other']: x['loc'] = 0; n[1] += 1
        E.append(x); n[3] += 1
    for k in ('local', 'other'):
        for q in r[k]:
            if q not in seen: print('not in the guide any more:', h, q)
    d['eats'] = E; d['dishes'] = D[h][lg]
    with open(p, 'w', encoding='utf-8') as o: json.dump(d, o, ensure_ascii=False, separators=(',', ':'))
print('both languages: %d local, %d other, %d removed, %d places kept, %d cities with dishes' % (*n, len(D)))

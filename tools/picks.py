#!/usr/bin/env python3
"""Puts the stops chosen by hand (src/picks.json) into the city guides, public/guides/<CODE>.<en|fr>.json.

Run it again after a change in src/picks.json or after new guides: it first takes out what it wrote before.
Fields it writes on a sight: r (rank, 1 is the place of the city's title), hr, off, pr, vi, lit, day, no, and w (why go, one short line).
Sights without a hand written line get one from their description, cut at a natural break.
"""
import glob, json, math, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PICKS = json.load(open(os.path.join(ROOT, 'src', 'picks.json'), encoding='utf-8'))
KEYS = ['r', 'hr', 'off', 'pr', 'vi', 'lit', 'day', 'no', 'w']


def km(a, b):
    p = math.pi / 180
    x = math.sin((b['lat'] - a['lat']) * p / 2) ** 2 + math.cos(a['lat'] * p) * math.cos(b['lat'] * p) * math.sin((b['lon'] - a['lon']) * p / 2) ** 2
    return 12742 * math.asin(math.sqrt(x))


STOP = {'en': 'the a an of in and or to by with from for on at its is was as that which who where near also this it than are be'.split(),
        'fr': 'le la les l’ l\' un une des du de d’ d\' en et ou à au aux par avec pour sur dans son sa ses est était qui que où près plus ce cette sont'.split()}


def why(s, lg):
    """One line of ten words at most from the description, or nothing when no clean cut is possible."""
    t = re.sub(r'\s*\([^)]*\)', '', (s.get('d') or '').strip())
    if lg == 'en':
        t = re.sub(r'^(?:The |A |An )?[^,.]{2,70}?(?:, [^,.]{2,50},)? (?:is|was|are) (?:also )?(?:one of )?(?:an? |the )?(?=[a-z])', '', t, count=1)
    else:
        t = re.sub(r'^[^,.]{2,70}?(?:, [^,.]{2,50},)? (?:est|était|sont) (?:aussi )?(?:l’un des |l\'un des |l’une des |l\'une des |un |une |le |la |les |l’|l\')?(?=[a-zéèà])', '', t, count=1)
    t = re.split(r'(?<=[a-zà-ÿ0-9)])[.;:] |[.;]$', t)[0].strip(' .,;')
    w = t.split()
    if len(w) > 10:
        cut = 0
        for i in range(4, 11):
            if w[i - 1].endswith(',') or (i < len(w) and w[i].lower() in ('which', 'that', 'where', 'who', 'qui', 'où', 'located', 'situated', 'situé', 'située')):
                cut = i
        if not cut:
            return ''
        w = w[:cut]
    while w and (w[-1].lower().strip(',') in STOP[lg]):
        w.pop()
    t = ' '.join(w).strip(' ,')
    return t[:1].upper() + t[1:] if len(w) >= 3 and not re.match(r'(?:Once|Called|Although|While|Bien que|Lorsque|C\'est|Ce |Cette )', t) else ''


def run():
    lost = []
    for f in sorted(glob.glob(os.path.join(ROOT, 'public', 'guides', '*.json'))):
        code, lg = os.path.basename(f).split('.')[:2]
        d = json.load(open(f, encoding='utf-8'))
        S = [s for s in d.get('sights', []) if not s.get('mine')]
        for s in S:
            for k in KEYS:
                s.pop(k, None)
        en = {s['n']: s for s in json.load(open(os.path.join(ROOT, 'public', 'guides', f'{code}.en.json'), encoding='utf-8')).get('sights', []) if not s.get('mine')}
        # a new place needs its distance from the centre used by the guide: rebuild that point from two sights is not possible, so it comes from the closest one
        new, rank = [], 0
        for p in PICKS.get(code, []):
            hit = None
            if 'm' not in p and lg == 'en':   # a place of the French guide only
                continue
            if lg == 'en':
                hit = next((s for s in S if s['n'] == p['m']), None)
            else:
                hit = next((s for s in S if s['n'] == p.get('mf')), None)
                e = en.get(p.get('m'))
                if hit and e and e.get('lat') is not None and (hit.get('lat') is None or km(hit, e) > .3):   # moved, or no point on the map
                    hit.update({k: e[k] for k in ('lat', 'lon', 'km') if k in e})
                if not hit and p.get('mf') == '+' and e:   # missing in the French guide: taken from the English one
                    hit = {'n': p.get('fr', p['m']), 'd': '', 'kind': 'see', 'mine': 1, **{k: e[k] for k in ('lat', 'lon', 'km', 'img', 'file') if k in e}}
                    new.append(hit)
                if not hit and e and e.get('lat') is not None and 'mf' not in p:
                    near = sorted((s for s in S if s.get('lat') is not None and 'r' not in s), key=lambda s: km(s, e))
                    hit = near[0] if near and km(near[0], e) < .4 else None
            if not hit and p.get('mf') != '+' and 'lat' in p:
                hit = {'n': p['m'] if lg == 'en' else p.get('fr', p['m']), 'd': '', 'lat': p['lat'], 'lon': p['lon'], 'kind': 'see', 'mine': 1}
                ref = [s for s in S if s.get('lat') is not None and s.get('km') is not None]
                if ref:
                    c = min(ref, key=lambda s: s['km'])
                    hit['km'] = round(km(c, hit), 1)
                if p.get('img'):
                    hit['img'] = p['img']
                new.append(hit)
            if not hit:
                lost.append(f"{code}.{lg}: {p.get('m') or p.get('mf')}")
                continue
            if p.get('no'):
                hit['no'] = 1
                continue
            e = en.get(p.get('m'))
            if hit.get('lat') is None and e:   # some French sights have no point on the map
                hit.update({k: e[k] for k in ('lat', 'lon', 'km') if k in e})
            rank += 1
            hit['r'] = rank
            for k in ('hr', 'off', 'pr', 'vi', 'lit', 'day'):
                if k in p:
                    hit[k] = p[k]
            hit['w'] = p['w'][0 if lg == 'en' else 1]
        S = new + S
        S.sort(key=lambda s: s.get('r') or 99)   # the hand picked ones first, the others stay in their order
        for s in S:
            if not s.get('w') and not s.get('no'):
                w = why(s, d.get('textLang', lg))
                if w:
                    s['w'] = w
        d['sights'] = S
        json.dump(d, open(f, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    return lost


if __name__ == '__main__':
    lost = run()
    print('not found:', lost or 'none')

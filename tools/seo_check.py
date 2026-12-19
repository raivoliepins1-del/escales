"""Checks the built pages in public/: JSON-LD parses and its @id links resolve, every internal link and anchor exists,
hreflang goes both ways, one H1, unique titles and descriptions. Run after src/build.py: python3 tools/seo_check.py"""
import collections, glob, html, json, os, re, sys
pub = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public'); SITE = 'https://laygo.fr'
P = {}
for f in glob.glob(os.path.join(pub, '**', '*.html'), recursive=True):
    u = '/' + os.path.relpath(f, pub)[:-5]; u = '/' if u == '/index' else u[:-5] if u.endswith('/index') else u
    P[u] = open(f, encoding='utf-8').read()
bad, T, D = [], collections.defaultdict(list), collections.defaultdict(list)
ids = {u: set(re.findall(r'\sid="([^"]+)"', t)) for u, t in P.items()}
APP = {'bon-a-savoir', 'good-to-know', 'droits', 'rights', 'fr', 'en'}   # opened by the page's own script
for u, t in P.items():
    legal = 'noindex' in t or u == '/conditions'
    if not legal:
        T[re.search(r'<title>(.*?)</title>', t)[1]].append(u); D[re.search(r'name="description" content="([^"]*)"', t)[1]].append(u)
        if len(re.findall(r'<h1', t)) != 1: bad.append((u, 'h1 count'))
        if f'rel="canonical" href="{SITE}{u}"' not in t: bad.append((u, 'canonical'))
        alt = dict(re.findall(r'hreflang="(\w\w)" href="' + SITE + r'([^"]*)"', t))
        for l, v in alt.items():
            if v not in P: bad.append((u, 'hreflang to missing ' + v))
            elif f'href="{SITE}{u}"' not in P[v]: bad.append((u, 'hreflang not returned by ' + v))
    for j in re.findall(r'<script type="application/ld\+json">(.*?)</script>', t, re.S):
        try: g = json.loads(j)['@graph']
        except Exception as x: bad.append((u, f'JSON-LD {x}')); continue
        have, want = set(), set()
        def walk(o):
            if isinstance(o, dict):
                if '@id' in o: (want if len(o) == 1 else have).add(o['@id'])
                for v in o.values(): walk(v)
            elif isinstance(o, list): [walk(v) for v in o]
        walk(g)
        if want - have: bad.append((u, f'JSON-LD ids missing {want - have}'))
    for h in set(re.findall(r'<a [^>]*?href="([^"]+)"', t)):
        h = html.unescape(h)
        if not h.startswith(('/', '#')) or '${' in h: continue
        path, _, a = h.partition('#'); path = path.split('?')[0] or u
        if path not in P and not os.path.exists(pub + path): bad.append((u, 'dead link ' + h))
        elif a and path in P and a not in ids[path] and a not in APP: bad.append((u, 'dead anchor ' + h))
for k, v in list(T.items()) + list(D.items()):
    if len(v) > 1: bad.append((v, 'same title or description: ' + k))
sm = re.findall(r'<loc>' + SITE + r'([^<]*)</loc>', open(os.path.join(pub, 'sitemap.xml')).read())
bad += [(u, 'in the sitemap, not built') for u in sm if u not in P] + [(u, 'not in the sitemap') for u in P if 'noindex' not in P[u] and u not in sm]
L = sorted(((len(html.unescape(k)), v[0]) for k, v in D.items()), reverse=True)
print(len(P), 'pages,', len(sm), 'in the sitemap. Longest descriptions:', L[:3], 'shortest:', L[-3:], 'longest titles:', sorted(((len(html.unescape(k)), v[0]) for k, v in T.items()), reverse=True)[:3])
for b in bad[:40]: print('PROBLEM', *b)
sys.exit(bool(bad))

"""Builds src/photos.json: one free licensed Wikimedia Commons photo per LayGo city, with author and licence.
Uses two batched Wikipedia API calls (page lead images, then their licence data). Run: python3 tools/build_photos.py"""
import json, re, time, urllib.parse, urllib.request, urllib.error, os, html
UA = 'LayGoStudentProject/1.0 (https://laygo-app.netlify.app; raivo@users.noreply.github.com)'
here = os.path.dirname(os.path.abspath(__file__)); src = os.path.join(here, '..', 'src')
DATA = json.load(open(os.path.join(src, 'data.json')))
TITLE = {'New York': 'New York City', 'Washington': 'Washington, D.C.', 'Paris Orly': 'Paris', 'Bali': 'Denpasar', 'Réunion': 'Saint-Denis, Réunion', 'Mauritius': 'Port Louis'}
API = 'https://en.wikipedia.org/w/api.php?'
def get(params, tries=5):
    url = API + urllib.parse.urlencode({**params, 'format': 'json', 'formatversion': 2})
    for k in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA}), timeout=30) as r: return json.load(r)
        except urllib.error.HTTPError as e:
            if e.code != 429 or k == tries - 1: raise
            time.sleep(10 * (k + 1))
def clean(s): return html.unescape(re.sub(r'<[^>]+>', '', s or '')).strip()
cities = sorted({a['cityEN'] for a in DATA}); titles = {c: TITLE.get(c, c) for c in cities}
img = {}
tl = sorted(set(titles.values()))
for i in range(0, len(tl), 50):
    q = get({'action': 'query', 'prop': 'pageimages', 'piprop': 'name', 'redirects': 1, 'titles': '|'.join(tl[i:i + 50])})
    norm = {n['from']: n['to'] for n in q['query'].get('normalized', []) + q['query'].get('redirects', [])}
    byt = {p['title']: p.get('pageimage') for p in q['query']['pages']}
    for t in tl[i:i + 50]:
        t2 = norm.get(t, t); t2 = norm.get(t2, t2)
        if byt.get(t2): img[t] = byt[t2]
    time.sleep(2)
files = sorted({f for f in img.values() if not f.lower().endswith('.svg')})
meta = {}
for i in range(0, len(files), 50):
    q = get({'action': 'query', 'prop': 'imageinfo', 'iiprop': 'url|extmetadata', 'iiurlwidth': 500, 'titles': '|'.join('File:' + f for f in files[i:i + 50])})
    norm = {n['to']: n['from'] for n in q['query'].get('normalized', [])}
    for p in q['query']['pages']:
        if 'imageinfo' not in p: continue
        ii = p['imageinfo'][0]; md = ii.get('extmetadata', {})
        name = norm.get(p['title'], p['title']).split(':', 1)[1]
        meta[name.replace(' ', '_')] = meta[name] = (ii, md)
    time.sleep(2)
out = {}
for c in cities:
    f = img.get(titles[c]); m = f and (meta.get(f) or meta.get(f.replace('_', ' ')))
    if not m: print('no photo', c); continue
    ii, md = m; lic = clean(md.get('LicenseShortName', {}).get('value'))
    if not lic or any(w in lic.lower() for w in ('fair use', 'non-free')) or 'commons.wikimedia.org' not in ii.get('descriptionurl', '') and 'wikipedia.org/wiki/File' not in ii.get('descriptionurl', ''):
        print('not free', c, lic); continue
    out[c] = {'u': ii.get('thumburl') or ii['url'], 'a': clean(md.get('Artist', {}).get('value'))[:80] or 'Wikimedia Commons', 'l': lic, 'p': ii['descriptionurl']}
json.dump(out, open(os.path.join(src, 'photos.json'), 'w'), ensure_ascii=False, indent=0)
print(len(out), 'of', len(cities), 'cities have a photo')

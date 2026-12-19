"""Author and licence of every sight photo, read from Wikimedia Commons into src/credits.json (used in the guides' structured data).
Run: python3 tools/photo_credits.py. One request at a time, 50 files each: Wikimedia limits fast callers."""
import glob, html, json, os, re, time, urllib.parse, urllib.request
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
files = sorted({s['file'] for f in glob.glob(os.path.join(root, 'public/guides/*.json')) for s in json.load(open(f, encoding='utf-8'))['sights'] if s.get('file')})
text = lambda s: re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', s or ''))).strip()
norm = lambda s: s.replace('_', ' ')
out = {}
for i in range(0, len(files), 50):
    part = files[i:i + 50]
    q = urllib.parse.urlencode({'action': 'query', 'format': 'json', 'formatversion': 2, 'prop': 'imageinfo', 'iiprop': 'extmetadata', 'iiextmetadatafilter': 'Artist|LicenseShortName|LicenseUrl', 'titles': '|'.join('File:' + f for f in part)})
    r = json.load(urllib.request.urlopen(urllib.request.Request('https://commons.wikimedia.org/w/api.php', data=q.encode(), headers={'User-Agent': 'photo-credits/1.0'}), timeout=60))['query']
    back = {n['to']: n['from'] for n in r.get('normalized', [])}
    got = {}
    for p in r['pages']:
        m = (p.get('imageinfo') or [{}])[0].get('extmetadata', {})
        got[norm(p['title'])] = [text(m.get('Artist', {}).get('value'))[:120], m.get('LicenseShortName', {}).get('value', ''), m.get('LicenseUrl', {}).get('value', '')]
    for f in part:
        v = got.get(norm('File:' + f))
        if v and v[1]: out[f] = v
    time.sleep(1.5)
json.dump(out, open(os.path.join(root, 'src/credits.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0, sort_keys=True)
print(len(files), 'photos,', len(out), 'with a licence; missing:', [f for f in files if f not in out][:10])

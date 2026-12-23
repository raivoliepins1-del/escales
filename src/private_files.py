"""The files that may not be in this public repo, for a build on Netlify from GitHub.

The brand font is licensed (the untouched web files may be on laygo.fr, not in a public repo), the brand photos belong
to the team, and the publisher's details stay out of Git. On Raivo's Mac they come from Downloads/laygo. On Netlify this
file takes them from the live site, where they are already published, and checks each brand file against
src/brand_files.json. If anything is missing or different the build stops, and the site that is live stays as it is."""
import hashlib, html, json, os, re, time, urllib.request
LIVE = 'https://laygo.fr'

def get(path):
    for n in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(LIVE + path, headers={'User-Agent': 'laygo-build'}), timeout=30) as r: return r.read()
        except OSError as e:
            if n == 3: raise SystemExit(f'STOP: {LIVE}{path} could not be read ({e}). Nothing is published. Try the build again.')
            time.sleep(3 * (n + 1))

def brand(dest, here):
    os.makedirs(dest, exist_ok=True)
    for name, want in json.load(open(os.path.join(here, 'brand_files.json'))).items():
        data = get('/brand/' + name)
        if hashlib.sha256(data).hexdigest() != want: raise SystemExit(f'STOP: brand file {name} on the live site is not the expected one. Nothing is published.')
        open(os.path.join(dest, name), 'wb').write(data)
    print('brand files taken from the live site')

def legal():
    """The publisher's details: the variable LAYGO_LEGAL (same content as legal.json) if it is set, else the live legal page."""
    if os.environ.get('LAYGO_LEGAL'): return json.loads(os.environ['LAYGO_LEGAL'])
    page = get('/mentions-legales').decode('utf-8')
    text = html.unescape(re.sub(r'<[^>]+>', '', re.search(r'<section lang="fr".*?</section>', page, re.S).group(0).replace('</p>', '\n')))
    def one(pattern, needed=True):
        m = re.search(pattern, text)
        if not m and needed: raise SystemExit('STOP: the publisher details could not be read on the live legal page. Nothing is published.')
        return m.group(1).strip() if m else ''
    return {'name': one(r'Éditeur\. (.+?), sous le nom commercial'), 'person': one(r'Directeur de la publication\. (.+)\.'),
            'address': one(r'Adresse : (.+?)\. E-mail'), 'email': one(r'E-mail : (\S+@[\w.-]+\w)'), 'siren': one(r'SIREN ([\d ]+)'),
            'siret': one(r'SIRET ([\d ]+)'), 'phone': one(r'Téléphone : (.+)\.', False), 'mediator': one(r'Médiateur de la consommation\. (.+)', False)}

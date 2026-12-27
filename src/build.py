"""Builds public/index.html from the pieces in src/. Run: python3 src/build.py"""
import os, sys
here = os.path.dirname(os.path.abspath(__file__))
read = lambda n: open(os.path.join(here, n), encoding='utf-8').read()
engine = read('engine.js').replace("if (typeof module !== 'undefined') module.exports = Escale;", "")
import json
# every city count on the site comes from the data: 91 airports with a guide, in 90 cities (Paris has two), and the maps in public/maps
_A = json.loads(read('data.json')); _M = {f[:3] for f in os.listdir(os.path.join(here, '..', 'public', 'maps')) if f.endswith('.bin')}
city1 = lambda a: a['cityEN'].replace(' Orly', '')
N_CITY, N_MAP = len({city1(a) for a in _A}), len({city1(a) for a in _A if a['c'] in _M})
PATHS = json.loads(read('logo.json'))
LOGO = '<svg class="logo" viewBox="55 47 247.2 65" role="img" aria-label="LayGo"><path d="' + ''.join(PATHS) + '"/></svg>'
BRAND = read('brand.js').replace('/*@citycolors*/', read('citycolors.json').strip()).replace('/*@logo*/', json.dumps(LOGO).replace('</', '<\\/'))
# The brand photos belong to the team, the brand font is licensed, and this repo is public: they stay out of Git.
# Every build on the Mac copies them from laygo/brand-v4/web, also when it runs from an exported copy of the repo.
import shutil
brand = os.environ.get('LAYGO_BRAND') or os.path.expanduser('~/Downloads/laygo/brand-v4/web')
dest = os.path.join(here, '..', 'public', 'brand')
if os.path.isdir(brand):
    shutil.rmtree(dest, ignore_errors=True); shutil.copytree(brand, dest)
    import hashlib
    _have = {f: hashlib.sha256(open(os.path.join(dest, f), 'rb').read()).hexdigest() for f in sorted(os.listdir(dest)) if not f.startswith('.')}
    if _have != json.loads(read('brand_files.json')):   # a build from GitHub takes these files from the live site and checks them against this list
        json.dump(_have, open(os.path.join(here, 'brand_files.json'), 'w'), indent=1)
        print('NOTE: the brand files changed. Publish once from this Mac before the next publish from GitHub, and commit src/brand_files.json.')
elif os.environ.get('NETLIFY'):
    import private_files; private_files.brand(dest, here)
elif not os.path.isdir(dest): print('WARNING: brand files not found, the page will have no brand photos. Do not publish this build.')
# NV Anthem Grotesk: Envato's licence allows the untouched web font files on the site (not in the app, not in Git).
# Without the files, the free font Onest stands in.
W = {'light': 300, 'regular': 400, 'medium': 500, 'semibold': 600, 'bold': 700, 'extrabold': 800, 'black': 900}
def font(*first):   # preload only the weights of the page's own H1, the others load when the text needs them
    if not all(os.path.exists(os.path.join(dest, f'anthem-{n}.woff2')) for n in W):
        return '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Onest:wght@100..900&display=swap" rel="stylesheet">'
    return (''.join(f'<link rel="preload" href="/brand/anthem-{n}.woff2" as="font" type="font/woff2" crossorigin>' for n in first)
        + '<style>' + ''.join(f'@font-face{{font-family:"NV Anthem Grotesk";src:url(/brand/anthem-{n}.woff2) format("woff2");font-weight:{w};font-display:swap;ascent-override:92%;descent-override:18%;line-gap-override:0%}}' for n, w in W.items())
        # the same files for the text fields, with room below the line: a browser cuts what goes under it there (g, p, brackets)
        + ''.join(f'@font-face{{font-family:"NV Anthem Field";src:url(/brand/anthem-{n}.woff2) format("woff2");font-weight:{w};font-display:swap;ascent-override:102%;descent-override:28%;line-gap-override:0%}}' for n, w in W.items()) + '</style>')
FONT = font('light', 'extrabold')   # the home page H1 is set in these two
html = (read('head.html').replace('<!--@consent-->', read('consent.js')).replace('<!--@font-->', FONT) + read('body.html').replace('<!--@logo-->', LOGO) + '<style>\n' + read('brand.css') + read('space.css') + read('calm.css') + read('consent.css') + read('clear.css') + '</style>' + '\n</body>\n</html>\n')
# The scripts are files of their own, named after their content: a browser keeps them for a year, and a change gives a new name.
JS_DATA = ('const DATA = ' + read('data.json') + ';\nconst PHOTOS = ' + read('photos.json') + ';\n' + engine + '\n')
JS_APP = (read('app.js').replace('/*@fair*/', read('fair.js')).replace('/*@brand*/', BRAND).replace('/*@pick*/', read('pick.js')).replace('/*@extras*/', read('extras.js').replace('/*@cen*/', read('centres.json').strip())).replace('/*@routemap*/', read('routemap.js') + read('two.js') + read('direct.js').replace('/*@partners*/', read('partners.json').strip()) + read('bar.js')).replace('/*@story*/', read('story.js')).replace('/*@guide*/', read('guide.js').replace('/*@booking*/', json.dumps(json.loads(read('booking.json'))['must'], ensure_ascii=False)) + read('food.js') + read('info.js')).replace('/*@live*/', read('live.js')).replace('/*@face*/', read('face.js')).replace('/*@sights*/', read('sights.js')).replace('/*@chat*/', read('chat.js')).replace('/*@how*/', read('how.js') + '\n' + read('clear.js').replace('/*@entry*/', json.dumps(json.loads(read('entry.json'))['countries'], ensure_ascii=False)).replace('/*@sites*/', json.dumps(json.loads(read('booking.json'))['site'], ensure_ascii=False)).replace('/*@trips*/', json.dumps(json.loads(read('trips.json'))['trips'], ensure_ascii=False))) + '\n')
# Every style goes to the head, in the order it was written: a slow phone then never shows a half styled page that rearranges itself.
import re
_css = re.findall(r'<style>(.*?)</style>', html, re.S); _n = len(_css)
html = re.sub(r'<style>.*?</style>\n?', '', html, flags=re.S).replace('</head>', '<style>' + '\n'.join(_css) + '</style>\n</head>', 1)
assert _n > 8 and html.count('<style>') == 1 and html.index('<style>') < html.index('<body>'), 'styles not gathered in the head'
import hashlib
js = os.path.join(here, '..', 'public', 'js'); shutil.rmtree(js, ignore_errors=True); os.makedirs(js)
shutil.copytree(os.path.join(here, 'vendor'), os.path.join(js, 'vendor'))   # Leaflet 1.9.4, served from our own address; a new version needs a new ?v= in extras.js
import subprocess
_root = os.path.join(here, '..'); _es = os.path.join(_root, 'node_modules', '.bin', 'esbuild')
_es = [_es] if os.path.exists(_es) else ['npx', '--yes', 'esbuild@' + json.load(open(os.path.join(_root, 'package.json')))['devDependencies']['esbuild']]
def minify(text):   # no bundling: the two files share their top level names, which esbuild keeps
    r = subprocess.run(_es + ['--minify', '--charset=utf8', '--loader=js'], input=text, capture_output=True, text=True, encoding='utf-8')
    if r.returncode or not r.stdout.strip(): sys.exit('esbuild could not minify the scripts:\n' + r.stderr[-3000:])
    return r.stdout
def jsfile(name, text):
    text = minify(text)
    f = f'{name}.{hashlib.sha256(text.encode()).hexdigest()[:10]}.js'; open(os.path.join(js, f), 'w', encoding='utf-8').write(text); return f'<script defer src="/js/{f}"></script>'
SCRIPTS = jsfile('data', JS_DATA) + jsfile('app', JS_APP.replace('{NMAP}', str(N_MAP)))
html = html.replace('<!--@scripts-->', SCRIPTS)
out = os.path.join(here, '..', 'public', 'index.html')
os.makedirs(os.path.dirname(out), exist_ok=True)

# Two pages for search engines: / in French and /en in English. Same app; the texts, title and description differ.
import re
from html import escape
SITE = 'https://laygo.fr'
SEO = {
    'fr': ('/', 'LayGo : vols avec longue escale pour visiter une ville en plus',
           'LayGo compare les vols avec une longue escale, calcule ton vrai temps en ville et prépare ta visite. %d villes, prix en direct, souvent moins cher que le direct.'),
    'en': ('/en', 'LayGo: layover planner for flights with a long stopover',
           'LayGo is a layover planner. It finds flights with a long layover, works out your real time in the city and plans your visit. %d cities, live prices.')}
SEO = {l: (p, t, d % N_CITY) for l, (p, t, d) in SEO.items()}
# what a friend reads under a shared link: the promise, not the words for Google
SHARE = {'fr': ('LayGo : ajoute une ville à ton vol', 'On trouve des vols avec une longue escale et on prépare tes heures en ville. Tu réserves sur un site partenaire.'),
         'en': ('LayGo: add a city to your flight', 'We find flights with a long layover and plan your hours in the city. You book on a partner site.')}
def meta(l):
    path, title, desc = SEO[l]; e = lambda s: escape(s, quote=True)
    ld = {'@context': 'https://schema.org', '@graph': [
        {'@type': 'WebSite', '@id': SITE + '/#site', 'url': SITE + '/', 'name': 'LayGo', 'alternateName': ['LayGo layover planner', 'laygo.fr'], 'inLanguage': ['fr', 'en'], 'publisher': {'@id': SITE + '/#org'}},
        {'@type': 'Organization', '@id': SITE + '/#org', 'name': 'LayGo', 'url': SITE + '/', 'logo': SITE + '/img/icon-180.png', 'email': 'hello@laygo.fr'},
        {'@type': 'WebApplication', 'name': 'LayGo', 'url': SITE + path, 'description': desc, 'inLanguage': l, 'applicationCategory': 'TravelApplication', 'operatingSystem': 'Web', 'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'EUR'}}]}
    return (f'<title>{e(title)}</title>\n<meta name="description" content="{e(desc)}">\n<link rel="canonical" href="{SITE}{path}">\n'
            f'<link rel="alternate" hreflang="fr" href="{SITE}/"><link rel="alternate" hreflang="en" href="{SITE}/en"><link rel="alternate" hreflang="x-default" href="{SITE}/en">\n'
            f'<meta property="og:type" content="website"><meta property="og:site_name" content="LayGo"><meta property="og:locale" content="{"fr_FR" if l == "fr" else "en_GB"}">\n'
            f'<meta property="og:url" content="{SITE}{path}"><meta property="og:title" content="{e(SHARE[l][0])}"><meta property="og:description" content="{e(SHARE[l][1])}">\n'
            f'<meta property="og:image" content="{SITE}/share-{l}.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="{e("Add a city to your flight." if l == "en" else "Ajoute une ville à ton vol.")}"><meta name="twitter:card" content="summary_large_image">\n'
            '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False).replace('</', '<\\/') + '</script>')
src = read('app.js'); cut = src.index('\n en: {')
def words(block):
    d = {}
    for k, v in re.findall(r"(?<![\w$])(\w+): '((?:\\\\.|[^'\\\\])*)'", block): d.setdefault(k, re.sub(r"\\\\(.)", r"\1", v))
    return d
TXT = {'fr': words(src[src.index('const T = {'):cut]), 'en': words(src[cut:src.index('\n};', cut)])}
for l in TXT:   # texts added further down with Object.assign(T.fr, {…
    for part in src.split(f'Object.assign(T.{l}, {{')[1:]: TXT[l] = {**words(part[:part.index('\n}')]), **TXT[l]}
sys.path.insert(0, here); sys.dont_write_bytecode = True
import blog
def page(l):
    # every text marked data-t is written into the page, so it can be read without running any script
    t = re.sub(r'(<\w+[^>]*\sdata-t="(\w+)"[^>]*>)([^<]*)(?=</)', lambda m: m[1] + (escape(TXT[l][m[2]], quote=False) if m[2] in TXT[l] else m[3]), html)
    if l == 'en': t = t.replace('href="/escales/"', 'href="/layovers/"').replace('href="/partenaires"', 'href="/partners"').replace('href="/a-propos"', 'href="/about"')
    return t.replace('{NMAP}', str(N_MAP)).replace('<!--@meta-->', meta(l)).replace('<!--@lang-->', l).replace('<!--@popular-->', blog.popular(l))
pubdir = os.path.dirname(out)
for l, n in (('fr', 'index.html'), ('en', 'en.html')): open(os.path.join(pubdir, n), 'w', encoding='utf-8').write(page(l))
open(os.path.join(pubdir, 'robots.txt'), 'w').write(f'User-agent: *\nDisallow: /api/\n\nSitemap: {SITE}/sitemap.xml\n')
# one wrong copy once gave 24 cities the visa rule of Indonesia: stop the build if a price in IDR shows up elsewhere
import json as _j
assert all(a['cc'] == 'ID' or 'IDR' not in a['entT'] + a['entTEN'] for a in _j.load(open(os.path.join(here, 'data.json'), encoding='utf-8'))), 'wrong entry rule in data.json'
# guide texts once lost their numbers and dates on import ("à la fin du ,"): stop the build if a text has such a hole
import re as _re, glob as _g
_HOLE = _re.compile(r"\b(du|de|le|la|les|au|aux|par|un|une|et|environ|with|of|the|about|partir de) [,.)]|\bde de\b|\(\s*\)|\(\s|,\s*,|\w\.\.$|&mdash;|(the|le) guide gives no|dans le guide\.|No details|Aucun détail|^\W*$")
# a ranking or a fact "as of mid-2018" goes stale: stop the build, so the text gets rewritten
_DATED = _re.compile(r"\bas of\b[^.]{0,20}\b(19|20)\d\d\b|\bmi-(19|20)\d\d\b|\ben date d[eu]\b[^.]{0,20}\b(19|20)\d\d\b", _re.I)
for _f in sorted(_g.glob(os.path.join(pubdir, 'guides', '*.json'))):
    _d = _j.load(open(_f, encoding='utf-8'))
    for _x in _d['sights'] + _d['eats']: 
        assert not (_x.get('d') and _HOLE.search(_x['d'])), f"hole in {os.path.basename(_f)}, {_x['n']}: {_x['d'][:120]}"
        assert not (_x.get('d') and _DATED.search(_x['d'])), f"dated claim in {os.path.basename(_f)}, {_x['n']}: {_x['d'][:160]}"
# the city guides: /escales/ and /layovers/, src/blog.py
KIT = blog.kit(LOGO, font)
import pages
GUIDES = blog.build(KIT) + pages.build(KIT)
# a wrong address: one line and the way back, in the language of the address or of the browser (Netlify serves 404.html by itself)
open(os.path.join(pubdir, '404.html'), 'w', encoding='utf-8').write(f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<title>Page not found | LayGo</title>
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
{font('regular', 'black')}
<style>:root{{color-scheme:light dark}}*{{box-sizing:border-box}}body{{margin:0;min-height:100vh;display:grid;align-content:center;justify-items:center;text-align:center;gap:18px;padding:32px 22px;font:18px/1.5 "NV Anthem Grotesk",system-ui,sans-serif;background:light-dark(#eceefc,#101014);color:light-dark(#000,#fafafa)}}svg{{width:150px;fill:currentColor}}h1{{font-size:clamp(34px,9vw,64px);line-height:1;letter-spacing:-.03em;font-weight:900;margin:14px 0 0}}p{{margin:0;max-width:34ch}}a.b{{display:inline-flex;align-items:center;min-height:56px;padding:12px 28px;border-radius:14px;background:light-dark(#000,#fafafa);color:light-dark(#fff,#000);font-weight:700;text-decoration:none;margin-top:8px}}a.s{{color:inherit;font-weight:700;padding:12px;text-underline-offset:4px}}</style>
</head>
<body>
<a href="/en" id="lg" aria-label="LayGo" style="color:inherit">{LOGO}</a>
<h1 id="t">This page does not exist.</h1><p id="p">We find flights with a long layover and plan your hours in the city.</p>
<a class="b" id="b" href="/en">Find my extra city</a><a class="s" id="s" href="/layovers/">See the city guides</a>
<script>try{{if(/^\\/(escales|partenaires|a-propos)/.test(location.pathname)||(!/^\\/(en|layovers|partners|about)/.test(location.pathname)&&/^fr/i.test(navigator.language||''))){{document.documentElement.lang='fr';document.title='Page introuvable | LayGo';var q=function(i){{return document.getElementById(i)}};q('t').textContent='Cette page n\\u2019existe pas.';q('p').textContent='On trouve des vols avec une longue escale et on pr\\u00e9pare tes heures en ville.';q('b').textContent='Trouver ma ville en plus';q('b').href=q('lg').href='/';q('s').textContent='Voir les guides des villes';q('s').href='/escales/'}}}}catch(e){{}}</script>
</body>
</html>
""")
def locs(p, mod=''):
    alt = ''.join(f'<xhtml:link rel="alternate" hreflang="{h}" href="{SITE}{p[l]}"/>' for h, l in (('fr', 'fr'), ('en', 'en'), ('x-default', 'en')))
    return ''.join(f'<url><loc>{SITE}{p[l]}</loc>{mod}{alt}</url>\n' for l in ('fr', 'en'))
open(os.path.join(pubdir, 'sitemap.xml'), 'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">'
    + locs({'fr': '/', 'en': '/en'}) + ''.join(locs(p, f'<lastmod>{blog.DATE}</lastmod>') for p in GUIDES) + f'<url><loc>{SITE}/conditions</loc></url>\n' + '</urlset>\n')
print('built index.html and en.html,', len(html), 'chars,', len(GUIDES) * 2, 'guide pages, robots.txt and sitemap.xml')

# Mentions légales, privacy and support: the publisher's details stay in laygo/legal.json, outside this public repo
import subprocess, sys
pub = os.path.join(here, '..', 'public')
_app = os.path.expanduser('~/Downloads/laygo/ios/AppStore/privacy.md')   # the app's privacy text; src/app-privacy.md is the copy a build from GitHub uses
if os.path.exists(_app) and open(_app, encoding='utf-8').read() != read('app-privacy.md'): shutil.copy(_app, os.path.join(here, 'app-privacy.md'))
if os.path.exists(os.path.expanduser('~/Downloads/laygo/legal.json')):
    subprocess.run([sys.executable, os.path.join(here, '..', 'tools', 'legal_pages.py'), '--out', pub], check=True)
elif os.environ.get('NETLIFY'):
    import private_files, tempfile
    with tempfile.TemporaryDirectory() as _t:   # outside public/, deleted straight after
        _d = os.path.join(_t, 'legal.json'); json.dump(private_files.legal(), open(_d, 'w'))
        subprocess.run([sys.executable, os.path.join(here, '..', 'tools', 'legal_pages.py'), '--details', _d, '--app', os.path.join(here, 'app-privacy.md'), '--out', pub], check=True)
elif not all(os.path.exists(os.path.join(pub, n + '.html')) for n in ('mentions-legales', 'conditions', 'privacy', 'support')):
    print('WARNING: legal pages missing. Do not publish this build.')

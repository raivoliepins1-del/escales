"""Builds public/index.html from the pieces in src/. Run: python3 src/build.py"""
import os
here = os.path.dirname(os.path.abspath(__file__))
read = lambda n: open(os.path.join(here, n), encoding='utf-8').read()
engine = read('engine.js').replace("if (typeof module !== 'undefined') module.exports = Escale;", "")
import json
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
elif not os.path.isdir(dest): print('WARNING: brand files not found, the page will have no brand photos. Do not publish this build.')
# NV Anthem Grotesk: Envato's licence allows the untouched web font files on the site (not in the app, not in Git).
# Without the files, the free font Onest stands in.
W = {'light': 300, 'regular': 400, 'medium': 500, 'semibold': 600, 'bold': 700, 'extrabold': 800, 'black': 900}
FONT = (''.join(f'<link rel="preload" href="/brand/anthem-{n}.woff2" as="font" type="font/woff2" crossorigin>' for n in ('light', 'regular', 'extrabold'))
        + '<style>' + ''.join(f'@font-face{{font-family:"NV Anthem Grotesk";src:url(/brand/anthem-{n}.woff2) format("woff2");font-weight:{w};font-display:swap;ascent-override:92%;descent-override:18%;line-gap-override:0%}}' for n, w in W.items()) + '</style>'
        if all(os.path.exists(os.path.join(dest, f'anthem-{n}.woff2')) for n in W) else
        '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Onest:wght@100..900&display=swap" rel="stylesheet">')
html = (read('head.html').replace('<!--@consent-->', read('consent.js')).replace('<!--@font-->', FONT) + read('body.html').replace('<!--@logo-->', LOGO) + '<style>\n' + read('brand.css') + read('consent.css') + '</style>'
        + '\n<script>\nconst DATA = ' + read('data.json') + ';\nconst PHOTOS = ' + read('photos.json') + ';\n' + engine + '\n</script>\n<script>\n'
        + read('app.js').replace('/*@brand*/', BRAND).replace('/*@pick*/', read('pick.js')).replace('/*@extras*/', read('extras.js').replace('/*@cen*/', read('centres.json').strip())).replace('/*@routemap*/', read('routemap.js') + read('two.js') + read('bar.js')).replace('/*@story*/', read('story.js')).replace('/*@guide*/', read('guide.js') + read('food.js')).replace('/*@live*/', read('live.js')).replace('/*@face*/', read('face.js')).replace('/*@sights*/', read('sights.js')).replace('/*@chat*/', read('chat.js')).replace('/*@how*/', read('how.js')) + '</script>\n</body>\n</html>\n')
out = os.path.join(here, '..', 'public', 'index.html')
os.makedirs(os.path.dirname(out), exist_ok=True)
open(out, 'w', encoding='utf-8').write(html)
print('built public/index.html,', len(html), 'chars')

# Mentions légales, privacy and support: the publisher's details stay in laygo/legal.json, outside this public repo
import subprocess, sys
pub = os.path.join(here, '..', 'public')
if os.path.exists(os.path.expanduser('~/Downloads/laygo/legal.json')):
    subprocess.run([sys.executable, os.path.join(here, '..', 'tools', 'legal_pages.py'), '--out', pub], check=True)
elif not all(os.path.exists(os.path.join(pub, n + '.html')) for n in ('mentions-legales', 'privacy', 'support')):
    print('WARNING: legal pages missing. Do not publish this build.')

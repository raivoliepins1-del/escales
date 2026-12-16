"""Builds public/index.html from the pieces in src/. Run: python3 src/build.py"""
import os
here = os.path.dirname(os.path.abspath(__file__))
read = lambda n: open(os.path.join(here, n), encoding='utf-8').read()
engine = read('engine.js').replace("if (typeof module !== 'undefined') module.exports = Escale;", "")
html = (read('head.html') + read('body.html')
        + '\n<script>\nconst DATA = ' + read('data.json') + ';\nconst PHOTOS = ' + read('photos.json') + ';\n' + engine + '\n</script>\n<script>\n'
        + read('app.js').replace('/*@pick*/', read('pick.js')).replace('/*@extras*/', read('extras.js').replace('/*@cen*/', read('centres.json').strip())).replace('/*@routemap*/', read('routemap.js') + read('two.js') + read('bar.js')).replace('/*@story*/', read('story.js')).replace('/*@guide*/', read('guide.js') + read('food.js')).replace('/*@live*/', read('live.js')).replace('/*@face*/', read('face.js')).replace('/*@sights*/', read('sights.js')).replace('/*@chat*/', read('chat.js')).replace('/*@how*/', read('how.js')) + '</script>\n</body>\n</html>\n')
out = os.path.join(here, '..', 'public', 'index.html')
os.makedirs(os.path.dirname(out), exist_ok=True)
open(out, 'w', encoding='utf-8').write(html)
print('built public/index.html,', len(html), 'chars')

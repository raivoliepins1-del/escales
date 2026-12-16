"""City photos: one clean skyline per LayGo city from Unsplash (free licence), picked by hand in tools/unsplash.json.
Each row: city, photo id on images.unsplash.com, page id, user name, name, and how far to slide the hero's square crop (-1 left, 1 right).
Writes public/img/c/{500,960,1000}px-<city>.webp and src/photos.json. Needs Pillow. Run: python3 tools/fetch_photos.py"""
import io, json, os, re, sys, unicodedata, urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); out = os.path.join(root, 'public', 'img', 'c'); os.makedirs(out, exist_ok=True)
rows = json.load(open(os.path.join(root, 'tools', 'unsplash.json')))
slug = lambda c: re.sub(r'[^a-z0-9]+', '-', unicodedata.normalize('NFD', c).encode('ascii', 'ignore').decode().lower()).strip('-')
def one(r):
    city, pid, page, user, name, fx = r
    local = len(sys.argv) > 1 and os.path.join(sys.argv[1], pid + '.jpg')
    data = open(local, 'rb').read() if local and os.path.exists(local) else urllib.request.urlopen(urllib.request.Request(f'https://images.unsplash.com/photo-{pid}?w=2400&q=85&fm=jpg', headers={'User-Agent': 'LayGo/1.0'}), timeout=60).read()
    im = Image.open(io.BytesIO(data)).convert('RGB'); w, h = im.size; s = slug(city)
    for px, tw, q in ((500, 640, 76), (960, 1600, 76)): im.resize((tw, round(h * tw / w)), Image.LANCZOS).save(os.path.join(out, f'{px}px-{s}.webp'), quality=q, method=6)
    side = min(w, h); x = round((w - side) / 2 * (1 + fx)); y = (h - side) // 2
    im.crop((x, y, x + side, y + side)).resize((1000, 1000), Image.LANCZOS).save(os.path.join(out, f'1000px-{s}.webp'), quality=80, method=6)
    return city, {'u': f'/img/c/500px-{s}.webp', 'a': name, 'l': 'Unsplash', 'p': f'https://unsplash.com/photos/{page}'}
with ThreadPoolExecutor(6) as ex: res = dict(ex.map(one, rows))
json.dump(res, open(os.path.join(root, 'src', 'photos.json'), 'w'), ensure_ascii=False, indent=0)
print(len(res), 'cities')

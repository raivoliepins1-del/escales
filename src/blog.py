"""City guide pages for search engines: /escales/ (French) and /layovers/ (English), one page per layover city.
src/build.py runs this on every build. Everything comes from the data the planner uses (data.json, public/guides,
TMD in routemap.js, GCC in guide.js), so a page never says something else than the planner does."""
import hashlib, html, json, math, os, re, unicodedata
from ours import OURS   # handwritten parts of the main guides
from urllib.parse import quote

HERE = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(HERE, '..', 'public')
SITE = 'https://laygo.fr'
DATE, FIRST = '2026-12-19', '2026-12-18'   # change DATE when the guides or the texts here change: visitors and search engines see it
MONTH = {'fr': 'janvier février mars avril mai juin juillet août septembre octobre novembre décembre'.split(), 'en': 'January February March April May June July August September October November December'.split()}
def date(l, d=DATE): y, m, j = d.split('-'); return f'{int(j)} {MONTH[l][int(m) - 1]} {y}'
read = lambda n: open(os.path.join(HERE, n), encoding='utf-8').read()
e = lambda s: html.escape(str(s), quote=True)

AP = json.loads(read('data.json'))
PHOTOS = json.loads(read('photos.json'))
CEN = json.loads(read('centres.json'))
COL = json.loads(read('citycolors.json'))
CREDITS = json.loads(read('credits.json'))   # author and licence of each sight photo, from tools/photo_credits.py

def backtick(src, name):
    m = re.search(r'const ' + name + r' = \{\};\s*`([^`]+)`', src)
    assert m, f'{name} not found: src/blog.py reads it from the planner code'
    return m[1]

# airport rides: train (name, price), bus (price, minutes), taxi (minutes, price). Same parsing as TMD in routemap.js
RIDE = {}
for r in backtick(read('routemap.js'), 'TMD').split(';'):
    c, rest = r.strip().split(':', 1)
    a, b, x = rest.split('|'); bu = b.split(','); ta = x.split(',')
    RIDE[c] = {'train': {'n': a.split(',')[0], 'p': int(a.split(',')[1])} if a else None,
               'bus': {'p': int(bu[0]), 'm': int(bu[1] or 0)} if b else None, 'taxi': {'m': int(ta[0]), 'p': int(ta[1])}}
PAY = {}
for r in backtick(read('guide.js'), 'GCC').split(';'):
    cs, fr, en, pay, sos = r.strip().split(':')
    for c in cs.split(' '): PAY[c] = {'fr': fr, 'en': en, 'pay': pay, 'sos': sos.split('/')}
EU_NET = re.search(r"const GEU = '([^']+)'", read('guide.js'))[1].split(' ')

# ---------- words ----------
BASE = {'fr': '/escales/', 'en': '/layovers/'}
NB = '\u00a0'
def slug(s): return re.sub(r'[^a-z0-9]+', '-', unicodedata.normalize('NFD', s).encode('ascii', 'ignore').decode().lower()).strip('-')
def name(H, l): return H['city'] if l == 'fr' else H['cityEN']
def town(H, l): return 'Paris' if H['c'] == 'ORY' else 'Saint-Denis' if H['c'] == 'RUN' else name(H, l)
def at(s):   # French "à"
    return 'au ' + s[3:] if s.startswith('Le ') else 'à l’île Maurice' if s == 'Maurice' else 'à ' + s
def of(s):   # French "de"
    return 'du ' + s[3:] if s.startswith('Le ') else 'de l’île Maurice' if s == 'Maurice' else ('d’' if s[0] in 'AEIOUÉ' else 'de ') + s
def url(H, l): return BASE[l] + slug(name(H, l))
def hm(m, l):
    h, r = divmod(int(round(m)), 60)
    if l == 'en': return f'{h}h{f" {r:02d}m" if r else ""}' if h else f'{r} min'
    return f'{h}{NB}h{f"{NB}{r:02d}" if r else ""}' if h else f'{r}{NB}min'
def clock(m, l): return f'{int(m) // 60:02d}:{int(m) % 60:02d}'
def eur(n, l): return f'{n}{NB}€' if l == 'fr' else f'€{n}'
def span(a, b, l): return eur(a, l) if a == b else f'{a} à {eur(b, l)}' if l == 'fr' else f'{eur(a, l)} to {b}'
low1 = lambda s: s[0].lower() + s[1:] if s[1].islower() and not s.startswith('France') else s
cap = lambda s: s[:1].upper() + s[1:]

# the guides lost a few dates and numbers when they were collected ("built at the end of the ."): such sentences stay out
HOLE = re.compile(r"\s[.,)]|\(\s*\)|\bdu et\b|\ble en\b|\baux \(|\bde et\b|\bentre et\b|\bde fut\b|\bincluding of\b|\ben France au\b(?! \w)|\benviron\.|\(env\. -\)|\|\}", re.I)
OLD = re.compile(r"\b(as of|since|until|en|depuis|jusqu)\b[^.]{0,24}\b(19\d\d|20[01]\d|202[0-3])\b", re.I)
def clean(s, fresh=False):
    out = [p for p in re.split(r'(?<=[.!?…])\s+', html.unescape(s or '').strip()) if p and not HOLE.search(p) and not (fresh and OLD.search(p))]
    t = ' '.join(out).strip()
    return cap(t) if len(t) > 15 else ''

# ---------- time in town, as in engine.js ----------
BUF, START = 100, 600   # margin before an international flight; example days start in the centre at 10:00
def over(H): return H['ex'] + 2 * H['tr'] + BUF
def sizes(H):   # the shortest layover that leaves 3 h in town, then a half day and a full day
    a = math.ceil((over(H) + 180) / 60); return a, a + 3, a + 7

# ---------- example days: same rules as the ready plan in guide.js, in short ----------
def bank(la, lo):   # water nobody can walk across, same rule as engine.js
    if 31.15 < la < 31.3 and 121.4 < lo < 121.56: return 'pudong' if la < 31.247 and lo > 121.494 else 'puxi'
    if 22.26 < la < 22.35 and 114.12 < lo < 114.25: return 'kowloon' if la > 22.2925 else 'island'
    return ''
def km(a, b):
    p = math.pi / 180; x = math.sin((b[0] - a[0]) * p / 2) ** 2 + math.cos(a[0] * p) * math.cos(b[0] * p) * math.sin((b[1] - a[1]) * p / 2) ** 2
    k = 12742 * math.asin(math.sqrt(x)); p, q = bank(*map(float, a)), bank(*map(float, b))
    return 2.3 if k < 2.3 and p and q and p != q else k
nm = lambda s: f"{s.get('n', '')} {s.get('o', '')}"
BIG = re.compile(r'museum|musée|museo|gallery|galerie|palace|palais|castle|château|fort|cité interdite|forbidden city', re.I)
OPEN = re.compile(r'park|parc|garden|jardin|market|marché|souk|bazaar|square|place|street|rue|quarter|quartier|bridge|pont', re.I)
KIND = re.compile(r'tower|museum|church|cathedral|temple|palace|gallery|mosque|basilica|shrine|market|park|garden|musée|museo|église|cathédrale|tour |palais|jardin|marché')
SHUT = re.compile(r'closed to (the )?public|not open to (the )?public|headquarters of .{0,30}government|fermée? au public|siège du gouvernement', re.I)
GONE = re.compile(r'closed (temporar|permanent|until)|(temporar|permanent)\w* closed|fermé (temporair|définitiv)', re.I)
BOOK = json.loads(read('booking.json'))   # sights you cannot enter without a timed ticket or a registration
must = lambda s, c: any(re.search(r, nm(s), re.I) for r in BOOK['must'].get(c, []))
shuts = lambda s: not OPEN.search(nm(s)) or BIG.search(nm(s))
visit = lambda s: 75 if BIG.search(nm(s)) or s.get('must') else 40 if OPEN.search(nm(s)) else 45
move = lambda k: max(5, round(k / 4.5 * 60)) if k <= 1.5 else round(10 + k * 3.2)
up5 = lambda m: math.ceil(m / 5) * 5
def places(d): return [x for x in d['eats'] if x.get('l') and x.get('e') and x.get('lat') is not None and not GONE.search(x.get('h', '') + ' ' + x.get('d', ''))]
def day(H, d, mins):
    C = CEN.get(H['cityEN']) or [H['lat'], H['lon']]; end = START + mins
    S = [s for s in d['sights'] if s.get('lat') is not None and s.get('km') is not None and s['km'] <= 9 and s.get('kind') != 'do' and not SHUT.search(s.get('d', ''))]
    cap_, big_max = max(3, min(8, round(mins / 100))), 1 + (mins >= 540)
    tm, pos, out, used, ate, big, kinds = START, C, [], set(), set(), 0, {}
    def meal(kind, dur):
        nonlocal tm, pos
        ks = ('cafe', 'snack') if kind == 'coffee' else ('meal',); want = 2 if kind == 'dinner' else 1
        L = [(km(pos, (x['lat'], x['lon'])), x) for x in places(d) if x.get('t', 'meal') in ks and x['n'] not in used]
        L = sorted((k + abs(x['l'] - want) * .9 - {2: .9, 0: -4}.get(x.get('loc'), 0), k, x['n'], x) for k, x in L if k <= 2.2 and x['l'] < 3)
        L = [q for q in L if up5(tm + move(q[1])) + dur + move(km((q[3]['lat'], q[3]['lon']), C)) <= end]
        ate.add(kind)
        if not L:
            if kind == 'coffee': return
            if tm + dur + move(km(pos, C)) > end: return
            out.append({'k': kind, 'a': up5(tm), 'd': dur, 'x': None}); tm = up5(tm) + dur; return
        _, k, _, x = L[0]; mv = move(k); a = up5(tm + mv); used.add(x['n'])
        out.append({'k': kind, 'a': a, 'd': dur, 'x': x, 'mv': mv, 'km': k}); tm = a + dur; pos = [x['lat'], x['lon']]
    while True:
        if tm >= 690 and tm < 885 and 'lunch' not in ate and end - tm > 80: meal('lunch', 60 if mins < 300 else 75); continue
        if tm >= 1080 and 'dinner' not in ate and end - tm > 80: meal('dinner', 75); continue
        if 885 <= tm < 1050 and 'coffee' not in ate and end - tm > 70: meal('coffee', 30); continue
        best = None
        if sum(1 for o in out if o['k'] == 'see') < cap_:
            for i, s in enumerate(S):
                v = visit(s)
                if s['n'] in used or (v == 75 and big >= big_max): continue
                k = km(pos, (s['lat'], s['lon'])); mv = move(k); a = up5(tm + mv)
                if v == 75 and a > 1005: continue
                if a + v + move(km((s['lat'], s['lon']), C)) > end: continue
                q = KIND.search(nm(s).lower()); sc = len(S) - i - mv / 8 - (6 * kinds.get(q[0], 0) if q else 0)
                if best is None or sc > best[0]: best = (sc, s, k, mv, a, v, q)
        if best:
            _, s, k, mv, a, v, q = best; used.add(s['n']); big += v == 75
            if q: kinds[q[0]] = kinds.get(q[0], 0) + 1
            out.append({'k': 'see', 'a': a, 'd': v, 'x': s, 'mv': mv, 'km': k}); tm = a + v; pos = [s['lat'], s['lon']]; continue
        nxt = [m for k, m in (('lunch', 690), ('dinner', 1110)) if k not in ate and tm < m and end - m > 80]
        if nxt: 
            out.append({'k': 'free', 'a': up5(tm), 'd': nxt[0] - up5(tm), 'x': None}) if nxt[0] - up5(tm) >= 15 else None
            tm = nxt[0]; continue
        break
    return out, end

# ---------- texts ----------
# the country of each guide, as it reads after "pour" and "for"
LAND = {k: (f, n) for k, f, n in (r.split('|') for r in """FR|la France|France;PT|le Portugal|Portugal;ES|l’Espagne|Spain;IS|l’Islande|Iceland;TR|la Turquie|Türkiye;QA|le Qatar|Qatar;AE|les Émirats arabes unis|the United Arab Emirates;FI|la Finlande|Finland;NL|les Pays-Bas|the Netherlands;DE|l’Allemagne|Germany;GB|le Royaume-Uni|the United Kingdom;CH|la Suisse|Switzerland;DK|le Danemark|Denmark;AT|l’Autriche|Austria;IT|l’Italie|Italy;IE|l’Irlande|Ireland;GR|la Grèce|Greece;PL|la Pologne|Poland;BE|la Belgique|Belgium;SE|la Suède|Sweden;NO|la Norvège|Norway;LV|la Lettonie|Latvia;SG|Singapour|Singapore;HK|Hong Kong|Hong Kong;KR|la Corée du Sud|South Korea;JP|le Japon|Japan;TH|la Thaïlande|Thailand;MY|la Malaisie|Malaysia;IN|l’Inde|India;US|les États-Unis|the United States;CA|le Canada|Canada;MX|le Mexique|Mexico;PA|le Panama|Panama;CO|la Colombie|Colombia;BR|le Brésil|Brazil;ET|l’Éthiopie|Ethiopia;KE|le Kenya|Kenya;ZA|l’Afrique du Sud|South Africa;MA|le Maroc|Morocco;EG|l’Égypte|Egypt;AU|l’Australie|Australia;CN|la Chine|China;TW|Taïwan|Taiwan;CZ|la Tchéquie|Czechia;HU|la Hongrie|Hungary;AR|l’Argentine|Argentina;CL|le Chili|Chile;PE|le Pérou|Peru;NZ|la Nouvelle-Zélande|New Zealand;ID|l’Indonésie|Indonesia;MV|les Maldives|the Maldives;MU|l’île Maurice|Mauritius;RE|La Réunion|Réunion;UZ|l’Ouzbékistan|Uzbekistan;VN|le Vietnam|Vietnam;JO|la Jordanie|Jordan""".split(';'))}
# what the train of each airport is called in a heading: metro, tram or train
METRO = set('ORY LIS OPO MAD IST DOH DXB CPH ATH SIN ORD ATL SFO MIA TPE BOS IAD YVR CAN PVG'.split()); TRAM = set('NCE BOD EDI'.split())
def mode(H, k, l): return {'train': ('tram', 'tram') if H['c'] in TRAM else ('métro', 'metro') if H['c'] in METRO else ('train', 'train'), 'bus': ('bus', 'bus'), 'taxi': ('taxi', 'taxi')}[k][l == 'en']
# people search with the airport code: the main one, and the second one where long flights use it too
YEAR = 2027
TWO = {'HND': 'NRT', 'JFK': 'EWR', 'LHR': 'LGW', 'MXP': 'LIN', 'IST': 'SAW', 'PVG': 'SHA', 'PEK': 'PKX', 'ICN': 'GMP'}
def codes(H): return H['c'] + (', ' + TWO[H['c']] if H['c'] in TWO else '')
# the airline offers already described in data.json, in two or three words
OFFER = {'SIN': ('visite guidée gratuite', 'free guided tour'), 'AUH': ('hôtel offert par Etihad', 'free Etihad hotel nights'), 'IST': ('tour Touristanbul gratuit', 'free Touristanbul tour'), 'LIS': ('stopover TAP', 'TAP stopover'), 'OPO': ('stopover TAP', 'TAP stopover'), 'KEF': ('stopover Icelandair', 'Icelandair stopover'), 'DOH': ('stopover Qatar Airways', 'Qatar Airways stopover')}
# the heading of that offer: it only promises a free tour or hotel where there is one
OFFER_H = {'SIN': ('Tour gratuit à Singapour : Free Singapore Tour', 'Free tour in Singapore: Free Singapore Tour'), 'AUH': ('Hôtel gratuit et stopover Etihad', 'Free hotel and stopover: Etihad'), 'IST': ('Tour gratuit et stopover Turkish Airlines', 'Free tour and stopover: Turkish Airlines'), 'LIS': ('Stopover TAP à Lisbonne', 'TAP stopover in Lisbon'), 'OPO': ('Stopover TAP à Porto', 'TAP stopover in Porto'), 'KEF': ('Stopover Icelandair à Reykjavik', 'Icelandair stopover in Reykjavik'), 'DOH': ('Stopover Qatar Airways à Doha', 'Qatar Airways stopover in Doha')}
# the official page of each offer
OFFER_URL = {'IST': 'https://www.turkishairlines.com/en-us/flights/fly-different/touristanbul/faq/', 'LIS': 'https://www.flytap.com/en-fr/stopover', 'OPO': 'https://www.flytap.com/en-fr/stopover', 'KEF': 'https://www.icelandair.us/flights/campaign/more-than-a-journey/', 'DOH': 'https://www.qatarairways.com/en-gb/offers/qatar-stopover.html', 'AUH': 'https://etihad.com/en/abu-dhabi/stopover', 'SIN': 'https://www.changiairport.com/en/experience/tours/free-singapore-tour.html'}
# the twelve cities linked from the home page
POP = ['IST', 'DOH', 'DXB', 'KEF', 'LIS', 'SIN', 'AUH', 'AMS', 'LHR', 'FRA', 'HEL', 'HND']
def popular(l):
    by = {H['c']: H for H in AP}
    return ''.join(f'<li><a href="{url(by[c], l)}" data-pop="{c}" data-fr="{url(by[c], "fr")}" data-en="{url(by[c], "en")}">{e(name(by[c], l))}</a></li>' for c in POP)
X = {
 'fr': {'home': 'Accueil', 'idx': 'Guides d’escale', 'plan': 'Trouver un vol', 'other': 'English', 'skip': 'Aller au contenu', 'good': 'Bon à savoir', 'lg': 'Mentions légales', 'tc': 'Conditions d’utilisation', 'pv': 'Confidentialité', 'sp': 'Aide',
  'title': lambda H, s: f"Escale {at(name(H, 'fr'))} ({codes(H)}) : que faire en {s[0]} à 24 h ? Guide {YEAR}",
  'h1': lambda H, s: f"Escale {at(name(H, 'fr'))} ({codes(H)}) : que faire en {s[0]} à 24 h ?",
  'worth': lambda H: f"Combien de temps faut-il pour sortir de l’aéroport {of(town(H, 'fr'))} ?", 'lay': 'Ton escale', 'free': 'Ton temps en ville', 'low': 'trop court, reste à l’aéroport', 'mid': lambda t: f'{t}, juste pour une courte balade',
  'calc': lambda H: f"Notre calcul : {hm(H['ex'], 'fr')} pour sortir de l’avion et passer la frontière, {hm(H['tr'], 'fr')} de trajet à l’aller et autant au retour, et {hm(BUF, 'fr')} de marge avant le vol suivant. Compte 30 min de plus si tu continues vers les États-Unis." + (' Entre deux vols de l’espace Schengen, il faut moins de temps, car il n’y a pas de contrôle aux frontières.' if H['sch'] else ''),
  'ride': lambda H, k: f"Aéroport {H['c']} → centre {of(town(H, 'fr'))} : {k}", 'k': {'train': 'Train ou métro', 'bus': 'Bus', 'taxi': 'Taxi'}, 'rh': ('Trajet', 'Durée', 'Prix de l’aller'), 'rn': 'Durées et prix arrondis, estimés par LayGo. La durée du premier trajet compte un peu de marche et d’attente : le train ou le bus seul peut être plus court. Vérifie avant de partir.', 'per': {'train': 'par personne', 'bus': 'par personne', 'taxi': 'par voiture'},
  'take': 'Notre avis', 'iti': 'Trois itinéraires prêts à suivre', 'itp': 'Exemples calculés avec une arrivée dans le centre à 10:00. Avec tes vrais horaires de vol, LayGo refait le plan à la minute. Ces exemples ne tiennent pas compte des jours de fermeture.',
  'dh': lambda n, t: f'Escale de {n} h ({t} en ville)', 'm': {'lunch': 'Déjeuner', 'dinner': 'Dîner', 'coffee': 'Pause', 'free': 'Temps libre'}, 'mx': {'lunch': 'Déjeuner dans le quartier', 'dinner': 'Dîner dans le quartier', 'free': 'Temps libre pour flâner'},
  'go': lambda k, m: f'{m} min à pied' if k <= 1.5 else f'{m} min en transports', 'stay': lambda t: f'{t} sur place', 'in': 'Arrivée dans le centre', 'outt': 'Retour vers l’aéroport',
  'must': 'Réservation obligatoire, à l’avance', 'hrs': 'Vérifie les horaires', 'see': lambda H: f"Que voir {at(town(H, 'fr'))} pendant une escale", 'dist': lambda k: 'en plein centre' if k < 1 else f"à {str(k).replace('.', ',')} km du centre", 'ph': 'Photo',
  'eat': lambda H: f"Où manger {at(town(H, 'fr'))} selon ton budget", 'lv': ['', 'Petit budget, environ 15 € ou moins', 'Budget moyen, environ 15 à 35 €', 'Se faire plaisir, environ 35 € et plus'], 'pp': 'par personne', 'spec': 'À goûter', 'mo': lambda n: f'Plus de détails : {n} ' + ('autres adresses' if n > 1 else 'autre adresse'), 'try': 'Les plats d’ici', 'en': 'Prix pour un repas normal sans alcool, estimés par LayGo. Vérifie les prix et les horaires avant d’y aller.',
  'iata': 'Vérifier les règles pour ton passeport (IATA) ↗', 'know': 'Bon à savoir avant de sortir', 'visa': lambda H: f"Visa de transit pour {LAND[H['cc']][0]}", 'visaS': 'Sans sortir de la zone de transit, les règles peuvent être plus simples ou, dans certains pays, exiger quand même un visa ou une autorisation. Regarde la page officielle pour ton passeport.', 'bag': 'Bagages', 'money': 'Argent', 'sos': 'Urgences et sécurité', 'net': 'Internet', 'stopU': 'Voir les conditions ↗',
  'visaT': lambda H: f"Avec un passeport de l’UE : {low1(H['entT'])}. Avec un autre passeport, les règles peuvent changer. Vérifie toujours sur le site officiel du pays ou celui de l’IATA avant de réserver.",
  'bagT': 'Demande à l’enregistrement si ta valise va jusqu’à ta destination finale. Avec deux billets séparés, récupère ton bagage et réenregistre-le, ou laisse-le à la consigne.',
  'pay': {'c': 'On paie en {}, et la carte passe presque partout.', 'k': 'On paie en {} : garde un peu de liquide pour les petits achats.', 'a': 'On paie en {}, surtout au téléphone : relie ta carte à Alipay avant de partir.'},
  'sosT': lambda s: f'Police : {s[0]}, ambulance : {s[1]}.' if len(s) > 1 else f'En cas d’urgence, compose le {s[0]}.',
  'netT': {'eu': 'Ton forfait européen marche ici sans frais en plus.', 'cn': 'Google et WhatsApp sont bloqués : installe une eSIM de voyage avant de partir.', 'x': 'Installe une eSIM avant de partir, ou utilise le wifi de l’aéroport.'},
  'faq': lambda H: f"Escale {at(name(H, 'fr'))} : vos questions", 'cta': lambda H: f"Trouver un vol avec escale {at(name(H, 'fr'))}", 'ctaT': lambda H: f"Passe quelques heures {at(town(H, 'fr'))}", 'ctaP': 'Choisis ton départ, ton arrivée et ta date. LayGo garde les vols avec assez de temps en ville et prépare ton plan.',
  'near': 'Autres villes pour une longue escale', 'all': 'Voir toutes les villes', 'src': lambda u, t: f'Textes des lieux et conseils : adaptés par LayGo de l’article Wikivoyage <a href="{u}" rel="noopener">« {t} »</a>, par ses auteurs. Le texte adapté est aussi sous licence <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.fr" rel="noopener">CC BY-SA 4.0</a>. Photos des lieux : Wikimedia Commons, auteur et licence sur la page de chaque photo.',
  'cover': lambda p: f'Photo : <a href="{e(p["p"])}" rel="noopener">{e(p["a"])}, {e(p["l"])}</a>', 'upd': lambda: f'Mis à jour le <time datetime="{DATE}">{date("fr")}</time> par <a href="{APATH["fr"]}" rel="author">{AUTHOR}</a>', 'regA': lambda r: f'Toutes les villes : {r}',
  'reg': {'EU': 'Europe', 'ME': 'Moyen-Orient', 'AS': 'Asie', 'AF': 'Afrique et océan Indien', 'NA': 'Amérique du Nord', 'LA': 'Amérique latine', 'OC': 'Océanie'},
  'it': 'Guides d’escale : que faire dans {NCITY} villes entre deux vols', 'ih': ('Une escale,', 'une ville en plus.'), 'ip': 'Choisis ta ville. Chaque guide te dit si ça vaut le coup de sortir de l’aéroport, combien de temps il faut, comment rejoindre le centre, quoi voir et où manger.', 'from': lambda n: f'dès {n} h d’escale',
  'id': 'Escale longue ? {NCITY} villes à visiter entre deux vols : temps nécessaire, trajet depuis l’aéroport, itinéraires, restaurants par budget, visa et bagages.'},
 'en': {'home': 'Home', 'idx': 'Layover guides', 'plan': 'Find a flight', 'other': 'Français', 'skip': 'Skip to content', 'good': 'Good to know', 'lg': 'Legal notice', 'tc': 'Terms of use', 'pv': 'Privacy', 'sp': 'Help',
  'title': lambda H, s: f"{name(H, 'en')} layover ({codes(H)}): what to do in {s[0]} to 24 hours ({YEAR})",
  'h1': lambda H, s: f"{name(H, 'en')} layover ({codes(H)}): what to do in {s[0]} to 24 hours",
  'worth': lambda H: f"How long do you need to leave {town(H, 'en')} airport?", 'lay': 'Your layover', 'free': 'Your time in town', 'low': 'too short, stay at the airport', 'mid': lambda t: f'{t}, only enough for a short walk',
  'calc': lambda H: f"How we count: {hm(H['ex'], 'en')} to leave the plane and clear the border, {hm(H['tr'], 'en')} to the centre and the same back, and a {hm(BUF, 'en')} margin before the next flight. Add 30 min if you fly on to the United States." + (' Between two flights inside the Schengen area you need less time, as there is no border check.' if H['sch'] else ''),
  'ride': lambda H, k: f"{H['c']} airport to {town(H, 'en')} centre: {k}", 'k': {'train': 'Train or metro', 'bus': 'Bus', 'taxi': 'Taxi'}, 'rh': ('Ride', 'Time', 'One-way price'), 'rn': 'Rounded times and prices, estimated by LayGo. The first time includes some walking and waiting: the train or bus ride alone can be shorter. Check before you go.', 'per': {'train': 'per person', 'bus': 'per person', 'taxi': 'per car'},
  'take': 'Our take', 'iti': 'Three itineraries ready to follow', 'itp': 'Examples worked out for an arrival in the centre at 10:00. With your real flight times, LayGo redoes the plan to the minute. These examples do not take closing days into account.',
  'dh': lambda n, t: f'{n} hour layover ({t} in town)', 'm': {'lunch': 'Lunch', 'dinner': 'Dinner', 'coffee': 'Break', 'free': 'Free time'}, 'mx': {'lunch': 'Lunch in the area', 'dinner': 'Dinner in the area', 'free': 'Free time to wander'},
  'go': lambda k, m: f'{m} min walk' if k <= 1.5 else f'{m} min by public transport', 'stay': lambda t: f'{t} there', 'in': 'Arrive in the centre', 'outt': 'Head back to the airport',
  'must': 'Booking required, in advance', 'hrs': 'Check the opening hours', 'see': lambda H: f"What to see in {town(H, 'en')} on a layover", 'dist': lambda k: 'right in the centre' if k < 1 else f'{k} km from the centre', 'ph': 'Photo',
  'eat': lambda H: f"Where to eat in {town(H, 'en')} on your budget", 'lv': ['', 'Low budget, about €15 or less', 'Mid budget, about €15 to €35', 'Treat yourself, about €35 and up'], 'pp': 'per person', 'spec': 'Worth trying', 'mo': lambda n: f'More details: {n} more ' + ('places' if n > 1 else 'place'), 'try': 'Local dishes', 'en': 'Prices for a normal meal without alcohol, estimated by LayGo. Check prices and opening hours before you go.',
  'iata': 'Check the rules for your passport (IATA) ↗', 'know': 'Good to know before you leave the airport', 'visa': lambda H: f"Transit visa for {LAND[H['cc']][1]}", 'visaS': 'If you stay inside the transit area, the rules can be simpler or, in some countries, still ask for a visa or a permit. Check the official page for your passport.', 'bag': 'Luggage', 'money': 'Money', 'sos': 'Emergencies and safety', 'net': 'Internet', 'stopU': 'See the conditions ↗',
  'visaT': lambda H: f"With an EU passport: {low1(H['entTEN'])}. With another passport, the rules can differ. Always check the country’s official website or IATA’s before you book.",
  'bagT': 'Ask at check-in if your suitcase goes all the way to your final destination. With two separate tickets, collect your bag and check it in again, or leave it at left luggage.',
  'pay': {'c': 'You pay in {}, and cards work almost everywhere.', 'k': 'You pay in {}: keep some cash for small things.', 'a': 'You pay in {}, mostly by phone: link your card to Alipay before you fly.'},
  'sosT': lambda s: f'Police: {s[0]}, ambulance: {s[1]}.' if len(s) > 1 else f'In an emergency, call {s[0]}.',
  'netT': {'eu': 'An EU phone plan works here at no extra cost.', 'cn': 'Google and WhatsApp are blocked: set up a travel eSIM before you fly.', 'x': 'Set up an eSIM before you fly, or use the airport wifi.'},
  'faq': lambda H: f"{name(H, 'en')} layover: your questions", 'cta': lambda H: f"Find a flight with a {name(H, 'en')} layover", 'ctaT': lambda H: f"Spend a few hours in {town(H, 'en')}", 'ctaP': 'Pick where you leave from, where you are going and your date. LayGo keeps the flights with enough time in town and plans your visit.',
  'near': 'Other cities for a long layover', 'all': 'See all cities', 'src': lambda u, t: f'Text about the places and tips: adapted by LayGo from the Wikivoyage article <a href="{u}" rel="noopener">“{t}”</a>, by its authors. The adapted text is also under the licence <a href="https://creativecommons.org/licenses/by-sa/4.0/" rel="noopener">CC BY-SA 4.0</a>. Photos of the places: Wikimedia Commons, author and licence on the page of each photo.',
  'cover': lambda p: f'Photo: <a href="{e(p["p"])}" rel="noopener">{e(p["a"])}, {e(p["l"])}</a>', 'upd': lambda: f'Updated <time datetime="{DATE}">{date("en")}</time> by <a href="{APATH["en"]}" rel="author">{AUTHOR}</a>', 'regA': lambda r: f'All cities: {r}',
  'reg': {'EU': 'Europe', 'ME': 'Middle East', 'AS': 'Asia', 'AF': 'Africa and Indian Ocean', 'NA': 'North America', 'LA': 'Latin America', 'OC': 'Oceania'},
  'it': 'Layover guides: what to do in {NCITY} cities between flights', 'ih': ('One layover,', 'one more city.'), 'ip': 'Pick your city. Each guide tells you if it is worth leaving the airport, how long you need, how to reach the centre, what to see and where to eat.', 'from': lambda n: f'from a {n} hour layover',
  'id': 'Long layover? {NCITY} cities to visit between two flights: time needed, airport transfer, itineraries, places to eat by budget, visa and luggage.'}}

for _l in X:
    for _k in ('it', 'id'): X[_l][_k] = X[_l][_k].replace('{NCITY}', str(len({a['cityEN'].replace(' Orly', '') for a in AP})))

def rides(H, l):
    R = RIDE[H['c']]; base = 'train' if R['train'] else 'bus' if R['bus'] else 'taxi'; out = []
    for k in ('train', 'bus', 'taxi'):
        v = R[k]
        if v: out.append((k, (v.get('n') or ''), H['tr'] if k == base else v.get('m') or H['tr'], v['p']))
    return out

def faq(H, l, d):
    a, b, c = sizes(H); ov = over(H); R = rides(H, l); ch = min(R, key=lambda r: r[3]); fa = min(R, key=lambda r: r[2]); n, tw = name(H, l), town(H, l)
    low = sorted((x for x in places(d) if x['l'] == 1 and x.get('t', 'meal') == 'meal' and x.get('loc') != 0), key=lambda x: (x.get('loc') != 2, x.get('km', 9)))[:3]; s = [x['n'] for x in d['sights'] if not SHUT.search(x.get('d', ''))][:3]
    P = PAY[H['cc']]
    if l == 'fr':
        Q = [(f'Combien de temps d’escale faut-il pour visiter {tw if tw != "Le Caire" else "Le Caire"} ?', f'Au moins {a} h entre l’atterrissage et le vol suivant, pour un vol international : cela laisse environ {hm(a * 60 - ov, l)} en ville. Avec {c} h, tu as {hm(c * 60 - ov, l)} sur place.'),
             (f'Comment aller de l’aéroport au centre {of(tw)} ?', f'Le moins cher : {X[l]["k"][ch[0]].lower()}{f" ({ch[1]})" if ch[1] else ""}, environ {eur(ch[3], l)} et {hm(ch[2], l)}. ' + (f'Le plus rapide : {X[l]["k"][fa[0]].lower()}{f" ({fa[1]})" if fa[1] else ""}, environ {hm(fa[2], l)} et {eur(fa[3], l)}.' if fa != ch else 'C’est aussi le plus rapide.')),
             (f'Faut-il un visa pour sortir de l’aéroport {at(n)} ?', X[l]['visaT'](H)),
             (f'Que voir {at(tw)} en quelques heures ?', f'Commence par {", ".join(s[:-1])} et {s[-1]}. Ce sont les premiers lieux de notre guide, avec un itinéraire pour {a}, {b} ou {c} h d’escale.')]
        if len(low) == 3: Q.append((f'Où manger pas cher {at(tw)} ?', f'{low[0]["n"]}, {low[1]["n"]} ou {low[2]["n"]}, pour {span(min(x["e"][0] for x in low), max(x["e"][1] for x in low), l)} environ par personne.'))
    else:
        Q = [(f'How long a layover do you need to visit {tw}?', f'At least {a} hours between landing and your next flight, for an international connection: that leaves about {hm(a * 60 - ov, l)} in town. With {c} hours, you get {hm(c * 60 - ov, l)}.'),
             (f'How do you get from the airport to the centre of {tw}?', f'Cheapest: {X[l]["k"][ch[0]].lower()}{f" ({ch[1]})" if ch[1] else ""}, about {eur(ch[3], l)} and {hm(ch[2], l)}. ' + (f'Fastest: {X[l]["k"][fa[0]].lower()}{f" ({fa[1]})" if fa[1] else ""}, about {hm(fa[2], l)} and {eur(fa[3], l)}.' if fa != ch else 'It is also the fastest.')),
             (f'Do you need a visa to leave the airport in {tw}?', X[l]['visaT'](H)),
             (f'What can you see in {tw} in a few hours?', f'Start with {", ".join(s[:-1])} and {s[-1]}. They come first in our guide, with an itinerary for a {a}, {b} or {c} hour layover.')]
        if len(low) == 3: Q.append((f'Where can you eat cheaply in {tw}?', f'{low[0]["n"]}, {low[1]["n"]} or {low[2]["n"]}, for about {span(min(x["e"][0] for x in low), max(x["e"][1] for x in low), l)} per person.'))
    return Q

ld = lambda g: '<script type="application/ld+json">' + json.dumps({'@context': 'https://schema.org', '@graph': g}, ensure_ascii=False).replace('</', '<\\/') + '</script>'
ORG = {'@type': 'Organization', '@id': SITE + '/#org', 'name': 'LayGo', 'url': SITE + '/', 'logo': {'@type': 'ImageObject', 'url': SITE + '/img/icon-180.png'}}
def crumbs(l, H=None):
    L = [('LayGo', SITE + HOME[l]), (X[l]['idx'], SITE + BASE[l])] + ([(name(H, l), SITE + url(H, l))] if H else [])
    return {'@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'name': n, 'item': u} for i, (n, u) in enumerate(L)]}
HOME = {'fr': '/', 'en': '/en'}

def shell(l, title, desc, paths, img, alt, kind, data, body, style, kit, h1=('light', 'extrabold')):
    x = X[l]; o = 'en' if l == 'fr' else 'fr'
    if l == 'fr': body = re.sub(r' (?=[:;?!](?:\s|<|$))', NB, body)   # French punctuation never starts a line
    return f'''<!DOCTYPE html>
<html lang="{l}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<script>{kit['consent']}</script>
<title>{e(title)}{'' if len(title) > 50 else ' | LayGo'}</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{SITE}{paths[l]}">
<link rel="alternate" hreflang="fr" href="{SITE}{paths['fr']}"><link rel="alternate" hreflang="en" href="{SITE}{paths['en']}"><link rel="alternate" hreflang="x-default" href="{SITE}{paths['en']}">
<meta property="og:type" content="{kind}"><meta property="og:site_name" content="LayGo"><meta property="og:locale" content="{'fr_FR' if l == 'fr' else 'en_GB'}">
<meta property="og:url" content="{SITE}{paths[l]}"><meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}">
<meta property="og:image" content="{SITE}{img}"><meta property="og:image:alt" content="{e(alt)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/svg+xml" href="/favicon.svg"><link rel="apple-touch-icon" href="/img/icon-180.png">
<meta name="theme-color" content="#0a0a0a" media="(prefers-color-scheme: dark)"><meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
{kit['font'](*h1)}
<link rel="stylesheet" href="/blog.css?v={kit['v']}">
{data}
</head>
<body{style}>
<a class="skip" href="#main">{x['skip']}</a>
<header class="bar"><div class="wrap"><a class="brand" href="{HOME[l]}" aria-label="LayGo">{kit['logo']}</a><nav aria-label="Menu"><a class="gl" href="{BASE[l]}">{x['idx']}</a><a href="{paths[o]}" hreflang="{o}" lang="{o}">{x['other']}</a><a class="go" href="{HOME[l]}">{x['plan']}</a></nav></div></header>
<main id="main">
{body}
</main>
<footer><div class="wrap"><nav class="legal"><a href="{HOME[l]}">LayGo</a><a href="{BASE[l]}">{x['idx']}</a><a href="{PPATH[l]}">{PX[l]['nav']}</a><a href="{APATH[l]}">{AX[l]['nav']}</a><a href="{HOME[l]}#{'bon-a-savoir' if l == 'fr' else 'good-to-know'}">{x['good']}</a><a href="/mentions-legales#{l}">{x['lg']}</a><a href="/conditions#{l}">{x['tc']}</a><a href="/privacy#{l}">{x['pv']}</a><a href="/support#{l}">{x['sp']}</a></nav></div></footer>
</body>
</html>
'''

def pic(s, l):
    """photo through Netlify's image cache, the same address as in the planner, with a link to its author and licence"""
    if not s.get('img'): return ''
    src = f"/.netlify/images?url={quote(s['img'], safe=chr(39) + '()*!~')}&w=480&q=72"   # as encodeURIComponent does
    f = s.get('file'); link = f'<a href="https://commons.wikimedia.org/wiki/File:{e(quote(f.replace(" ", "_")))}" rel="noopener nofollow">{X[l]["ph"]}</a>' if f else ''
    return f'<figure><img src="{e(src)}" alt="{e(s["n"])}" width="480" height="320" loading="lazy" decoding="async">{link}</figure>'

def city(H, l, d, kit):
    for q in d['sights']: q['must'] = must(q, H['c'])
    x = X[l]; s = sizes(H); ov = over(H); n = name(H, l); tw = town(H, l); p = PHOTOS[H['cityEN']]
    paths = {k: url(H, k) for k in BASE}; img = p['u'].replace('500px', '1000px')
    title = x['title'](H, s); R = rides(H, l); modes = [mode(H, q[0], l) for q in R]; modes = (', '.join(modes[:-1]) + (' ou ' if l == 'fr' else ' or ') if len(modes) > 1 else '') + modes[-1]; ch = min(R, key=lambda r: r[3]); col = COL.get(H['c'], ['#000000', '#FFFFFF'])
    t0 = hm(s[0] * 60 - ov, l); cta = f'<a class="cta" href="{HOME[l]}?via={H["c"]}">{e(x["cta"](H))}</a>'
    if l == 'fr':
        desc = f'Escale {at(n)} : sortir dès {s[0]} h, {hm(H["tr"], l)} jusqu’au centre, dès {eur(ch[3], l)}. {"Visa de transit, consigne bagages, " + OFFER[H["c"]][0] if H["c"] in OFFER else "Visa de transit, consigne bagages, restaurants"} et 3 itinéraires.'
        lead = f'Avec {s[0]} h d’escale {at(n)}, tu gardes environ {t0} en ville. Voici comment les utiliser : le trajet, les visites, les repas et les formalités.'
        yes = f'Il faut au moins {s[0]} h d’escale. Tu as alors environ {t0} dans le centre, retour et marge compris. En dessous, le trajet et les contrôles prennent presque tout ton temps.'
    else:
        desc = f'{n} layover: leave the airport from {s[0]} hours, {hm(H["tr"], l)} to the centre, from {eur(ch[3], l)}. {"Transit visa, luggage storage, " + OFFER[H["c"]][1] if H["c"] in OFFER else "Transit visa, luggage storage, food"} and 3 itineraries.'
        lead = f'With a {s[0]} hour layover in {tw}, you keep about {t0} in town. Here is how to use it: the ride, the sights, the food and the entry rules.'
        yes = f'You need a layover of at least {s[0]} hours. You then have about {t0} in the centre, with the way back and the margin already counted. Below that, the ride and the checks take up most of your time.'
    unit = f'{NB}h' if l == 'fr' else ' hours'
    rows = ''
    for h in sorted({5, 6, 8, 10, 12, 15} | {s[0]}):
        m = h * 60 - ov; txt = x['low'] if m < 60 else x['mid'](hm(m, l)) if m < 180 else hm(m, l)
        rows += f'<tr{" class=ok" if m >= 180 else ""}><th scope="row">{h}{unit}</th><td>{e(txt)}</td></tr>'
    rt = ''.join(f'<tr><th scope="row">{e(x["k"][k])}{f"<small>{e(nn)}</small>" if nn else ""}</th><td>{hm(m, l)}</td><td>{eur(pr, l)} <small>{x["per"][k]}</small></td></tr>' for k, nn, m, pr in R)
    tip = lambda k: (lambda t: f'<p class="more">{e(t)}</p>' if t else '')(clean((d.get('tips') or {}).get(k), True))
    days = ''
    for h in s:
        mins = h * 60 - ov; steps, end = day(H, d, mins); li = f'<li><time>{clock(START, l)}</time><div><b>{x["in"]}</b></div></li>'
        for q in steps:
            g = q['x']
            if q['k'] == 'see': b, sm = e(g['n']), f'{x["go"](q["km"], q["mv"])} · {x["stay"](hm(q["d"], l))}' + (f'<em class="must">{x["must"]}</em>' if g.get('must') else f'<em>{x["hrs"]}</em>' if shuts(g) else '')
            elif g: b, sm = f'{x["m"][q["k"]]}{NB + ":" if l == "fr" else ":"} {e(g["n"])}', f'{x["go"](q["km"], q["mv"])} · {span(*g["e"], l)} {x["pp"]}'
            else: b, sm = x['mx'][q['k']], hm(q['d'], l)
            li += f'<li class="{q["k"]}"><time>{clock(q["a"], l)}</time><div><b>{b}</b><small>{sm}</small></div></li>'
        li += f'<li><time>{clock(end, l)}</time><div><b>{x["outt"]}</b></div></li>'
        days += f'<section class="day"><h3>{e(x["dh"](h, hm(mins, l)))}</h3><ol>{li}</ol></section>'
    S = [f'<article>{pic(q, l)}<h3>{e(q["n"])}</h3><small>{x["dist"](q["km"]) if q.get("km") is not None else ""}</small>{f'<em class="must">{x["must"]}</em>' if q.get('must') else ''}{f"<p>{e(clean(q.get(chr(100))))}</p>" if clean(q.get("d")) else ""}</article>' for q in d['sights'] if q.get('kind') != 'do' and not SHUT.search(q.get('d', ''))]
    fold = lambda n, html: f'<details class="mo"><summary>{x["mo"](n)}</summary>{html}</details>'
    sights = f'<div class="sights">{"".join(S[:6])}</div>' + (fold(len(S) - 6, f'<div class="sights">{"".join(S[6:])}</div>') if len(S) > 6 else '')
    food = ''
    for lv in (1, 2, 3):
        L = sorted([q for q in places(d) if q['l'] == lv], key=lambda q: (q.get('loc') == 0, q.get('loc') != 2, q.get('t', 'meal') != 'meal', q.get('km', 9)))[:4]; L = [q for i, q in enumerate(L) if q.get('loc') != 0 or i < 2]
        if L: food += f'<section><h3><i>{"€" * lv}</i> {x["lv"][lv]}</h3>'; li = [f'<li><b>{e(q["n"])}</b><span>{span(*q["e"], l)} {x["pp"]}{" · " + x["spec"] + (NB if l == "fr" else "") + ": " + e(q["dish"]) if q.get("dish") else ""}</span>{f"<p>{e(clean(q.get(chr(100))))}</p>" if clean(q.get("d")) else ""}</li>' for q in L]; food += f'<ul>{"".join(li[:2])}</ul>' + (fold(len(li) - 2, f'<ul>{"".join(li[2:])}</ul>') if len(li) > 2 else '') + '</section>'
    O = OURS.get(H['c'], {}).get(l, {}); paras = lambda L: ''.join(f'<p>{q}</p>' for q in L or [])
    take = f'<section class="wrap txt take"><h2>{x["take"]}</h2>{paras(O["take"])}</section>\n' if O.get('take') else ''
    extra = ''.join(f'<section class="wrap txt"><h2>{h}</h2>{paras(q)}</section>\n' for h, q in O.get('more', []))
    P = PAY[H['cc']]; stop = H['stop'] if l == 'fr' else H['stopEN']
    cards = [(x['bag'], x['bagT'], tip('bag') + pt('bags', l)), (x['money'], x['pay'][P['pay']].format(P[l]), tip('money')), (x['sos'], x['sosT'](P['sos']), tip('safe')),
             (x['net'], x['netT']['cn' if H['cc'] == 'CN' else 'eu' if H['cc'] in EU_NET else 'x'], tip('net') + ('' if H['cc'] in EU_NET else pt('esim', l)))]
    visa = f'<section class="wrap txt" id="visa"><h2>{e(x["visa"](H))}</h2>{paras(O.get("visa")) or f'<p>{e(x["visaT"](H))}</p><p class="more">{x["visaS"]}</p>'}<p class="more"><a href="https://www.iata.org/en/travel-centre/" rel="noopener nofollow" target="_blank">{x["iata"]}</a></p></section>'
    offer = f'<section class="wrap txt" id="stopover"><h2>{e(OFFER_H[H["c"]][l == "en"])}</h2>{paras(O.get("offer")) or f"<p>{e(stop)}.</p>"}<p class="more"><a href="{OFFER_URL[H["c"]]}" target="_blank" rel="noopener">{x["stopU"]}</a> &nbsp; <a href="{SPATH[l]}">{SX[l]["all"]}</a></p></section>' if stop else ''
    know = ''.join(f'<section><h3>{h}</h3><p>{e(a)}</p>{b}</section>' for h, a, b in cards)
    F = faq(H, l, d); fq = ''.join(f'<details><summary>{e(q)}</summary><p>{e(a)}</p></details>' for q, a in F)
    near = sorted((o for o in AP if o['c'] != H['c'] and o['reg'] == H['reg']), key=lambda o: km((H['lat'], H['lon']), (o['lat'], o['lon'])))[:6]
    if len(near) < 6: near += sorted((o for o in AP if o['reg'] != H['reg']), key=lambda o: km((H['lat'], H['lon']), (o['lat'], o['lon'])))[:6 - len(near)]
    U = SITE + paths[l]; see = [q for q in d['sights'] if q.get('kind') != 'do' and not SHUT.search(q.get('d', ''))]
    cover = {'@type': 'ImageObject', '@id': U + '#cover', 'url': SITE + img, 'contentUrl': SITE + img, 'creditText': f'{p["a"]}, {p["l"]}', 'creator': {'@type': 'Person', 'name': p['a']}, 'license': 'https://unsplash.com/license', 'acquireLicensePage': p['p']}
    ports = [{'@type': 'Airport', '@id': f'{U}#{c}', 'iataCode': c, 'name': f'{tw} {c}', **({'geo': {'@type': 'GeoCoordinates', 'latitude': H['lat'], 'longitude': H['lon']}} if c == H['c'] else {})} for c in codes(H).split(', ')]
    def spot(q):
        o = {'@type': 'TouristAttraction', 'name': q['n']}
        if q.get('lat') is not None: o['geo'] = {'@type': 'GeoCoordinates', 'latitude': q['lat'], 'longitude': q['lon']}
        if q.get('img'):
            o['image'] = {'@type': 'ImageObject', 'contentUrl': q['img'], 'url': q['img']}; f = q.get('file'); c = CREDITS.get(f)
            if f: o['image']['acquireLicensePage'] = 'https://commons.wikimedia.org/wiki/File:' + quote(f.replace(' ', '_'))
            if c: o['image'].update({'creditText': f'{c[0] + ", " if c[0] else ""}{c[1]}, Wikimedia Commons', 'license': c[2] or o['image']['acquireLicensePage']})
        return o
    data = ld([{'@type': 'Article', '@id': U + '#article', 'headline': title, 'description': desc, 'image': {'@id': U + '#cover'}, 'datePublished': FIRST, 'dateModified': DATE, 'inLanguage': l, 'mainEntityOfPage': U,
                'author': {'@id': SITE + '/#author'}, 'publisher': {'@id': SITE + '/#org'}, 'about': [{'@id': U + '#city'}] + [{'@id': q['@id']} for q in ports]}, ORG, person(l), cover,
               {'@type': ['City', 'TouristDestination'], '@id': U + '#city', 'name': tw}, *ports, crumbs(l, H),
               {'@type': 'ItemList', '@id': U + '#sights', 'name': x['see'](H), 'numberOfItems': len(see), 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'item': spot(q)} for i, q in enumerate(see)]},
               {'@type': 'FAQPage', '@id': U + '#faq', 'inLanguage': l, 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in F]}])
    taste = f'<p class="sub">{x["try"]}{NB if l == "fr" else ""}: ' + '; '.join(f'<b>{e(q["n"])}</b>, {e(q["d"])}' for q in d['dishes']) + '.</p>' if d.get('dishes') else ''
    eat = f'<section class="wrap eat"><h2>{e(x["eat"](H))}</h2>{taste}<div class="g3">{food}</div><p class="note">{x["en"]}</p></section>' if food else ''
    body = f'''<div class="wrap top"><nav class="cr" aria-label="{x['idx']}"><a href="{HOME[l]}">LayGo</a> / <a href="{BASE[l]}">{x['idx']}</a> / <span>{e(n)}</span></nav>
<div class="hero"><div><h1>{e(x['h1'](H, s))}</h1><p class="lead">{e(lead)}</p>{cta}<p class="note">{x['upd']()}</p></div><figure><img src="{img}" alt="{e(n)}" width="1000" height="1000" fetchpriority="high"><figcaption>{x['cover'](p)}</figcaption></figure></div></div>
{take}<section class="wrap two"><div><h2>{e(x['worth'](H))}</h2><p>{e(yes)}</p><p class="more">{e(x['calc'](H))}</p></div><table><thead><tr><th scope="col">{x['lay']}</th><th scope="col">{x['free']}</th></tr></thead><tbody>{rows}</tbody></table></section>
<section class="wrap two"><div><h2>{e(x['ride'](H, modes))}</h2>{tip('air')}<p class="note">{x['rn']}</p>{pt('ride', l)}</div><table><thead><tr>{''.join(f'<th scope="col">{q}</th>' for q in x['rh'])}</tr></thead><tbody>{rt}</tbody></table></section>
{f'<section class="wrap txt after">{paras(O["ride"])}</section>' if O.get('ride') else ''}
<section class="wrap"><h2>{x['iti']}</h2><p class="sub">{x['itp']}</p><div class="g3">{days}</div></section>
{offer}
{visa}
{extra}<section class="wrap"><h2>{e(x['see'](H))}</h2>{sights}{pt('sights', l)}</section>
{eat}
<section class="wrap"><h2>{x['know']}</h2><div class="know">{know}</div></section>
<section class="wrap faq"><h2>{e(x['faq'](H))}</h2>{fq}</section>
<section class="wrap"><div class="end"><h2>{e(x['ctaT'](H))}</h2><p>{x['ctaP']}</p>{cta}</div></section>
<section class="wrap"><h2>{x['near']}</h2><div class="cards">{''.join(card(o, l) for o in near)}</div><p><a href="{BASE[l]}#{H['reg'].lower()}">{x['regA'](x['reg'][H['reg']])}</a> &nbsp; <a href="{BASE[l]}">{x['all']}</a></p><p class="note">{x['src'](e(d['src']['url']), e(d['src']['title']))}</p></section>'''
    return shell(l, title, desc, paths, img, n, 'article', data, body, f' style="--city:{col[0]};--cityT:{col[1]}"', kit, ('black',))

def card(H, l, tag='h3'):
    c = COL.get(H['c'], ['#000000', '#FFFFFF'])
    return f'<a class="card" href="{url(H, l)}" style="--city:{c[0]};--cityT:{c[1]}"><img src="{PHOTOS[H["cityEN"]]["u"]}" alt="" width="500" height="500" loading="lazy" decoding="async"><{tag}>{e(name(H, l))}</{tag}><span>{X[l]["from"](sizes(H)[0])}</span></a>'

def index(l, kit):
    x = X[l]; body = f'<div class="wrap top idx"><h1><span>{x["it"].split(":")[0].strip()}{NB if l == "fr" else ""}:</span> <em>{x["it"].split(":", 1)[1].strip()}</em></h1><p class="lead"><b>{" ".join(x["ih"])}</b> {x["ip"]}</p><p class="more"><a href="{SPATH[l]}">{SX[l]["nav"]}</a></p></div>'
    for r, t in x['reg'].items():
        L = sorted((H for H in AP if H['reg'] == r), key=lambda H: slug(name(H, l)))
        body += f'<section class="wrap" id="{r.lower()}"><h2>{t}</h2><div class="cards">{"".join(card(H, l) for H in L)}</div></section>'
    items = sorted(AP, key=lambda H: slug(name(H, l)))
    data = ld([{'@type': 'CollectionPage', 'name': x['it'], 'description': x['id'], 'url': SITE + BASE[l], 'inLanguage': l, 'publisher': {'@id': SITE + '/#org'},
                'mainEntity': {'@type': 'ItemList', 'numberOfItems': len(items), 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'name': name(H, l), 'url': SITE + url(H, l)} for i, H in enumerate(items)]}}, ORG, crumbs(l)])
    return shell(l, x['it'], x['id'], BASE, '/brand/og.jpg', 'LayGo', 'website', data, body, '', kit)

# ---------- partner links and their page: /partenaires (French), /partners (English) ----------
PT = json.loads(read('partners.json'))
PPATH = {'fr': '/partenaires', 'en': '/partners'}
PX = {
 'fr': {'nav': 'Bien préparer ton escale', 'title': 'Bien préparer ton escale : bagages, eSIM, transfert, visites', 'tag': 'lien partenaire',
  'desc': 'Consigne à bagages, eSIM, transfert depuis l’aéroport, billets pour les visites et aide en cas de vol retardé : cinq services utiles pour une longue escale.',
  'h': ('Bien préparer', 'ton escale'), 'lead': 'Cinq services qui peuvent t’aider avant, pendant et après ton escale.',
  'disc': 'Les liens de cette page sont des liens partenaires : LayGo peut toucher une commission si tu réserves.',
  'how': 'Ces liens passent par Travelpayouts, qui compte les clics. Tu achètes chez le partenaire, à ses conditions : vérifie le prix et que le service existe dans ta ville avant de payer.',
  'c': [('bags', 'Déposer ton bagage', 'Radical Storage propose des consignes à bagages en ville. Pratique si tu as un bagage cabine et plusieurs heures de visite.', 'Voir Radical Storage'),
        ('esim', 'Avoir internet à l’arrivée', 'Yesim vend des eSIM de voyage, à installer avant de partir. Vérifie que ton téléphone accepte l’eSIM. Avec un forfait européen, tu n’en as en général pas besoin dans l’UE.', 'Voir Yesim'),
        ('ride', 'Rejoindre la ville en voiture', 'Kiwitaxi permet de réserver à l’avance un transfert depuis l’aéroport. Compare avec le train ou le bus, souvent moins chers.', 'Voir Kiwitaxi'),
        ('sights', 'Réserver tes visites', 'Tiqets vend des billets de musées et de monuments, dont certains coupe-file. Choisis un créneau qui te laisse le temps de revenir.', 'Voir Tiqets'),
        ('claim', 'Vol retardé, annulé ou manqué', 'AirHelp est un service de réclamation : il demande une indemnisation à la compagnie pour toi. Regarde ses frais avant de commencer. Tu peux aussi réclamer toi-même, gratuitement, auprès de la compagnie.', 'Voir AirHelp')],
  'bags': 'Trouve une consigne à bagages', 'esim': 'Voir les eSIM de voyage', 'ride': 'Réserver un transfert à l’avance', 'sights': 'Voir les billets pour les visites'},
 'en': {'nav': 'Layover essentials', 'title': 'Layover essentials: luggage storage, eSIM, transfers, tickets', 'tag': 'partner link',
  'desc': 'Luggage storage, eSIM data, airport transfers, sight tickets and help with a delayed flight: five useful services for a long layover.',
  'h': ('Layover', 'essentials'), 'lead': 'Five services that can help before, during and after your layover.',
  'disc': 'The links on this page are partner links: LayGo may earn a commission if you book.',
  'how': 'These links go through Travelpayouts, which counts the clicks. You buy from the partner, on its terms: check the price, and that the service exists in your city, before you pay.',
  'c': [('bags', 'Drop your bag', 'Radical Storage offers luggage storage in cities. Handy if you have a cabin bag and several hours to explore.', 'See Radical Storage'),
        ('esim', 'Get data on arrival', 'Yesim sells travel eSIMs that you set up before you fly. Check that your phone takes an eSIM. With an EU phone plan, you usually don’t need one inside the EU.', 'See Yesim'),
        ('ride', 'Ride into town', 'Kiwitaxi lets you book an airport transfer ahead. Compare it with the train or bus, which often cost less.', 'See Kiwitaxi'),
        ('sights', 'Book your visits', 'Tiqets sells tickets for museums and sights, some of them skip the line. Pick a slot that leaves you time to get back.', 'See Tiqets'),
        ('claim', 'Flight delayed, cancelled or missed', 'AirHelp is a claim service: it asks the airline for compensation for you. Check its fees before you start. You can also claim from the airline yourself, for free.', 'See AirHelp')],
  'bags': 'Find luggage storage', 'esim': 'See travel eSIMs', 'ride': 'Book a transfer ahead', 'sights': 'See tickets for the sights'}}
def pt(k, l): return f'<p class="pt"><a href="{PT[k]}" target="_blank" rel="sponsored noopener">{PX[l][k]} ↗</a> <small>({PX[l]["tag"]})</small></p>'
# one of our own photos and a plain icon per service: no partner logo, we have no file cleared for that use
PV = {'bags': ('baskets', '<rect x="5" y="7" width="14" height="13" rx="2"/><path d="M9 7V4h6v3M9 11v5M15 11v5"/>'),
      'esim': ('soleil', '<path d="M7 3h7l4 4v14H7z"/><path d="M10 17v-2M12.500 17v-4M15 17v-6"/>'),
      'ride': ('route', '<path d="M4 17v-4l2-6h12l2 6v4zM4 13h16"/><path d="M6 17v2M18 17v2M7.500 15h.01M16.500 15h.01"/>'),
      'sights': ('rue', '<path d="M3 8h18v3a1.500 1.500 0 0 0 0 3v3H3v-3a1.500 1.500 0 0 0 0-3z"/><path d="M14 8v9" stroke-dasharray="2 2"/>'),
      'claim': ('avion', '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>')}
def partners(l, kit):
    x = PX[l]
    cards = ''.join(f'<section><div class="pv"><img src="/brand/{PV[k][0]}.webp" alt="" width="720" height="540" decoding="async"><svg viewBox="0 0 24 24" aria-hidden="true">{PV[k][1]}</svg></div><h2>{t}</h2><p>{p}</p><a class="cta" href="{PT[k]}" target="_blank" rel="sponsored noopener">{b} ↗</a></section>' for k, t, p, b in x['c'])
    body = f'''<div class="wrap top idx"><h1><span>{x['h'][0]}</span> <em>{x['h'][1]}</em></h1><p class="lead">{x['lead']}</p><p><b>{x['disc']}</b></p></div>
<div class="wrap know pts">{cards}</div>
<div class="wrap"><p class="note">{x['how']}</p></div>'''
    data = ld([{'@type': 'WebPage', 'name': x['title'], 'description': x['desc'], 'url': SITE + PPATH[l], 'inLanguage': l, 'publisher': {'@id': SITE + '/#org'}}, ORG])
    return shell(l, x['title'], x['desc'], PPATH, '/brand/og.jpg', 'LayGo', 'website', data, body, '', kit)

# ---------- free stopovers: /stopover-gratuit (French), /free-stopover (English). Facts read on the airlines' own pages on 19 December 2026 ----------
SPATH = {'fr': '/stopover-gratuit', 'en': '/free-stopover'}
SX = {
 'fr': {'title': f'Stopover gratuit ou à petit prix : 7 offres ({YEAR})', 'h': ('Stopover :', '7 offres gratuites ou à petit prix'), 'nav': 'Stopovers gratuits', 'all': 'Voir toutes les offres de stopover',
  'desc': 'Hôtel offert à Istanbul ou Abu Dhabi, visite guidée gratuite à Singapour, jusqu’à 10 jours à Lisbonne sans payer le vol plus cher : les offres et leurs conditions.',
  'lead': 'Un stopover est une escale que tu prolonges, de quelques heures à plusieurs jours. Certaines compagnies offrent une visite ou l’hôtel, d’autres te laissent t’arrêter sans supplément de vol.',
  'guide': 'Voir le guide', 'off': 'Conditions officielles ↗', 'note': 'Conditions lues sur les sites officiels le 19 décembre 2026. Elles peuvent changer : vérifie-les avant de réserver, avec les règles d’entrée pour ton passeport. LayGo ne gère pas ces offres et ne touche rien dessus.',
  'c': {'IST': ('Istanbul, Turkish Airlines', 'Visite guidée Touristanbul gratuite pour une escale de 6 à 24 h. Ou hôtel offert dès 20 h d’escale : une nuit ou plus, sur un aller-retour, à demander au moins 72 h avant le départ. Pas les deux pendant la même escale.'),
        'SIN': ('Singapour, aéroport de Changi', 'Free Singapore Tour : visite guidée gratuite pour les passagers en transit de 5 h 30 à 24 h. Une seule visite par escale.'),
        'AUH': ('Abu Dhabi, Etihad', 'Jusqu’à deux nuits d’hôtel offertes avec un billet aller-retour acheté sur etihad.com. Réserve l’hôtel au moins trois jours avant ton vol.'),
        'KEF': ('Reykjavik, Icelandair', 'Entre l’Europe et l’Amérique du Nord, jusqu’à 7 jours en Islande sans supplément de vol. Les billets les moins chers peuvent limiter la durée.'),
        'LIS': ('Lisbonne, TAP', 'Jusqu’à 10 jours à Lisbonne sans supplément de vol, à l’aller ou au retour, si ton billet y donne droit.'),
        'OPO': ('Porto, TAP', 'La même offre qu’à Lisbonne : jusqu’à 10 jours à Porto, à l’aller ou au retour.'),
        'DOH': ('Doha, Qatar Airways', 'Pas gratuit, mais à prix réduit : hôtel de une à quatre nuits dès 12 h d’escale, à réserver en même temps que le vol.')}},
 'en': {'title': f'Free and cheap stopover programmes: 7 offers ({YEAR})', 'h': ('Stopovers:', '7 free or cheap offers'), 'nav': 'Free stopovers', 'all': 'See all stopover offers',
  'desc': 'A free hotel in Istanbul or Abu Dhabi, a free guided tour in Singapore, up to 10 days in Lisbon at no extra airfare: the offers and their conditions.',
  'lead': 'A stopover is a layover you make longer, from a few hours to several days. Some airlines give you a tour or a hotel, others let you stop at no extra airfare.',
  'guide': 'See the guide', 'off': 'Official conditions ↗', 'note': 'Conditions read on the official websites on 19 December 2026. They can change: check them before you book, along with the entry rules for your passport. LayGo does not run these offers and earns nothing from them.',
  'c': {'IST': ('Istanbul, Turkish Airlines', 'Free Touristanbul guided tour on a 6 to 24 hour layover. Or a free hotel from 20 hours: one night or more, on a return trip, requested at least 72 hours before you leave. Not both on the same layover.'),
        'SIN': ('Singapore, Changi Airport', 'Free Singapore Tour: a free guided tour for passengers in transit for 5.5 to 24 hours. One tour per layover.'),
        'AUH': ('Abu Dhabi, Etihad', 'Up to two free hotel nights with a return ticket bought on etihad.com. Book the hotel at least three days before your flight.'),
        'KEF': ('Reykjavik, Icelandair', 'Between Europe and North America, up to 7 days in Iceland at no extra airfare. The cheapest fares can limit the length.'),
        'LIS': ('Lisbon, TAP', 'Up to 10 days in Lisbon at no extra airfare, on the way out or back, if your ticket is eligible.'),
        'OPO': ('Porto, TAP', 'The same offer as Lisbon: up to 10 days in Porto, on the way out or back.'),
        'DOH': ('Doha, Qatar Airways', 'Not free, but cheaper: a hotel for one to four nights from a 12 hour layover, booked together with the flight.')}}}
def stopovers(l, kit):
    x = SX[l]; by = {H['c']: H for H in AP}
    cards = ''.join(f'<section><h2>{e(t)}</h2><p>{re.sub(r'(?<=[0-9]) (?=h|jours|days|hour)', NB, e(p))}</p><p class="more"><a href="{url(by[c], l)}">{x["guide"]}</a> &nbsp; <a href="{OFFER_URL[c]}" target="_blank" rel="noopener">{x["off"]}</a></p></section>' for c, (t, p) in x['c'].items())
    body = f'''<div class="wrap top idx"><h1><span>{x['h'][0]}</span> <em>{x['h'][1]}</em></h1><p class="lead">{e(x['lead'])}</p></div>
<div class="wrap know so">{cards}</div>
<div class="wrap"><p class="note">{e(x['note'])}</p></div>'''
    data = ld([{'@type': 'WebPage', 'name': x['title'], 'description': x['desc'], 'url': SITE + SPATH[l], 'inLanguage': l, 'publisher': {'@id': SITE + '/#org'},
                'mainEntity': {'@type': 'ItemList', 'numberOfItems': len(x['c']), 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'name': t} for i, (t, p) in enumerate(x['c'].values())]}}, ORG])
    return shell(l, x['title'], x['desc'], SPATH, '/brand/og.jpg', 'LayGo', 'website', data, body, '', kit)

# ---------- who makes LayGo: /a-propos (French), /about (English) ----------
AUTHOR, APATH = 'Raivo Liepiņš', {'fr': '/a-propos', 'en': '/about'}
def person(l): return {'@type': 'Person', '@id': SITE + '/#author', 'name': AUTHOR, 'url': SITE + APATH['fr'], 'worksFor': {'@id': SITE + '/#org'}}
AX = {
 'fr': {'nav': 'À propos', 'title': 'À propos de LayGo : qui écrit les guides d’escale', 'desc': 'LayGo est fait par Raivo Liepiņš, étudiant à Paris. Comment les guides d’escale sont préparés, vérifiés et mis à jour, et comment signaler une erreur.',
  'h': ('À propos', 'de LayGo'), 'lead': 'LayGo t’aide à transformer une longue escale en visite. Le site est fait à Paris par Raivo Liepiņš, étudiant et fondateur du projet.',
  'c': [('Pourquoi LayGo', 'Les vols avec une longue escale sont souvent moins chers, et quelques heures entre deux avions peuvent suffire pour voir une ville. Encore faut-il savoir combien de temps il reste vraiment, une fois la frontière, le trajet et la marge retirés. C’est ce calcul que fait LayGo.'),
        ('Comment les guides sont faits', 'Les lieux et les conseils viennent surtout de Wikivoyage, avec la source en bas de chaque guide. Les textes sont adaptés et traduits avec l’aide d’une IA. Les temps en ville sont calculés par LayGo, avec les mêmes règles pour chaque aéroport.'),
        ('Ce qui est vérifié, ce qui est estimé', 'Les offres des compagnies et les règles de visa des guides principaux sont lues sur les pages officielles, avec le lien. Les durées de trajet et les prix des repas sont des estimations arrondies : vérifie-les avant de partir.'),
        ('Les mises à jour', 'La date de dernière mise à jour est en haut de chaque guide. Les règles et les prix changent : si tu vois une erreur, écris à <a href="mailto:hello@laygo.fr">hello@laygo.fr</a>.'),
        ('Comment LayGo gagne de l’argent', 'LayGo ne vend pas de billets. Certains liens sont des liens partenaires, et LayGo peut toucher une commission si tu réserves. Ils sont signalés dans les guides. LayGo ne touche rien sur les offres de stopover des compagnies.')]},
 'en': {'nav': 'About', 'title': 'About LayGo: who writes the layover guides', 'desc': 'LayGo is made by Raivo Liepiņš, a student in Paris. How the layover guides are prepared, checked and updated, and how to report a mistake.',
  'h': ('About', 'LayGo'), 'lead': 'LayGo helps you turn a long layover into a visit. It is made in Paris by Raivo Liepiņš, a student and the founder of the project.',
  'c': [('Why LayGo', 'Flights with a long layover often cost less, and a few hours between two planes can be enough to see a city. You still need to know how much time is really left once the border, the ride and the margin are taken out. That is the sum LayGo does.'),
        ('How the guides are made', 'The places and tips come mostly from Wikivoyage, with the source at the bottom of each guide. The texts are adapted and translated with the help of an AI. LayGo works out the time in town with the same rules for every airport.'),
        ('What is checked, what is estimated', 'Airline offers, and the visa rules in the main guides, are read on the official pages, with the link. Ride times and meal prices are rounded estimates: check them before you go.'),
        ('Updates', 'The date of the last update is at the top of each guide. Rules and prices change: if you spot a mistake, write to <a href="mailto:hello@laygo.fr">hello@laygo.fr</a>.'),
        ('How LayGo makes money', 'LayGo does not sell tickets. Some links are partner links, and LayGo may earn a commission if you book. They are marked in the guides. LayGo earns nothing from the airlines’ stopover offers.')]}}
def about(l, kit):
    x = AX[l]; body = f'''<div class="wrap top idx"><h1><span>{x['h'][0]}</span> <em>{x['h'][1]}</em></h1><p class="lead">{x['lead']}</p></div>
<div class="wrap know so">{''.join(f'<section><h2>{t}</h2><p>{p}</p></section>' for t, p in x['c'])}</div>'''
    data = ld([{'@type': 'AboutPage', 'name': x['title'], 'description': x['desc'], 'url': SITE + APATH[l], 'inLanguage': l, 'mainEntity': {'@id': SITE + '/#author'}, 'publisher': {'@id': SITE + '/#org'}}, ORG, person(l)])
    return shell(l, x['title'], x['desc'], APATH, '/brand/og.jpg', 'LayGo', 'website', data, body, '', kit)

def kit(logo, font): return {'logo': logo, 'font': font, 'consent': read('consent.js'), 'css': read('blog.css') + read('consent.css'), 'v': hashlib.sha1((read('blog.css') + read('consent.css')).encode()).hexdigest()[:8]}
def build(kit):
    open(os.path.join(PUB, 'blog.css'), 'w', encoding='utf-8').write(kit['css'])
    for l in PPATH: open(os.path.join(PUB, PPATH[l][1:] + '.html'), 'w', encoding='utf-8').write(partners(l, kit))
    for l in APATH: open(os.path.join(PUB, APATH[l][1:] + '.html'), 'w', encoding='utf-8').write(about(l, kit))
    for l in SPATH: open(os.path.join(PUB, SPATH[l][1:] + '.html'), 'w', encoding='utf-8').write(stopovers(l, kit))
    for l in BASE:
        assert len({url(H, l) for H in AP}) == len(AP), 'two cities share one address'
        out = os.path.join(PUB, BASE[l].strip('/')); os.makedirs(out, exist_ok=True)
        for f in os.listdir(out):
            if f.endswith('.html'): os.remove(os.path.join(out, f))
        open(os.path.join(out, 'index.html'), 'w', encoding='utf-8').write(index(l, kit))
        for H in AP:
            d = json.load(open(os.path.join(PUB, 'guides', f'{H["c"]}.{l}.json'), encoding='utf-8'))
            open(os.path.join(out, slug(name(H, l)) + '.html'), 'w', encoding='utf-8').write(city(H, l, d, kit))
    # for the sitemap: each page with its other language
    return [dict(PPATH), dict(SPATH), dict(APATH), dict(BASE)] + [{l: url(H, l) for l in BASE} for H in AP]

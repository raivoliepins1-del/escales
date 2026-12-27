"""Topic pages around the city guides, French in /escales/ and English in /layovers/: layover lengths, student cities,
stopover programmes, transit visas and left luggage. src/build.py runs this after blog.py.
Times, rides and meals come from the planner's data through blog.py, so they never differ from the guides."""
import json, os, re, statistics
import blog
from blog import AP, AX, BASE, HOME, NB, ORG, PUB, SITE, SPATH, X, at, crumbs, day, e, eur, hm, ld, name, over, places, rides, shell, span, town, url

BY = {H['c']: H for H in AP}
DUR = (6, 10, 12, 24)
GP = {h: {'fr': f'/escales/escale-{h}h', 'en': f'/layovers/{h}-hour-layover'} for h in DUR}
GP['stop'] = dict(SPATH)
GP['visa'] = {'fr': '/escales/visa-de-transit', 'en': '/layovers/transit-visa'}
GP['bags'] = {'fr': '/escales/consigne-bagages-escale', 'en': '/layovers/luggage-storage-layover'}
GP['student'] = {'fr': '/escales/meilleures-villes-escale-etudiants', 'en': '/layovers/best-layover-cities-students'}
guide = lambda c, l: json.load(open(os.path.join(PUB, 'guides', f'{c}.{l}.json'), encoding='utf-8'))
left = lambda H, h: h * 60 - over(H)
ride = lambda H: min(r[3] for r in rides(H, 'fr'))   # cheapest way into town, one way
def link(H, l): return f'<a href="{url(H, l)}">{e(name(H, l))}</a>'
def seen(H, l, mins, n):
    d = guide(H['c'], l); d['sights'] = [q for q in d['sights'] if not blog.must(q, H['c'])]   # nothing that needs a booking weeks ahead
    return ', '.join([q['x']['n'] for q in day(H, d, mins)[0] if q['k'] == 'see'][:n])
def table(head, rows, wide=0): return f'<div class="tw{" wide" * wide}"><table><thead><tr>{"".join(f"<th scope=col>{h}</th>" for h in head)}</tr></thead><tbody>{"".join(rows)}</tbody></table></div>'
def row(*c): return f'<tr><th scope="row">{c[0]}</th>{"".join(f"<td>{v}</td>" for v in c[1:])}</tr>'
def para(L): return ''.join(f'<p>{p}</p>' for p in L)
def sec(h, body, i=''): return f'<section class="wrap txt"{f" id={i}" if i else ""}><h2>{h}</h2>{body}</section>'
def faqs(l, Q): return sec({'fr': 'Vos questions', 'en': 'Your questions'}[l], ''.join(f'<details><summary>{e(q)}</summary><p>{e(a)}</p></details>' for q, a in Q)).replace('class="wrap txt"', 'class="wrap faq"')
PLAN = {'fr': ('Ajoute une ville à ton vol', 'On trouve des vols avec une longue escale et on prépare tes heures en ville. Tu réserves sur un site partenaire.', 'Trouver ma ville en plus'),
        'en': ('Add a city to your flight', 'We find flights with a long layover and plan your hours in the city. You book on a partner site.', 'Find my extra city')}
def more(l, key):   # the other topic pages, as plain links
    return f'<p class="more">{" &nbsp; ".join(f"<a href={p[l]}>{NAV[k][l]}</a>" for k, p in GP.items() if k != key)}</p>'
def write(l, key, title, desc, h, lead, body, Q, kit, items=None):
    t, p, b = PLAN[l]; u = SITE + GP[key][l]
    body = f'''<div class="wrap top idx"><nav class="cr" aria-label="{X[l]['idx']}"><a href="{HOME[l]}">LayGo</a> / <a href="{BASE[l]}">{X[l]['idx']}</a></nav><h1><span>{h[0]}</span> <em>{h[1]}</em></h1><p class="lead">{lead}</p><p class="note">{X[l]['upd']()}</p></div>
{body}{faqs(l, Q) if Q else ''}
<section class="wrap"><div class="end"><h2>{t}</h2><p>{p}</p><a class="cta" href="{HOME[l]}">{b}</a></div></section>
<section class="wrap">{more(l, key)}</section>'''
    g = [{'@type': 'Article', '@id': u + '#article', 'headline': title, 'description': desc, 'image': SITE + f'/share-{l}.jpg', 'datePublished': blog.DATE, 'dateModified': blog.DATE, 'inLanguage': l, 'mainEntityOfPage': u, 'author': {'@id': SITE + '/#author'}, 'publisher': {'@id': SITE + '/#org'}}, ORG, blog.person(l),
         {'@type': 'BreadcrumbList', 'itemListElement': crumbs(l)['itemListElement'] + [{'@type': 'ListItem', 'position': 3, 'name': NAV[key][l], 'item': u}]}]
    if Q: g.append({'@type': 'FAQPage', '@id': u + '#faq', 'inLanguage': l, 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in Q]})
    if items: g.append({'@type': 'ItemList', 'numberOfItems': len(items), 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'name': name(H, l), 'url': SITE + url(H, l)} for i, H in enumerate(items)]})
    open(os.path.join(PUB, GP[key][l][1:] + '.html'), 'w', encoding='utf-8').write(shell(l, title, desc, GP[key], f'/share-{l}.jpg', 'LayGo', 'article', ld(g), body, '', kit))

NAV = {h: {'fr': f'Escale de {h} h', 'en': f'{h} hour layover'} for h in DUR}
NAV['student'] = {'fr': 'Meilleures villes pour étudiants', 'en': 'Best cities for students'}
NAV['stop'] = {l: blog.SX[l]['nav'] for l in BASE}
NAV['visa'] = {'fr': 'Visa de transit', 'en': 'Transit visas'}
NAV['bags'] = {'fr': 'Consignes à bagages', 'en': 'Luggage storage'}
blog.TP.update(GP)
for _l in BASE: blog.TOPICS[_l] = ' &nbsp; '.join(f'<a href="{p[_l]}">{NAV[k][_l]}</a>' for k, p in GP.items())
def src(u): return f'<a href="{u}" target="_blank" rel="noopener">source ↗</a>'

# ---------- how long is the layover: 6, 10, 12 and 24 hours ----------
D = {
 'fr': {
  6: {'title': 'Escale de 6 h : où sortir de l’aéroport ? ({n} villes)', 'desc': 'Avec 6 h d’escale, seules {n} villes te laissent environ 3 h dans le centre. La liste, le trajet depuis l’aéroport, quoi voir, et quand il vaut mieux rester.',
      'h': ('Escale de 6 h :', 'où peux-tu vraiment sortir ?'), 'lead': 'Six heures semblent longues. Une fois la frontière, le trajet aller et retour et la marge retirés, il en reste souvent deux ou trois. Ces {n} villes sont assez proches de leur aéroport pour que ça vaille le coup.',
      'p': ['Garde un plan simple : un quartier, deux lieux, un repas rapide. Ne compte pas sur un musée avec une longue file. Laisse ta valise en soute ou à la consigne avant de partir.', 'Si ton vol arrive en retard de plus d’une heure, reste à l’aéroport : le plan ne tient plus.'],
      'q': [('Peut-on sortir de l’aéroport avec 6 h d’escale ?', 'Oui dans les villes proches de leur aéroport, si tu n’as pas besoin de visa. Compte environ 3 h dans le centre dans les {n} villes de cette page, et moins ailleurs.'), ('À quelle heure faut-il revenir ?', 'LayGo garde 1 h 40 avant un vol international, une fois de retour à l’aéroport, et 30 min de plus vers les États-Unis.')]},
  10: {'title': 'Escale de 10 h : que faire et dans quelles villes ?', 'desc': 'Une escale de 10 h laisse de 5 à 7 h en ville. Les villes les plus proches de leur aéroport, le trajet, le temps sur place et quoi voir dans chacune.',
      'h': ('Escale de 10 h :', 'une vraie demi-journée en ville'), 'lead': 'Dix heures, c’est le bon format : assez pour un quartier, un repas assis et un musée, sans payer d’hôtel. Voici les villes où le trajet te prend le moins de temps.',
      'p': ['Choisis une seule grande visite et réserve-la si possible, puis garde le reste à pied. Le repas de midi est aussi une visite : chaque guide donne des adresses selon ton budget.', 'Regarde l’heure d’arrivée. Dix heures de 8 h à 18 h et dix heures de 21 h à 7 h n’ont rien à voir : la nuit, beaucoup de choses sont fermées et les trains sont rares.'],
      'q': [('Que faire pendant une escale de 10 h ?', 'Compte de 5 à 7 h en ville selon le trajet. Cela suffit pour un quartier à pied, un repas et une grande visite.'), ('Faut-il un visa pour sortir pendant une escale de 10 h ?', 'Cela dépend de ton passeport et du pays, pas de la durée. Chaque guide donne la règle pour un passeport de l’UE et un lien pour vérifier.')]},
  12: {'title': 'Escale de 12 h : que faire, de jour ou de nuit ?', 'desc': 'Escale de 12 h : jusqu’à 9 h en ville de jour, ou une nuit courte. Les villes où sortir, le temps sur place, quoi voir et comment choisir entre hôtel et visite.',
      'h': ('Escale de 12 h :', 'de jour ou de nuit, ce n’est pas la même'), 'lead': 'De jour, douze heures te donnent presque une journée complète en ville. De nuit, la question change : dormir un peu, ou dîner en ville et revenir.',
      'p': ['De jour, suis l’itinéraire long de chaque guide : deux grandes visites, un déjeuner, une pause et le retour avant les heures de pointe.', 'De nuit, vérifie d’abord l’heure du dernier train et celle du premier. S’ils ne collent pas avec tes vols, un hôtel près de l’aéroport coûte souvent moins cher que deux taxis.'],
      'q': [('Une escale de 12 h suffit-elle pour visiter une ville ?', 'Oui, de jour : tu gardes de 7 à 9 h dans le centre selon la ville. C’est assez pour deux grandes visites et un vrai repas.'), ('Que faire pendant une escale de 12 h la nuit ?', 'Dîne en ville si les trains roulent encore, puis dors près de l’aéroport. Certaines compagnies offrent l’hôtel pour les longues escales : regarde leurs conditions avant de réserver.')]},
  24: {'title': 'Escale de 24 h : une nuit et une journée en ville', 'desc': 'Escale de 24 h : où dormir, que voir et quelles compagnies offrent l’hôtel ou une visite. Les villes où le trajet depuis l’aéroport est le plus court.',
      'h': ('Escale de 24 h :', 'une nuit et une journée en plus'), 'lead': 'Une journée complète, c’est un petit voyage dans le voyage. Dors dans le centre plutôt qu’à l’aéroport : tu gagnes la soirée et le matin.',
      'p': ['Demande à l’enregistrement si ta valise va jusqu’au bout ou si tu la récupères pour la nuit. Garde dans ton sac le nécessaire pour dormir.', 'Avant de payer un hôtel, regarde les programmes de stopover : à Istanbul et à Abu Dhabi, la compagnie peut offrir la nuit. À Singapour, l’aéroport offre une visite guidée aux passagers en transit.'],
      'q': [('À partir de quand une escale devient-elle un stopover ?', 'En général, au-delà de 24 h sur un vol international. Le prix du billet peut changer, sauf dans les programmes de stopover des compagnies.'), ('Qui paie l’hôtel pendant une escale de 24 h ?', 'Toi, le plus souvent. Quelques compagnies l’offrent sous conditions, par exemple Turkish Airlines à Istanbul et Etihad à Abu Dhabi.')]},
  'H': ('Ville', 'Trajet', 'En ville', 'De quoi remplir ton temps'), 'list': lambda h: f'Où aller avec {h} h d’escale', 'ways': 'Comment t’organiser',
  'note': 'Villes classées par temps de trajet jusqu’au centre. Temps calculés pour une correspondance internationale, frontière et marge comprises. Entre deux vols de l’espace Schengen, tu gagnes un peu de temps. Les lieux suivent un exemple de journée qui commence à 10:00.',
  'all': lambda n: f'{n} autres villes marchent aussi : <a href="/escales/">voir tous les guides</a>.', 'near': 'Juste en dessous de 3 h', 'nearP': 'Ces villes te laissent entre 2 h 30 et 3 h. Possible pour une courte balade, si ton vol arrive à l’heure : '},
 'en': {
  6: {'title': '6 hour layover: where can you leave the airport? ({n} cities)', 'desc': 'With a 6 hour layover, only {n} cities leave you about 3 hours in the centre. The list, the ride from the airport, what to see, and when to stay put.',
      'h': ('6 hour layover:', 'where can you really go out?'), 'lead': 'Six hours sounds long. Take out the border, the ride both ways and the margin, and two or three are often left. These {n} cities are close enough to their airport to make it worth it.',
      'p': ['Keep the plan simple: one area, two sights, one quick meal. Do not count on a museum with a long queue. Leave your suitcase in the hold or at left luggage before you go.', 'If your flight lands more than an hour late, stay at the airport: the plan no longer works.'],
      'q': [('Can you leave the airport on a 6 hour layover?', 'Yes in cities close to their airport, if you do not need a visa. Count on about 3 hours in the centre in the {n} cities on this page, and less elsewhere.'), ('What time should you be back?', 'LayGo keeps 1h 40m before an international flight, once you are back at the airport, and 30 min more if you fly to the United States.')]},
  10: {'title': '10 hour layover: what to do, and in which cities', 'desc': 'A 10 hour layover leaves 5 to 7 hours in town. The cities closest to their airport, the ride, your time there and what to see in each one.',
      'h': ('10 hour layover:', 'a real half day in town'), 'lead': 'Ten hours is the sweet spot: enough for one area, a sit-down meal and a museum, with no hotel to pay. Here are the cities where the ride takes the least time.',
      'p': ['Pick a single big visit, book it if you can, and do the rest on foot. Lunch is a visit too: each guide lists places by budget.', 'Look at your arrival time. Ten hours from 8 am to 6 pm and ten hours from 9 pm to 7 am have nothing in common: at night, many places are closed and trains are rare.'],
      'q': [('What can you do on a 10 hour layover?', 'Count on 5 to 7 hours in town, depending on the ride. That is enough for one area on foot, a meal and one big visit.'), ('Do you need a visa to go out on a 10 hour layover?', 'It depends on your passport and the country, not on the length. Each guide gives the rule for an EU passport and a link to check yours.')]},
  12: {'title': '12 hour layover: what to do, by day or by night', 'desc': '12 hour layover: up to 9 hours in town by day, or a short night. Where to go out, your time there, what to see, and how to choose between a hotel and a visit.',
      'h': ('12 hour layover:', 'day and night are two different things'), 'lead': 'By day, twelve hours give you almost a full day in town. By night, the question changes: get some sleep, or have dinner in town and come back.',
      'p': ['By day, follow the long itinerary in each guide: two big visits, lunch, a break, and the way back before rush hour.', 'By night, first check the last train and the first one. If they do not fit your flights, a hotel near the airport often costs less than two taxis.'],
      'q': [('Is a 12 hour layover enough to see a city?', 'Yes, by day: you keep 7 to 9 hours in the centre, depending on the city. That is enough for two big visits and a proper meal.'), ('What can you do on a 12 hour layover at night?', 'Have dinner in town if the trains still run, then sleep near the airport. Some airlines give you the hotel on long layovers: read their conditions before you book.')]},
  24: {'title': '24 hour layover: one night and one day in town', 'desc': '24 hour layover: where to sleep, what to see, and which airlines give you a hotel or a tour. The cities with the shortest ride from the airport.',
      'h': ('24 hour layover:', 'one extra night and day'), 'lead': 'A full day is a small trip inside the trip. Sleep in the centre rather than at the airport: you win the evening and the morning.',
      'p': ['Ask at check-in if your suitcase goes all the way or if you collect it for the night. Keep what you need to sleep in your cabin bag.', 'Before you pay for a hotel, look at the stopover programmes: in Istanbul and Abu Dhabi, the airline can give you the night. In Singapore, the airport offers transit passengers a guided tour.'],
      'q': [('When does a layover become a stopover?', 'Usually past 24 hours on an international trip. The fare can change, except in the airlines’ stopover programmes.'), ('Who pays for the hotel on a 24 hour layover?', 'You do, most of the time. A few airlines offer it under conditions, such as Turkish Airlines in Istanbul and Etihad in Abu Dhabi.')]},
  'H': ('City', 'Ride', 'In town', 'How to fill your time'), 'list': lambda h: f'Where to go on {blog.an(h)} {h} hour layover', 'ways': 'How to plan it',
  'note': 'Cities sorted by ride time to the centre. Times worked out for an international connection, border and margin included. Between two flights inside the Schengen area you gain some time. The sights follow an example day that starts at 10:00.',
  'all': lambda n: f'{n} other cities work too: <a href="/layovers/">see all the guides</a>.', 'near': 'Just under 3 hours', 'nearP': 'These cities leave you between 2.5 and 3 hours. Possible for a short walk, if your flight lands on time: '}}
def durations(l, kit):
    x = D[l]
    for h in DUR:
        ok = sorted((H for H in AP if left(H, h) >= 180), key=lambda H: (H['tr'], blog.slug(name(H, l)))); top = ok[:24]; t = x[h]; f = lambda s: s.replace('{n}', str(len(ok)))
        rows = [row(link(H, l), hm(H['tr'], l), *([] if h == 24 else [hm(left(H, h), l)]), e(seen(H, l, min(left(H, h), 600), 5 if h == 24 else 2 if h == 6 else 3))) for H in top]
        head = [q for i, q in enumerate(x['H']) if h != 24 or i != 2]
        body = sec(x['list'](h), table(head, rows) + f'<p class="note">{x["note"]}</p>' + (f'<p>{x["all"](len(ok) - len(top))}</p>' if len(ok) > len(top) else ''))
        if h == 6: body += sec(x['near'], f'<p>{x["nearP"]}{", ".join(link(H, l) for H in sorted(AP, key=lambda H: (H["tr"], blog.slug(name(H, l)))) if 150 <= left(H, h) < 180)}.</p>')
        body += sec(x['ways'], para(t['p']))
        write(l, h, f(t['title']), f(t['desc']), t['h'], f(t['lead']), body, [(q, f(a)) for q, a in t['q']], kit, top)

# ---------- best cities for students: the cheapest day out on a 10 hour layover, outside France ----------
def cheap(H):   # one return ride and one cheap meal, from the guide's own places
    m = [x['e'][0] for x in places(guide(H['c'], 'fr')) if x['l'] == 1 and x.get('t', 'meal') == 'meal']
    return (2 * ride(H), round(statistics.median(m))) if m else None
def ranking():
    L = [(sum(c), H['tr'], H['c'], c, H) for H in AP if H['cc'] not in ('FR', 'RE') and H.get('car') and H['ent'] == 'ok' and left(H, 10) >= 300 for c in [cheap(H)] if c]
    return sorted(L)[:15]
ST = {
 'fr': {'title': 'Meilleures villes d’escale pour étudiants depuis Paris', 'desc': 'Les 15 villes où une escale de 10 h coûte le moins cher depuis Paris : trajet aller et retour, repas, temps en ville et visa. Classement calculé par LayGo.',
   'h': ('Les meilleures villes d’escale', 'avec un budget étudiant'), 'lead': 'Tu pars de Paris et ton billet passe par une autre ville ? Voici celles où sortir coûte le moins cher, pour une escale de 10 h.',
   'H': ('Ville', 'Trajet aller et retour', 'Repas pas cher', 'Total', 'Temps en ville'), 'list': 'Le classement',
   'note': 'Comment on classe : le prix du trajet le moins cher, aller et retour, plus un repas à petit prix du guide. On garde les villes hors de France où une compagnie a sa base, sans visa à demander avec un passeport français, avec au moins 5 h en ville sur une escale de 10 h. Prix arrondis, estimés par LayGo, hors billet d’avion.',
   'ways': 'Payer moins, voir plus', 'p': ['Compare toujours le prix total : un billet un peu moins cher via une ville où le trajet coûte 30 € n’est pas forcément une bonne affaire.', 'Beaucoup de choses sont gratuites : marchés, parcs, points de vue, églises et quartiers à pied. Chaque guide commence par les lieux du centre.', 'Emporte ta carte d’étudiant : beaucoup de musées ont un tarif réduit. Vérifie l’âge limite et les pays acceptés sur leur site.', 'Prends un seul billet pour tout le voyage. Avec deux billets séparés, un retard sur le premier vol peut te faire perdre le second.'],
   'q': [('Quelle est la ville d’escale la moins chère depuis Paris ?', 'Dans notre calcul, {a}, devant {b} et {c} : environ {x} pour le trajet aller et retour et un repas.'), ('Un vol avec une longue escale est-il moins cher ?', 'Souvent, mais pas toujours. Compare-le avec le vol direct à la même date : LayGo affiche les deux.')]},
 'en': {'title': 'Best layover cities for students flying from Paris', 'desc': 'The 15 cities where a 10 hour layover costs the least from Paris: return ride, meal, time in town and visa. A ranking worked out by LayGo.',
   'h': ('The best layover cities', 'on a student budget'), 'lead': 'Flying from Paris with a connection in another city? These are the cheapest ones to go out in, on a 10 hour layover.',
   'H': ('City', 'Return ride', 'Cheap meal', 'Total', 'Time in town'), 'list': 'The ranking',
   'note': 'How we rank: the price of the cheapest ride, both ways, plus a low-budget meal from the guide. We keep cities outside France where an airline is based, with no visa to request on a French passport, and at least 5 hours in town on a 10 hour layover. Rounded prices, estimated by LayGo, flight not included.',
   'ways': 'Pay less, see more', 'p': ['Always compare the full price: a slightly cheaper ticket through a city where the ride costs €30 is not always a good deal.', 'Plenty of things are free: markets, parks, viewpoints, churches and areas to walk around. Each guide starts with the sights in the centre.', 'Bring your student card: many museums have a reduced price. Check the age limit and the countries they accept on their website.', 'Buy a single ticket for the whole trip. With two separate tickets, a delay on the first flight can make you lose the second.'],
   'q': [('What is the cheapest layover city from Paris?', 'In our sums, {a}, ahead of {b} and {c}: about {x} for the return ride and a meal.'), ('Is a flight with a long layover cheaper?', 'Often, but not always. Compare it with the direct flight on the same date: LayGo shows both.')]}}
def students(l, kit):
    x = ST[l]; L = ranking(); n = [name(q[4], l) for q in L]
    body = sec(x['list'], table(x['H'], [row(f'{i + 1}. {link(H, l)}', eur(c[0], l), eur(c[1], l), f'<b>{eur(t, l)}</b>', hm(left(H, 10), l)) for i, (t, _, _, c, H) in enumerate(L)]) + f'<p class="note">{x["note"]}</p>') + sec(x['ways'], para(x['p']))
    Q = [(q, a.format(a=n[0], b=n[1], c=n[2], x=span(L[0][0], L[2][0], l))) for q, a in x['q']]
    write(l, 'student', x['title'], x['desc'], x['h'], x['lead'], body, Q, kit, [q[4] for q in L])

# ---------- stopover programmes: read on the airlines' own pages on 19 December 2026 ----------
# airline, hub, page of the conditions, then (what you get, how long, free tour, how to book) in each language
TK = 'https://www.turkishairlines.com/en-int/flights/stopover/'
SP = [
 ('Turkish Airlines', 'IST', TK,
  ('Une nuit d’hôtel 4 étoiles avec petit déjeuner en Economy, deux en Business', 'De 20 h à 7 jours', 'Oui, Touristanbul, pour une escale de 6 à 24 h. Pas avec l’hôtel Stopover', 'Achète le billet, puis demande l’hôtel au moins 72 h avant le vol'),
  ('One night in a 4-star hotel with breakfast in Economy, two in Business', '20 hours to 7 days', 'Yes, Touristanbul, on a 6 to 24 hour layover. Not together with the Stopover hotel', 'Buy the ticket, then ask for the hotel at least 72 hours before the flight')),
 ('Etihad', 'AUH', 'https://www.etihad.com/en/help/faq/manage#stopover',
  ('Jusqu’à deux nuits d’hôtel 3 ou 4 étoiles', 'De 24 h à 4 jours', 'Non', 'Sur etihad.com, en même temps que le vol. Pas par une agence'),
  ('Up to two nights in a 3 or 4-star hotel', '24 hours to 4 days', 'No', 'On etihad.com, together with the flight. Not through an agent')),
 ('Ethiopian Airlines', 'ADD', 'https://www.ethiopianairlines.com/us/services/services-at-the-airport/addis-ababa-stopovers',
  ('Hôtel, repas et transferts', 'Correspondance de 8 à 24 h', 'Non, les visites sont payantes', 'Rien à réserver : demande le bon à l’enregistrement'),
  ('Hotel, meals and transfers', 'Connection of 8 to 24 hours', 'No, tours are paid', 'Nothing to book: ask for the voucher at check-in')),
 ('Emirates (Dubai Connect)', 'DXB', 'https://www.emirates.com/us/english/before-you-fly/dubai-international-airport/dubai-connect/terms-and-conditions/',
  ('Hôtel, repas et transferts, si aucune correspondance plus courte n’existe. Tarif minimum en Economy', 'Correspondance de 6 à 26 h', 'Non', 'Dans la gestion de ta réservation, au moins 24 h avant'),
  ('Hotel, meals and transfers, if there is no shorter connection. Minimum fare in Economy', 'Connection of 6 to 26 hours', 'No', 'In Manage your booking, at least 24 hours ahead')),
 ('Singapore (Changi)', 'SIN', 'https://www.changiairport.com/en/experience/tours/free-singapore-tour.html',
  ('Une visite guidée offerte par l’aéroport, quelle que soit la compagnie', 'Transit de 5 h 30 à 24 h', 'Oui, Free Singapore Tour', 'En ligne ou au comptoir, en zone de transit'),
  ('A guided tour from the airport, whatever your airline', 'Transit of 5.5 to 24 hours', 'Yes, Free Singapore Tour', 'Online or at the desk, in the transit area')),
 ('Icelandair', 'KEF', 'https://www.icelandair.us/flights/campaign/more-than-a-journey/',
  ('Un arrêt sans supplément de vol, entre l’Europe et l’Amérique du Nord. Hôtel à ta charge', 'De 1 à 7 jours', 'Non', 'Choisis l’option stopover pendant la réservation'),
  ('A stop at no extra airfare, between Europe and North America. You pay the hotel', '1 to 7 days', 'No', 'Pick the stopover option while you book')),
 ('TAP Air Portugal', 'LIS', 'https://www.flytap.com/en-fr/stopover',
  ('Un arrêt à Lisbonne ou à Porto sans supplément de vol, et 25 % sur un vol TAP au Portugal', 'Jusqu’à 10 jours', 'Non', 'Pendant la réservation, si ton vol y donne droit'),
  ('A stop in Lisbon or Porto at no extra airfare, and 25% off one TAP flight in Portugal', 'Up to 10 days', 'No', 'While you book, if your flight is eligible')),
 ('Iberia (Hola Madrid)', 'MAD', 'https://www.iberia.com/us/en/stopover-in-madrid/',
  ('Un arrêt sans supplément de vol, et la carte de transport offerte les deux premiers jours', 'De 24 h à 10 jours', 'Non', 'Option Stopover sur iberia.com, ou par téléphone'),
  ('A stop at no extra airfare, and a free transport card for the first two days', '24 hours to 10 days', 'No', 'Stopover option on iberia.com, or by phone')),
 ('Malaysia Airlines (Bonus Side Trip)', 'KUL', 'https://www.malaysiaairlines.com/hq/en/other-offerings/bonus-side-trip.html',
  ('Un vol intérieur offert vers une des 8 villes proposées, comme Langkawi ou Penang. Taxes à ta charge', 'Durée non précisée', 'Non', 'Sur malaysiaairlines.com ou dans une agence agréée, pas dans l’app'),
  ('A free domestic flight to one of 8 places, such as Langkawi or Penang. You pay the taxes', 'Length not stated', 'No', 'On malaysiaairlines.com or with an appointed agent, not in the app')),
 ('Qatar Airways', 'DOH', 'https://www.qatarairways.com/en/offers/qatar-stopover.html',
  ('Pas gratuit : hôtel 4 ou 5 étoiles dès 14 dollars par personne, pour une nuit en chambre double', 'De 12 à 96 h', 'Non, les visites sont payantes', 'En même temps que le vol, sans remboursement'),
  ('Not free: a 4 or 5-star hotel from $14 per person, for one night in a double room', '12 to 96 hours', 'No, tours are paid', 'Together with the flight, no refund'))]
SPX = {
 'fr': {'title': 'Programmes stopover gratuits : 10 offres comparées (2027)', 'desc': 'Hôtel offert, visite guidée gratuite ou arrêt sans supplément : 10 programmes stopover comparés, avec la durée, les conditions et comment réserver.',
   'h': ('Programmes stopover :', '10 offres gratuites ou presque'), 'lead': 'Un stopover est une escale que tu prolonges, de quelques heures à plusieurs jours. Certaines compagnies offrent l’hôtel ou une visite, d’autres te laissent t’arrêter sans payer le vol plus cher.',
   'H': ('Compagnie', 'Ville', 'Ce que tu as', 'Durée', 'Visite gratuite', 'Comment réserver', 'Vols'), 'list': 'Le tableau des offres', 'go': 'Voir les vols',
   'note': 'Conditions lues sur les sites officiels le 19 décembre 2026. Elles peuvent changer : vérifie-les avant de réserver. LayGo ne gère pas ces offres et ne touche rien dessus.',
   'ways': 'Laquelle choisir ?', 'p': ['<b>Tu as moins de 24 h :</b> {IST} et {SIN} offrent une visite guidée. {ADD} et, sous conditions, {DXB} offrent un lit.', '<b>Tu veux une ou deux nuits gratuites :</b> {AUH} est l’offre la plus généreuse, puis {IST}.', '<b>Tu veux plusieurs jours :</b> {KEF}, {LIS} et {MAD} ne font pas payer le vol plus cher. Tu paies ton hôtel.', 'Compare toujours le prix total, hôtel et trajets compris. Et regarde si tu as besoin d’un visa : <a href="/escales/visa-de-transit">la liste par pays est ici</a>.'],
   'no': 'Et les autres compagnies ?', 'noP': ['Finnair avait une offre à {HEL}, mais sa page n’existe plus : nous ne la comptons donc pas. Pour Korean Air et les offres de Singapore Airlines, nous n’avons pas trouvé de page officielle à jour que nous avons pu lire.'],
   'q': [('Quelle compagnie offre l’hôtel pendant une escale ?', 'Turkish Airlines à Istanbul, Etihad à Abu Dhabi, Ethiopian Airlines à Addis-Abeba et Emirates à Dubaï, chacune avec ses conditions de durée, de tarif et de réservation.'), ('Un stopover rend-il le billet plus cher ?', 'Pas avec Icelandair, TAP et Iberia, qui annoncent un arrêt sans supplément de vol. Ailleurs, un arrêt de plus de 24 h peut changer le tarif.'), ('Peut-on ajouter un stopover après l’achat du billet ?', 'Cela dépend. Turkish Airlines se demande après l’achat, au moins 72 h avant le vol. Etihad accepte par téléphone, au moins 3 jours avant. Avec Icelandair et TAP, choisis l’option pendant la réservation.')]},
 'en': {'title': 'Free stopover programmes: 10 airline offers compared (2027)', 'desc': 'A free hotel, a free guided tour or a stop at no extra airfare: 10 stopover programmes compared, with the length, the conditions and how to book.',
   'h': ('Stopover programmes:', '10 free or nearly free offers'), 'lead': 'A stopover is a layover you make longer, from a few hours to several days. Some airlines give you a hotel or a tour, others let you stop without paying more for the flight.',
   'H': ('Airline', 'City', 'What you get', 'Length', 'Free tour', 'How to book', 'Flights'), 'list': 'All the offers', 'go': 'See flights',
   'note': 'Conditions read on the official websites on 19 December 2026. They can change: check them before you book. LayGo does not run these offers and earns nothing from them.',
   'ways': 'Which one should you pick?', 'p': ['<b>You have under 24 hours:</b> {IST} and {SIN} give you a guided tour. {ADD} and, under conditions, {DXB} give you a bed.', '<b>You want one or two free nights:</b> {AUH} is the most generous offer, then {IST}.', '<b>You want several days:</b> {KEF}, {LIS} and {MAD} do not charge more for the flight. You pay for your hotel.', 'Always compare the full cost, hotel and rides included. And see if you need a visa: <a href="/layovers/transit-visa">the list by country is here</a>.'],
   'no': 'What about the other airlines?', 'noP': ['Finnair used to have an offer in {HEL}, but its page is gone, so we do not count it. For Korean Air and the Singapore Airlines offers, we found no up-to-date official page that we could read.'],
   'q': [('Which airlines give you a free hotel on a layover?', 'Turkish Airlines in Istanbul, Etihad in Abu Dhabi, Ethiopian Airlines in Addis Ababa and Emirates in Dubai, each with its own rules on length, fare and booking.'), ('Does a stopover make the ticket more expensive?', 'Not with Icelandair, TAP and Iberia, which advertise a stop at no extra airfare. Elsewhere, a stop of more than 24 hours can change the fare.'), ('Can you add a stopover after buying the ticket?', 'It depends. With Turkish Airlines you ask after buying, at least 72 hours before the flight. Etihad takes requests by phone, at least 3 days ahead. With Icelandair and TAP, pick the option while you book.')]}}
def programmes(l, kit):
    x = SPX[l]; L = {c: link(H, l) for c, H in BY.items()}; f = lambda s: re.sub(r'\{([A-Z]{3})\}', lambda m: L[m[1]], s)
    rows = [row(f'{n} <small>({src(u)})</small>', L[c], *t[l == 'en'], f'<a href="{HOME[l]}?via={c}">{x["go"]}</a>') for n, c, u, *t in SP]
    body = sec(x['list'], table(x['H'], rows, 1) + f'<p class="note">{x["note"]}</p>').replace('wrap txt', 'wrap txt full') + sec(x['ways'], para(map(f, x['p']))) + sec(x['no'], para(map(f, x['noP'])))
    write(l, 'stop', x['title'], x['desc'], x['h'], x['lead'], body, x['q'], kit, [BY[q[1]] for q in SP])

# ---------- transit visas: short tourist stay, ordinary passport, official pages read on 19 December 2026. "?" = not confirmed on an official page ----------
# countries, source, then (EU, UK, US, Canada, airside) in each language
GOV = 'https://www.gov.uk/foreign-travel-advice/'
VI = [
 ('SCH', 'https://travel-europe.europa.eu/en/etias', ('Entrée libre, passeport ou carte d’identité', '90 jours sur 180', '90 jours sur 180', '90 jours sur 180', 'Rien pour ces passeports. Certaines autres nationalités ont besoin d’un visa de transit'), ('Free entry, passport or ID card', '90 days in 180', '90 days in 180', '90 days in 180', 'Nothing for these passports. Some other nationalities need a transit visa')),
 ('GB', 'https://www.gov.uk/eta', ('ETA, 20 £. Pas pour les Irlandais', 'Entrée libre', 'ETA, 20 £', 'ETA, 20 £', 'Pas d’ETA si tu ne passes pas la frontière'), ('ETA, £20. Not for Irish citizens', 'Free entry', 'ETA, £20', 'ETA, £20', 'No ETA if you do not go through the border')),
 ('US', 'https://www.cbp.gov/travel/international-visitors/esta/frequently-asked-questions-about-visa-waiver-program-vwp-and-electronic-system-travel', ('ESTA, 40,62 dollars, ou visa selon le pays', 'ESTA, 40,62 dollars', 'Entrée libre', 'En général ni visa ni ESTA', 'Pas de transit libre : ESTA ou visa même pour changer d’avion'), ('ESTA, $40.62, or a visa for some countries', 'ESTA, $40.62', 'Free entry', 'Generally no visa and no ESTA', 'No free transit: ESTA or visa even to change planes')),
 ('CA', 'https://www.canada.ca/en/immigration-refugees-citizenship/services/visit-canada/entry-requirements-country.html', ('eTA, 7 dollars canadiens', 'eTA, 7 dollars canadiens', 'Sans eTA ni visa', 'Entrée libre', 'eTA ou visa, même pour un transit court'), ('eTA, CA$7', 'eTA, CA$7', 'No eTA, no visa', 'Free entry', 'eTA or visa, even for a short transit')),
 ('TR', 'https://www.mfa.gov.tr/visa-information-for-foreigners.en.mfa', ('Sans visa, sauf passeport chypriote', 'Sans visa, 90 jours', 'Sans visa, 90 jours', 'Sans visa, 90 jours', '?'), ('No visa, except Cypriot passports', 'No visa, 90 days', 'No visa, 90 days', 'No visa, 90 days', '?')),
 ('AE', 'https://www.mofa.gov.ae/en/visa-exemptions-for-non-citizen', ('Passeport français : sans visa, 90 jours. Autres pays : à vérifier', 'Gratuit, 90 jours', 'Gratuit, 90 jours', 'Gratuit, 90 jours', 'Pas de visa si tu ne sors pas'), ('French passports: no visa, 90 days. Other countries: check', 'Free, 90 days', 'Free, 90 days', 'Free, 90 days', 'No visa if you do not go out')),
 ('QA', 'https://visitqatar.com/intl-en/plan-your-trip/visas', ('Passeport français : sans visa. Autres pays : à vérifier', 'Sans visa, 30 jours', '?', 'Sans visa', '24 h au plus en zone de transit'), ('French passports: no visa. Other countries: check', 'No visa, 30 days', '?', 'No visa', '24 hours at most in the transit area')),
 ('SG', 'https://www.ica.gov.sg/enter-transit-depart/entering-singapore/sg-arrival-card', ('Sans visa, carte SG Arrival gratuite', 'Sans visa, carte SG Arrival gratuite', 'Sans visa, carte SG Arrival gratuite', 'Sans visa, carte SG Arrival gratuite', 'Rien à demander'), ('No visa, free SG Arrival Card', 'No visa, free SG Arrival Card', 'No visa, free SG Arrival Card', 'No visa, free SG Arrival Card', 'Nothing to request')),
 ('JP', 'https://www.japan.travel/en/plan/visa-info/', ('Passeport français : sans visa, 90 jours. Autres pays : à vérifier', 'Sans visa', 'Sans visa, 90 jours', 'Sans visa, 90 jours', '?'), ('French passports: no visa, 90 days. Other countries: check', 'No visa', 'No visa, 90 days', 'No visa, 90 days', '?')),
 ('KR', 'https://www.k-eta.go.kr/portal/board/viewboarddetail.do?bbsSn=332884&locale=en&pageIndex=1&tmpltNm=notice', ('Sans visa. K-ETA pour les pays hors de la liste d’exemption, valable jusqu’à fin 2027', 'Sans visa ni K-ETA jusqu’à fin 2027', 'Sans K-ETA jusqu’à fin 2027', 'Sans visa ni K-ETA jusqu’à fin 2027', 'Pas de K-ETA'), ('No visa. K-ETA for countries outside the exemption list, which runs until the end of 2027', 'No visa, no K-ETA until the end of 2027', 'No K-ETA until the end of 2027', 'No visa, no K-ETA until the end of 2027', 'No K-ETA')),
 ('TH', 'https://tdac.immigration.go.th/manual/en/faq.html', ('Sans visa, 30 jours, carte TDAC en ligne', 'Sans visa, 30 jours, carte TDAC', 'Sans visa, 30 jours, carte TDAC', 'Sans visa, 30 jours, carte TDAC', 'Pas de carte TDAC'), ('No visa, 30 days, online TDAC card', 'No visa, 30 days, TDAC card', 'No visa, 30 days, TDAC card', 'No visa, 30 days, TDAC card', 'No TDAC card')),
 ('MY', GOV + 'malaysia/entry-requirements', ('Français et Allemands : sans visa, carte MDAC. Autres pays : à vérifier', 'Sans visa, carte MDAC', '?', 'Sans visa, carte MDAC', 'Pas de carte MDAC'), ('French and German: no visa, MDAC card. Other countries: check', 'No visa, MDAC card', '?', 'No visa, MDAC card', 'No MDAC card')),
 ('CN', 'https://en.nia.gov.cn/n147418/n147463/c183412/content.html', ('Sans visa, 30 jours, sauf Tchèques et Lituaniens : transit de 240 h', 'Sans visa, 30 jours', 'Transit de 240 h, avec un billet vers un autre pays', 'Sans visa, 30 jours', 'Pas de visa pendant 24 h'), ('No visa, 30 days, except Czech and Lithuanian passports: 240 hour transit', 'No visa, 30 days', '240 hour transit, with a ticket to another country', 'No visa, 30 days', 'No visa for 24 hours')),
 ('HK', 'https://www.immd.gov.hk/eng/services/visas/visit-transit/visit-visa-entry-permit.html', ('Sans visa, 90 jours', 'Sans visa, 180 jours', 'Sans visa, 90 jours', 'Sans visa, 90 jours', 'Rien à demander'), ('No visa, 90 days', 'No visa, 180 days', 'No visa, 90 days', 'No visa, 90 days', 'Nothing to request')),
 ('ET', 'https://www.evisa.gov.et/information/tourist', ('E-visa, 62 dollars, à demander avant', 'E-visa, 62 dollars', 'E-visa, 62 dollars', 'E-visa, 62 dollars', 'Pas de visa'), ('E-visa, $62, requested ahead', 'E-visa, $62', 'E-visa, $62', 'E-visa, $62', 'No visa')),
 ('MA', GOV + 'morocco/entry-requirements', ('Passeport français : 90 jours. Autres pays : à vérifier', 'Sans visa, 90 jours', '?', 'Sans visa, moins de 90 jours', '?'), ('French passports: 90 days. Other countries: check', 'No visa, 90 days', '?', 'No visa, under 90 days', '?')),
 ('EG', 'https://www.visa2egypt.gov.eg/eVisa/FAQ', ('Visa, 30 dollars, en ligne', 'Visa, 30 dollars, en ligne', 'Visa, 30 dollars, en ligne', 'Visa, 30 dollars, en ligne', '?'), ('Visa, $30, online', 'Visa, $30, online', 'Visa, $30, online', 'Visa, $30, online', '?')),
 ('IN', 'https://indianvisaonline.gov.in/evisa/tvoa.html', ('E-visa, au moins 4 jours avant', 'E-visa, au moins 4 jours avant', 'E-visa, au moins 4 jours avant', 'E-visa, au moins 4 jours avant', 'Pas de visa jusqu’à 24 h'), ('E-visa, at least 4 days ahead', 'E-visa, at least 4 days ahead', 'E-visa, at least 4 days ahead', 'E-visa, at least 4 days ahead', 'No visa for up to 24 hours'))]
SCHENGEN = 'FR PT ES IS FI NL DE CH DK AT IT GR PL BE SE NO LV CZ HU'.split()
VX = {
 'fr': {'title': 'Visa de transit : les règles par pays d’escale (2027)', 'desc': 'As-tu besoin d’un visa pour sortir de l’aéroport ? Les règles de {n} pays d’escale pour les passeports de l’UE, britannique, américain et canadien.',
   'h': ('Visa de transit :', 'peux-tu sortir de l’aéroport ?'), 'lead': 'Tout dépend de ton passeport, du pays et d’une seule question : passes-tu la frontière ? Voici la règle pour {n} zones d’escale et quatre passeports.',
   'H': ('Escale', 'Passeport de l’UE', 'Britannique', 'Américain', 'Canadien', 'Sans sortir de la zone de transit'), 'list': 'La règle pays par pays', 'sch': 'Espace Schengen', 'un': 'À vérifier', 'src': 'Page officielle',
   'air': 'Zone de transit ou sortie : la différence', 'airP': ['<b>Rester en zone de transit</b>, c’est changer d’avion sans passer le contrôle des passeports. Dans la plupart des pays, ces passeports n’ont alors rien à demander. Les États-Unis et le Canada font exception.', '<b>Sortir en ville</b>, c’est entrer dans le pays. La règle d’entrée normale s’applique, même pour trois heures.', 'Attention : tu peux devoir passer la frontière sans le vouloir. C’est le cas si tu as deux billets séparés, si tu dois reprendre ta valise ou si tu changes d’aéroport, par exemple de Heathrow à Gatwick.'],
   'pre': 'Avant de partir', 'preP': ['Vérifie la validité de ton passeport. Beaucoup de pays demandent 6 mois, la Turquie 150 jours après l’entrée.', 'Demande les autorisations en ligne seulement sur les sites officiels. D’autres sites vendent la même chose plus cher.', 'L’autorisation européenne ETIAS n’est pas encore en service, et aucune date n’est publiée.'],
   'note': 'Séjour touristique court, passeport ordinaire. Pages officielles lues le 19 décembre 2026. « À vérifier » veut dire que nous n’avons pas pu confirmer la règle sur une page officielle. Ce tableau est une aide et non un conseil juridique : les règles changent, et seuls le pays et ta compagnie décident. Vérifie toujours sur la page officielle et sur <a href="https://www.iata.org/en/travel-centre/" target="_blank" rel="noopener nofollow">le site de l’IATA ↗</a>.',
   'q': [('Faut-il un visa pour une escale si je ne sors pas de l’aéroport ?', 'Souvent non, si tu restes en zone de transit avec un seul billet. Mais les États-Unis et le Canada demandent une autorisation ou un visa même pour un transit, et certaines nationalités ont besoin d’un visa de transit dans l’espace Schengen.'), ('Ai-je besoin d’une ETA pour une escale à Londres ?', 'Oui si tu passes la frontière, même avec un passeport de l’UE, sauf irlandais. Non si tu restes en zone de transit.'), ('Que se passe-t-il avec deux billets séparés ?', 'Tu dois en général récupérer ta valise et te réenregistrer, donc passer la frontière. Il te faut alors le droit d’entrer dans le pays.')]},
 'en': {'title': 'Transit visas: the rules by layover country (2027)', 'desc': 'Do you need a visa to leave the airport on a layover? The rules in {n} layover countries and areas for EU, British, US and Canadian passports.',
   'h': ('Transit visas:', 'can you leave the airport?'), 'lead': 'It all depends on your passport, the country and one question: do you go through the border? Here is the rule for {n} layover areas and four passports.',
   'H': ('Layover', 'EU passport', 'British', 'US', 'Canadian', 'Staying in the transit area'), 'list': 'The rule, country by country', 'sch': 'Schengen area', 'un': 'To check', 'src': 'Official page',
   'air': 'Airside or landside: the difference', 'airP': ['<b>Staying airside</b> means changing planes without going through passport control. In most countries, these passports then have nothing to request. The United States and Canada are the exceptions.', '<b>Going landside</b>, into town, means entering the country. The normal entry rule applies, even for three hours.', 'Careful: you may have to cross the border without meaning to. That happens if you have two separate tickets, if you must collect your suitcase or if you change airports, for example from Heathrow to Gatwick.'],
   'pre': 'Before you fly', 'preP': ['Check how long your passport is valid. Many countries ask for 6 months, Türkiye for 150 days after you enter.', 'Only request online permits on the official sites. Other sites sell the same thing for more.', 'The European ETIAS permit is not running yet, and no date has been published.'],
   'note': 'Short tourist stay, ordinary passport. Official pages read on 19 December 2026. “To check” means we could not confirm the rule on an official page. This table is a help, not legal advice: rules change, and only the country and your airline decide. Always check the official page and <a href="https://www.iata.org/en/travel-centre/" target="_blank" rel="noopener nofollow">the IATA site ↗</a>.',
   'q': [('Do you need a visa for a layover if you do not leave the airport?', 'Often not, if you stay in the transit area on a single ticket. But the United States and Canada ask for a permit or a visa even in transit, and some nationalities need an airport transit visa in the Schengen area.'), ('Do I need an ETA for a layover in London?', 'Yes if you go through the border, even with an EU passport, except an Irish one. No if you stay in the transit area.'), ('What happens with two separate tickets?', 'You usually have to collect your suitcase and check in again, so you cross the border. You then need the right to enter the country.')]}}
def visas(l, kit):
    x = VX[l]; n = str(len(VI)); rows = []
    for c, u, *t in VI:
        H = [q for q in AP if (q['cc'] in SCHENGEN if c == 'SCH' else q['cc'] == c)]; land = re.sub(r"^(la |le |les |l’|the )", '', blog.LAND[c][l == 'en']) if c != 'SCH' else x['sch']
        hubs = ', '.join(link(q, l) for q in H[:60] if c != 'SCH' or q['c'] in ('CDG', 'LIS', 'MAD', 'AMS', 'FRA', 'HEL', 'KEF', 'FCO', 'ZRH'))
        rows.append(row(f'{land[0].upper() + land[1:]}<br><small>{hubs}<br><a href="{u}" target="_blank" rel="noopener">{x["src"]} ↗</a></small>', *[x['un'] if v == '?' else v for v in t[l == 'en']]))
    body = sec(x['list'], table(x['H'], rows, 1) + f'<p class="note">{x["note"]}</p>').replace('wrap txt', 'wrap txt full') + sec(x['air'], para(x['airP'])) + sec(x['pre'], para(x['preP']))
    write(l, 'visa', x['title'], x['desc'].replace('{n}', n), x['h'], x['lead'].replace('{n}', n), body, x['q'], kit)

# ---------- left luggage at the airport: official pages read on 19 December 2026 ----------
BG = [
 ('IST', 'https://www.istairport.com/en/services/discover/airport-facilities/left-luggage-offices-and-storage-lockers/?locale=en', ('Aux arrivées, en face de la sortie 13. Casiers aux départs, portes 1 et 6', '270 livres turques pour un bagage cabine, 550 pour une grande valise, par 24 h', '?'), ('Arrivals, opposite exit 13. Lockers in departures, gates 1 and 6', '270 Turkish lira for a cabin bag, 550 for a large suitcase, per 24 h', '?')),
 ('DOH', 'https://visitqatar.com/intl-en/plan-your-trip/hamad-international-airport', ('Pas de consigne pour les bagages à main', 'Aucun', 'Aucun'), ('No storage for hand luggage', 'None', 'None')),
 ('DXB', 'https://dubaiairports.ae/information/baggage', ('Aux arrivées. Terminal 1 : près de Boots. Terminal 3 : près de la sortie 1', '40 dirhams au terminal 1, 35 au terminal 3, valise normale, jusqu’à 12 h', '24 h sur 24'), ('Arrivals. Terminal 1: near Boots. Terminal 3: near exit 1', '40 dirhams at Terminal 1, 35 at Terminal 3, normal suitcase, up to 12 h', '24 hours')),
 ('AUH', 'https://www.zayedinternationalairport.ae/en/plan-and-prepare/at-the-airport/baggage-services', ('Aux arrivées', '35 dirhams pour 3 h, 55 pour 12 h, 75 pour 24 h, par bagage', '24 h sur 24'), ('Arrivals', '35 dirhams for 3 h, 55 for 12 h, 75 for 24 h, per bag', '24 hours')),
 ('KEF', 'https://luggagelockers.is/sizes-and-prices.html', ('Casiers juste à la sortie des arrivées', '2 490 couronnes le casier moyen, 4 990 le grand, par 24 h', '?'), ('Lockers just outside arrivals', '2,490 krónur for a medium locker, 4,990 for a large one, per 24 h', '?')),
 ('LIS', 'https://www.lisbonairport.pt/en/lis/services-shopping/essential-services/lockers', ('Casiers dehors, devant le terminal 1, niveau des départs', 'De 3,60 € à 14,40 € jusqu’à 3 h, selon la taille', '24 h sur 24'), ('Lockers outside Terminal 1, departures level', '€3.60 to €14.40 for up to 3 h, by size', '24 hours')),
 ('CDG', 'https://www.bagagesdumonde.com/en/left-storage/', ('Terminal 2, gare TGV, face à l’hôtel Sheraton', '?', 'De 7 h à 21 h'), ('Terminal 2, TGV station, opposite the Sheraton hotel', '?', '7 am to 9 pm')),
 ('LHR', 'https://www.heathrow.com/at-the-airport/airport-services/left-luggage', ('Comptoirs Excess Baggage à Heathrow', '10 £ jusqu’à 3 h, 15 £ jusqu’à 24 h, par bagage', '?'), ('Excess Baggage counters at Heathrow', '£10 for up to 3 h, £15 for up to 24 h, per bag', '?')),
 ('AMS', 'https://www.schiphol.nl/en/at-schiphol/services/luggage-storage/', ('Niveau -1, entre les arrivées 1 et 2. Casiers après la sécurité', '7 € le bagage cabine, 9,50 € la valise, par jour. Casier : 8,50 €', '24 h sur 24'), ('Level -1, between Arrivals 1 and 2. Lockers after security', '€7 for a cabin bag, €9.50 for a suitcase, per day. Locker: €8.50', '24 hours')),
 ('FRA', 'https://www.frankfurt-airport.com/en/locations/g/gepaeckaufbewahrung.html', ('Terminal 1, zone B, niveau 1. Terminal 3, zone J, niveau 2', '9 € jusqu’à 4 h, 12 € par 24 h, valise normale', 'Terminal 1 : 24 h sur 24. Terminal 3 : de 6 h 30 à 21 h 30'), ('Terminal 1, Area B, Level 1. Terminal 3, Area J, Level 2', '€9 for up to 4 h, €12 per 24 h, normal suitcase', 'Terminal 1: 24 hours. Terminal 3: 6.30 am to 9.30 pm')),
 ('SIN', 'https://www.changiairport.com/en/at-changi/facilities-and-services-directory/baggage-storage.html', ('Côté public : Jewel et terminaux 2, 3 et 4, niveau 1. Aussi en zone de transit', '11 dollars de Singapour jusqu’à 10 kg, 16 au-delà, par 24 h', '24 h sur 24'), ('Public side: Jewel and Terminals 2, 3 and 4, level 1. Also in the transit area', 'S$11 up to 10 kg, S$16 above, per 24 h', '24 hours')),
 ('HND', 'https://tokyo-haneda.com/en/service/facilities/baggage_checkroom.html', ('Haneda, terminal 3 : arrivées (2F) et départs (3F)', '800 yens sous 120 cm, 1 000 sous 200 cm, par 24 h', '24 h sur 24'), ('Haneda, Terminal 3: arrivals (2F) and departures (3F)', '800 yen under 120 cm, 1,000 under 200 cm, per 24 h', '24 hours'))]
blog.BAGS += [q[0] for q in BG]
BX = {
 'fr': {'title': 'Consigne à bagages pendant une escale : prix et adresses', 'desc': 'Où laisser ta valise pendant une escale : emplacement, prix et horaires des consignes de {n} aéroports, d’Istanbul à Singapour, avec les liens officiels.',
   'h': ('Consigne à bagages', 'pendant une escale'), 'lead': 'Visiter une ville avec une valise, c’est perdre la moitié du plaisir. Voici où la laisser dans {n} aéroports, et à quel prix.',
   'H': ('Aéroport', 'Où', 'Prix', 'Horaires'), 'list': 'Les consignes, aéroport par aéroport', 'un': 'À vérifier sur place',
   'note': 'Prix et horaires lus sur les pages officielles des aéroports ou de leurs consignes le 19 décembre 2026. Ils peuvent changer : ouvre le lien avant de partir. « À vérifier » veut dire que la page officielle ne le dit pas.',
   'ways': 'As-tu vraiment besoin d’une consigne ?', 'p': ['<b>Un seul billet :</b> ta valise en soute va souvent directement à ta destination. Demande-le à l’enregistrement et regarde l’étiquette : elle doit porter le code de ton arrivée finale. Tu sors alors avec un seul petit sac.', '<b>Deux billets séparés :</b> tu récupères ta valise à l’escale. Prévois la consigne dans ton budget et 15 à 20 minutes pour la déposer, autant pour la reprendre.', '<b>Seulement un bagage cabine :</b> un sac à dos te suit partout, une valise à roulettes non. Beaucoup de musées refusent les grands sacs.', 'Regarde où se trouve la consigne : certaines sont après la sécurité, et ne servent à rien si tu sors en ville avec ton sac.'],
   'town': 'Laisser ta valise en ville', 'townP': 'Si l’aéroport n’a pas de consigne, il y en a souvent près des gares. ',
   'q': [('Combien coûte une consigne à l’aéroport ?', 'Dans les aéroports de cette page, souvent entre 5 et 18 € par jour pour une valise, selon la taille et la durée.'), ('Peut-on laisser sa valise à l’aéroport de Doha ?', 'Non, l’aéroport Hamad n’a pas de consigne pour les bagages à main. Et avec une escale de moins de 24 h, Qatar Airways ne rend pas les valises mises en soute.'), ('Ma valise en soute suit-elle jusqu’au bout ?', 'Le plus souvent, avec un seul billet. Il y a des exceptions, par exemple aux États-Unis, où tu la récupères à la première arrivée. Demande toujours à l’enregistrement.')]},
 'en': {'title': 'Luggage storage on a layover: prices and places', 'desc': 'Where to leave your suitcase on a layover: place, price and opening hours of luggage storage at {n} airports, from Istanbul to Singapore, with official links.',
   'h': ('Luggage storage', 'on a layover'), 'lead': 'Seeing a city with a suitcase in tow takes half the fun away. Here is where to leave it at {n} airports, and for how much.',
   'H': ('Airport', 'Where', 'Price', 'Hours'), 'list': 'Luggage storage, airport by airport', 'un': 'Check on site',
   'note': 'Prices and hours read on the official pages of the airports or their storage companies on 19 December 2026. They can change: open the link before you go. “Check on site” means the official page does not say.',
   'ways': 'Do you really need storage?', 'p': ['<b>A single ticket:</b> your checked suitcase often goes straight to your destination. Ask at check-in and look at the tag: it must show the code of your final airport. You then go out with one small bag.', '<b>Two separate tickets:</b> you collect your suitcase at the layover. Put storage in your budget, and allow 15 to 20 minutes to drop it and the same to pick it up.', '<b>Only a cabin bag:</b> a backpack goes everywhere with you, a wheeled case does not. Many museums refuse large bags.', 'Look at where the storage is: some of it is after security, and no use if you go into town with your bag.'],
   'town': 'Leaving your suitcase in town', 'townP': 'If the airport has no storage, there is often some near the main stations. ',
   'q': [('How much does airport luggage storage cost?', 'At the airports on this page, often between €5 and €18 a day for a suitcase, depending on size and time.'), ('Can you leave your suitcase at Doha airport?', 'No, Hamad airport has no storage for hand luggage. And on a layover under 24 hours, Qatar Airways does not hand back checked suitcases.'), ('Does my checked suitcase go all the way?', 'Most of the time, with a single ticket. There are exceptions, such as the United States, where you collect it at the first airport. Always ask at check-in.')]}}
def luggage(l, kit):
    x = BX[l]; n = str(len(BG))
    rows = [row(f'{link(BY[c], l)} <small>{c}<br>({src(u)})</small>', *[x['un'] if v == '?' else v for v in t[l == 'en']]) for c, u, *t in BG]
    body = sec(x['list'], table(x['H'], rows, 1) + f'<p class="note">{x["note"]}</p>').replace('wrap txt', 'wrap txt full') + sec(x['ways'], para(x['p'])) + sec(x['town'], f'<p>{x["townP"]}</p>{blog.pt("bags", l)}')
    write(l, 'bags', x['title'], x['desc'].replace('{n}', n), x['h'], x['lead'].replace('{n}', n), body, x['q'], kit, [BY[q[0]] for q in BG])

def build(kit):
    for l in BASE: durations(l, kit); students(l, kit); programmes(l, kit); visas(l, kit); luggage(l, kit)
    return [dict(p) for p in GP.values()]

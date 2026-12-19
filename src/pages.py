"""Topic pages around the city guides, French in /escales/ and English in /layovers/: layover lengths, student cities,
stopover programmes, transit visas and left luggage. src/build.py runs this after blog.py.
Times, rides and meals come from the planner's data through blog.py, so they never differ from the guides."""
import json, os, re, statistics
import blog
from blog import AP, AX, BASE, HOME, NB, ORG, PUB, SITE, SPATH, X, at, crumbs, day, e, eur, hm, ld, name, over, places, rides, shell, span, town, url

BY = {H['c']: H for H in AP}
DUR = (6, 10, 12, 24)
GP = {h: {'fr': f'/escales/escale-{h}h', 'en': f'/layovers/{h}-hour-layover'} for h in DUR}
GP['student'] = {'fr': '/escales/meilleures-villes-escale-etudiants', 'en': '/layovers/best-layover-cities-students'}
guide = lambda c, l: json.load(open(os.path.join(PUB, 'guides', f'{c}.{l}.json'), encoding='utf-8'))
left = lambda H, h: h * 60 - over(H)
ride = lambda H: min(r[3] for r in rides(H, 'fr'))   # cheapest way into town, one way
def link(H, l): return f'<a href="{url(H, l)}">{e(name(H, l))}</a>'
def seen(H, l, mins, n):
    d = guide(H['c'], l); d['sights'] = [q for q in d['sights'] if not blog.must(q, H['c'])]   # nothing that needs a booking weeks ahead
    return ', '.join([q['x']['n'] for q in day(H, d, mins)[0] if q['k'] == 'see'][:n])
def table(head, rows): return f'<div class="tw"><table><thead><tr>{"".join(f"<th scope=col>{h}</th>" for h in head)}</tr></thead><tbody>{"".join(rows)}</tbody></table></div>'
def row(*c): return f'<tr><th scope="row">{c[0]}</th>{"".join(f"<td>{v}</td>" for v in c[1:])}</tr>'
def para(L): return ''.join(f'<p>{p}</p>' for p in L)
def sec(h, body, i=''): return f'<section class="wrap txt"{f" id={i}" if i else ""}><h2>{h}</h2>{body}</section>'
def faqs(l, Q): return sec({'fr': 'Vos questions', 'en': 'Your questions'}[l], ''.join(f'<details><summary>{e(q)}</summary><p>{e(a)}</p></details>' for q, a in Q)).replace('class="wrap txt"', 'class="wrap faq"')
PLAN = {'fr': ('Trouve ton vol avec une longue escale', 'Donne ton départ, ton arrivée et ta date. LayGo calcule ton vrai temps en ville pour chaque vol.', 'Trouver un vol'),
        'en': ('Find your flight with a long layover', 'Give your departure, your destination and your date. LayGo works out your real time in town for each flight.', 'Find a flight')}
def more(l, key):   # the other topic pages, as plain links
    return f'<p class="more">{" &nbsp; ".join(f"<a href={p[l]}>{NAV[k][l]}</a>" for k, p in GP.items() if k != key)}</p>'
def write(l, key, title, desc, h, lead, body, Q, kit, items=None):
    t, p, b = PLAN[l]; u = SITE + GP[key][l]
    body = f'''<div class="wrap top idx"><nav class="cr" aria-label="{X[l]['idx']}"><a href="{HOME[l]}">LayGo</a> / <a href="{BASE[l]}">{X[l]['idx']}</a></nav><h1><span>{h[0]}</span> <em>{h[1]}</em></h1><p class="lead">{lead}</p><p class="note">{X[l]['upd']()}</p></div>
{body}{faqs(l, Q) if Q else ''}
<section class="wrap"><div class="end"><h2>{t}</h2><p>{p}</p><a class="cta" href="{HOME[l]}">{b}</a></div></section>
<section class="wrap">{more(l, key)}</section>'''
    g = [{'@type': 'Article', '@id': u + '#article', 'headline': title, 'description': desc, 'image': SITE + '/brand/og.jpg', 'datePublished': blog.DATE, 'dateModified': blog.DATE, 'inLanguage': l, 'mainEntityOfPage': u, 'author': {'@id': SITE + '/#author'}, 'publisher': {'@id': SITE + '/#org'}}, ORG, blog.person(l),
         {'@type': 'BreadcrumbList', 'itemListElement': crumbs(l)['itemListElement'] + [{'@type': 'ListItem', 'position': 3, 'name': NAV[key][l], 'item': u}]}]
    if Q: g.append({'@type': 'FAQPage', '@id': u + '#faq', 'inLanguage': l, 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in Q]})
    if items: g.append({'@type': 'ItemList', 'numberOfItems': len(items), 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'name': name(H, l), 'url': SITE + url(H, l)} for i, H in enumerate(items)]})
    open(os.path.join(PUB, GP[key][l][1:] + '.html'), 'w', encoding='utf-8').write(shell(l, title, desc, GP[key], '/brand/og.jpg', 'LayGo', 'article', ld(g), body, '', kit))

NAV = {h: {'fr': f'Escale de {h} h', 'en': f'{h} hour layover'} for h in DUR}
NAV['student'] = {'fr': 'Meilleures villes pour étudiants', 'en': 'Best cities for students'}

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
  'H': ('City', 'Ride', 'In town', 'How to fill your time'), 'list': lambda h: f'Where to go on a {h} hour layover', 'ways': 'How to plan it',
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

def build(kit):
    for l in BASE: durations(l, kit); students(l, kit)
    return [dict(p) for p in GP.values()]

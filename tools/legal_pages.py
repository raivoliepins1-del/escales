"""Makes public/mentions-legales.html, public/privacy.html and public/support.html.
The publisher's details are in laygo/legal.json, outside this public repo. src/build.py runs this on every build.
Run alone: python3 tools/legal_pages.py [--details legal.json] [--out folder]
The app part of the privacy text is ios/AppStore/privacy.md, so the app and the site say the same thing.
Fill "phone" and "mediator" in legal.json and build again: they then show on the pages."""
import argparse, html, json, pathlib, re, sys
root = pathlib.Path(__file__).resolve().parent.parent
HOME = pathlib.Path.home() / 'Downloads/laygo'
a = argparse.ArgumentParser()
a.add_argument('--details', default=str(HOME / 'legal.json'))
a.add_argument('--app', default=str(HOME / 'ios/AppStore/privacy.md'))
a.add_argument('--out', default=str(root / 'public'))
o = a.parse_args()
D = json.loads(pathlib.Path(o.details).read_text(encoding='utf-8'))
assert all(D[k].strip() for k in ('name', 'person', 'address', 'siren', 'siret')) and re.fullmatch(r'[^@\s]+@[^@\s]+\.[a-z]{2,}', D['email']), 'give a real name, address, numbers and email'
DATE = ('17 December 2026', '17 décembre 2026')

MENTIONS = f"""# Mentions légales

**Éditeur.** [NOM LÉGAL], sous le nom commercial LayGo. Adresse : [ADRESSE OU BOÎTE POSTALE]. E-mail : [E-MAIL DE CONTACT].{' Téléphone : ' + D['phone'] + '.' if D.get('phone') else ''}

**Immatriculation.** SIREN {D['siren']}. SIRET {D['siret']}. TVA non applicable, art. 293 B du CGI.

**Directeur de la publication.** {D['person']}.

**Hébergeur.** Netlify, Inc., 101 2nd Street, San Francisco, CA 94105, États-Unis. Site : https://www.netlify.com. E-mail : support@netlify.com.

**Ce que fait LayGo.** LayGo compare des vols avec une longue escale et prépare ta visite. LayGo ne vend pas de billets d’avion : tu réserves chez nos partenaires (Kiwi.com, Viator, GetYourGuide et les services de la page https://laygo.fr/partenaires ), à leurs conditions. Nous pouvons toucher une commission si tu réserves par nos liens, et ton prix reste le même.

**Prix, horaires et règles d’entrée.** Ils sont donnés à titre indicatif et peuvent changer. Vérifie toujours le prix final chez le partenaire, et les règles de visa auprès des autorités du pays.
{chr(10) + '**Médiateur de la consommation.** ' + D['mediator'] + chr(10) if D.get('mediator') else ''}
**Photos et textes.** Les photos de villes viennent d’Unsplash, de Wikimedia Commons et de nos partenaires, avec leurs crédits dans les pages. Les guides s’appuient sur Wikivoyage et Wikipédia (licence CC BY-SA). Les cartes hors ligne de l’app utilisent les données © les contributeurs d’OpenStreetMap (licence ODbL : https://www.openstreetmap.org/copyright ). Les photos de la marque LayGo (étapes, affiches, page des droits) sont créées avec une IA. Les itinéraires et les réponses de l’assistant sont écrits par une IA et peuvent contenir des erreurs.

**Données personnelles.** Voir la politique de confidentialité : https://laygo.fr/privacy#fr
"""
NOTICE = f"""# Legal notice

**Publisher.** [LEGAL NAME], trading as LayGo. Address: [ADDRESS OR P.O. BOX]. Email: [CONTACT EMAIL].{' Phone: ' + D['phone'] + '.' if D.get('phone') else ''}

**Registration.** SIREN {D['siren']}. SIRET {D['siret']}. VAT not applicable, article 293 B of the French tax code.

**Publication director.** {D['person']}.

**Host.** Netlify, Inc., 101 2nd Street, San Francisco, CA 94105, USA. Website: https://www.netlify.com. Email: support@netlify.com.

**What LayGo does.** LayGo compares flights with a long layover and plans your visit. LayGo does not sell flight tickets: you book with our partners (Kiwi.com, Viator, GetYourGuide and the services on https://laygo.fr/partners ), on their terms. We may earn a commission if you book through our links, and your price stays the same.

**Prices, times and entry rules.** They are indicative and can change. Always check the final price with the partner, and visa rules with the country’s authorities.
{chr(10) + '**Consumer mediator.** ' + D['mediator'] + chr(10) if D.get('mediator') else ''}
**Photos and texts.** City photos come from Unsplash, Wikimedia Commons and our partners, credited on the pages. The guides build on Wikivoyage and Wikipedia (CC BY-SA licence). The app’s offline maps use data © OpenStreetMap contributors (ODbL licence: https://www.openstreetmap.org/copyright ). The LayGo brand photos (steps, posters, rights page) are made with AI. Itineraries and the assistant’s answers are written by AI and can contain mistakes.

**Personal data.** See the privacy policy: https://laygo.fr/privacy#en
"""

SITE_EN = f"""# LayGo website: privacy policy

Last updated: {DATE[0]}

This part is about the website laygo.fr. The iPhone app has its own part below. Responsible for your data: [LEGAL NAME], [ADDRESS OR P.O. BOX]. Contact: [CONTACT EMAIL].

**The short version.** The website has no account and no ads. Partner cookies are used only if you accept them.

**What stays in your browser.** Your language, last search, tastes, itineraries, your cookie choice, and copies of weather and photo links. You can clear them in your browser settings.

**When you search.** Your airports and date go to our server, which asks Kiwi.com for flights. Our server also asks Viator for activities in the layover city. We do not link your searches to you.

**The assistant and the itinerary.** What you write to the assistant goes through our server to Anthropic, a US company whose AI writes the answers. For an itinerary we send the city, times, tastes, pace and budget. We do not keep these conversations. Please do not write sensitive details such as a passport number.

**Our host.** The site is hosted by Netlify, a US company. Like any web host, it sees your IP address and the pages you ask for. We use this to run the site and to stop abuse (our legitimate interest).

**Other services that see your IP address.** Some content comes straight from others to your browser: airline logos (Travelpayouts), weather (Open‑Meteo), maps (Esri, Cloudflare) and activity photos (Viator and Tripadvisor).

**Partner cookies, with your consent.** If you accept, Travelpayouts and GetYourGuide use cookies to measure visits and pay us a commission if you book. If you refuse, they are not loaded and the site still works. We ask again after 6 months. You can change your mind at any time with “Manage cookies” at the bottom of the site.

**If you write to us.** We use your email address only to answer you.

**Outside the European Union.** Netlify and Anthropic are in the United States and may process data there.

**Your rights.** You can ask to see, correct or delete your data, or object to its use, by writing to [CONTACT EMAIL]. You can also complain to the French authority (CNIL): https://www.cnil.fr
"""
SITE_FR = f"""# Site LayGo : politique de confidentialité

Dernière mise à jour : {DATE[1]}

Cette partie concerne le site laygo.fr. L’app iPhone a sa propre partie plus bas. Responsable de tes données : [NOM LÉGAL], [ADRESSE OU BOÎTE POSTALE]. Contact : [E-MAIL DE CONTACT].

**En bref.** Le site n’a ni compte, ni publicité. Les cookies partenaires ne servent que si tu les acceptes.

**Ce qui reste dans ton navigateur.** Ta langue, ta dernière recherche, tes goûts, tes itinéraires, ton choix sur les cookies, et des copies de la météo et des liens de photos. Tu peux les effacer dans les réglages de ton navigateur.

**Quand tu cherches.** Tes aéroports et ta date vont à notre serveur, qui demande les vols à Kiwi.com. Notre serveur demande aussi à Viator des activités dans la ville d’escale. Nous ne relions pas tes recherches à toi.

**L’assistant et l’itinéraire.** Ce que tu écris à l’assistant passe par notre serveur jusqu’à Anthropic, une société américaine dont l’IA écrit les réponses. Pour un itinéraire, nous envoyons la ville, les horaires, les goûts, le rythme et le budget. Nous ne gardons pas ces conversations. N’écris pas de données sensibles, comme un numéro de passeport.

**Notre hébergeur.** Le site est hébergé par Netlify, une société américaine. Comme tout hébergeur, il voit ton adresse IP et les pages demandées. Cela sert à faire marcher le site et à empêcher les abus (notre intérêt légitime).

**Autres services qui voient ton adresse IP.** Certains contenus arrivent directement dans ton navigateur : logos des compagnies (Travelpayouts), météo (Open‑Meteo), cartes (Esri, Cloudflare) et photos d’activités (Viator et Tripadvisor).

**Cookies partenaires, avec ton accord.** Si tu acceptes, Travelpayouts et GetYourGuide utilisent des cookies pour mesurer les visites et nous verser une commission si tu réserves. Si tu refuses, ils ne sont pas chargés et le site marche quand même. Nous redemandons après 6 mois. Tu peux changer d’avis à tout moment avec « Gérer les cookies » en bas du site.

**Si tu nous écris.** Ton adresse e-mail sert seulement à te répondre.

**Hors de l’Union européenne.** Netlify et Anthropic sont aux États-Unis et peuvent y traiter des données.

**Tes droits.** Tu peux demander à voir, corriger ou effacer tes données, ou t’opposer à leur usage, en écrivant à [E-MAIL DE CONTACT]. Tu peux aussi saisir la CNIL : https://www.cnil.fr
"""

SUPPORT = """# LayGo support

Write to [CONTACT EMAIL]. Tell us your phone or browser and what happened.

**Change or cancel a flight.** You book with Kiwi.com, so they handle the ticket: https://www.kiwi.com/en/help

**Change or cancel an activity.** Contact the site where you booked it, Viator or GetYourGuide.

**Cancel LayGo Plus+.** On your iPhone, open Settings, tap your name, then Subscriptions, then LayGo. Deleting the app does not cancel it.

**Get a refund.** Apple handles payments and refunds: https://reportaproblem.apple.com

**My pass or subscription is missing.** In LayGo, open LayGo Plus+ and tap Restore. Use the Apple Account you paid with.

**No alerts.** On your iPhone, open Settings, Notifications, LayGo and allow them.

**Delete my account.** In LayGo, open the You tab and tap Delete my account.

LayGo is published by [LEGAL NAME], [ADDRESS OR P.O. BOX].

# Aide LayGo

Écris à [E-MAIL DE CONTACT]. Dis-nous ton téléphone ou ton navigateur et ce qui s’est passé.

**Changer ou annuler un vol.** Tu réserves chez Kiwi.com, qui gère le billet : https://www.kiwi.com/fr/help

**Changer ou annuler une activité.** Contacte le site où tu l’as réservée, Viator ou GetYourGuide.

**Annuler LayGo Plus+.** Sur ton iPhone, ouvre Réglages, touche ton nom, puis Abonnements, puis LayGo. Supprimer l’app ne l’annule pas.

**Être remboursé.** Apple gère les paiements et les remboursements : https://reportaproblem.apple.com

**Mon pass ou mon abonnement a disparu.** Dans LayGo, ouvre LayGo Plus+ et touche Restaurer. Utilise le compte Apple avec lequel tu as payé.

**Pas d’alertes.** Sur ton iPhone, ouvre Réglages, Notifications, LayGo et autorise-les.

**Supprimer mon compte.** Dans LayGo, ouvre l’onglet Toi et touche Supprimer mon compte.

LayGo est édité par [NOM LÉGAL], [ADRESSE OU BOÎTE POSTALE].
"""

def fill(t):
    t = html.escape(t, quote=False); name, addr = html.escape(D['name']), html.escape(D['address'])
    for k, v in {'[LEGAL NAME]': name, '[NOM LÉGAL]': name, '[ADDRESS OR P.O. BOX]': addr, '[ADRESSE OU BOÎTE POSTALE]': addr, '[CONTACT EMAIL]': D['email'], '[E-MAIL DE CONTACT]': D['email']}.items(): t = t.replace(k, v)
    assert not re.search(r'\[[A-ZÉÎ .’-]{4,}\]', t), 'a placeholder is left'
    t = re.sub(r'(https://[^\s<]*[^\s<.,])', r'<a href="\1">\1</a>', t)
    t = re.sub(r'([\w.+-]+@[\w-]+\.[a-z]{2,})', r'<a href="mailto:\1">\1</a>', t)
    return re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', t)

LOGO = '<svg viewBox="55 47 247.2 65" role="img" aria-label="LayGo"><path d="' + ''.join(json.loads((root / 'src/logo.json').read_text())) + '"/></svg>'
FACES = ''.join(f'@font-face{{font-family:"NV Anthem Grotesk";src:url(/brand/anthem-{n}.woff2) format("woff2");font-weight:{w};font-display:swap}}' for n, w in (('regular', 400), ('bold', 700), ('black', 900)))
NAMES = {'en': (('mentions-legales', 'Legal notice'), ('privacy', 'Privacy'), ('support', 'Help')), 'fr': (('mentions-legales', 'Mentions légales'), ('privacy', 'Confidentialité'), ('support', 'Aide'))}

def page(parts, title, here):
    def part(l, t):
        other, word = ('fr', 'Français') if l == 'en' else ('en', 'English')
        nav = ''.join(f'<a href="/{n}#{l}"{" aria-current=page" if n == here else ""}>{w}</a>' for n, w in NAMES[l])
        body = ''.join(f'<h1>{fill(b[2:])}</h1>' if b.startswith('# ') else f'<p>{fill(b)}</p>' for b in re.split(r'\n\s*\n', t.strip()))
        return f'<section lang="{l}" id="{l}"><nav>{nav}<a href="#{other}" lang="{other}">{word}</a></nav>{body}</section>'
    return f"""<!doctype html><html lang="{parts[0][0]}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>{title}</title><link rel="icon" type="image/svg+xml" href="/favicon.svg"><style>
{FACES}:root{{color-scheme:light dark}}*{{box-sizing:border-box}}body{{margin:0;font:17px/1.6 "NV Anthem Grotesk",system-ui,sans-serif;background:#fff;color:#000}}main{{max-width:720px;margin:auto;padding:28px 22px 80px}}h1{{font-size:clamp(28px,6vw,40px);line-height:1.08;letter-spacing:-.025em;font-weight:900;margin:34px 0 22px}}a{{color:inherit;overflow-wrap:anywhere}}section+section{{margin-top:64px;padding-top:24px;border-top:1px solid #8886}}.home{{display:inline-block;padding:8px 0}}.home svg{{display:block;width:120px;fill:currentColor}}nav{{display:flex;flex-wrap:wrap;gap:4px 20px;font-size:15px;margin-top:14px}}nav a{{padding:8px 0}}nav a[aria-current]{{font-weight:700;text-decoration:none}}
@media(prefers-color-scheme:dark){{body{{background:#0b0b0c;color:#f4f4f4}}}}</style></head><body><main><a class="home" href="/">{LOGO}</a>{''.join(part(l, t) for l, t in parts)}</main></body></html>"""

split = lambda md: re.split(r'\n(?=# )', md.strip())
app_en, app_fr = split(pathlib.Path(o.app).read_text(encoding='utf-8'))
sup_en, sup_fr = split(SUPPORT)
out = pathlib.Path(o.out); out.mkdir(parents=True, exist_ok=True)
for n, parts, t in (('mentions-legales', [('fr', MENTIONS), ('en', NOTICE)], 'Mentions légales · LayGo'),
                    ('privacy', [('en', SITE_EN + '\n' + app_en), ('fr', SITE_FR + '\n' + app_fr)], 'LayGo privacy policy'),
                    ('support', [('en', sup_en), ('fr', sup_fr)], 'LayGo support')):
    (out / f'{n}.html').write_text(page(parts, t, n), encoding='utf-8')
print('built mentions-legales, privacy and support')
for k, w in (('phone', 'phone number'), ('mediator', 'consumer mediator')):
    if not D.get(k): print(f'note: no {w} in legal.json yet')

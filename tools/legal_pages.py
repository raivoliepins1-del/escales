"""Makes public/mentions-legales.html, conditions.html, privacy.html and support.html.
The terms carry no address, so only they can be indexed; the others show the publisher's address and stay noindex.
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
DATE = ('21 December 2026', '21 décembre 2026')

MENTIONS = f"""# Mentions légales

**Éditeur.** [NOM LÉGAL], sous le nom commercial LayGo. Adresse : [ADRESSE OU BOÎTE POSTALE]. E-mail : [E-MAIL DE CONTACT].{' Téléphone : ' + D['phone'] + '.' if D.get('phone') else ''}

**Immatriculation.** SIREN {D['siren']}. SIRET {D['siret']}. TVA non applicable, art. 293 B du CGI.

**Directeur de la publication.** {D['person']}.

**Hébergeur.** Netlify, Inc., 101 2nd Street, San Francisco, CA 94105, États-Unis. Site : https://www.netlify.com. E-mail : support@netlify.com.

**Ce que fait LayGo.** LayGo compare des vols avec une longue escale et prépare ta visite. LayGo ne vend pas de billets d’avion : tu réserves chez nos partenaires (Kiwi.com, Viator, GetYourGuide et les services de la page https://laygo.fr/partenaires ), à leurs conditions. Nous pouvons toucher une commission si tu réserves par nos liens, et ton prix reste le même.

**Prix, horaires et règles d’entrée.** Ils sont donnés à titre indicatif et peuvent changer. Vérifie toujours le prix final chez le partenaire, et les règles de visa auprès des autorités du pays.
{chr(10) + '**Médiateur de la consommation.** ' + D['mediator'] + chr(10) if D.get('mediator') else ''}
**Photos et textes.** Les photos de villes viennent d’Unsplash, de Wikimedia Commons et de nos partenaires, avec leurs crédits dans les pages. Les guides s’appuient sur Wikivoyage et Wikipédia (licence CC BY-SA). Les cartes hors ligne de l’app utilisent les données © les contributeurs d’OpenStreetMap (licence ODbL : https://www.openstreetmap.org/copyright ). Les photos de la marque LayGo (étapes, affiches, page des droits) sont créées avec une IA. Les itinéraires et les réponses de l’assistant sont écrits par une IA et peuvent contenir des erreurs.

**Conditions d’utilisation.** https://laygo.fr/conditions#fr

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

**Terms of use.** https://laygo.fr/conditions#en

**Personal data.** See the privacy policy: https://laygo.fr/privacy#en
"""

SITE_EN = f"""# LayGo website: privacy policy

Last updated: {DATE[0]}

This part is about the website laygo.fr. The iPhone app has its own part below. Responsible for your data: [LEGAL NAME], [ADDRESS OR P.O. BOX]. Contact: [CONTACT EMAIL].

**The short version.** The website has no account and no ads. On our site, partner cookies are used only if you accept them.

**What stays in your browser.** Your language, last search, tastes, itineraries, your cookie choice, and copies of weather and photo links. You can clear them in your browser settings.

**When you search.** Your airports and date go to our server, which asks Kiwi.com for flights. Our server also asks Viator for activities in the layover city. We do not link your searches to you.

**The assistant and the itinerary.** What you write to the assistant goes through our server to Anthropic, a US company whose AI writes the answers. For an itinerary we send the city, times, tastes, pace and budget. We do not keep these conversations. Please do not write sensitive details such as a passport number.

**Our host and abuse limits.** The site is hosted by Netlify, a US company. Like any web host, it sees your IP address and the pages you ask for. To stop abuse, we count requests per visitor. For the daily count we keep a scrambled code made from your IP address, not the address itself.

**Images and weather.** Airline logos, activity photos and the weather come through our server, so those services do not get your IP address from us.

**Maps.** When a map opens, it loads from Esri, and the map tool from Cloudflare. These two services then see your IP address.

**Partner cookies, with your consent.** If you accept, Travelpayouts and GetYourGuide use cookies to measure visits and pay us a commission if you book. If you refuse, they are not loaded and the site still works. We ask again after 6 months. You can change your mind at any time with “Manage cookies” at the bottom of the site.

**When you click a partner link.** Whatever your cookie choice, a link marked “Partner link” or a flight booking button takes you to the partner’s site through Travelpayouts, which counts the click so that we can earn a commission. Travelpayouts then sees your IP address and that you come from laygo.fr, and Travelpayouts and the partner may set cookies on their own sites. These links set no cookie on laygo.fr, and nothing is sent to Travelpayouts by them until you click. Viator and GetYourGuide links go straight to those sites. For flights, the link only holds the airports and dates of the trip.

**If you write to us.** We use your email address only to answer you.

**Why we may use your data (legal basis).** Your consent: partner cookies and scripts. Our legitimate interest: running the site, keeping it secure and limiting abuse. The service you ask for (contract): your searches, your itinerary, the assistant, and in the app your account and LayGo Plus. Your request or our legitimate interest: answering your messages.

**How long data is kept.** Flight results: 15 minutes on our server. Activities: 12 hours, then up to a day while they refresh. Weather: 2 hours for a forecast, 30 days for past years. None of these copies says who searched. Daily request counters: deleted the following night. Conversations with the assistant: not kept by us; our logs hold only their length and technical errors. Server logs: kept by Netlify for the limited time set in its own rules. Cookie choice: 6 months, on your device. App account (email and language): until you delete the account. Emails you send us: the time needed to deal with your request.

**Outside the European Union.** Netlify, Anthropic, Cloudflare and Esri are US companies and may process data in the United States. Such transfers rely on the EU‑US Data Privacy Framework when the company is certified, or on the European Commission’s standard contractual clauses. You can check who is certified here: https://www.dataprivacyframework.gov/list

**Your rights.** You can ask to see, correct or delete your data, limit or object to its use, receive a copy you can take elsewhere, or withdraw your consent at any time, by writing to [CONTACT EMAIL]. You can also complain to the French authority (CNIL): https://www.cnil.fr
"""
SITE_FR = f"""# Site LayGo : politique de confidentialité

Dernière mise à jour : {DATE[1]}

Cette partie concerne le site laygo.fr. L’app iPhone a sa propre partie plus bas. Responsable de tes données : [NOM LÉGAL], [ADRESSE OU BOÎTE POSTALE]. Contact : [E-MAIL DE CONTACT].

**En bref.** Le site n’a ni compte, ni publicité. Sur notre site, les cookies partenaires ne servent que si tu les acceptes.

**Ce qui reste dans ton navigateur.** Ta langue, ta dernière recherche, tes goûts, tes itinéraires, ton choix sur les cookies, et des copies de la météo et des liens de photos. Tu peux les effacer dans les réglages de ton navigateur.

**Quand tu cherches.** Tes aéroports et ta date vont à notre serveur, qui demande les vols à Kiwi.com. Notre serveur demande aussi à Viator des activités dans la ville d’escale. Nous ne relions pas tes recherches à toi.

**L’assistant et l’itinéraire.** Ce que tu écris à l’assistant passe par notre serveur jusqu’à Anthropic, une société américaine dont l’IA écrit les réponses. Pour un itinéraire, nous envoyons la ville, les horaires, les goûts, le rythme et le budget. Nous ne gardons pas ces conversations. N’écris pas de données sensibles, comme un numéro de passeport.

**Notre hébergeur et les limites contre les abus.** Le site est hébergé par Netlify, une société américaine. Comme tout hébergeur, il voit ton adresse IP et les pages demandées. Pour empêcher les abus, nous comptons les demandes par visiteur. Pour le compte de la journée, nous gardons un code brouillé tiré de ton adresse IP, pas l’adresse elle-même.

**Images et météo.** Les logos des compagnies, les photos d’activités et la météo passent par notre serveur : ces services ne reçoivent donc pas ton adresse IP de notre part.

**Cartes.** Quand une carte s’ouvre, elle est chargée depuis Esri, et l’outil de carte depuis Cloudflare. Ces deux services voient alors ton adresse IP.

**Cookies partenaires, avec ton accord.** Si tu acceptes, Travelpayouts et GetYourGuide utilisent des cookies pour mesurer les visites et nous verser une commission si tu réserves. Si tu refuses, ils ne sont pas chargés et le site marche quand même. Nous redemandons après 6 mois. Tu peux changer d’avis à tout moment avec « Gérer les cookies » en bas du site.

**Quand tu cliques sur un lien partenaire.** Quel que soit ton choix sur les cookies, un lien marqué « Lien partenaire » ou un bouton de réservation de vol t’amène chez le partenaire en passant par Travelpayouts, qui compte le clic pour que nous puissions toucher une commission. Travelpayouts voit alors ton adresse IP et le fait que tu viens de laygo.fr, et Travelpayouts et le partenaire peuvent déposer des cookies sur leurs propres sites. Ces liens ne déposent aucun cookie sur laygo.fr, et ils n’envoient rien à Travelpayouts tant que tu ne cliques pas. Les liens Viator et GetYourGuide vont directement sur ces sites. Pour les vols, le lien contient seulement les aéroports et les dates du trajet.

**Si tu nous écris.** Ton adresse e-mail sert seulement à te répondre.

**Pourquoi nous pouvons utiliser tes données (base légale).** Ton consentement : cookies et scripts partenaires. Notre intérêt légitime : faire marcher le site, le protéger et limiter les abus. Le service que tu demandes (contrat) : tes recherches, ton itinéraire, l’assistant et, dans l’app, ton compte et LayGo Plus. Ta demande ou notre intérêt légitime : répondre à tes messages.

**Combien de temps les données sont gardées.** Résultats de vols : 15 minutes sur notre serveur. Activités : 12 heures, puis jusqu’à un jour le temps de les mettre à jour. Météo : 2 heures pour une prévision, 30 jours pour les années passées. Aucune de ces copies ne dit qui a cherché. Compteurs de demandes du jour : effacés la nuit suivante. Conversations avec l’assistant : nous ne les gardons pas, nos journaux contiennent seulement leur longueur et les erreurs techniques. Journaux du serveur : gardés par Netlify pendant la durée limitée prévue par ses propres règles. Choix sur les cookies : 6 mois, sur ton appareil. Compte de l’app (e-mail et langue) : jusqu’à ce que tu supprimes ton compte. E-mails que tu nous envoies : le temps nécessaire pour traiter ta demande.

**Hors de l’Union européenne.** Netlify, Anthropic, Cloudflare et Esri sont des sociétés américaines et peuvent traiter des données aux États-Unis. Ces transferts reposent sur le cadre de protection des données UE‑États-Unis (Data Privacy Framework) quand la société est certifiée, ou sur les clauses contractuelles types de la Commission européenne. Tu peux vérifier qui est certifié ici : https://www.dataprivacyframework.gov/list

**Tes droits.** Tu peux demander à voir, corriger ou effacer tes données, limiter leur usage ou t’y opposer, recevoir une copie réutilisable, ou retirer ton accord à tout moment, en écrivant à [E-MAIL DE CONTACT]. Tu peux aussi saisir la CNIL : https://www.cnil.fr
"""

TERMS_FR = f"""# Conditions d’utilisation

Dernière mise à jour : {DATE[1]}

Ces conditions s’appliquent au site laygo.fr et à l’app LayGo. L’éditeur est indiqué dans les mentions légales : https://laygo.fr/mentions-legales . En utilisant LayGo, tu acceptes ces conditions.

**Ce qu’est LayGo.** LayGo t’informe et te donne des liens : vols avec une longue escale, temps en ville, guides et idées de visite. LayGo ne vend pas de billets, n’est pas une agence de voyages et ne fait pas de réservation à ta place. Chercher sur le site est gratuit.

**Qui vend.** Quand tu réserves, tu achètes chez le partenaire (Kiwi.com, Viator, GetYourGuide ou un autre service), à ses prix et à ses conditions. C’est lui qui gère ton paiement, les changements, les annulations et les remboursements.

**D’où viennent les résultats, et dans quel ordre.** Les vols viennent de Kiwi.com seulement, pas de tout le marché. Par défaut, ils sont rangés du moins cher au plus cher, une ligne par ville. Avec « Meilleure escale », l’ordre tient compte des heures de jour en ville, de l’heure d’arrivée en ville (après 7 h), du temps sur place, du trajet en plus, de la valise en soute incluse et des goûts que tu as choisis.

**Comment LayGo gagne de l’argent.** LayGo peut toucher une commission quand tu réserves par un lien partenaire. Ton prix reste le même et l’ordre des résultats ne change pas.

**Prix, horaires et règles d’entrée.** Ils peuvent changer à tout moment et contenir des erreurs. Les prix du calendrier, des trajets et des repas sont des estimations. Seul compte le prix affiché par le partenaire au moment de payer. Les règles d’entrée sont données pour un passeport de l’Union européenne.

**Ce qui dépend de toi.** Vérifie tes visas, ton passeport, tes bagages et les horaires avant de partir. Pendant l’escale, garde assez de marge et reviens à temps : c’est toi qui décides de sortir de l’aéroport. Avec deux billets séparés, ta correspondance n’est pas protégée.

**Textes écrits par une IA.** Les itinéraires sur mesure et les réponses de l’assistant sont écrits par une IA. Ils peuvent se tromper sur un horaire, un prix ou un lieu. Vérifie ce qui est important.

**LayGo Plus.** Les achats dans l’app sont gérés par Apple, selon ses conditions : paiement, renouvellement, annulation et remboursement. Conditions d’Apple : https://www.apple.com/legal/internet-services/itunes/fr/terms.html

**Bon usage.** N’utilise pas LayGo pour copier les données en masse, gêner le service ou enfreindre la loi. Nous limitons le nombre de demandes par visiteur.

**Notre responsabilité.** Nous faisons de notre mieux pour donner des informations justes et garder le site ouvert, sans pouvoir promettre qu’il n’y aura jamais d’erreur ou d’arrêt. Nous ne répondons pas des services vendus par les partenaires, ni d’un vol manqué ou d’un refus d’entrée dû à une information que tu devais vérifier. Rien ici ne retire les droits que la loi te donne en tant que consommateur, ni notre responsabilité quand la loi interdit de la limiter, par exemple en cas de faute lourde ou de dommage corporel.

**Contenus.** La marque et le site LayGo sont protégés. Les textes adaptés de Wikivoyage et de Wikipédia restent sous licence CC BY-SA, et chaque photo garde la licence indiquée.

**Changements.** Nous pouvons mettre ces conditions à jour. La date en haut indique la dernière version. Pour un achat déjà fait, la version du jour de l’achat s’applique.

**Droit applicable.** Le droit français s’applique. Si tu vis dans un autre pays de l’Union européenne, tu gardes la protection des règles impératives de ton pays et tu peux saisir ses tribunaux.

**Une question ?** Écris à [E-MAIL DE CONTACT].
"""
TERMS_EN = f"""# Terms of use

Last updated: {DATE[0]}

These terms cover the website laygo.fr and the LayGo app. The publisher is named in the legal notice: https://laygo.fr/mentions-legales#en . By using LayGo, you accept these terms.

**What LayGo is.** LayGo gives you information and links: flights with a long layover, time in town, guides and ideas for your visit. LayGo does not sell tickets, is not a travel agency and does not book for you. Searching on the site is free.

**Who sells.** When you book, you buy from the partner (Kiwi.com, Viator, GetYourGuide or another service), at its prices and on its terms. The partner handles your payment, changes, cancellations and refunds.

**Where results come from, and their order.** Flights come from Kiwi.com only, not from the whole market. By default they run from cheapest to dearest, one line per city. With “Best layover”, the order weighs daylight hours in town, the time you reach town (after 07:00), the time you have there, the extra travel time, an included checked bag and the tastes you picked.

**How LayGo earns money.** LayGo may earn a commission when you book through a partner link. Your price stays the same and the order of the results does not change.

**Prices, times and entry rules.** They can change at any time and may contain mistakes. Calendar, transfer and meal prices are estimates. Only the price the partner shows when you pay counts. Entry rules are given for a European Union passport.

**What is up to you.** Check your visas, passport, bags and times before you go. During the layover, keep enough margin and be back in time: leaving the airport is your decision. With two separate tickets, your connection is not protected.

**Text written by AI.** Custom itineraries and the assistant’s answers are written by AI. They can get a time, a price or a place wrong. Check what matters.

**LayGo Plus.** Purchases in the app are handled by Apple on its terms: payment, renewal, cancellation and refunds. Apple’s terms: https://www.apple.com/legal/internet-services/itunes/

**Fair use.** Do not use LayGo to copy data in bulk, disrupt the service or break the law. We limit the number of requests per visitor.

**Our liability.** We do our best to give correct information and keep the site running, but cannot promise there will never be a mistake or an outage. We are not liable for services sold by partners, or for a missed flight or refused entry caused by information you had to check. Nothing here removes the rights the law gives you as a consumer, or our liability where the law does not allow it to be limited, for example for gross negligence or personal injury.

**Content.** The LayGo brand and site are protected. Text adapted from Wikivoyage and Wikipedia stays under the CC BY-SA licence, and each photo keeps the licence shown with it.

**Changes.** We may update these terms. The date at the top shows the latest version. For a purchase already made, the version of that day applies.

**Governing law.** French law applies. If you live in another European Union country, you keep the protection of your country’s mandatory rules and can go to its courts.

**A question?** Write to [CONTACT EMAIL].
"""

SUPPORT = """# LayGo support

Write to [CONTACT EMAIL]. Tell us your phone or browser and what happened.

**What does LayGo do?** We find flights with a long layover and plan your hours in the city. You book on Kiwi.com.

**How do you count my hours in the city?** We take the time between your two flights. We remove the time to leave the airport, the train there and back, and a margin before your next flight. What is left is your time in the city. Example: 16 hours in Shanghai become 12 hours in town.

**Do I need a visa to leave the airport?** It depends on your passport and the country. Each city shows it for EU, UK, US, Canadian and Australian passports. Always check the official page before you book.

**What happens to my bags?** With one ticket, your big bag usually goes straight to your last stop. Ask at check in. With separate tickets, you collect it and check it in again.

**What if my first flight is late?** With one ticket, the airline must rebook you if it makes you miss the second flight. With separate tickets, you are not protected.

**What if I come back late from the city?** That one is on you. Leave the centre at the time we show, it already includes a margin.

**Is it always cheaper?** No. Often, not always. Each result shows the difference with the direct flight.

**Change or cancel a flight.** You book with Kiwi.com, so they handle the ticket: https://www.kiwi.com/en/help

**Change or cancel an activity.** Contact the site where you booked it, Viator or GetYourGuide.

**Cancel LayGo Plus.** On your iPhone, open Settings, tap your name, then Subscriptions, then LayGo. Deleting the app does not cancel it.

**Get a refund.** Apple handles payments and refunds: https://reportaproblem.apple.com

**My pass or subscription is missing.** In LayGo, open LayGo Plus and tap Restore. Use the Apple Account you paid with.

**No alerts.** Alerts come with LayGo Plus. If you have it, open Settings, Notifications, LayGo on your iPhone and allow them.

**Delete my account.** In LayGo, open the You tab and tap Delete my account.

LayGo is published by [LEGAL NAME], [ADDRESS OR P.O. BOX].

# Aide LayGo

Écris à [E-MAIL DE CONTACT]. Dis-nous ton téléphone ou ton navigateur et ce qui s’est passé.

**Que fait LayGo ?** On trouve des vols avec une longue escale et on prépare tes heures en ville. Tu réserves sur Kiwi.com.

**Comment comptez‑vous mes heures en ville ?** On prend le temps entre tes deux vols. On enlève la sortie de l’aéroport, le train aller et retour, et une marge avant ton prochain vol. Le reste, c’est ton temps en ville. Exemple : 16 h à Shanghai deviennent 12 h en ville.

**Ai‑je besoin d’un visa pour sortir ?** Ça dépend de ton passeport et du pays. Chaque ville l’indique pour les passeports de l’UE, du Royaume‑Uni, des États‑Unis, du Canada et de l’Australie. Vérifie toujours la page officielle avant de réserver.

**Que deviennent mes bagages ?** Avec un seul billet, ta valise va en général directement à ta dernière étape. Demande à l’enregistrement. Avec des billets séparés, tu la récupères et tu l’enregistres de nouveau.

**Et si mon premier vol a du retard ?** Avec un seul billet, la compagnie doit te replacer si elle te fait rater le deuxième vol. Avec des billets séparés, tu n’es pas protégé.

**Et si je reviens en retard de la ville ?** Là, c’est pour toi. Quitte le centre à l’heure indiquée, elle comprend déjà une marge.

**C’est toujours moins cher ?** Non. Souvent, pas toujours. Chaque résultat montre l’écart avec le vol direct.

**Changer ou annuler un vol.** Tu réserves chez Kiwi.com, qui gère le billet : https://www.kiwi.com/fr/help

**Changer ou annuler une activité.** Contacte le site où tu l’as réservée, Viator ou GetYourGuide.

**Annuler LayGo Plus.** Sur ton iPhone, ouvre Réglages, touche ton nom, puis Abonnements, puis LayGo. Supprimer l’app ne l’annule pas.

**Être remboursé.** Apple gère les paiements et les remboursements : https://reportaproblem.apple.com

**Mon pass ou mon abonnement a disparu.** Dans LayGo, ouvre LayGo Plus et touche Restaurer. Utilise le compte Apple avec lequel tu as payé.

**Pas d’alertes.** Les alertes font partie de LayGo Plus. Si tu l’as, ouvre Réglages, Notifications, LayGo sur ton iPhone et autorise-les.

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
NAMES = {'en': (('mentions-legales', 'Legal notice'), ('conditions', 'Terms of use'), ('privacy', 'Privacy'), ('support', 'Help')), 'fr': (('mentions-legales', 'Mentions légales'), ('conditions', 'Conditions d’utilisation'), ('privacy', 'Confidentialité'), ('support', 'Aide'))}

EN_TITLES = dict(NAMES['en'])

def page(parts, title, here):
    def part(l, t):
        other, word = ('fr', 'Français') if l == 'en' else ('en', 'English')
        nav = ''.join(f'<a href="/{n}#{l}"{" aria-current=page" if n == here else ""}>{w}</a>' for n, w in NAMES[l])
        body = ''.join(f'<h1>{fill(b[2:])}</h1>' if b.startswith('# ') else f'<p>{fill(b)}</p>' for b in re.split(r'\n\s*\n', t.strip()))
        return f'<section lang="{l}" id="{l}"><nav>{nav}<a href="#{other}" lang="{other}">{word}</a></nav>{body}</section>'
    return f"""<!doctype html><html lang="{parts[0][0]}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">{'' if here == 'conditions' else '<meta name="robots" content="noindex">'}<title>{title}</title><link rel="icon" type="image/svg+xml" href="/favicon.svg"><style>
{FACES}:root{{color-scheme:light dark}}*{{box-sizing:border-box}}body{{margin:0;font:17px/1.6 "NV Anthem Grotesk",system-ui,sans-serif;background:#fff;color:#000}}main{{max-width:720px;margin:auto;padding:28px 22px 80px}}h1{{font-size:clamp(28px,6vw,40px);line-height:1.08;letter-spacing:-.025em;font-weight:900;margin:34px 0 22px}}a{{color:inherit;overflow-wrap:anywhere}}main{{display:flex;flex-direction:column;align-items:flex-start}}main section{{width:100%}}main:has(section:target) section:not(:target){{display:none}}main:has(section:target) section:target{{margin-top:0;padding-top:0;border:0}}section+section{{margin-top:64px;padding-top:24px;border-top:1px solid #8886}}.home{{display:inline-block;padding:8px 0}}.home svg{{display:block;width:120px;fill:currentColor}}nav{{display:flex;flex-wrap:wrap;gap:4px 20px;font-size:15px;margin-top:14px}}nav a{{padding:10px 0}}nav a[aria-current]{{font-weight:700;text-decoration:none}}
@media(prefers-color-scheme:dark){{body{{background:#0b0b0c;color:#f4f4f4}}}}</style></head><body><main><a class="home" href="/">{LOGO}</a>{''.join(part(l, t) for l, t in parts)}</main><script>/* a phone that is not in French opens the English part */if(!location.hash&&!/^fr/i.test(navigator.language||''))location.replace('#en');function T(){{document.title=location.hash==='#en'?'{EN_TITLES[here]} · LayGo':'{title}'}}T();addEventListener('hashchange',T)</script></body></html>"""

split = lambda md: re.split(r'\n(?=# )', md.strip())
app_en, app_fr = split(pathlib.Path(o.app).read_text(encoding='utf-8'))
sup_en, sup_fr = split(SUPPORT)
out = pathlib.Path(o.out); out.mkdir(parents=True, exist_ok=True)
for n, parts, t in (('conditions', [('fr', TERMS_FR), ('en', TERMS_EN)], 'Conditions d’utilisation · LayGo'), ('mentions-legales', [('fr', MENTIONS), ('en', NOTICE)], 'Mentions légales · LayGo'),
                    ('privacy', [('fr', SITE_FR + '\n' + app_fr), ('en', SITE_EN + '\n' + app_en)], 'Politique de confidentialité · LayGo'),
                    ('support', [('fr', sup_fr), ('en', sup_en)], 'Aide · LayGo')):
    (out / f'{n}.html').write_text(page(parts, t, n), encoding='utf-8')
print('built mentions-legales, conditions, privacy and support')
for k, w in (('phone', 'phone number'), ('mediator', 'consumer mediator')):
    if not D.get(k): print(f'note: no {w} in legal.json yet')

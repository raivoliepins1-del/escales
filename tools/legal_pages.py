"""Makes public/privacy.html and public/support.html, the two pages Apple asks for.
Run: python3 tools/legal_pages.py --name "Legal name" --address "Address or P.O. box" --email contact@example.com
The privacy text is ios/AppStore/privacy.md, so the app and the site say the same thing. Nothing is written while a detail is missing."""
import argparse, html, pathlib, re
root = pathlib.Path(__file__).resolve().parent.parent
a = argparse.ArgumentParser()
for k in ('name', 'address', 'email'): a.add_argument('--' + k, required=True)
a.add_argument('--out', default=str(root / 'public'))
o = a.parse_args()
assert all(v.strip() for v in (o.name, o.address)) and re.fullmatch(r'[^@\s]+@[^@\s]+\.[a-z]{2,}', o.email), 'give a real name, address and email'
mail = f'<a href="mailto:{html.escape(o.email)}">{html.escape(o.email)}</a>'

SUPPORT = """# LayGo support

Write to [CONTACT EMAIL]. Tell us your iPhone model and what happened.

**Cancel LayGo Plus.** On your iPhone, open Settings, tap your name, then Subscriptions, then LayGo. Deleting the app does not cancel it.

**Get a refund.** Apple handles payments and refunds: https://reportaproblem.apple.com

**My pass or subscription is missing.** In LayGo, open LayGo Plus and tap Restore. Use the Apple Account you paid with.

**Change or cancel a flight.** You book with Kiwi.com, so they handle the ticket: https://www.kiwi.com/en/help

**No alerts.** On your iPhone, open Settings, Notifications, LayGo and allow them.

**Delete my account.** In LayGo, open the You tab and tap Delete my account.

LayGo is published by [LEGAL NAME], [ADDRESS OR P.O. BOX].

# Aide LayGo

Écris à [E-MAIL DE CONTACT]. Dis-nous ton modèle d’iPhone et ce qui s’est passé.

**Annuler LayGo Plus.** Sur ton iPhone, ouvre Réglages, touche ton nom, puis Abonnements, puis LayGo. Supprimer l’app ne l’annule pas.

**Être remboursé.** Apple gère les paiements et les remboursements : https://reportaproblem.apple.com

**Mon pass ou mon abonnement a disparu.** Dans LayGo, ouvre LayGo Plus et touche Restaurer. Utilise le compte Apple avec lequel tu as payé.

**Changer ou annuler un vol.** Tu réserves chez Kiwi.com, qui gère le billet : https://www.kiwi.com/fr/help

**Pas d’alertes.** Sur ton iPhone, ouvre Réglages, Notifications, LayGo et autorise-les.

**Supprimer mon compte.** Dans LayGo, ouvre l’onglet Toi et touche Supprimer mon compte.

LayGo est édité par [NOM LÉGAL], [ADRESSE OU BOÎTE POSTALE].
"""

def fill(t):
    t = html.escape(t, quote=False)
    for k, v in {'[LEGAL NAME]': html.escape(o.name), '[NOM LÉGAL]': html.escape(o.name), '[ADDRESS OR P.O. BOX]': html.escape(o.address), '[ADRESSE OU BOÎTE POSTALE]': html.escape(o.address), '[CONTACT EMAIL]': mail, '[E-MAIL DE CONTACT]': mail}.items(): t = t.replace(k, v)
    assert not re.search(r'\[[A-ZÉÎ ’-]{4,}\]', t), 'a placeholder is left'
    t = re.sub(r'(?<!")(https://[^\s<]+)', r'<a href="\1">\1</a>', t)
    return re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', t)

def page(md, title):
    en, fr = re.split(r'\n(?=# )', md.strip())
    part = lambda t, l, other, name: f'<section lang="{l}" id="{l}"><p class="sw"><a href="#{other}">{name}</a></p>' + ''.join(f'<h1>{fill(b[2:])}</h1>' if b.startswith('# ') else f'<p>{fill(b)}</p>' for b in re.split(r'\n\s*\n', t.strip())) + '</section>'
    return f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{title}</title><style>
:root{{color-scheme:light dark}}body{{margin:0;font:17px/1.6 system-ui,sans-serif;background:#fff;color:#000}}main{{max-width:680px;margin:auto;padding:28px 22px 80px}}h1{{font-size:30px;line-height:1.2;margin:20px 0 22px}}a{{color:inherit;overflow-wrap:anywhere}}section+section{{margin-top:64px;padding-top:24px;border-top:1px solid #8884}}.home{{font-weight:800;font-size:20px;text-decoration:none}}.sw{{font-size:15px}}
@media(prefers-color-scheme:dark){{body{{background:#0b0b0c;color:#f4f4f4}}}}</style></head><body><main><a class="home" href="/">LayGo</a>{part(en, 'en', 'fr', 'Français')}{part(fr, 'fr', 'en', 'English')}</main></body></html>"""

out = pathlib.Path(o.out); out.mkdir(parents=True, exist_ok=True)
for n, md, t in (('privacy', (root.parent / 'ios/AppStore/privacy.md').read_text(encoding='utf-8'), 'LayGo privacy policy'), ('support', SUPPORT, 'LayGo support')):
    (out / f'{n}.html').write_text(page(md, t), encoding='utf-8'); print('wrote', out / f'{n}.html')

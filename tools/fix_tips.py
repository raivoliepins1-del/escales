"""Corrections to the airport tips taken from Wikivoyage: texts that contradicted the ride table, named the wrong airport
or were about another trip. Run after compose_guides.mjs. An empty text removes the tip, None keeps it."""
import json, os
here = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "guides")
FIX = {
 "AMS": [
  "Depuis l'aéroport, prends un train pour Amsterdam Centraal : environ 15 minutes de trajet, avec plusieurs trains par heure.",
  "From the airport, take a train to Amsterdam Centraal: the ride takes about 15 minutes, with several trains per hour."
 ],
 "ATH": [
  "",
  ""
 ],
 "LYS": [
  "",
  ""
 ],
 "HEL": [
  "",
  ""
 ],
 "WAW": [
  "",
  ""
 ],
 "KIX": [
  "",
  ""
 ],
 "JFK": [
  "",
  ""
 ],
 "MXP": [
  "Le Malpensa Express relie l'aéroport au centre de Milan en train direct. Ne confonds pas avec Linate, l'autre aéroport, desservi par le métro 4.",
  "The Malpensa Express train links the airport with central Milan. Do not mix it up with Linate, the other airport, which is on metro line 4."
 ],
 "ORY": [
  "Le métro 14 relie Orly au centre de Paris sans changement. Le bus et le taxi partent aussi devant les terminaux.",
  "Metro line 14 links Orly with central Paris without a change. Buses and taxis also leave from outside the terminals."
 ],
 "GRU": [
  "En taxi, compte jusqu'à 2 heures aux heures de pointe, environ 45 minutes tard le soir ou tôt le matin.",
  "A taxi can take up to 2 hours at peak times, or around 45 minutes late at night or early in the morning."
 ],
 "ORD": [
  "Le métro CTA, ligne Bleue, relie directement O'Hare au centre (le Loop).",
  "The CTA Blue Line runs straight from O'Hare to the centre (the Loop)."
 ],
 "GVA": [
  "Le bus 10 relie aussi l'aéroport au centre, toutes les 15 minutes, de 6 h à 23 h.",
  None
 ],
 "BOG": [
  "Prends un taxi officiel dans la file d'attente et indique ta destination au chauffeur. Le trajet peut être bien plus long aux heures de pointe.",
  "Take an official taxi from the queue and tell the driver your destination. The ride can take much longer at peak times."
 ],
 "BKK": [
  "Des bureaux de change sont bien placés à la station de métro de BKK (Suvarnabhumi).",
  "Good currency exchange options are at the BKK (Suvarnabhumi) metro station."
 ],
 "MUC": [
  "Il te faut un billet 5 zones pour rejoindre le centre.",
  "You need a 5-zone ticket to reach the centre."
 ]
}
for c, two in FIX.items():
    for l, t in zip(("fr", "en"), two):
        if t is None: continue
        p = os.path.join(here, f"{c}.{l}.json"); raw = open(p, encoding="utf-8").read(); d = json.loads(raw)
        if t: d["tips"]["air"] = t
        else: d["tips"].pop("air", None)
        open(p, "w", encoding="utf-8").write(json.dumps(d, ensure_ascii=False, separators=(",", ":")) + ("\n" if raw.endswith("\n") else ""))

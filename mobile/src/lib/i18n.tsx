import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { getLocales } from 'expo-localization';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Lang = 'fr' | 'en';

const fr = {
  tagline: 'Va jusqu’à ta destination, mais explore plus.',
  from: 'Départ', to: 'Arrivée', date: 'Aller', find: 'Trouver mes escales', searching: 'On cherche tes escales…',
  liveOn: 'Vols réels Kiwi.com', simOn: 'Horaires simulés', noLive: 'Pas de vols réels trouvés : horaires simulés affichés.',
  none: 'Aucune escale assez longue sur ce trajet.', inTown: 'en ville', saved: (x: string) => `${x} économisés`, extra: (x: string) => `+${x} vs direct`,
  verdict: { great: 'Belle escale', express: 'Escapade express', coffee: 'Juste un café', stay: 'Reste à l’aéroport' },
  tkOne: 'Un seul billet', tkAlly: (n: string) => `Partenaires ${n}`, tkMix: 'Billet à vérifier',
  tkMixLong: 'Deux compagnies sans alliance commune : vérifie que c’est un seul billet avant de payer. Sinon, un retard du premier vol peut te faire rater le second.',
  myTrip: 'Mon escale', resume: 'Reprendre mon escale',
  start: 'Démarrer mon escale', starting: 'Alertes programmées', stop: 'Terminer l’escale', book: 'Réserver sur Kiwi.com',
  notifOff: 'Notifications refusées : active les dans les réglages pour être prévenu.',
  leaveIn: 'Pars du centre dans', departIn: 'Départ dans', days: (n: number) => `${n} jour${n > 1 ? 's' : ''}`, leaveAt: (t: string) => `Départ du centre à ${t}`, nowPhase: 'Maintenant',
  phases: { before: 'Avant le départ', fly1: 'En vol', exit: 'Sortie de l’aéroport', toCity: 'Trajet vers le centre', city: 'En ville', back: 'Retour à l’aéroport', gate: 'Sécurité et embarquement', fly2: 'Vol suivant', done: 'Escale terminée' },
  steps: {
    before: ['Démarre ton escale pour recevoir les alertes.'],
    fly1: ['Garde ton passeport et ta carte d’embarquement du vol suivant à portée de main.', 'Télécharge la balade et la carte avant l’atterrissage.'],
    exit: ['Suis « Arrivées », pas « Correspondances ».', 'Passe le contrôle des passeports.', 'Bagage cabine : laisse le à la consigne si tu peux.'],
    toCity: ['Prends le train ou le bus officiel vers le centre.', 'Achète un aller retour pour gagner du temps au retour.'],
    city: ['Suis ta balade, LayGo te prévient avant de repartir.', 'Garde au moins un moyen de payer sans contact.'],
    back: ['Récupère ton bagage à la consigne.', 'Reprends le transport vers l’aéroport.'],
    gate: ['Passe la sécurité et le contrôle de sortie.', 'Vérifie la porte sur ta carte : elle ferme souvent 20 min avant le départ.'],
    fly2: ['Bon vol !'], done: ['Bon voyage, et à la prochaine ville bonus.'],
  },
  entry: 'Entrée', status: 'Statut des vols', simulated: 'Simulé',
  onTime: 'À l’heure', delayed: (m: number) => `Retard de ${m} min`, simDelay1: 'Simuler un retard du vol 1 (+45 min)', simDelay2: 'Simuler un retard du vol 2 (+30 min)', simReset: 'Remettre à l’heure',
  tooShort: 'Avec ce retard, il reste moins d’une heure en ville : reste à l’aéroport.',
  walk: 'Ta balade', walkGen: 'Générer ma balade avec l’IA', walkBusy: 'L’IA prépare ta balade…', walkErr: 'Balade indisponible pour le moment.', walkNone: 'Pas assez de temps en ville pour une balade.',
  demo: 'Mode démo', demoHint: 'Fais avancer l’horloge pour montrer chaque étape.', testAlerts: 'Tester les alertes (une toutes les 5 s)',
  n: {
    landed: (c: string, m: string) => [`Bienvenue à ${c}`, `Sortie de l’aéroport en ${m} environ. Direction le contrôle des passeports.`],
    inCity: (h: string, t: string) => ['Tu es en ville', `Tu as ${h} devant toi. Départ du centre à ${t}.`],
    hour: (t: string) => ['Plus qu’une heure en ville', `Termine ta visite, départ du centre à ${t}.`],
    soon: () => ['Dans 15 minutes, on repart', 'Rapproche toi du train ou du bus vers l’aéroport.'],
    go: () => ['C’est l’heure de partir', 'Prends le transport vers l’aéroport maintenant.'],
    airport: () => ['Tu devrais être à l’aéroport', 'Passe la sécurité, puis direction la porte.'],
    board: (f: string, t: string) => [`Vol ${f} à ${t}`, 'Va à ta porte d’embarquement.'],
    delay: (m: number, t: string) => [`Retard de ${m} min`, `Nouveau départ du centre : ${t}. Tes alertes sont mises à jour.`],
  },
  stepsT: 'Étape par étape', min: 'min', back: 'Retour', lang: 'EN',
};
type Dict = typeof fr;
const en: Dict = {
  tagline: 'Go to your destination but explore more.',
  from: 'From', to: 'To', date: 'Outbound', find: 'Find my layovers', searching: 'Finding your layovers…',
  liveOn: 'Real Kiwi.com flights', simOn: 'Simulated schedules', noLive: 'No real flights found: showing simulated schedules.',
  none: 'No layover long enough on this route.', inTown: 'in town', saved: (x: string) => `${x} saved`, extra: (x: string) => `+${x} vs direct`,
  verdict: { great: 'Great layover', express: 'Express escape', coffee: 'Just a coffee', stay: 'Stay at the airport' },
  tkOne: 'Single ticket', tkAlly: (n: string) => `${n} partners`, tkMix: 'Check the ticket',
  tkMixLong: 'Two airlines with no shared alliance: check it is one ticket before you pay. Otherwise a late first flight can make you miss the second.',
  myTrip: 'My layover', resume: 'Resume my layover',
  start: 'Start my layover', starting: 'Alerts scheduled', stop: 'End the layover', book: 'Book on Kiwi.com',
  notifOff: 'Notifications are off: turn them on in Settings to get alerts.',
  leaveIn: 'Leave the centre in', departIn: 'Departure in', days: (n: number) => `${n} day${n > 1 ? 's' : ''}`, leaveAt: (t: string) => `Leave the centre at ${t}`, nowPhase: 'Now',
  phases: { before: 'Before departure', fly1: 'In the air', exit: 'Leaving the airport', toCity: 'Into the centre', city: 'In town', back: 'Back to the airport', gate: 'Security and boarding', fly2: 'Next flight', done: 'Layover done' },
  steps: {
    before: ['Start your layover to get the alerts.'],
    fly1: ['Keep your passport and next boarding pass at hand.', 'Download the walk and map before landing.'],
    exit: ['Follow “Arrivals”, not “Connections”.', 'Go through passport control.', 'Hand luggage: drop it at left luggage if you can.'],
    toCity: ['Take the official train or bus to the centre.', 'Buy a return ticket to save time later.'],
    city: ['Follow your walk, LayGo warns you before you head back.', 'Keep a contactless way to pay.'],
    back: ['Pick up your bag from left luggage.', 'Take the transport back to the airport.'],
    gate: ['Go through security and exit control.', 'Check the gate on your pass: it often closes 20 min before departure.'],
    fly2: ['Have a good flight!'], done: ['Safe travels, see you at the next bonus city.'],
  },
  entry: 'Entry', status: 'Flight status', simulated: 'Simulated',
  onTime: 'On time', delayed: (m: number) => `${m} min late`, simDelay1: 'Simulate a delay on flight 1 (+45 min)', simDelay2: 'Simulate a delay on flight 2 (+30 min)', simReset: 'Back on time',
  tooShort: 'With this delay you have less than an hour in town: stay at the airport.',
  walk: 'Your walk', walkGen: 'Generate my walk with AI', walkBusy: 'The AI is preparing your walk…', walkErr: 'Walk not available right now.', walkNone: 'Not enough time in town for a walk.',
  demo: 'Demo mode', demoHint: 'Move the clock forward to show each step.', testAlerts: 'Test the alerts (one every 5 s)',
  n: {
    landed: (c: string, m: string) => [`Welcome to ${c}`, `About ${m} to get out of the airport. Head to passport control.`],
    inCity: (h: string, t: string) => ['You are in town', `You have ${h} ahead. Leave the centre at ${t}.`],
    hour: (t: string) => ['One hour left in town', `Wrap up your visit, leave the centre at ${t}.`],
    soon: () => ['15 minutes until you head back', 'Get close to the train or bus to the airport.'],
    go: () => ['Time to go', 'Take the transport to the airport now.'],
    airport: () => ['You should be at the airport', 'Go through security, then to your gate.'],
    board: (f: string, t: string) => [`Flight ${f} at ${t}`, 'Head to your boarding gate.'],
    delay: (m: number, t: string) => [`${m} min delay`, `New time to leave the centre: ${t}. Your alerts are updated.`],
  },
  stepsT: 'Step by step', min: 'min', back: 'Back', lang: 'FR',
};
export const DICTS: Record<Lang, Dict> = { fr, en };

type Ctx = { lang: Lang; L: Dict; toggle: () => void };
const LangCtx = createContext<Ctx>({ lang: 'fr', L: fr, toggle: () => {} });

export function LangProvider({ children }: { children: ReactNode }) {
  const dev: Lang = (getLocales()[0]?.languageCode || 'fr') === 'fr' ? 'fr' : 'en';
  const [lang, setLang] = useState<Lang>(dev);
  useEffect(() => { AsyncStorage.getItem('lang').then(v => { if (v === 'fr' || v === 'en') setLang(v); }).catch(() => {}); }, []);
  const toggle = () => setLang(l => { const n: Lang = l === 'fr' ? 'en' : 'fr'; AsyncStorage.setItem('lang', n).catch(() => {}); return n; });
  return <LangCtx.Provider value={{ lang, L: DICTS[lang], toggle }}>{children}</LangCtx.Provider>;
}
export const useLang = () => useContext(LangCtx);

/* ---- formatting ---- */
export const hm = (m: number, lang: Lang) => {
  m = Math.max(0, Math.round(m)); const h = Math.floor(m / 60), r = m % 60;
  if (lang === 'en') return h ? `${h}h${r ? ' ' + String(r).padStart(2, '0') + 'm' : ''}` : `${r} min`;
  return h ? `${h} h${r ? ' ' + String(r).padStart(2, '0') : ''}` : `${r} min`;
};
const FT: Record<string, Intl.DateTimeFormat> = {};
export const clock = (tz: string, ms: number, lang: Lang) => {
  const k = lang + tz;
  const f = FT[k] || (FT[k] = new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'fr-FR', { timeZone: tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }));
  return f.format(new Date(ms));
};
export const eur = (n: number, lang: Lang) => new Intl.NumberFormat(lang === 'en' ? 'en-GB' : 'fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n);
export const cityName = (a: { city: string; cityEN: string } | undefined, lang: Lang) => a ? (lang === 'en' ? a.cityEN : a.city) : '';

import json, airportsdata
A = airportsdata.load('IATA')
R = {}  # region by country
for c in "FR PT ES IS FI NL DE CH DK AT IT GR PL BE SE NO LV CZ HU IE GB TR".split(): R[c]='EU'
for c in "QA AE".split(): R[c]='ME'
for c in "ET KE ZA MA EG RE MU".split(): R[c]='AF'
for c in "US CA".split(): R[c]='NA'
for c in "MX PA CO BR AR PE CL".split(): R[c]='LA'
for c in "SG HK KR JP TH MY IN CN TW ID MV".split(): R[c]='AS'
for c in "AU NZ".split(): R[c]='OC'
ALL=['EU','ME','AF','NA','LA','AS','OC']
# code: (cityFR, size, carrier or None, coverage, transfer_min, exit_min, tagline, stopover_program)
H = {
 'CDG':('Paris',5,'Air France',ALL,45,40,'Paris, de Montmartre au Marais',None),
 'ORY':('Paris Orly',3,None,None,35,35,'',None),
 'LIS':('Lisbonne',4,'TAP Air Portugal',['EU','NA','LA','AF'],25,35,'Tram 28, miradouros et pastéis de nata','Stopover TAP : jusqu’à 10 jours à Lisbonne ou Porto sans supplément de vol'),
 'OPO':('Porto',3,'TAP Air Portugal',['EU','NA','LA'],30,30,'Ribeira, caves de porto et azulejos','Stopover TAP : jusqu’à 10 jours à Lisbonne ou Porto sans supplément de vol'),
 'MAD':('Madrid',5,'Iberia',['EU','NA','LA','AF'],35,35,'Prado, Retiro et tapas à La Latina',None),
 'BCN':('Barcelone',4,'Vueling',['EU','AF'],35,30,'Quartier gothique, Gaudí et la mer',None),
 'KEF':('Reykjavik',3,'Icelandair',['EU','NA'],50,30,'Hallgrímskirkja, port et piscines géothermales','Stopover Icelandair : jusqu’à 7 jours en Islande sans supplément de vol'),
 'IST':('Istanbul',5,'Turkish Airlines',ALL,75,50,'Hagia Sophia, Grand Bazar et le Bosphore','Touristanbul : visite guidée gratuite avec Turkish Airlines, escales de 6 à 24 h'),
 'DOH':('Doha',5,'Qatar Airways',ALL,25,30,'Souq Waqif, musée d’Art islamique et Corniche','Qatar Stopover : hôtels à prix réduits dès 12 h d’escale'),
 'DXB':('Dubaï',5,'Emirates',ALL,35,35,'Burj Khalifa, Creek et souks de Deira',None),
 'AUH':('Abu Dhabi',4,'Etihad',ALL,45,30,'Louvre Abu Dhabi et mosquée Sheikh Zayed','Stopover Etihad : jusqu’à 2 nuits d’hôtel offertes si tu réserves sur etihad.com'),
 'HEL':('Helsinki',4,'Finnair',['EU','AS','NA'],35,30,'Design District, cathédrale et saunas publics','Stopover Finnair : jusqu’à 5 jours à Helsinki'),
 'AMS':('Amsterdam',5,'KLM',ALL,20,35,'Canaux, Rijksmuseum et vélos partout',None),
 'FRA':('Francfort',5,'Lufthansa',ALL,20,35,'Römerberg, musées du Main et skyline',None),
 'MUC':('Munich',4,'Lufthansa',ALL,45,30,'Marienplatz, Englischer Garten et brasseries',None),
 'LHR':('Londres',5,'British Airways',ALL,40,45,'Londres, du South Bank à Soho',None),
 'ZRH':('Zurich',4,'Swiss',['EU','NA','AS','AF','ME','LA'],15,30,'Vieille ville, lac et Bahnhofstrasse',None),
 'CPH':('Copenhague',4,'SAS',['EU','NA','AS'],20,30,'Nyhavn, Tivoli et Christiania',None),
 'VIE':('Vienne',4,'Austrian',['EU','NA','AS','ME'],25,30,'Ring, cafés viennois et Belvédère',None),
 'FCO':('Rome',4,'ITA Airways',['EU','NA','LA','AS'],40,35,'Colisée, Trastevere et fontaines',None),
 'DUB':('Dublin',4,'Aer Lingus',['EU','NA'],35,35,'Temple Bar, Trinity College et pubs',None),
 'ATH':('Athènes',4,'Aegean',['EU','ME','AF'],45,30,'Acropole, Plaka et Monastiraki',None),
 'WAW':('Varsovie',4,'LOT',['EU','NA','AS'],25,30,'Vieille ville et bords de Vistule',None),
 'BRU':('Bruxelles',4,'Brussels Airlines',['EU','AF','NA'],25,30,'Grand Place, BD et frites',None),
 'ARN':('Stockholm',4,'SAS',['EU','NA'],25,30,'Gamla Stan et îles de Stockholm',None),
 'OSL':('Oslo',3,None,None,25,30,'',None),
 'RIX':('Riga',3,'airBaltic',['EU','ME'],30,25,'Art nouveau, vieille ville et marché central',None),
 'SIN':('Singapour',5,'Singapore Airlines',ALL,40,30,'Gardens by the Bay, hawker centres et Marina Bay','Free Singapore Tour : visite guidée gratuite pour les escales de 5 h 30 à 24 h'),
 'HKG':('Hong Kong',5,'Cathay Pacific',['AS','EU','NA','OC','ME'],30,30,'Star Ferry, Victoria Peak et dim sum',None),
 'ICN':('Séoul',5,'Korean Air',['AS','EU','NA','OC'],55,35,'Palais Gyeongbokgung et Myeongdong',None),
 'HND':('Tokyo',5,'Japan Airlines',['AS','EU','NA','OC'],35,35,'Asakusa, Shibuya et izakayas',None),
 'BKK':('Bangkok',5,'Thai Airways',['AS','EU','OC'],40,40,'Temples, Chao Phraya et street food',None),
 'KUL':('Kuala Lumpur',4,'Malaysia Airlines',['AS','OC','EU'],40,35,'Tours Petronas, Chinatown et Bukit Bintang',None),
 'DEL':('Delhi',5,'Air India',['AS','EU','NA','ME'],40,45,'Old Delhi, Humayun et Connaught Place',None),
 'JFK':('New York',5,'Delta',['NA','EU','LA','AS'],60,60,'Manhattan, de Central Park au Brooklyn Bridge',None),
 'YUL':('Montréal',4,'Air Canada',['NA','EU','LA'],45,40,'Vieux Montréal, Plateau et bagels',None),
 'YYZ':('Toronto',5,'Air Canada',['NA','EU','LA','AS'],30,45,'Distillery District, Kensington et lac Ontario',None),
 'ORD':('Chicago',5,'United',['NA','EU','LA','AS','OC'],50,50,'Architecture, Loop et Millennium Park',None),
 'ATL':('Atlanta',5,'Delta',['NA','EU','LA'],30,45,'BeltLine, musées et Sweet Auburn',None),
 'SFO':('San Francisco',5,'United',['NA','AS','OC','EU','LA'],40,45,'Golden Gate, Mission et Chinatown',None),
 'MIA':('Miami',4,'American Airlines',['NA','LA','EU'],30,50,'Art déco, South Beach et Little Havana',None),
 'MEX':('Mexico',5,'Aeroméxico',['NA','LA','EU','AS'],40,45,'Centro Histórico, Roma et tacos',None),
 'PTY':('Panama',4,'Copa Airlines',['NA','LA'],40,35,'Casco Viejo et canal de Panama',None),
 'BOG':('Bogotá',4,'Avianca',['NA','LA','EU'],35,40,'La Candelaria, musée de l’Or et Monserrate',None),
 'GRU':('São Paulo',5,'LATAM',['LA','NA','EU'],75,45,'Avenida Paulista, Liberdade et Vila Madalena',None),
 'ADD':('Addis Abeba',4,'Ethiopian Airlines',ALL,25,45,'Musée national et cafés éthiopiens',None),
 'NBO':('Nairobi',4,'Kenya Airways',['AF','EU','ME','AS'],40,45,'Parc national et centre des girafes',None),
 'JNB':('Johannesburg',4,'South African Airways',['AF','EU'],35,40,'Maboneng et Constitution Hill',None),
 'CMN':('Casablanca',4,'Royal Air Maroc',['AF','EU','NA','ME','LA'],40,40,'Mosquée Hassan II et Corniche',None),
 'CAI':('Le Caire',4,'EgyptAir',['AF','EU','ME','AS','NA'],60,50,'Pyramides de Gizeh et Khan el Khalili',None),
 'SYD':('Sydney',5,'Qantas',['OC','AS','NA','LA'],25,45,'Opéra, Harbour Bridge et Bondi',None),
 'PVG':('Shanghai',5,'China Eastern',['AS','EU','NA','OC'],45,45,'Le Bund et l’ancienne concession française',None),
 'TPE':('Taipei',4,'EVA Air',['AS','NA','EU','OC'],50,35,'Taipei 101, marchés de nuit et temples',None),
}
EXTRA = {'NCE':'Nice','LYS':'Lyon','MRS':'Marseille','TLS':'Toulouse','BOD':'Bordeaux','NTE':'Nantes','BER':'Berlin','HAM':'Hambourg','MXP':'Milan','GVA':'Genève','PRG':'Prague','BUD':'Budapest','EDI':'Édimbourg','MAN':'Manchester','EZE':'Buenos Aires','SCL':'Santiago','LIM':'Lima','CPT':'Le Cap','RAK':'Marrakech','LAX':'Los Angeles','BOS':'Boston','IAD':'Washington','SEA':'Seattle','YVR':'Vancouver','MEL':'Melbourne','AKL':'Auckland','PEK':'Pékin','CUN':'Cancún','DPS':'Bali','MLE':'Malé','MRU':'Maurice','RUN':'La Réunion','GIG':'Rio de Janeiro','KIX':'Osaka'}
SZ={'LAX':5,'PEK':5,'BOS':4,'IAD':4,'SEA':4,'YVR':4,'MEL':4,'AKL':4,'KIX':4,'GIG':4,'EZE':4,'SCL':4,'LIM':4,'CPT':4,'BER':4,'MXP':4,'CUN':4,'DPS':4,'NCE':4,'MAN':4}
for c,(n) in EXTRA.items(): H[c]=(n,SZ.get(c,3),None,None,40,40,'',None)
# editorial appeal tier for ranking (A very high tourist appeal, B high, C moderate)
TIER_A="IST LHR DXB CDG BKK SIN HKG FCO JFK HND ICN BCN AMS LIS MAD KUL PVG".split()
TIER_B="DOH VIE ATH DUB CPH MUC ZRH OPO KEF HEL MEX CAI SYD TPE YUL MIA SFO CMN RIX ARN OSL".split()
R.update({'ID':'AS','MV':'AS','RE':'AF','MU':'AF'})
# entry for EU passport by country
ENTRY = {}
for c in "FR PT ES IS FI NL DE CH DK AT IT GR PL BE SE NO LV CZ HU".split(): ENTRY[c]=('ok','Libre circulation (Schengen)')
ENTRY['IE']=('ok','Libre circulation (UE)')
ENTRY['GB']=('doc','ETA obligatoire pour sortir de l’aéroport (20 £)')
ENTRY['TR']=('ok','Sans visa (sauf passeport chypriote)')
ENTRY['QA']=('ok','Sans visa'); ENTRY['AE']=('ok','Sans visa')
ENTRY['US']=('doc','ESTA obligatoire (40,62 $)')
ENTRY['CA']=('doc','AVE (eTA) obligatoire (7 $ CA)')
ENTRY['CN']=('ok','Sans visa jusqu’à 30 jours (la plupart des pays de l’UE)')
for c in "SG HK JP MY TW MX PA CO BR AR PE CL ZA MA ID MV MU".split(): ENTRY[c]=('ok','Sans visa')
ENTRY['RE']=('ok','France (UE)')
ENTRY['TH']=('ok','Sans visa, carte d’arrivée TDAC en ligne')
ENTRY['KR']=('check','K-ETA possible, à vérifier')
ENTRY['IN']=('doc','eVisa requis avant le départ')
ENTRY['ET']=('doc','eVisa requis')
ENTRY['KE']=('doc','eTA kényan requis')
ENTRY['EG']=('doc','Visa à l’arrivée (25 $)')
ENTRY['AU']=('doc','eVisitor requis (gratuit)')
ENTRY['NZ']=('doc','NZeTA requis')
EN_CITY={'CDG':'Paris','ORY':'Paris Orly','LIS':'Lisbon','OPO':'Porto','MAD':'Madrid','BCN':'Barcelona','KEF':'Reykjavik','IST':'Istanbul','DOH':'Doha','DXB':'Dubai','AUH':'Abu Dhabi','HEL':'Helsinki','AMS':'Amsterdam','FRA':'Frankfurt','MUC':'Munich','LHR':'London','ZRH':'Zurich','CPH':'Copenhagen','VIE':'Vienna','FCO':'Rome','DUB':'Dublin','ATH':'Athens','WAW':'Warsaw','BRU':'Brussels','ARN':'Stockholm','OSL':'Oslo','RIX':'Riga','SIN':'Singapore','HKG':'Hong Kong','ICN':'Seoul','HND':'Tokyo','BKK':'Bangkok','KUL':'Kuala Lumpur','DEL':'Delhi','JFK':'New York','YUL':'Montreal','YYZ':'Toronto','ORD':'Chicago','ATL':'Atlanta','SFO':'San Francisco','MIA':'Miami','MEX':'Mexico City','PTY':'Panama City','BOG':'Bogotá','GRU':'São Paulo','ADD':'Addis Ababa','NBO':'Nairobi','JNB':'Johannesburg','CMN':'Casablanca','CAI':'Cairo','SYD':'Sydney','PVG':'Shanghai','TPE':'Taipei','NCE':'Nice','LYS':'Lyon','MRS':'Marseille','TLS':'Toulouse','BOD':'Bordeaux','NTE':'Nantes','BER':'Berlin','HAM':'Hamburg','MXP':'Milan','GVA':'Geneva','PRG':'Prague','BUD':'Budapest','EDI':'Edinburgh','MAN':'Manchester','EZE':'Buenos Aires','SCL':'Santiago','LIM':'Lima','CPT':'Cape Town','RAK':'Marrakech','LAX':'Los Angeles','BOS':'Boston','IAD':'Washington','SEA':'Seattle','YVR':'Vancouver','MEL':'Melbourne','AKL':'Auckland','PEK':'Beijing','CUN':'Cancún','DPS':'Bali','MLE':'Malé','MRU':'Mauritius','RUN':'Réunion','GIG':'Rio de Janeiro','KIX':'Osaka'}
EN_TAG={'CDG':'Paris, from Montmartre to the Marais','LIS':'Tram 28, viewpoints and pastéis de nata','OPO':'Ribeira, port cellars and azulejos','MAD':'Prado, Retiro and tapas in La Latina','BCN':'Gothic Quarter, Gaudí and the sea','KEF':'Hallgrímskirkja, the harbour and geothermal pools','IST':'Hagia Sophia, the Grand Bazaar and the Bosphorus','DOH':'Souq Waqif, the Museum of Islamic Art and the Corniche','DXB':'Burj Khalifa, the Creek and Deira souks','AUH':'Louvre Abu Dhabi and Sheikh Zayed Mosque','HEL':'Design District, the cathedral and public saunas','AMS':'Canals, the Rijksmuseum and bikes everywhere','FRA':'Römerberg, Main museums and the skyline','MUC':'Marienplatz, the Englischer Garten and beer halls','LHR':'London, from the South Bank to Soho','ZRH':'Old town, the lake and Bahnhofstrasse','CPH':'Nyhavn, Tivoli and Christiania','VIE':'The Ring, Viennese cafés and the Belvedere','FCO':'The Colosseum, Trastevere and fountains','DUB':'Temple Bar, Trinity College and pubs','ATH':'The Acropolis, Plaka and Monastiraki','WAW':'The old town and the Vistula banks','BRU':'Grand Place, comics and fries','ARN':'Gamla Stan and Stockholm’s islands','RIX':'Art nouveau, the old town and the central market','SIN':'Gardens by the Bay, hawker centres and Marina Bay','HKG':'Star Ferry, Victoria Peak and dim sum','ICN':'Gyeongbokgung Palace and Myeongdong','HND':'Asakusa, Shibuya and izakayas','BKK':'Temples, the Chao Phraya and street food','KUL':'Petronas Towers, Chinatown and Bukit Bintang','DEL':'Old Delhi, Humayun’s Tomb and Connaught Place','JFK':'Manhattan, from Central Park to the Brooklyn Bridge','YUL':'Old Montreal, the Plateau and bagels','YYZ':'Distillery District, Kensington and Lake Ontario','ORD':'Architecture, the Loop and Millennium Park','ATL':'The BeltLine, museums and Sweet Auburn','SFO':'Golden Gate, the Mission and Chinatown','MIA':'Art deco, South Beach and Little Havana','MEX':'Centro Histórico, Roma and tacos','PTY':'Casco Viejo and the Panama Canal','BOG':'La Candelaria, the Gold Museum and Monserrate','GRU':'Avenida Paulista, Liberdade and Vila Madalena','ADD':'The National Museum and Ethiopian coffee houses','NBO':'The national park and the giraffe centre','JNB':'Maboneng and Constitution Hill','CMN':'Hassan II Mosque and the Corniche','CAI':'The Giza pyramids and Khan el Khalili','SYD':'The Opera House, Harbour Bridge and Bondi','PVG':'The Bund and the former French Concession','TPE':'Taipei 101, night markets and temples'}
EN_STOP={'SIN':'Free Singapore Tour: free guided tour for layovers of 5.5 to 24 hours','LIS':'TAP Stopover: up to 10 days in Lisbon or Porto at no extra airfare','OPO':'TAP Stopover: up to 10 days in Lisbon or Porto at no extra airfare','KEF':'Icelandair Stopover: up to 7 days in Iceland at no extra airfare','DOH':'Qatar Stopover: discounted hotels from a 12 hour layover','AUH':'Etihad Stopover: up to 2 free hotel nights if you book on etihad.com','HEL':'Finnair Stopover: up to 5 days in Helsinki','IST':'Touristanbul: free guided tour with Turkish Airlines, 6 to 24 hour layovers'}
# checked 18 December 2026, EU passports only (countries named where the rule is not the same for all of them)
ENTRY['VN']=('check','Sans visa 45 jours pour 18 pays de l’UE (Allemagne, Belgique, Bulgarie, Croatie, Danemark, Espagne, Finlande, France, Hongrie, Italie, Luxembourg, Pays‑Bas, Pologne, Roumanie, Slovaquie, Slovénie, Suède, Tchéquie), eVisa avant le départ pour les autres')
ENTRY['CN']=('ok','Sans visa jusqu’à 30 jours, sauf passeports tchèque et lituanien')
ENTRY['KR']=('check','Sans visa. Pas de K‑ETA jusqu’à fin 2027 pour 11 pays (Allemagne, Autriche, Belgique, Danemark, Espagne, Finlande, France, Italie, Pays‑Bas, Pologne, Suède), K‑ETA requise pour les autres')
ENTRY['US']=('doc','ESTA obligatoire (40,62 $), visa pour les passeports bulgare, chypriote et roumain')
ENTRY['EG']=('doc','Visa à l’arrivée (30 $)')
ENTRY['ID']=('doc','Visa à l’arrivée ou e‑VOA en ligne (environ 500 000 IDR)')
ENT_EN={'Sans visa 45 jours pour 18 pays de l’UE (Allemagne, Belgique, Bulgarie, Croatie, Danemark, Espagne, Finlande, France, Hongrie, Italie, Luxembourg, Pays‑Bas, Pologne, Roumanie, Slovaquie, Slovénie, Suède, Tchéquie), eVisa avant le départ pour les autres':'Visa free for 45 days for 18 EU countries (Belgium, Bulgaria, Croatia, Czechia, Denmark, Finland, France, Germany, Hungary, Italy, Luxembourg, Netherlands, Poland, Romania, Slovakia, Slovenia, Spain, Sweden), eVisa before departure for the others','Sans visa jusqu’à 30 jours, sauf passeports tchèque et lituanien':'Visa free up to 30 days, except Czech and Lithuanian passports','Sans visa. Pas de K‑ETA jusqu’à fin 2027 pour 11 pays (Allemagne, Autriche, Belgique, Danemark, Espagne, Finlande, France, Italie, Pays‑Bas, Pologne, Suède), K‑ETA requise pour les autres':'Visa free. No K‑ETA until the end of 2027 for 11 countries (Austria, Belgium, Denmark, Finland, France, Germany, Italy, Netherlands, Poland, Spain, Sweden), K‑ETA required for the others','ESTA obligatoire (40,62 $), visa pour les passeports bulgare, chypriote et roumain':'ESTA required ($40.62), visa for Bulgarian, Cypriot and Romanian passports','Visa à l’arrivée (30 $)':'Visa on arrival ($30)','Visa à l’arrivée ou e‑VOA en ligne (environ 500 000 IDR)':'Visa on arrival or online e‑VOA (about IDR 500,000)','Libre circulation (Schengen)':'Free movement (Schengen)','Libre circulation (UE)':'Free movement (EU)','ETA obligatoire pour sortir de l’aéroport (20 £)':'ETA required to leave the airport (£20)','Sans visa (sauf passeport chypriote)':'Visa free (except Cypriot passports)','Sans visa':'Visa free','ESTA obligatoire (40,62 $)':'ESTA required ($40.62)','AVE (eTA) obligatoire (7 $ CA)':'eTA required (CA$7)','Sans visa jusqu’à 30 jours (la plupart des pays de l’UE)':'Visa free up to 30 days (most EU countries)','France (UE)':'France (EU)','Sans visa, carte d’arrivée TDAC en ligne':'Visa free, online TDAC arrival card','K-ETA possible, à vérifier':'K-ETA may apply, check first','eVisa requis avant le départ':'eVisa required before departure','eVisa requis':'eVisa required','eTA kényan requis':'Kenyan eTA required','Visa à l’arrivée (25 $)':'Visa on arrival ($25)','eVisitor requis (gratuit)':'eVisitor required (free)','NZeTA requis':'NZeTA required','À vérifier':'To check'}
out=[]
for code,(city,size,car,cov,tr,ex,tag,stop) in H.items():
    a=A[code]; cc=a['country']
    out.append(dict(c=code,city=city,cc=cc,lat=round(a['lat'],4),lon=round(a['lon'],4),tz=a['tz'],reg=R[cc],sz=size,
      car=car,cov=cov,tr=tr,ex=ex,tag=tag,stop=stop,ent=ENTRY.get(cc,('check','À vérifier'))[0],entT=ENTRY.get(cc,('check','À vérifier'))[1],
      ap=(6 if code in TIER_A else 3 if code in TIER_B else 0),cityEN=EN_CITY[code],tagEN=EN_TAG.get(code,''),stopEN=EN_STOP.get(code),entTEN=ENT_EN[ENTRY.get(cc,('check','À vérifier'))[1]],sch= cc in "FR PT ES IS FI NL DE CH DK AT IT GR PL BE SE NO LV CZ HU".split()))
json.dump(out,open('data.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(out), sum(1 for o in out if o['car']), 'hubs')
missing=[o['c'] for o in out if not o['tz']]; print('missing tz',missing)

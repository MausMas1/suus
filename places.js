// Ieder artikel heeft ook een korte actie die je met elkaar kunt spelen.
// De volgorde komt terug op de kassa en de papieren prijskaart.
const product = (id, name, price, play) => ({id, name, price, play})

export const cinema = 'bios'
export const places = [
  {
    id: cinema, name:'Bioscoop', host:'Pop', color:'#ffbf52', ink:'#552245',
    question:'Kies een film', counter:'Bestelling', label:'Snackbon', customer:'Achternaam',
    action:'Laat binnen', stamp:'Binnen', cheer:'Veel plezier bij de film!',
    starter:'Schuif je knuffels aan op de banken. Wie controleert de kaartjes?',
    goods:[
      product('popcorn','Popcorn',3,'Spring bij elke denkbeeldige plof een beetje hoger, als een maiskorrel.'),
      product('cola','Cola',2,'Doe het geluid van bruisende cola na. De klant raadt wanneer de beker vol is.'),
      product('ijs','IJsje',2,'Speel de ijsverkoper in de pauze. Verzin een ijskoude uitroep.'),
      product('nachos','Nacho’s',4,'Kraak een denkbeeldige chip. Kan de hele zaal precies zo kraken?'),
      product('sap','Sinaasappelsap',2,'Pers een onzichtbare sinaasappel zo groot als een strandbal.'),
      product('snoep','Snoep',3,'Speel dat elk snoepje je even in een ander dier verandert.')
    ]
  },
  {
    id:'friet', name:'Friettent', host:'Frits', color:'#ffac57', ink:'#752740',
    question:'Wat mag het zijn?', counter:'Bestelling', label:'Afhaalbon', customer:'Naam voor de afhaalbon',
    action:'Geef mee', stamp:'Afgehaald', cheer:'Eet smakelijk!',
    starter:'Rol een puntzak van papier en scheur frietjes. Wie staat er aan het loket?',
    goods:[
      product('frietjes','Frietjes',3,'Scheur frietjes van papier. Wie krijgt de allerlangste friet van de stad?'),
      product('frikandel','Frikandel',2,'Rol een sok op als frikandel. Teken met je vinger een sauszigzag in de lucht.'),
      product('kroket','Kroket',2,'Rol een washandje op. Laat de klant het geluid van een superkrokante hap maken.'),
      product('burger','Hamburger',4,'Bouw een burger van kussens. Welke laag is de augurk?'),
      product('mayo','Mayonaise',1,'Je sausfles heeft de hik. Spuit met drie gekke geluidjes denkbeeldige stippen.'),
      product('shake','Milkshake',3,'Schud met je hele lijf een milkshake. Bij welke smaak wiebelen je oren?')
    ]
  },
  {
    id:'ijs', name:'IJssalon', host:'Pip', color:'#ffa2cd', ink:'#843668',
    question:'Welke smaak wil je?', counter:'IJscoupe', label:'IJsbon', customer:'Naam van de ijsfan',
    action:'Serveer ijs', stamp:'Geserveerd', cheer:'Geniet van je ijsje!',
    starter:'Rol sokken op tot bolletjes ijs. Een kom en een lepel maken je ijssalon af.',
    goods:[
      product('aardbei','Aardbei',2,'Schep een roze wolk in de lucht. De klant vangt hem op met een denkbeeldig hoorntje.'),
      product('choco','Chocola',2,'Kneed een sok tot een bolletje. Hoe ruikt de chocola van een andere planeet?'),
      product('citroen','Citroen',2,'Trek je zuurste gezicht. Kan de klant je nadoen zonder te lachen?'),
      product('vanille','Vanille',2,'Maak van een witte sok een bol vanille. Verkoop hem met een stem zo zacht als sneeuw.'),
      product('waterijs','Regenboogijs',3,'Zoek in de kamer drie kleuren voor je ijsje. Welke kleur maakt je tong blauw?'),
      product('coupe','Feestcoupe',5,'Maak een toren van sokkenbollen in een kom. Geef hem een feestelijke naam.')
    ]
  },
  {
    id:'markt', name:'Supermarkt', host:'Bink', color:'#a9e967', ink:'#245643',
    question:'Wat koop je?', counter:'Winkelmand', label:'Kassabon', customer:'Naam van de klant',
    action:'Pak in', stamp:'Ingepakt', cheer:'Veel plezier met de boodschappen!',
    starter:'Zet een paar lege verpakkingen op een rij. Wie doet de piep van de scanner?',
    goods:[
      product('appel','Appel',1,'Zoek een rood voorwerp. Laat je scanner twee keer piepen als het rond is.'),
      product('banaan','Bananen',2,'De banaan gaat over! Neem op en vraag wat de aap nog nodig heeft.'),
      product('brood','Brood',3,'Pak een zacht kussen in als brood. Is het al genoeg gerezen?'),
      product('kaas','Kaas',3,'Maak met je vingers gaten in de lucht. Tel de gaten voor de klant.'),
      product('melk','Melk',2,'Vraag de klant om een koe na te doen. Alleen dan piept de melkscanner.'),
      product('wortel','Wortel',1,'Lever de wortel af bij een konijn. Wie kan het best met zijn neus wiebelen?')
    ]
  },
  {
    id:'dokter', name:'Knuffeldokter', host:'Dokter Bo', color:'#78e5d7', ink:'#145567',
    question:'Waar help je mee?', counter:'Knuffelzorg', label:'Knuffelpas', customer:'Naam van de knuffel',
    action:'Stempel de pas', stamp:'Geholpen', cheer:'Een dikke knuffel voor de patiënt!',
    starter:'Een kussen is je bed. Zet een knuffel in de wachtkamer en vraag wat er scheelt.',
    goods:[
      product('luister','Hart luisteren',3,'Tik op je knie hoe het knuffelhart klopt. Kan de eigenaar het ritme nadoen?'),
      product('pleister','Toverpleister',1,'Teken een pleister met een superkracht en leg hem op de poot van je knuffel.'),
      product('sjaal','Warme sjaal',2,'Stop een rillende beer onder een doekje. Heeft hij het warm tot in zijn tenen?'),
      product('verband','Verband',2,'Rol een sok losjes om de knuffelpoot. Laat de patiënt er voorzichtig mee zwaaien.'),
      product('droom','Droomkussen',3,'Fluister een fijne droom in een kussen. Leg je knuffel erop en luister of hij snurkt.'),
      product('bad','Bubbelbad',4,'Een lege doos wordt een bad. Laat je knuffel duiken tussen denkbeeldige bellen.')
    ]
  },
  {
    id:'kapper', name:'Kapsalon', host:'Lola', color:'#e4a1ff', ink:'#59286c',
    question:'Welk kapsel wordt het?', counter:'Kapperstoel', label:'Kappersbon', customer:'Naam van het model',
    action:'Laat de spiegel zien', stamp:'Klaar', cheer:'Tijd voor de modeshow!',
    starter:'Zet een knuffel voor een spiegel. Je vingers zijn een kam en een nepschaar.',
    goods:[
      product('shampoo','Wassen',2,'Was een knuffel met luchtbellen. Laat ze één voor één ploppen.'),
      product('borstel','Kammen',2,'Kam met je vingers de manen van een leeuw. Hoe hard brult je model?'),
      product('krul','Krullen',4,'Draai je handen als twee krulspelden. Elke krul maakt een ander geluid.'),
      product('vlecht','Vlechten',3,'Leg drie sokken naast elkaar. Maak een reuzenvlecht voor de staart van een draak.'),
      product('verf','Regenboog',5,'Verf met een denkbeeldige kwast. Het model verzint een naam voor elke kleur.'),
      product('strik','Strik',1,'Vouw een strik van een theedoek. Laat hem zien tijdens een deftige modeshow.')
    ]
  },
  {
    id:'post', name:'Postkantoor', host:'Ollie', color:'#ffc264', ink:'#673342',
    question:'Wat verstuur je?', counter:'Postzak', label:'Verzendbewijs', customer:'Naam van de ontvanger',
    action:'Bezorgd', stamp:'Bezorgd', cheer:'De post is er!',
    starter:'Geef de bank en de tafel een adres. Een lege doos wordt je brievenbus.',
    goods:[
      product('brief','Brief',1,'Teken een geheim complimentje, vouw het dicht en bezorg het bij de juiste knuffel.'),
      product('kaart','Ansichtkaart',2,'Teken de gekste plek waar je ooit op vakantie zou willen. Verstuur de kaart.'),
      product('pakje','Pakketje',4,'Verstop een knuffel in een doos. Laat de ontvanger eerst raden wie erin zit.'),
      product('zegel','Postzegel',1,'Ontwerp een piepkleine postzegel met je eigen dier erop. Maak een stempelgeluid.'),
      product('spoed','Spoedpost',3,'Deze brief moet er zijn voordat een slak tot tien telt. Wie telt er héél langzaam?'),
      product('fiets','Fietskoerier',2,'Stap op een denkbeeldige fiets. Laat de bel bij elke brievenbus anders klinken.')
    ]
  },
  {
    id:'trein', name:'Treinstation', host:'Tuut', color:'#83d9ff', ink:'#1c4080',
    question:'Waar gaat de reis heen?', counter:'Reisplan', label:'Treinkaartje', customer:'Naam van de reiziger',
    action:'Knip het kaartje', stamp:'Geknipt', cheer:'Instappen, de trein vertrekt!',
    starter:'Leg kussens op de vloer als trein. Wie roept de haltes om? Neem je knuffel mee.',
    goods:[
      product('strand','Zandstrand',3,'Roep de halte om met zeemeeuwengeluiden. Stap uit en spring over drie nepgolfjes.'),
      product('jungle','Apenbos',4,'De trein rijdt door het oerwoud. Maak samen geluiden van dieren die je voorbij ziet.'),
      product('berg','Sneeuwberg',4,'Trek een onzichtbare dikke jas aan. Kan de conducteur het kaartje knippen met wanten?'),
      product('kermis','Pretpark',5,'Deze trein verandert in een achtbaan. Leun zittend met z’n allen tegelijk de bocht in.'),
      product('dino','Dinodal',5,'Een dino staat op het spoor! Verzin een geluid waarmee je hem vriendelijk weglokt.'),
      product('maan','Maanstad',6,'Tel samen af. Stap na de landing in héél trage maanpassen uit de trein.')
    ]
  },
  {
    id:'speur', name:'Speurbureau', host:'Loep', color:'#efc27f', ink:'#453158',
    question:'Wat neem je mee?', counter:'Speurtas', label:'Speurpas', customer:'Naam van de speurder',
    action:'Zaak opgelost', stamp:'Opgelost', cheer:'Hoera, zaak opgelost!',
    starter:'Eén speurder kijkt even weg. Verplaats een knuffel in de kamer en geef één hint.',
    goods:[
      product('loep','Vergrootglas',2,'Kijk door een rondje van je vingers. Beschrijf één klein detail en laat iemand raden.'),
      product('spoor','Pootafdruk',2,'Teken drie pootafdrukken op losse blaadjes. Maak een spoor naar een geheim dier.'),
      product('lamp','Zaklamp',3,'Wijs met je vinger als lichtstraal. Alles wat je aanwijst, krijgt een gekke codenaam.'),
      product('plattegrond','Schatkaart',4,'Teken de kamer van bovenaf. Zet een kruisje bij de plek waar je schat ligt.'),
      product('boek','Notitieboek',2,'Teken een verdwenen voorwerp met je vinger in de lucht. Laat de getuige raden.'),
      product('sleutel','Sleutel',3,'De geheime deur gaat pas open na drie gekke klopjes. Kan de ander ze precies nadoen?')
    ]
  }
]
export const findPlace = id => places.find(place => place.id===id)
export const placeOf = order => findPlace(order.place || cinema)
export const goodsFor = order => placeOf(order).goods
export const isMovieOrder = order => !order.place || order.place===cinema
export const names = ['Sterrenstof','De Vries','Van Dijk','Wonder','Jansen','Dondersteen','De Leeuw','Maanstraal','De Flierefluiter','De Groot','Van de Berg','Pluis','Zonnestraal','Bakker']
export const playNames = ['Snorremans','Juf Jippie','Pip Pindakaas','Bink','Kiki Koala','Kapitein Kous','Mevrouw Muis','Tante Toet','Baron Banaan','Professor Pluis','Meneer Maan']

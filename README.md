# Suus de Bioscoop 🍿

[Open de bioscoop](https://mausmas1.github.io/suus/)

Een speelbioscoop voor een liggende tablet. Alle betalingen zijn spel. Je hebt geen account nodig.

## Op de tablet

1. Open de link één keer met internet in een normaal tabblad van Chrome.
2. Wacht tot links onderaan **Offline klaar** staat. Tik erop voor uitleg.
3. Voeg de app via het Chrome-menu aan het startscherm toe om met één tik te spelen. Het knopje met de vier hoeken geeft volledig scherm.

## Bioscoopje spelen

- Tik op een tijd en kies een of meer stoelen. Geel betekent gekozen, grijs betekent bezet.
- Kies snacks met de plusknop of tik op het plaatje. Je kunt ook direct naar de kassa.
- Typ een verzonnen achternaam of tik op de dobbelsteen.
- Tik bij **Pinnen** op de speelpas. Bij **Contant** tel je munten en briefjes. De kassa rekent het wisselgeld uit.
- Met **Later betalen** leg je de stoelen alvast vast. Zoek het kaartje onder **Reserveringen** om alsnog af te rekenen. Met **Laat binnen** stempel je het kaartje af.
- Verkoop in de pauze ook losse drankjes en snacks via **Alleen snacks**.
- Speeltijden zijn fantasietijden. Ga via **Reserveringen → Nieuwe speeldag** om één voorstelling of de hele kassa leeg te maken. Hiervoor is een extra bevestiging nodig.

## Lokale opslag

De app bewaart bestellingen in IndexedDB op dit apparaat in deze browser. Je kunt een begonnen bestelling in hetzelfde tabblad hervatten. De app verstuurt geen ingevoerde namen, stoelkeuzes of betalingen. Bij het wissen van de sitegegevens verdwijnen de bestellingen en moet je de app opnieuw online openen. Gebruik voor het spel verzonnen namen.

## Techniek

Statische HTML, CSS en JavaScript zonder bouwstap. De serviceworker bewaart ook alle illustraties, iconen en lettertypen lokaal. Gebruik HTTPS of een lokale webserver op localhost. Verhoog bij wijzigingen de cacheversie in `sw.js`. De lettertypen Fredoka en Nunito vallen onder de SIL Open Font License. Beide licenties staan in `assets/`.

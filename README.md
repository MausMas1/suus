# Speelstad van Suze & Lilou

[Open Speelstad](https://mausmas1.github.io/suus/) · [Knipvellen voor alle speelplekken](https://mausmas1.github.io/suus/speelkaarten.pdf)

Een Nederlandstalige speelstad voor een liggende tablet. Twee kinderen kunnen samen winkeltje spelen, kaartjes verkopen en verhalen typen. Alle betalingen zijn voor de lol.

## Eerste keer op de tablet

1. Open de link met internet in een normaal Chrome-tabblad. Zie je de vorige bioscoopversie nog? Wacht even en herlaad de pagina.
2. Wacht tot onderaan het plein **Offline klaar** staat. Daarna kun je zonder internet verder spelen. Gebruik steeds dezelfde browser op dezelfde tablet.
3. Voeg Speelstad via het Chrome-menu aan het startscherm toe om met één tik te spelen. Het knopje met de vier hoeken geeft volledig scherm.

## Het plein

- Kies de bioscoop, friettent, ijssalon, supermarkt, knuffeldokter, kapsalon, het postkantoor, treinstation of speurbureau. Tik op het logo om terug te gaan.
- **Verras me!** geeft een willekeurig spel voor in de kamer. In iedere winkel staan vier ideeën onder **Speelkaart**. Voor een spelkaart hoef je niets af te rekenen.
- Via **Knipvellen** kun je één vel per speelplek printen. Op het laatste blad staan speelgeld en twee passen.
- Kies in **Notitieboek** het tabblad **Suze**, **Lilou** of **Samen**. Typ op een blad, kies een kleur en tik op het plaatje om de sticker te veranderen. Een schrijfidee wordt pas aan je tekst toegevoegd als je erop tikt. De drie tabbladen zijn zonder wachtwoord toegankelijk. Een blad weggooien kan alleen na een waarschuwing.

## Bioscoop en kassa

- Tik op een filmtijd. Op de groene bank zijn er drie plaatsen (1–3) en op de grijze bank rechts vier (4–7). Via **Naam bank** kun je de rechterbank later wit noemen. De stoelnummers blijven gelijk.
- Rood is vrij, geel gekozen en grijs bezet. Kaartjes uit de oude zaal blijven onder **Oude opstelling** beschikbaar. Ze blokkeren de nieuwe stoelen niet.
- Kies snacks met de plusknop of via het plaatje. Reken in elke winkel en in de bioscoop direct af zonder naam. Tik bij **Pinnen** op de speelpas. Bij **Contant** tel je munten en briefjes. De kassa berekent het wisselgeld.
- Alleen bij **Later betalen** in de bioscoop vul je een achternaam in of verzin je er een met de dobbelsteen. Tik op **Reserveren**. Via **Reserveringen** kun je het kaartje later afrekenen zonder de naam opnieuw in te vullen.
- Stempel een betaalde bestelling af. In de bioscoop laat je de bezoeker binnen, op het station knip je een kaartje.
- Met **Reserveringen → Alle reserveringen wissen → Ja, wissen** verwijder je na een waarschuwing alle bioscoopreserveringen met hun snacks, ongeacht het zoekfilter. Losse snackbonnen, andere winkels en notities blijven staan.
- **Nieuwe speeldag** maakt na extra bevestiging de gekozen voorstelling of de huidige winkel leeg. Vanuit **Alle bonnen** kun je alle kassa’s samen legen. Notities blijven altijd apart.

## Opslag op de tablet

Bestellingen staan in IndexedDB. Het kladje van een lopende bestelling blijft in hetzelfde tabblad beschikbaar. Notities, geluid en de naam van de bank staan in de lokale browseropslag. De app verstuurt geen ingevoerde namen, notities, stoelkeuzes of betalingen. Er is geen account, synchronisatie of online reservekopie. Wie de sitegegevens wist, verwijdert ook de notities en bonnen. Gebruik verzonnen namen.

## Techniek

Statische HTML, CSS en JavaScript zonder bouwstap. Publiceer via HTTPS of gebruik lokaal een webserver op localhost. De serviceworker bewaart ook alle afbeeldingen, het knipvel en de lettertypen. Houd de lijst en versie in `sw.js` actueel. De lettertypen Fredoka en Nunito vallen onder de SIL Open Font License. Beide licenties staan in `assets/`.

Voer de controles voor het assortiment, de stoelen en de offline bestandslijst uit met een recente versie van Node via `node --test tests/*.test.mjs`.

# Hra o vesmírné stanici: předávka (stav k 11. 12. 2026, verze v17)

Pošli novému chatu tenhle soubor (nebo odkaz na fileStorage) a může se pokračovat.

## Cíl hry
Udržet stanici v chodu. Stroje se rozbíjejí. Ve finále se odlétá raketou (10× raketové palivo + řídicí jednotka).

## Stroje
- Catcher (2×): chytá asteroidy (sprite zatím není)
- RES: asteroid → surovina (nový sprite poruchy zatím není)
- HEAT: led → voda (HEAT_L = tavicí blok, HEATER_kapacita4 = nádrž na 4 itemy)
- Ox: voda → O2 + H2 (sprite zatím není)
- FAB: 1 → 1, základní věci
- ASS: 1–2 → 1–2, pokročilé, od půlky hry (sprite zatím není)
- Vodíkový generátor: nádrž H2 (10 itemů), generátor, vodní nádržka (2 itemy), transformátor se 3 pojistkami, spoje SPOJ_*, podpěry
- Rafinerie: koncept schválen („perfektní“), ale zatím se nerozvíjí

## Soubory
- Sprity: kořen balíku (lokálně ~/vodik-generator/v17/)
- RECEPTY.txt, STROM_vyroby.png: výrobní strom a indexy itemů
- itemy_mini_spritesheet.png: 23 itemů po 32×32, nové VŽDY na konec
- PORUCHY.txt a PORUCHA_*.png: poruchy a overlaye
- ROZLOZENI.txt: pozice dílů generátorové sestavy
- skripty.zip: generátory v Pythonu (Pillow), poslední gen24.py (overlaye), gen23.py (strom, poruchy, itemy)
- vstupy.zip: původní uživatelovy sprity (HEAT_L, HEAT_R, FAB, itemy)
- POZNAMKY.md: celá historie práce a zpětné vazby

## Formát spritesheetů
- Kresba v nativním rozlišení, export 2× (nearest). Výška snímku 256.
- Šířky: H2 160, generátor 224, vodní nádržka 352, trafo 192, HEAT_L 256, FAB 384, rafinerie 256.
- Uživatelův program bere pevnou velikost snímku, začátek a pak cx/cy.
- Většina sheetů má vlevo popiskový sloupec široký 1 snímek (animace od cx = 1). FAB_* mají layout jako originál bez popisků (14×5).

## Overlaye poruch (v17)
Pustit normální idle animaci a přes ni na stejnou pozici overlay (24 snímků, smyčka, cx 1–24):
trafo_vinuti, trafo_pojistka1–3, generator, h2_nadrz, voda_nadrz, heat (na HEAT_L), fab.
Prasklá pojistka = původní design z TRAFO_pojistka_rozbiti + blikající vykřičník.

## Co uživatel chce
- Styl jako HEAT/FAB, málo detailů, velké viditelné pohyblivé části. Žádné turbíny.
- Item ve stroji vypadá stejně jako v inventáři.
- Existující schválené designy upravovat, nekreslit znovu.
- „Jako u heateru“ = zkopírovat doslova.
- Trafo: vlevo shoří vinutí, vpravo pojistky. HEAT se rozbíjí v levé části. FAB a RES jdou opravit rukama.
- Na fileStorage nenahrávat náhledy ani staré verze.
- Odpovědi česky a krátce.

## Otevřené
- Hard lock: shořelé trafo = FAB bez proudu nevyrobí díl na opravu. Návrh: ruční klika na nouzový proud / ruční pohon FABu. Bez rozhodnutí.
- Chybí sprity: RES porucha, Catcher, Ox, ASS, raketa; animace opravy poruch (kromě výměny pojistky).
- Nápady na další stroje: Recyklátor, Laboratoř, Skleník, Pec, Montážní dok.

## Jak spustit skripty
python3 -m venv venv && venv/bin/pip install pillow
Skripty mají absolutní cesty na server (/home/hub/users/…/vodik-generator) a navazují na sebe a na výstupy starších verzí; na jiném stroji je potřeba cesty upravit. Pro nové úpravy stačí vycházet z hotových PNG.

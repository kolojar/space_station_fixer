MAPA stanice, dveře a výtahy. Všechny soubory jsou 1× (1 pixel obrázku = 1 pixel hry) a všechna čísla níže také.

SOUBORY
MAPA_stanice.png         1984×2272, stanice pro KRÁTKOU verzi
MAPA_dlouha_stanice.png  1984×2272, stanice pro DLOUHOU verzi (plošina odpalové plochy vlevo od rakety)
MAPA_pozadi_velke.png    3968×4544, hvězdné pozadí pro obě verze, kreslit na (−992, −1136) vůči stanici
MAPA_pozadi_velke.txt    poznámka k pozadí
DVERE_pruchod.png        dveře v průchodech
VYTAH_pozadi.png         kabina výtahu za panáčkem
VYTAH_dvere.png          dveře kabiny před panáčkem
MISTNOST_odemceni.png    zakrytí zamčené místnosti

Vrstvy odspodu: pozadí, stanice (krátká nebo dlouhá), stroje.
Obě verze stanice mají stejné místnosti a stejné souřadnice.
Stroj se pokládá spodní hranou snímku na podlaha_y, vodorovně doprostřed místnosti.

MÍSTNOSTI (x; y; šířka; výška; podlaha_y)
ROCKET; 896; 176; 288; 288; 448
GEN;    128; 544; 416; 288; 816
STOR;   880; 608; 320; 224; 816
CPT;   1536; 400; 320; 144; 528
HEAT;  1536; 672; 336; 160; 816
OX;     256; 992; 288; 160; 1136
HIB;    896; 992; 288; 160; 1136
FAB;    240; 1360; 304; 160; 1504
ASS;    848; 1312; 384; 208; 1504
RES;   1536; 1232; 352; 288; 1504
CATCH; 1292; 2032; 384; 144; 2160
THR;    208; 1584; 336; 240; 1808

PAD (jen dlouhá verze): kreslí se na x=280, y=298.

VÝTAHY
Levý výtah vede až k raketě a k odpalové ploše (v krátké i dlouhé verzi), žebřík ve stropě STOR už není.
Šachta je široká 80; levý x=656, pravý x=1344. Snímek kabiny 72×96, x kabiny = x šachty + 4, spodní hrana = podlaha_y + 3. Na mapě kabiny nejsou.

DVEŘE (DVERE_pruchod.png, snímek 32×100, sloupec 0 je popisek)
Vrstva před panáčkem, kreslit na (x − 16, podlaha_y − 100).
Řádky: 0 zavřené (12), 1 otevírá (16), 2 zavírá (16), 3 zamčené (12), 4 odemčení (48). Otevřené = poslední snímek řádku 1.
místnost; x středu; podlaha_y
GEN 550; 816 | OX 550; 1136 | FAB 550; 1504 | THR 550; 1808
STOR 874; 816 a 1206; 816
HIB 890; 1136 a 1190; 1136
ASS 842; 1504 a 1238; 1504
CPT 1530; 528 | HEAT 1530; 816 | RES 1530; 1504

MISTNOST_odemceni.png: dlaždice 64×64 na zakrytí zamčené místnosti; řádek 0 zakryto, řádek 1 odkrytí (21 snímků).

POZNÁMKY K MÍSTNOSTEM
CATCH (rámec 608×128 na x=1180): CATCH1 x=0, CATCH2 x=432, MISTNOST_SKLAD x=232, MISTNOST_JERAB x=112.
THR (rámec 496×192 na x=0, spodní hranou na podlaha_y): tryska x=0 (přečnívá vlevo do vesmíru, stěna trysky = levá stěna místnosti), reaktor x=224, drtič x=320, zásobník x=352, výškoměr x=460.
STOR: soubory skladu jsou ve složce STOR.

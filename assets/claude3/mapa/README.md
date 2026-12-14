# Mapa stanice, dveře a výtahy

```
MAPA 3968×4544 px (2× měřítko jako sprity).
Vrstvy odspodu: MAPA_pozadi.png, MAPA_stanice.png, stroje.
Stroj se pokládá spodní hranou snímku na podlaha_y, vodorovně doprostřed místnosti.
Výtahy (šachta šířky 160): levý x=1312, pravý x=2688; kabina VYTAH_pozadi.png (za panáčkem) + VYTAH_dvere.png (před panáčkem), 144×192, x kabiny = x šachty + 8, spodní hrana = podlaha_y + 6. Na mapě kabiny nejsou.

ROCKET; x=1792; y=352; šířka=576; výška=576; podlaha_y=896
GEN; x=256; y=1088; šířka=832; výška=576; podlaha_y=1632
STOR; x=1760; y=1216; šířka=640; výška=448; podlaha_y=1632
CPT; x=3072; y=800; šířka=640; výška=288; podlaha_y=1056
HEAT; x=3072; y=1344; šířka=672; výška=320; podlaha_y=1632
OX; x=512; y=1984; šířka=576; výška=320; podlaha_y=2272
HIB; x=1792; y=1984; šířka=576; výška=320; podlaha_y=2272
FAB; x=480; y=2720; šířka=608; výška=320; podlaha_y=3008
ASS; x=1696; y=2624; šířka=768; výška=416; podlaha_y=3008
RES; x=3072; y=2464; šířka=704; výška=576; podlaha_y=3008
CATCH; x=2584; y=4064; šířka=768; výška=288; podlaha_y=4320
THR; x=416; y=3168; šířka=672; výška=480; podlaha_y=3616

STOR: velký sklad, snímek 480×352 (SKLAD_vyzadani, SKLAD_klid).
CATCH (rámec 1216×256 na x=2360): CATCH1 x=0, CATCH2 x=864, MISTNOST_SKLAD x=464, MISTNOST_JERAB x=224.
THR (rámec 992×384 na x=-2, polohy částí níže jsou v rámci, spodní hranou na podlaha_y): tryska x=0 (přečnívá vlevo do vesmíru, stěna trysky = levá stěna místnosti), reaktor x=448, drtič x=640, zásobník x=704, výškoměr x=920. Viz THR_ROZLOZENI.txt.

```
## Velké pozadí
```
MAPA_pozadi_velke.png 7936×9088 px (dvojnásobek mapy).
Kreslit na (−1984, −2272) vůči mapě stanice; MAPA_stanice.png a všechny souřadnice zůstávají beze změny.
Nahrazuje MAPA_pozadi.png.

```
## Dveře a odemykání
```
DVEŘE V PRŮCHODECH – DVERE_pruchod.png, snímek 64×200 px.
Vrstva před panáčkem. Kreslit na (x−32, podlaha_y−200).
Řádky: 0 zavřené (12), 1 otevírá (16), 2 zavírá (16), 3 zamčené (12), 4 odemčení (48). Otevřené = poslední snímek řádku 1. cx od 1.

místnost; x středu; podlaha_y
GEN; 1100; 1632
OX; 1100; 2272
FAB; 1100; 3008
THR; 1100; 3616
STOR; 1748; 1632
STOR; 2412; 1632
HIB; 1780; 2272
HIB; 2380; 2272
ASS; 1684; 3008
ASS; 2476; 3008
CPT; 3060; 1056
HEAT; 3060; 1632
RES; 3060; 3008

MISTNOST_odemceni.png: dlaždice 128×128 na zakrytí zamčené místnosti (řádek 0), odkrytí řádek 1 (21 snímků).

```

## Soubory
- MAPA_stanice.png
- MAPA_pozadi.png
- MAPA_pozadi_velke.png
- DVERE_pruchod.png
- VYTAH_pozadi.png
- VYTAH_dvere.png
- MISTNOST_odemceni.png

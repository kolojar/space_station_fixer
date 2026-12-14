# CATCH – chytání asteroidů

## CATCH1.png (kleště, zleva), CATCH2.png (harpuna, zprava) – snímek 352×256
cy0 klid; cy1–10 chytání (po 2 řádcích na druh: měděný, ledový, železný, křemíkový, uhlíkatý); cy11–15 čeká; cy16–26 nechytí (plný sklad).

## MISTNOST_SKLAD.png – snímek 368×256
cy0 sklad prázdný; cy1–5 druh asteroidu, sloupce = počet 1–4.

## MISTNOST_JERAB.png – snímek 768×256, 16 snímků
cy0 jeřáb stojí; cy1–15 zleva (3 řádky na druh); cy16–30 zprava.

## Složení místnosti (rámec 1216×256)
MISTNOST_SKLAD x=464, MISTNOST_JERAB x=224, CATCH1 x=0, CATCH2 x=864.

## Ostatní
ASTEROIDY_velke.png – 5× 64×64 (měděný, ledový, železný, křemíkový, uhlíkatý). ASTEROIDY_rotace.png – rotace kamene.

## Přílet asteroidu
```
ASTEROID: MÍSTA, KDE SI HO PŘEVEZME ANIMACE (střed kamene, kámen je teď 64×64)

                        v rámečku stroje 352×256    v mapě 3968×4544
CATCH1 (zleva)          x=36,  y=48                 x=2396, y=4112
CATCH2 (zprava)         x=316, y=224                x=3540, y=4288

PŘÍLET: dovez asteroid na bod a spusť chytání (nebo nechytí) od snímku 0.
ODLET (jen nechytí): snímek 15 ho kreslí na stejném bodě, od snímku 16 ho převezmi.
RYCHLOST (px mapy na snímek, 12 sn./s): CATCH1 přílet +12,+2 / odlet -12,-2; CATCH2 opačně v ose x i y.
```

## Soubory
- CATCH1.png
- CATCH2.png
- MISTNOST_SKLAD.png
- MISTNOST_JERAB.png
- ASTEROIDY_velke.png
- ASTEROIDY_rotace.png

# Itemy a výroba

itemy_mini_spritesheet.png – ikony 32×32 v jedné řadě, nové itemy se přidávají jen na konec.

| č. | item |
|---|---|
| 0 | železo |
| 1 | repair kit |
| 2 | led |
| 3 | voda |
| 4 | kyslík |
| 5 | vodík |
| 6 | asteroid měděný |
| 7 | asteroid ledový |
| 8 | asteroid železný |
| 9 | pojistka |
| 10 | měděná cívka |
| 11 | měď |
| 12 | asteroid křemíkový |
| 13 | křemík |
| 14 | deska |
| 15 | motor |
| 16 | řídicí jednotka |
| 17 | asteroid uhlíkatý |
| 18 | uhlík |
| 19 | raketové palivo |
| 20 | sklo |
| 21 | chladič |
| 22 | čerpadlo |
| 23 | kámen |
| 24 | stavební panel |
| 25 | tepelný štít |

Políčka 26–30 v sheetu patří jen do dlouhé verze.

## Recepty (vstup → výstup)
- Catcher ×2 → vesmír → asteroidy (6, 7, 8, 12, 17)
- RES → každý asteroid → navíc 1× kámen (23)
- RES → ledový asteroid (7) → led (2)
- RES → měděný asteroid (6) → měď (11)
- RES → železný asteroid (8) → železo (0)
- RES → křemíkový asteroid (12) → křemík (13)
- RES → uhlíkatý asteroid (17) → uhlík (18)
- HEAT → led (2) → voda (3)
- Ox → voda (3) → kyslík (4) + vodík (5)
- Generátor → vodík (5) → elektřina + voda
- FAB → měď (11) → měděná cívka (10)
- FAB → měděná cívka (10) → pojistka (9)
- FAB → železo (0) → repair kit (1)
- ASS → železo (0) + voda (3) → chladič (21)
- ASS → křemík (13) + kyslík (4) → sklo (20)
- ASS → cívka (10) + železo (0) → motor (15)
- ASS → cívka (10) + sklo (20) → deska (14)
- ASS → motor (15) + chladič (21) → čerpadlo (22)
- ASS → deska (14) + čerpadlo (22) → řídicí jednotka (16)
- Rafinerie (později) → uhlík (18) + vodík (5) → raketové palivo (19)
- Raketa (později) → 10× raketové palivo (19) + řídicí jednotka (16) + 4× tepelný štít (25) → odlet ze stanice
- FAB → kámen (23) → stavební panel (24)
- ASS → stavební panel (24) + uhlík (18) → tepelný štít (25)
- HIB → kyslík (4) → udržuje posádku
- Stavba → stavební panely (24) → odemknutí místnosti (návrh, až po odemčení RES: CATCH 3, CPT 6, ASS 8, ROCKET 12) a záplata trupu 1 panel

## Soubory
- itemy_mini_spritesheet.png
- STROM_vyroby.png

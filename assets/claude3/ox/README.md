# Ox – rozdělovač vody

Voda → kyslík (vlevo, 0,5×) a vodík (vpravo, 1×). Kyslík = azurová, vodík = oranžová.

## OX_HLAVNI.png – snímek 352×256 (včetně potrubí)
| cy | stav |
|---|---|
| 0 | vypnuto bez vody |
| 1 | vložení vody (láhev se odebere) |
| 2 | vypnuto s vodou |
| 3 | start |
| 4 | běh |
| 5 | zastavení |
| 6 | vložení vody za běhu |
| 7–11 | celý cyklus 1/5 až 5/5 (120 snímků) |

## OX_NADRZ_KYSLIK.png a OX_NADRZ_VODIK.png – snímek 80×256
Regály lahví (kyslík max. 2, vodík max. 4). Řádky po sobě: klid po půl lahvi, plnění, odebrání lahve („Lahev“) a řádky „Cyklus“ sladěné s cy7–11 hlavní části. Přesný stav je napsaný v popisku řádku.

## PORUCHA_ox_*.png – překryv 352×256, 24 snímků
Anoda, katoda, prasklá komora, trubka kyslíku, trubka vodíku. Kreslí se přes OX_HLAVNI cy2 (vypnuto s vodou).

## Soubory
- OX_HLAVNI.png
- OX_NADRZ_KYSLIK.png
- OX_NADRZ_VODIK.png
- PORUCHA_ox_anoda.png
- PORUCHA_ox_katoda.png
- PORUCHA_ox_komora.png
- PORUCHA_ox_trubka_kyslik.png
- PORUCHA_ox_trubka_vodik.png

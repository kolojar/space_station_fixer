# HIB – hibernace

```
HIB – hibernace (plástve, 26 míst). Rámec 576×288 px, spodní hrana na podlahu místnosti HIB (x=1792, spodní hrana y=2272).
12 snímků/s, cx od 1 (sloupec 0 je popisek, má šířku snímku).

Pořadí kreslení: HIB_zaklad, HIB_monitor, HIB_trubka, buňky HIB_plastev, HIB_nadrz_O2.

HIB_nadrz_O2 (128×288, samostatný objekt, v rámci na x=0, y=0): 0–6 stav 0–6 dílků plynu; 7–12 plnění 0→1 … 5→6; 13–18 spotřeba 6→5 … 1→0.
HIB_monitor (56×180) v rámci na x=516, y=80; řádek 0 klid, 1–3 tvorba a uspání klona (72 snímků), pak spusť uspání buňky.
Trubka je pevnou součástí HIB_zaklad. HIB_trubka (32×48) = jen proudění, v rámci na x=84, y=160; řádek 0 teče, 1 prázdná (0 dílků).
HIB_plastev (56×64): 0 prázdná, 1 spí, 2 uspání, 3 probuzení. Kreslit v pořadí níže (spodní řady překrývají horní).
Pozice buněk v rámci (x, y levý horní roh, px):
1: 112, 54
2: 168, 54
3: 224, 54
4: 280, 54
5: 336, 54
6: 392, 54
7: 448, 54
8: 140, 102
9: 196, 102
10: 252, 102
11: 308, 102
12: 364, 102
13: 420, 102
14: 112, 150
15: 168, 150
16: 224, 150
17: 280, 150
18: 336, 150
19: 392, 150
20: 448, 150
21: 140, 198
22: 196, 198
23: 252, 198
24: 308, 198
25: 364, 198
26: 420, 198

```
Nádrž má 6 podnádrží s písty a pružinami: plyn píst stlačuje, pružina ho při spotřebě vytlačuje.

## Soubory
- HIB_zaklad.png
- HIB_monitor.png
- HIB_trubka.png
- HIB_plastev.png
- HIB_nadrz_O2.png

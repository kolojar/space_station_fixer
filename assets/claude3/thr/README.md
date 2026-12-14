# THR – tryska a udržování výšky

```
THR – udržování orbity (v38). Celý stroj 992×384 px, snímky 384 px vysoké, stejná spodní hrana (podlaha se napojuje).
12 snímků/s, animace od cx = 1, 24 snímků na řádek.

část            šířka snímku  x v rámci
THR_tryska      448           0
THR_reaktor     192           448
THR_drtic       280           640
THR_zasobnik    216           704
THR_vyskomer    72            920
Pořadí kreslení: výškoměr, zásobník, drtič, reaktor, tryska.

ŘÁDKY (cy)
zásobník: 0–10 stojí s 0–10 kameny; 11–20 výdej ze stavu 10, 9 … 1; 21–30 plnění 0→1, 1→2 … 9→10
drtič:    0 klid; 1–4 drcení jednoho kamene (96 snímků)
reaktor:  0–3 klid s násypkou 0/3 … 3/3; 4–7, 8–11, 12–15 plnění 1., 2., 3. třetiny; 16–17 nabíjení;
          18–20 hoření 3/3, 21–23 hoření 2/3, 24–26 hoření 1/3; 27 dohasnutí
tryska:   0 klid; 1 zážeh; 2 hoření (smyčka); 3 vypnutí

VÝŠKOMĚR – 4 vrstvy přes sebe, snímky 72×384, všechny na x=920 (kreslit v tomto pořadí):
  THR_vyskomer_zaklad    jeden statický snímek (cx=1, cy=0)
  THR_vyskomer_hladina   řádek = výška po 2,5 % (cy 0–40, sudé = dílek, liché = meziúroveň), 8 snímků, blikající dioda
  THR_vyskomer_sipky     cy 0 klesá, cy 1 stoupá; 6 snímků
  THR_vyskomer_vystraha  cy 0: blikající trojúhelník a dioda dole, 8 snímků; zobrazit jen při výšce <= 20 %

PRŮBĚH ZÁŽEHU
1. 3× za sebou: výdej kamene (24) → drcení (96) a současně plnění další třetiny násypky (96).
2. Nabíjení (48). 3. Zážeh trysky (24). 4. Hoření 3/3 → 2/3 → 1/3 (každé 72 snímků, lze opakovat
dokola pro delší zážeh). 5. Dohasnutí + vypnutí trysky (24).
Řádek hladiny vybírá hra podle aktuální výšky: cy = round(výška_v_% / 2,5).

NÁVRH HODNOT
1 dílek snímku = 1 % výšky; klesání 1 % za 10 s; jeden zážeh ze 3 kamenů +40 %; výstraha pod 20 %.
Plný zásobník (10 kamenů) = 3 zážehy, asi 20 minut provozu.

Na mapě: místnost THR (x=416, y=3168, 672×480, podlaha_y=3616); rámec stroje x=-2, spodní hrana na podlaha_y.
Zásobník: vsypka je vlevo nahoře.

```

## Soubory
- THR_tryska.png
- THR_reaktor.png
- THR_drtic.png
- THR_zasobnik.png
- THR_vyskomer_zaklad.png
- THR_vyskomer_hladina.png
- THR_vyskomer_sipky.png
- THR_vyskomer_vystraha.png

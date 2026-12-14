---
name: learning_pixelart_sprite_do_tilesetu
description: Pixelart sprite do hry podle tilesetu uživatele – zjistit velikost „pixelu“, převzít paletu, bez Pillow
metadata:
  type: reference
---

**Kontext:** 2026-12-08 uživatel poslal svůj tileset (odkaz na fileStorage) a chtěl pixelart 64×64 px stroje na tavení ledu na vodu, styl vesmírné stanice, lehký design.

**Detail:**
- Tileset má dlaždice 64×64 px, ale jeden „pixel“ kresby je 4×4 px, takže reálná mřížka je 16×16. Sprite se kreslil v ní a v barvách z tilesetu.
- Na serveru není Pillow; PNG se četlo a zapisovalo vlastním kódem v Pythonu.
- Dodáno: statický sprite 64×64 s průhledným pozadím, animace 4 snímky (256×64) a zvětšený náhled.
- Stažení i nahrání na fileStorage šlo přes `agent-browser` (nahrávací pole `#multiFileInput`), viz [[learning_pdf_na_html_a_filestorage]].

**Pokračování (2026-12-09):**
- Zvětšení 16×16 → 32×32: automaticky Scale2x (každý pixel 2×2 + vyhlazení hran), nové detaily nepřibývají; uživateli to říct na rovinu.
- Level z tilesetu: skripty a soubory ze session na jiném počítači (Aladin) na serveru nejsou; při restartu session se level musel stavět znovu. Uživatel chtěl: samostatné moduly místností, 5dlaždicové tunely mezi nimi, zkosené rohy (poloměr 3 dělal špičky u 5dlaždicových místností, stačí 2), méně náhodných dekorací, každá místnost jako vlastní obrázek, bublinové popisky, jednobarevný styl. Náhled už nechce.
- Animovaný sprite ohřívače zůstal na nepřipojeném počítači, v levelu je zatím poskládaný z dlaždic.

**Úpravy levelu (2026-12-09, později):**
- Zpětná vazba k levelu: nové dlaždice vždy přidávat na KONEC sheetu, aby se pozice už odeslaných nezměnily (sheet 2048×2048, pozice v `nove_dlazdice.json`). Tileset lze otáčet o násobky 90° (ramena CATCH z otočených jeřábů).
- RES větší, 2 patra, nádrže; trubka STOR→RES jen designová (neprůchodná); ASS a HIB bez průchodu; robot se do mapy nevkládá.
- Ohřívač z odkazu zvětšen 3× (6×3 dlaždic), prosté zvětšení = větší pixely než okolí; nabídnuto překreslení.
- Dlaždice 3×2 vpravo v CATCH jsou ve skutečnosti výtahové kabiny na lanech (oboustranně), ne pro CATCH. Stěny je třeba zpestřovat (okénka, mřížky, světelné pásy, potrubí, nýty, výstražné pruhy).

**Ohřívač HEAT po půlkách (2026-12-09):**
- Sprite nativně 192×128 (zobrazeno 2×); rozdělen na levou (násypka, rozpouštěč; idle 4 + tání kostky 14 snímků) a pravou polovinu (nádrž; 5 hladin po 4 snímcích + 4 přechody po 9 snímcích). Generátor v Pythonu (`gen.py` ve scratchpadu), výstup HEAT_L/HEAT_R.png + heat_anim.json, 10 fps.
- Uživatel: animace perfektní, ale řez musí být přesně uprostřed (ne na pixelu 134), zlehčit trubku mezi půlkami a ovládací panel vlevo, násypka menší. Při dělení sprite na dvě části rovnou dělit v polovině šířky.

**HEAT – stejné rozměry půlek (2026-12-09, večer):**
- Obě půlky mají sheet 3752×2304 (14×9 snímků po 268×256); pravá je ve snímku zarovnaná doprava, proto `origin_px` pravé půlky [116, 0] místo [268, 0]. Trychtýř zúžen (deska 81→46 px, 21 řádků), spodek a krk beze změny. Nahráno na fileStorage (platnost do 16. 12. 2026).
- Přílohy `{{priloha:…}}` z hubu se někdy nenačtou (jen zástupná značka); pak se zeptat, o které soubory jde. Generátor `gen.py` má zálohu `gen_backup.py`.

**Další stroje (2026-12-09, noc):**
- HEAT v2: JSON vypuštěn, snímek 256×256 u obou půlek, řez na x=128, sheet 3584×2304 (14×9), méně detailů (mřížka soklu, pára, bubliny).
- KIOSK (přístup do úložiště: terminál s obrazovkou + úložná věž s výdejem): nejdřív 2 půlky, pak jeden sprite 384×256 (nativně 192×128), sheet 14×3 (idle 4, vložení 14, výdej 14), obrys odlišný od ohřívače (šikmý kryt, kupole, seříznuté rohy, dvě nohy).
- FAB (fabrikátor, 1 item → jiný): portál „П“, 40 snímků procesu + 8 idle, sheet 14×4 (5376×1024), modrá kostka → oranžová kapsle. Uživatel chce delší a mechaničtější animace a odlišné obrysy strojů.
- Generátory: `gen_v2.py`, `kiosk.py`, `fab.py` ve scratchpadu; kontrola jen výběru snímků, uvádět to uživateli.

**FAB finální verze a itemy (2026-12-09):**
- FAB přepracován: vstupní item 16×16 jako u ohřívače, 48 snímků procesu (vjezd, sken, rozklad na bloky, tisk po vrstvách, odjezd) + 8 idle. Poslední verze: snímek 384×256 (nativně 192×128), sheet 14×5 (5376×1280), železný blok → repair kit; animaci uživatel označil za perfektní. Zmenšovat přestavbou rozložení, ne škálováním, aby item zůstal 16×16. Odkaz https://alba-rosa.cz/fileStorage/xMsULsqdgr5kgl38Fmx4 (do 16. 12. 2026).
- Spritesheet 9 itemů (iron, repair kit, led, voda, kyslík, vodík, železný asteroid, ledový asteroid, kámen) ve 32×32 i miniaturách 16×16 (do strojů se 32×32 nevejdou). Přebarveno do palety strojů; iron a repair kit převzaty pixel po pixelu z `FAB.png`. Poslední odkaz https://alba-rosa.cz/fileStorage/NeJj7e6ZWjZ8hnwvhWeK (do 16. 12. 2026).
- Uživatel chce, aby item v inventáři vypadal stejně jako ve stroji: itemy odvozovat přímo ze spritů strojů a rozměry hned ladit na jejich otvory.

**Kohoutek, lahev a kompletní balík (2026-12-09):**
- Itemový led sjednocen s kostkou v násypce ohřívače (16×16; 32×32 zvětšený).
- `HEAT_R_v2.png` (4928×3840, snímek 352×256): řádky 1–9 jako původní HEAT_R, řádky 10–15 tři animace čepování po 28 snímcích (z plné, ¾ a ½ nádrže; lahev = polovina nádrže; přijezd, odzátkování, plnění, zazátkování, odjezd).
- Skript animace přepsal lokální sheety itemů starou verzí: před nahráním je přegenerovat a zkontrolovat.
- Hosting fileStorage blokuje přímé stažení `.json`, jde přes `file.php`.
- Uživatel se velmi zlobil, že „všechny soubory z konverzace“ byly poskládané jen z posledních zpráv (13 souborů). Správně: projít celý přepis session (`~/.claude/projects/…/*.jsonl`) i všechny fileStorage odkazy a z každé věci vzít nejnovější verzi. Pozdější přestavba levelu po restartu bez kontextu byla horší než vyladěná verze, novější tedy nemusí být ta hlavní.
- Úplný balík (42 souborů, do 16. 12. 2026, bez hesla): https://alba-rosa.cz/fileStorage/vp8Gtyh4A9HuYpaWy56C

**Vodíkový generátor elektřiny (2026-12-10, rozpracováno):**
- Zadání: stroj ve stylu HEAT/FAB, vkládá se item vodíku, kapacita nádrže 10 itemů s ukazatelem plnosti; nejdřív návrhy, další info dodá uživatel.
- Zpětná vazba po kolech: širší, nádrž oddělená od generátoru (kvůli animacím, jako u ohřívače); „generátor“ jako zajímavý motor pohánějící celou vesmírnou stanici. Turbíny a lopatky k vodíkovému generátoru nechtěl.
- Industriální verze plná detailů zamítnuta: moc detailů a žádné viditelné pohyblivé části. Chce začít znovu: tři oddělené díly (nádrž, generátor, transformátor/pojistky), velké pohyblivé části, ukazovat rovnou animované.
- Poslední výběr: nádrž ve stylu N4 (tři trubice), ale vodík je **plyn** (ne hladina); transformátor mezi T1 a T3 s menší pákou; chtěl víc generátorů na plyn; propojení modulů nemusí být jen trubka u země.
- Poslední kolo (čeká na výběr): nádrže P1–P3, jeden transformátor, generátory H1–H6, propojení vrchem / hadice / víc tenkých vedení (doporučeno P2 + H3 + hadice). Výstupy v `~/vodik-generator/` (`v2_*.gif`), generátor `gen9.py` ve scratchpadu.
- 2026-12-10 schváleno: nádrž s plováky tlačenými plynem shora (bubliny rychlejší s plností, `v3_nadrz`), transformátor `v3_trafo`, generátor = řada palivových článků „C“ z v3 (pozdější řez článkem s žárovkou se líbil méně). Propojení modulů si uživatel rozmyslí. Vše v `~/vodik-generator/`, nahráno (do 20. 12. 2026): https://alba-rosa.cz/fileStorage/AAO3O3tqMcMtT26HWlct
- 2026-12-10 (pozdě večer): zvolené zapojení 2 (generátor na plošině, vodní nádržka na 2 itemy pod ním). Vodní nádržka = doslovná kopie animací heateru (HEAT_R_v2_kohoutek, jen zploštělé tělo); dále vložení/vyprazdňování vodíku po 1, transformátor s rozbitím a výměnou pojistek, pojistka jako 10. item. Aktuální sheety: `~/vodik-generator/v8/` (skripty v `~/vodik-generator/skripty/`, hlavní gen15.py). Zatím nenahráno na fileStorage, čeká se na zpětnou vazbu k v8.
- Zpětná vazba cestou k v8: prvky se mezi moduly nemají opakovat (z generátoru pryč to, co už má transformátor a nádrž), ale generátor musí mít drobné detaily, podle kterých se pozná. Trubky vedou z šedých hlavic, ne ze skla. Kabely do transformátoru tvoří okruh (jedním nabitý proud tam, druhým vybitý zpět). Když chce animaci „jako u heateru“, kopírovat ji doslova pixel po pixelu i s detaily; „podobná“ nestačila.
- 2026-12-10 v9 nahráno (do 20. 12. 2026): https://alba-rosa.cz/fileStorage/r1kPqe6E4vmqBOBgv6NV ; aktuální sheety `~/vodik-generator/v9/` (skript gen16.py): generátor start/došel vodík/přeplnění, dlouhé plnění vodní nádržky (bez žárovky a levé trubky z heateru), delší vodíkové animace.
- 2026-12-10 v10 (`~/vodik-generator/v10/`, skript gen17.py, zatím nenahráno): trubky v hlavici vodíkové nádrže, heaterové rysky (2 šedé + 1 jezdí s hladinou), přeplnění končí vypnutím + off idle. Sheety mají popiskový sloupec široký přesně 1 snímek vlevo (uživatelův program bere velikost snímku, začátek a cx/cy).
- 2026-12-10 v11 nahráno (do 20. 12. 2026): https://alba-rosa.cz/fileStorage/t8l0pODeRX1Qv9EMImdy ; `~/vodik-generator/v11/` (gen18.py): vodíková nádrž bez trychtýře, kanystr se zleva napojí víčkem do trysky, potrubí nad víkem, rysky v bočním sloupku; šedé rysky vodní nádržky na 1 a 2 itemech.
- 2026-12-10 v12 nahráno (do 20. 12. 2026): https://alba-rosa.cz/fileStorage/mUvmmcHWmro1ZTVzT29Z ; `~/vodik-generator/v12/` (gen19.py): heater s kapacitou 4 itemy, anténka bliká modře při plnění a oranžově při čepování, dlouhé plnění vody po čtvrtinách, generátor idle + plný výkon, spritesheety spojů `SPOJ_*` a `ROZLOZENI.txt`.
- 2026-12-11 v13 (gen20.py): podpěry generátoru jako vlastní sprite, žádné cákání z výpusti (vede do trubky), zaplavení rozdělené na zaplavení / smyčku / odvodnění, nový item cívka měděného drátu (recept FAB → pojistka, index 10). Do zipu stačí jen aktuální verze, staré ne. Nahráno: https://alba-rosa.cz/fileStorage/o3vteRuuEbSK1pzdmy9n (zip `vodik-generator_aktualni.zip`), soubory v `~/vodik-generator/v13/`. Sheety `GENERATOR_zaplaveni` (72 snímků), `GENERATOR_zaplaveno_smycka` (48, opakovatelná), `GENERATOR_odvodneni` (64, končí vypnutým generátorem) na sebe navazují bez skoku; `PODPERY_generatoru.png` je statický, pozice v `ROZLOZENI.txt`.
- 2026-12-11 v14 (gen21.py): výrobní strom (STROM_vyroby.png, RECEPTY.txt), FAB animace železo→repair kit, měď→cívka, cívka→pojistka (layout jako originál 14×5), nové itemy 11–16. Stroje ve hře: RES, HEAT, Ox, FAB (1→1), ASS (1–2→1–2, od půlky hry). **Na fileStorage nenahrávat náhledy (nahled_*), šetří se místo.**
- v14 nahráno bez náhledů: https://alba-rosa.cz/fileStorage/1j0gjcFPLRJzojQJzZSH ; soubory v `~/vodik-generator/v14/`. Měď má ve stromu dva kroky (asteroid → měď → cívka → pojistka), přidán křemík jako surovina pro ASS. Itemy: 11 měď, 12 křemíkový asteroid, 13 křemík, 14 deska, 15 motor, 16 těžební dron.
- Navržené další stroje pro delší hru (uživatel zatím nerozhodl): Recyklátor, Skleník, Pec, Laboratoř, Hangár dronů, Montážní dok; doporučeno začít Laboratoří a Recyklátorem.
- 2026-12-11 v15 (gen22.py, zatím nenahráno): rafinerie (uhlík + vodík → raketové palivo, 10× = odlet raketou), itemy 17–19, 2× Catcher chytají asteroidy, koncepty poruch strojů (PORUCHY.txt). Cíl hry: udržet stanici v chodu.
- 2026-12-11 v16 (gen23.py): místo dronu řídicí jednotka (nutná k odletu), propletený strom (nové sklo, chladič, čerpadlo; itemy 0–22). Poruchy: trafo vlevo vinutí / vpravo pojistky zvlášť, HEAT se rozbíjí v levé části (HEAT_L), FAB a RES jdou opravit rukama (jinak hard lock). Rafinerie: koncept schválen, zatím ji dál nerozvíjet.
- v16 nahráno na fileStorage bez náhledů: https://alba-rosa.cz/fileStorage/dJtoePS9eNILQE4aLlFS ; soubory v `~/vodik-generator/v16/`. Recepty: sklo = křemík + kyslík, chladič = železo + voda, deska = cívka + sklo, čerpadlo = motor + chladič, řídicí jednotka = deska + čerpadlo.
- Otevřené (upozorněno, uživatel zatím neodpověděl): hard lock při shořelém transformátoru, protože FAB bez proudu nevyrobí cívku ani pojistku na opravu. Navrženo: ruční klika na nouzový proud, nebo ruční pohon FABu.
- Při návrhu poruch hlídat, aby šla každá oprava provést i bez stroje, který porucha vyřadila.

**Poučení:** U návrhů strojů méně detailů a velké pohyblivé části, varianty po dílech a animované. Před kreslením herní grafiky si z tilesetu zjistit skutečnou velikost pixelu a paletu; samotný rozměr dlaždice nestačí. Při navazování na práci nebo sbírání výstupů nejdřív projít celý přepis session.

**Souvisí:** [[learning_pdf_na_html_a_filestorage]]

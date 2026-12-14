# Space Station Fixer – krátká verze

Space Station Fixer: hráč udržuje stanici a na konci z ní odletí. Robota ovládá bloky ve stylu Scratch nebo pseudo JS; před každou sub-misí napíše kód, který reaguje na události.

Krátká verze (dohrání max. 30 minut): stanice bez resource podů, odpalové plochy a recykleru.

Rozdělení na krátkou a dlouhou verzi je návrh; podle potřeby lze stroje přesunout.

Jak číst sheety: export je 2× nativní rozlišení (nearest). Animace 12 snímků/s.
Sloupec 0 (cx=0) je popisek řádku a má šířku jednoho snímku; animace začíná od cx=1. `cy` = řádek od 0.
Popisek není součást modelu. Snímky se kreslí spodní hranou na podlahu místnosti.

| složka | obsah |
|---|---|
| [ox/](ox/README.md) | Ox – rozdělovač vody |
| [vodik/](vodik/README.md) | Nádrž na vodík u generátoru a spoj |
| [catch/](catch/README.md) | CATCH – chytání asteroidů |
| [res/](res/README.md) | RES – rafinace asteroidů |
| [sklad/](sklad/README.md) | STOR – sklad |
| [thr/](thr/README.md) | THR – tryska a udržování výšky |
| [hib/](hib/README.md) | HIB – hibernace |
| [mapa/](mapa/README.md) | Mapa stanice, dveře a výtahy |
| [itemy/](itemy/README.md) | Itemy a výroba |

Balík obsahuje to, co se změnilo od posledního kompletního exportu. Generátor, vodní nádržka, trafo, podpěry, heater, FAB, rafinerie a jejich poruchy se nezměnily – platí z minulého exportu.

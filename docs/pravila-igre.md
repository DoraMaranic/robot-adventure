# Pravila igre

## Programski blokovi

| Blok | Što radi |
|---|---|
| **kad krene** | Početak programa. Izvršavaju se samo blokovi spojeni ispod njega. |
| **idi naprijed** | Robot napravi jedan korak u smjeru u kojem gleda. |
| **okreni se lijevo** | Robot se okrene ulijevo na mjestu. |
| **okreni se desno** | Robot se okrene udesno na mjestu. |
| **ponovi N puta** | Ponavlja blokove unutar sebe N puta (1–10). |

Kasnije: uvjet „ako je put ispred slobodan / inače” i petlja „ponavljaj dok nisi na cilju”.

## Mehanika igre

- Level je mreža polja. Polje može biti **tlo**, **prepreka** ili **cilj**.
- Robot počinje na startnom polju i gleda u zadanom smjeru.
- Blokovi se izvršavaju jedan po jedan, od vrha prema dolje.
- **Uspjeh:** robot stane na cilj → level je riješen.
- **Greška:** robot pokuša ući u prepreku ili izaći s mape → robot staje, igrač pokušava ponovno.
- **Nije gotovo:** blokovi su gotovi, a robot nije na cilju → igrač dodaje blokove.
- **Zvjezdice (1–3):** što manje blokova, to više zvjezdica (potiče korištenje petlje).

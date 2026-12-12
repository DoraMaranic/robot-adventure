# Blockly – istraživanje

**Blockly** je Googleova besplatna (Apache 2.0) biblioteka za vizualno programiranje: korisnik slaže blokove kao puzzle umjesto da piše kod. Na njoj se temelje Scratch, Code.org i slične igre za djecu.

## Zašto Blockly

- radi u pregledniku i lako se ubacuje u Next.js
- blokove definiramo sami (npr. „idi naprijed”, „okreni se lijevo”)
- blokovi se mogu spajati samo na smislene načine, pa djeca ne mogu napraviti sintaksnu grešku
- izgled se može prilagoditi (boje, oblik blokova)

## Kako ga koristimo

- instalacija: paket `blockly` u `frontend/package.json`
- Blockly treba DOM, pa se učitava tek u pregledniku (`import("blockly")` unutar `useEffect`)
- `Blockly.inject(div, { toolbox })` stvori editor u zadanom `div`-u
- blokove definiramo kao JSON i registriramo s `Blockly.common.defineBlocksWithJsonArray`
- `toolbox` određuje koji se blokovi nude s lijeve strane (svaki level može imati svoje)
- renderer `zelos` daje oble blokove kao u Scratchu
- program čitamo tako da krenemo od bloka „kad krene” i idemo kroz spojene blokove (`getNextBlock`, `getInputTargetBlock`)

## Gdje je u projektu

- `frontend/src/app/blockly/page.tsx` – stranica s editorom (http://localhost:3000/blockly)
- `frontend/src/app/blockly/blocks.ts` – definicije blokova

Dokumentacija: https://developers.google.com/blockly

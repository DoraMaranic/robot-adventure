# robot-adventure (RoboPathFinder)

Interaktivna igra za učenje osnova programiranja upravljanjem virtualnim robotom.
Djeca slažu vizualne blokove naredbi (kretanje, skretanje, petlje, uvjeti) kako bi robot stigao do cilja u labirintu.

## Tehnologije

| Dio      | Tehnologija             |
|----------|-------------------------|
| Frontend | Next.js (TypeScript, Tailwind CSS) |
| Backend  | Python, FastAPI         |
| Baza     | Supabase                |

## Struktura

```
backend/            FastAPI aplikacija
  app/
    api/routes/     API endpointi (health, levels, ...)
    core/config.py  Postavke (čitaju se iz .env)
    db/             Veza s bazom, početni planeti i leveli (seed.py)
    models/         SQLAlchemy tablice (planets, levels)
    services/       Dohvat podataka za endpointe
    schemas/        Pydantic modeli
    main.py         Ulazna točka aplikacije
  tests/            pytest testovi
frontend/           Next.js aplikacija
  src/app/          Stranice (App Router)
  src/lib/          API i Supabase klijenti
```

## Pokretanje

### Docker (sve odjednom)

Potreban je samo **Docker Desktop**. Iz korijena repozitorija:

```powershell
docker compose up --build
```

Pokrene bazu (Postgres), backend i frontend:

| Servis | Adresa |
|--------|--------|
| Frontend | http://localhost:3000 |
| Backend (API) | http://localhost:8000/api, dokumentacija na http://localhost:8000/docs |
| Baza | `localhost:5440` (`robo` / `robo` / `robopathfinder`) |

`docker compose down` gasi sve (baza ostaje u volumenu), a `docker compose down -v` briše i bazu. Nakon promjene koda ponovno pokreni `docker compose up --build`. Za razvoj s automatskim osvježavanjem koristi startup skriptu ispod, ali prije toga ugasi Docker frontend i backend (`docker compose stop frontend backend`) jer zauzimaju iste portove.

U Dockeru frontend dohvaća planete i levele na serveru preko `API_URL=http://backend:8000/api`. Lokalno se koristi `http://localhost:8000/api`.

### Brzo pokretanje (lokalno, s osvježavanjem)

Skripta postavi `.venv`, `node_modules` i `.env` datoteke ako nedostaju, podigne lokalnu bazu u Dockeru, a zatim pokrene backend i frontend. Za bazu mora biti pokrenut **Docker Desktop**. Ako nije, skripta upozori i backend koristi SQLite. `Ctrl+C` gasi backend i frontend, a baza ostaje raditi u pozadini.

Windows (PowerShell):

```powershell
.\startup.ps1
```

Git Bash / Linux / macOS:

```bash
./startup.sh
```

Portovi se mogu promijeniti: `.\startup.ps1 -BackendPort 8001 -FrontendPort 3001` ili `BACKEND_PORT=8001 FRONTEND_PORT=3001 ./startup.sh`.

### Ručno pokretanje

#### Backend

Potreban je Python 3.12+.

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements-dev.txt
copy .env.example .env   # koristi lokalni Postgres iz Dockera
docker compose up -d db   # iz korijena repozitorija
fastapi dev app/main.py
```

API je na http://localhost:8000, dokumentacija na http://localhost:8000/docs.

Testovi i lint:

```powershell
pytest
ruff check .
```

#### Frontend

Potreban je Node.js 20+.

```powershell
cd frontend
npm install
copy .env.example .env.local   # pa upiši Supabase podatke
npm run dev
```

Aplikacija je na http://localhost:3000.

## Baza i API

Backend koristi SQLAlchemy i PostgreSQL. Svi u timu imaju isti razvojni setup:

| Gdje | `DATABASE_URL` u `backend/.env` |
|------|----------------------------------|
| Lokalno (Docker, zadano) | `postgresql://robo:robo@localhost:5440/robopathfinder` |
| Supabase | connection string iz *Project Settings → Database* |
| Bez Dockera | `sqlite:///./robopathfinder.db` |

Lokalna baza je definirana u [docker-compose.yml](docker-compose.yml). Radi na portu **5440**, da se ne sudari s lokalno instaliranim PostgreSQL-om (5432 i dalje). Korisnik, lozinka i baza su `robo` / `robo` / `robopathfinder`. To su samo razvojne vrijednosti.

```powershell
docker compose up -d db      # podigni bazu (startup skripta to radi sama)
docker compose stop db       # zaustavi bazu (podaci ostaju)
docker compose down -v       # obriši bazu sa svim podacima
docker exec -it robopathfinder-db psql -U robo -d robopathfinder   # SQL konzola
```

Pri pokretanju backend sam stvori tablice koje nedostaju i doda početne planete i levele. Seed samo dodaje ono što nedostaje, a postojeće retke ne mijenja. Ako želiš ispočetka, pokreni `docker compose down -v`.

**Tablice:**
- `planets`: `slug`, `name`, `number` (redni broj planeta)
- `levels`: `planet_id`, `number` (redni broj unutar planeta), `name`, `difficulty`, grid (`width`, `height`, `walls`, start, `start_direction`, cilj), `hint`, `optimal_blocks`

Koordinate grida: `x` ide udesno, `y` prema dolje, a `(0, 0)` je gornje lijevo polje.

**Endpointi** (sve pod `/api`, interaktivno na http://localhost:8000/docs):

| Metoda | Putanja | Opis |
|--------|---------|------|
| GET | `/planets` | Svi planeti po redu, s brojem levela |
| GET | `/planets/{slug}` | Planet i kratki popis njegovih levela |
| GET | `/planets/{slug}/levels` | Svi leveli planeta (cijeli grid) |
| GET | `/planets/{slug}/levels/{number}` | Jedan level po rednom broju, npr. `/planets/selo/levels/2` |
| GET | `/levels/{id}` | Jedan level po ID-u |

Frontend planete i levele čita s ovih endpointa (`frontend/src/lib/api.ts`). Priče (tutoriali) su zasad u `frontend/src/game/tutorials.ts`.

**Anonimni način:** bez prijave igrač je gost. Može igrati sve, ali mu se ništa ne sprema (ni na backendu ni u pregledniku). Na ekranu planeta vidi oznaku „Gost”, a nakon levela poruku da se rezultat ne sprema. Stanje prijave je u `frontend/src/lib/session.tsx` (`useSession()`).

Novi level dodaješ u `LEVELS` u `backend/app/db/seed.py`. Test provjerava da je svaki level ispravan i da je cilj dostižan.

## Tim (Grupa 59 – Tim 1)

- Karla Barković (voditeljica)
- Dora Maranić
- Tadija Škugor

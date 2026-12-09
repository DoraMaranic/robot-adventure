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
    db/             Supabase klijent
    schemas/        Pydantic modeli
    main.py         Ulazna točka aplikacije
  tests/            pytest testovi
frontend/           Next.js aplikacija
  src/app/          Stranice (App Router)
  src/lib/          API i Supabase klijenti
```

## Pokretanje

### Backend

Potreban je Python 3.12+.

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements-dev.txt
copy .env.example .env   # pa upiši Supabase podatke
fastapi dev app/main.py
```

API je na http://localhost:8000, dokumentacija na http://localhost:8000/docs.

Testovi i lint:

```powershell
pytest
ruff check .
```

### Frontend

Potreban je Node.js 20+.

```powershell
cd frontend
npm install
copy .env.example .env.local   # pa upiši Supabase podatke
npm run dev
```

Aplikacija je na http://localhost:3000.

## Tim (Grupa 59 – Tim 1)

- Karla Barković (voditeljica)
- Dora Maranić
- Tadija Škugor

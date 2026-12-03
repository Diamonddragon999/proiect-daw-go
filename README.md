# proiect-daw-go

## Rulare locală

Ai nevoie de Go 1.27 și Node 22. Pornești backend-ul și frontend-ul în două terminale:

```bash
cd backend && go run ./cmd/server
```

```bash
cd web && npm install && npm run dev
```

Site-ul se deschide pe http://localhost:5173, iar cererile către `/api` ajung la backend pe portul 8080. Baza de date se creează singură în `backend/data/fmi.sqlite`.

## Structura backend-ului

- `cmd/server/main.go` pornește serverul și citește `PORT`, `DATA_DIR` și `WEB_DIR`.
- `application/App.go` leagă rutele de handlere.
- `handlers/` primesc cererea, validează parametrii și răspund cu JSON.
- `services/` conțin logica (sortare, paginare, erori).
- `repositories/` fac interogările prin GORM.
- `models/` sunt structurile din baza de date.
- `database/migrations/` sunt migrațiile golang-migrate, rulate automat la pornire. O tabelă nouă înseamnă o pereche nouă `00000N_nume.up.sql` și `.down.sql`.

Un endpoint nou trece prin aceleași patru straturi. Exemplul complet e `GET /api/courses` și `GET /api/courses/:slug`.

## Deploy

La fiecare push pe `main`, GitHub Actions construiește backend-ul și frontend-ul, iar dacă build-ul trece, Coolify face deploy pe https://fmi.cristalsrl.ro. Un build picat nu mai ajunge pe server.

## Doxys logo

The concentric circles evoke a celestial seal: the learner at the center, Doxys's guidance around them, and the wider world of knowledge beyond.

The React logo animates subtly by default and respects reduced-motion preferences. Pass `animated={false}` for a static component, or use the standalone static SVG at `web/public/doxys-logo.svg`.
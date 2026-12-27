# Library Borrowing System

ITPE 130 Final Project: a full-stack web app for a small school library to manage **books**, **members** and **borrow records**.

**Group No.:** [Group No.]  |  **Year & Section:** [Year & Section]

## Member roles
| Member | Role | Main code (see [docs/DEFENSE_GUIDE.md](docs/DEFENSE_GUIDE.md)) |
|---|---|---|
| Stephen | Leader, full-stack | Books (API and pages), borrow record API, database |
| Jericho Angelo | Member, full-stack | Members (API and pages), borrow record pages, API module, validation |

## Features
- Create, view, edit and delete books, members and borrow records
- Mark a loan as returned; overdue loans are detected automatically
- Available copies are computed from active loans
- Server-side search, filtering and pagination
- Validation on the client and the server, with messages next to the fields
- Loading, error and empty states; confirmation before delete
- Dashboard totals; layout works on laptop and phone

## Tech stack
| Part | Tools |
|---|---|
| Client | React 19, TypeScript, React Router, Vite, plain CSS, `fetch` |
| Server | Node.js, Express 5, TypeScript, Zod, `pg` (parameterized SQL), `dotenv`, `cors` |
| Database | PostgreSQL (run locally through the `embedded-postgres` package) |
| Testing | Postman |

## Setup (Windows)
You need [Node.js](https://nodejs.org) (the project was built for Node 26) and an internet connection for the first `npm install`. You do **not** need to install PostgreSQL.

Commands are for PowerShell, starting in the project folder.

**Terminal 1: database** (keep it open)
```powershell
cd server
npm install
Copy-Item .env.example .env
npm run db
```

**Terminal 2: create tables, add sample data, start the API**
```powershell
cd server
npm run db:setup
npm run seed
npm run dev
```
API: <http://localhost:4000/api/health>

**Terminal 3: client**
```powershell
cd client
npm install
Copy-Item .env.example .env
npm run dev
```
Open <http://localhost:5173>.

If PowerShell refuses to run `npm` ("running scripts is disabled"), use `npm.cmd` instead of `npm`.

## Environment variables
`server/.env.example`
```
PORT=4000
DATABASE_URL=postgres://postgres:postgres@localhost:5433/library
CLIENT_ORIGIN=http://localhost:5173
```
`client/.env.example`
```
VITE_API_URL=http://localhost:4000/api
```
`.env` files are not committed. The `postgres/postgres` login is for local development only.

## Database
| Command (in `server/`) | What it does |
|---|---|
| `npm run db` | Starts local PostgreSQL on port 5433. Data is kept in `%LOCALAPPDATA%\library-system-pgdata`, outside the project and OneDrive |
| `npm run db:setup` | Creates the tables from [server/db/schema.sql](server/db/schema.sql); existing data is kept |
| `npm run seed` | **Deletes all data** and inserts 10 books, 6 members and 8 borrow records |

To use another PostgreSQL server, change `DATABASE_URL`, create that database, then run `db:setup` and `seed`.

## Other commands
| Folder | Command | Purpose |
|---|---|---|
| server | `npm run typecheck` | Type check |
| server | `npm run build` then `npm start` | Compile and run the production build |
| client | `npm run typecheck` | Type check |
| client | `npm run build` then `npm run preview` | Production build |

`npm run preview` uses port 4173, so set `CLIENT_ORIGIN=http://localhost:4173` in `server/.env` if you use it.

## Testing with Postman
Import [docs/library.postman_collection.json](docs/library.postman_collection.json), run `npm run seed`, then use **Run collection** (in order). It creates its own records and deletes them at the end.

## Documentation
- [Proposal](docs/PROPOSAL.md)
- [API documentation](docs/API.md)
- [ERD](docs/ERD.md)
- [Defense guide](docs/DEFENSE_GUIDE.md)
- [Presentation slides (PDF)](docs/presentation.pdf)

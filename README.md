# 📚 BookHive

BookHive is a full-stack reading companion: discover books, keep **Read / Wishlist / Borrowed** lists, visualise your reading with charts, and lend, sell or donate your own books to the community.

**Stack:** React 19 · React Router 7 · Tailwind CSS 4 · daisyUI 5 · Recharts — Go · Gin · GORM · SQLite · JWT

## Features

- **Book catalogue** with search, category filters and sorting
- **Book details** with one-click *Mark as Read*, *Wishlist* and *Borrow* (toggle on/off, synced to your account)
- **Listed Books** — tabbed Read / Wishlist / Borrowed lists with sorting and removal
- **Pages to Read** — bar chart and summary stats for each list
- **Community** — share books to lend, sell or donate; filter by type, condition and genre; contact owners by email
- **Profiles** — editable profile, reading stats, public profile pages
- Secure auth: bcrypt-hashed passwords, JWT sessions (7 days), protected routes with redirect-back
- Responsive layout, loading/empty/error states, toast notifications, 404 page

## Getting started

Requirements: **Node.js 20+** and **Go 1.25+**.

```bash
npm install
```

Start the API (port 8080). On first run it creates `backend/bookhive.db` and seeds books from `public/booksData.json`:

```bash
JWT_SECRET=$(openssl rand -hex 32) npm run backend
```

In another terminal, start the frontend at http://localhost:5173:

```bash
npm run dev
```

## Configuration

| Variable | Where | Default | Purpose |
| --- | --- | --- | --- |
| `VITE_API_URL` | frontend `.env` | `http://localhost:8080` | API base URL |
| `JWT_SECRET` | backend | insecure dev value (warns) | Token signing secret — **set in production** |
| `PORT` | backend | `8080` | API port |
| `DB_PATH` | backend | `bookhive.db` | SQLite file |
| `BOOKS_DATA` | backend | `../public/booksData.json` | Seed data |
| `CORS_ORIGIN` | backend | `*` | Allowed browser origin |

See `.env.example` and `backend/.env.example`.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Vite dev server |
| `npm run build` / `npm run preview` | Production build / preview |
| `npm run lint` | ESLint |
| `npm run backend` | Run the Go API |
| `npm run test:backend` | Go API tests |

## API

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| POST | `/register`, `/login` | – | Returns `{ token, user }` |
| GET | `/books`, `/books/:id` | – | Catalogue |
| GET | `/posts`, `/users/:id`, `/users/:id/posts` | – | Community data |
| GET / POST | `/watchlist[?list=read\|wishlist\|borrowed]` | ✓ | List / add shelf entries |
| DELETE | `/watchlist/:id` | ✓ | Remove a shelf entry |
| GET / PUT | `/profile` | ✓ | Current user's profile |
| GET | `/profile/stats` | ✓ | Counts and pages read |
| GET | `/my-posts` | ✓ | Your posts |
| POST / PUT / DELETE | `/posts`, `/posts/:id` | ✓ | Manage your posts |

## Project structure

```
backend/            Go API (main.go, main_test.go)
public/             Static assets and seed data (booksData.json)
src/
  components/       Navbar, Footer, Banner, posts, shared UI
  contexts/         Auth and toast providers
  lib/              API client and shelf hook
  pages/            Route pages
  routes/           Router configuration
```

# Essence

A demo perfume store built for practice. It is not a real shop.

## Online demo
https://ysabbahy.github.io/Essence-project/

The GitHub Pages version shows the design and browsing only. Sign up, sign in, orders,
contact and newsletter need the Node.js API, so run the project locally to try them.

## Features
- Product catalogue with search (name, brand, note), price and scent-family filters and sorting
- A page per product with notes, stock and related fragrances
- Wishlist, "My Signature" and offers
- Product photos where available; other products show a generic drawing labelled "Illustration"
- Order, contact and newsletter forms saved to the database
- Sign up, sign in and sign out (scrypt password hashes, account lockout, HttpOnly session cookie)
- Dark and light themes, responsive layout

## Tech stack
React 18, TypeScript, Vite, Node.js, Express, PostgreSQL

## Run locally
Requires Node.js 22.13 or newer and a PostgreSQL database (local, Docker, or a free Neon branch).

    docker run -d -p 5432:5432 -e POSTGRES_USER=essence -e POSTGRES_PASSWORD=essence -e POSTGRES_DB=essence postgres:17

Terminal 1 (API):

    cd server
    cp .env.example .env
    npm install
    npm run dev

Terminal 2 (web, from the project root):

    npm install
    npm run dev

Tables are created and seeded on first run (46 products, 10 of each in stock).

## Tests
Use a separate, empty database: the tests delete every table.
Commands that start with `NAME=value` are for bash (on Windows, use Git Bash).

    cd server
    TEST_DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/essence_test npm test

## API
| Route | Who | Notes |
| --- | --- | --- |
| `GET /api/products` | anyone | includes `stock` |
| `POST /api/products`, `PATCH`/`DELETE /api/products/:id` | admin | |
| `POST /api/orders` | anyone | needs `Idempotency-Key`; 409 when sold out, 422 if a key is reused |
| `GET /api/orders/mine` | signed in | orders placed while signed in |
| `GET /api/orders?page=1` | admin | |
| `POST /api/auth/register`, `login`, `logout`; `GET /api/auth/me` | | 5 wrong passwords lock for 5 minutes |
| `POST /api/contact`, `/api/newsletter` | anyone | |

Rate limits per IP, per 15 minutes: 300 overall, 20 for login and register, 30 for each form.
The overall limit is kept in memory (per instance). The login/register and form limits are stored
in PostgreSQL, so all instances share them.

## Deploy (Vercel + Neon)
1. Import the repository on vercel.com.
2. Set the `DATABASE_URL` environment variable to your Neon connection string.
3. Deploy. The site and the API are served from the same domain.
4. Make yourself admin: register on the site, then from your computer run, inside `server`
   (after `npm install`), `DATABASE_URL="<neon string>" npm run make-admin -- <username>` (bash or Git Bash).

GitHub Pages cannot use the Vercel API as it is: `api/index.js` does not set `CORS_ORIGINS` or
cross-site cookies.

# Essence

A demo perfume store built for practice. It is not a real shop.

## Online demo
The GitHub Pages version shows the design and browsing only. Sign up, sign in, orders,
contact and newsletter need the Node.js API, so run the project locally to try them.

## Features
- Product catalogue with discounts, wishlist and "My Signature"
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

Tables are created and seeded on first run (15 products, 10 of each in stock).

## Tests
Use a separate, empty database: the tests delete every table.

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
They are kept in memory, which suits a single instance.

## Deploy (Render + Neon)
1. Create a project on neon.tech and copy its connection string. Change `sslmode=require` to `sslmode=verify-full` if present.
2. Push this repository to GitHub and check that the CI run is green.
3. On render.com choose New > Blueprint, pick the repository, and set `DATABASE_URL`.
4. Open the Render URL: it serves both the site and the API.
5. Make yourself admin: register on the site, then from your computer run, inside `server`,
   `DATABASE_URL="<neon string>" npm run make-admin -- <username>`
6. While signed in as admin, open `/api/admin/ip`. It should show your own public IP.
   If it shows another address, raise `TRUST_PROXY` to 2 (or 3) until it matches.

### Optional: keep GitHub Pages as the front end
- On Render set `CORS_ORIGINS=https://<user>.github.io` (no path) and `COOKIE_CROSS_SITE=true`.
- On GitHub add the Actions variable `VITE_API_URL=https://<service>.onrender.com/api` and rerun "Deploy demo".

Some browsers block cross-site cookies, so sign-in may not persist there. The Render URL does not have this problem.

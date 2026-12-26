# Essence

A demo perfume store built for practice. It is not a real shop.

## Online demo
The GitHub Pages version shows the design and browsing only. Sign up, sign in, orders,
contact and newsletter need the .NET API, so run the project locally to try them.

## Features
- Product catalogue with discounts, wishlist and "My Signature"
- Order, contact and newsletter forms saved to the database
- Sign up, sign in and sign out (ASP.NET Identity, HttpOnly cookie)
- Dark and light themes, responsive layout

## Tech stack
React 18, TypeScript, Vite, ASP.NET Core (.NET 10), Entity Framework Core, SQLite

## Run locally
Requires the .NET 10 SDK and Node.js 18 or newer.

Terminal 1 (API):

    cd Essence.Api
    dotnet run --launch-profile http

Terminal 2 (web, from the project root):

    npm install
    npm run dev

Open the address Vite prints (usually http://localhost:5173).
The database is created and seeded on first run.

On Windows PowerShell, if scripts are blocked, use `npm.cmd` instead of `npm`.

## Single-server build
Run `npm run build`, copy the contents of `dist` into `Essence.Api/wwwroot`, and serve over HTTPS.

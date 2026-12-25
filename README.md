# Essence

A perfume store website with an ASP.NET Core Web API backend.

## Features

- Orders, with the total calculated on the server
- Register and login using ASP.NET Core Identity (passwords are hashed)
- Contact form and newsletter subscription
- Products API

## Tech stack

HTML, CSS, JavaScript, .NET 10, Entity Framework Core, SQLite

## Run locally

Requires the .NET 10 SDK.

```
cd Essence.Api
dotnet tool install --global dotnet-ef --version 10.*
dotnet ef database update
dotnet run
```

Then open `index.html` in the browser. The frontend expects the API at `http://localhost:5274`.

## API endpoints

| Method | Route | Description |
|---|---|---|
| GET | /api/products | List products |
| POST | /api/orders | Create an order |
| POST | /api/auth/register | Create an account |
| POST | /api/auth/login | Check username and password |
| POST | /api/contact | Send a message |
| POST | /api/newsletter | Subscribe |

## Current limitations

- Login does not issue a token yet (no JWT).
- Products shown on the page are still written in the HTML.
- The backend is not deployed; CORS is enabled for development only.

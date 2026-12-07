# Velour Atelier

**COMP229 — Web Application Development · Project Part 1**  
**Student:** Shu Haoyang (Jack Shu) · 2024110172  
**Stack:** Node.js · Express 4 · EJS · MongoDB · Mongoose · JWT · REST  
**Repository:** https://github.com/212-adada/Velour-Atelier

Velour Atelier is a complete boutique storefront and product studio. The public site is built with Express and EJS; the catalogue lives in MongoDB through Mongoose; JWT authentication protects every write operation; and the same catalogue is exposed through a documented REST API. The website itself supports full product CRUD through the signed-in studio, not only the API.

![Velour Atelier home page](docs/screenshots/home.png)

## What is included

- **Storefront (EJS):** editorial home page, collection with department filters, search, sorting and pagination, product detail pages, atelier story and a developer reference.
- **Product studio (full CRUD):** create, read, update and delete products from the browser. Each product has a name, story, department, price, stock, material, care note, image, published state and featured flag.
- **Authentication:** bcrypt-hashed passwords, signed JWTs, HTTP-only cookie sessions for the website and Bearer tokens for the API. Only an `admin` account can write to the catalogue.
- **REST API:** public reads, protected writes, consistent JSON envelopes, validation errors, 400/401/403/404 handling and pagination.
- **Seed data:** three departments and nine considered pieces, including one deliberate draft that is hidden from shoppers and the public API.
- **Automated API evidence:** a Postman collection and environment, plus a Newman report with 12 requests and 28 passing assertions.
- **Screenshots:** full-resolution browser captures for every important page and every CRUD state.

## Run locally

### Requirements

- Node.js 18 or newer (developed on Node 22)
- MongoDB 6 or newer running locally, or a MongoDB Atlas connection string
- npm

### Setup

```powershell
git clone https://github.com/212-adada/Velour-Atelier.git
cd Velour-Atelier
npm install
Copy-Item .env.example .env
```

Edit `.env` if your MongoDB instance is not on the default local port:

```env
PORT=3100
MONGO_URI=mongodb://127.0.0.1:27017/velour_atelier
JWT_SECRET=replace-this-with-a-long-random-string
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

Seed the catalogue, then start the application:

```powershell
npm run seed
npm start
```

Open **http://localhost:3100**.

`npm run seed` is idempotent: it clears the `users`, `products` and `categories` collections in the `velour_atelier` database and rebuilds the demo catalogue. It does not touch other databases on the same MongoDB server.

### Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Administrator | `admin@velour.store` | `VelourAdmin2026` |
| Customer | `customer@velour.store` | `VelourGuest2026` |

The customer account can sign in and browse, but receives **403 Forbidden** on every product write. The administrator can open **Studio** at `/admin`.

## Website routes

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/` | Home page, featured pieces and department cards |
| GET | `/products` | Collection; supports `category`, `q`, `sort` and `page` |
| GET | `/products/:slug` | Product detail |
| GET | `/about` | Atelier story |
| GET | `/api-docs` | Human-readable REST API reference |
| GET | `/login` · `/register` | Authentication pages |
| POST | `/login` · `/register` · `/logout` | Session actions |
| GET | `/account` | Signed-in account page |
| GET | `/admin` | Product studio dashboard and catalogue table |
| GET | `/admin/products/new` | Create form |
| POST | `/admin/products` | Create a product |
| GET | `/admin/products/:id/edit` | Edit form |
| PUT | `/admin/products/:id` | Update a product (via `_method=PUT`) |
| DELETE | `/admin/products/:id` | Delete a product (via `_method=DELETE`) |

The studio forms use `POST` plus a hidden `_method` field. `method-override` is configured with a body-aware getter so the HTML forms and the API can share the same RESTful routes.

## REST API

Base URL: **`http://localhost:3100/api`**

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/auth/register` | Public | Create a customer account and return a JWT |
| POST | `/auth/login` | Public | Authenticate and return a JWT |
| GET | `/auth/me` | Bearer token | Return the current user |
| GET | `/products` | Public | Published products; supports `page`, `limit`, `name`, `category`, `sort` |
| GET | `/products/:id` | Public | One published product |
| POST | `/products` | Admin | Create a product |
| PUT | `/products/:id` | Admin | Update a product |
| DELETE | `/products/:id` | Admin | Delete a product |

Public collection query parameters:

- `page` — default `1`
- `limit` — default `20`, maximum `50`
- `name` — case-insensitive partial match
- `category` — department slug (`women`, `men`, `teens`)
- `sort` — `newest`, `oldest`, `price-asc`, `price-desc`, `name`
- `published` — admin token only; `true` or `false`

Authenticated requests may use either the HTTP-only cookie created by the website or a Bearer header:

```http
Authorization: Bearer <token>
```

Example login and write:

```bash
curl -X POST http://localhost:3100/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@velour.store","password":"VelourAdmin2026"}'
```

The response contains `token`. Use it for `POST`, `PUT` and `DELETE` requests.

### Postman and Newman

The collection and local environment are in [`postman/`](postman/). Import both files into Postman, or run the suite from the terminal:

```powershell
npm run test:api
```

The suite covers unauthenticated access, role enforcement, registration/login, `me`, public and admin product lists, create, read, update, search and delete. The saved report records **12 requests, 12 test scripts, 28 assertions, 0 failures**.

## Data model

- **User** — `name`, unique `email`, bcrypt `password` (cost 12, `select: false`), `role` (`customer` or `admin`).
- **Category** — `name`, unique `slug`, `description`, `image`, display `order`.
- **Product** — `name`, unique `slug`, `description`, `price`, `quantity`, `category` reference, `material`, `care`, `image`, `published`, `featured`, timestamps. JSON output includes `inStock` and `stockLabel` virtuals.

## Project structure

```text
Velour-Atelier/
├── app.js                     Express configuration and router mounting
├── server.js                  MongoDB connection and HTTP server
├── config/database.js         Mongoose connection
├── models/                    User, Category, Product
├── controllers/
│   ├── page.controller.js     Storefront pages
│   ├── auth.controller.js     Website sessions
│   ├── admin.controller.js    Studio CRUD
│   └── api/                   JWT auth and product REST controllers
├── routes/                    HTML and API routers
├── middleware/                JWT guard, roles, errors, notices, rate limit
├── utils/                     Slug, validation, token, async wrapper
├── seed/                      Demo catalogue and accounts
├── views/                     EJS pages and partials
├── public/                    Hand-written CSS, JS, local fonts, photography
├── postman/                   Collection, environment and Newman report
└── docs/screenshots/          Browser evidence used in the report
```

## Screenshots

| Storefront | Studio |
| --- | --- |
| ![Collection](docs/screenshots/shop.png) | ![Dashboard](docs/screenshots/admin-dashboard.png) |
| ![Product detail](docs/screenshots/detail.png) | ![Create form](docs/screenshots/admin-create-filled.png) |
| ![API reference](docs/screenshots/api.png) | ![Update confirmation](docs/screenshots/admin-after-update.png) |

## GitHub

The public repository is **https://github.com/212-adada/Velour-Atelier**.

```powershell
git clone https://github.com/212-adada/Velour-Atelier.git
cd Velour-Atelier
npm install
```

`.env`, `node_modules`, logs and local uploads are excluded by `.gitignore`. Commit `.env.example`, not the real secret.

## Part 1 submission checklist

- [x] Express + EJS front end
- [x] MongoDB product model through Mongoose
- [x] JWT authentication with customer/admin roles
- [x] Full product CRUD in the website and REST API
- [x] Seed data and demo accounts
- [x] Postman collection and passing Newman run
- [x] Browser screenshots for the running application
- [x] Public GitHub repository: https://github.com/212-adada/Velour-Atelier

---

© 2026 Shu Haoyang (Jack Shu). Coursework for COMP229.

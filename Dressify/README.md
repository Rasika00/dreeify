# Dressify

Dressify is a full-stack fashion catalog and inventory management app built with React, Express, and SQLite.

## Features

- User registration and login with JWT-based authentication
- Product management (create, read, update, delete)
- Category management
- Inventory tracking per product variant (size and color)
- Modern storefront-style dashboard UI
- Dedicated **About** page in the app navigation

## Tech Stack

- **Frontend:** React + Vite
- **Backend:** Node.js + Express
- **Database:** SQLite
- **Auth:** bcrypt + jsonwebtoken

## Project Structure

```
Dressify/
├── frontend/   # React app
├── backend/    # Express API + SQLite database
└── package.json
```

## Getting Started

### 1) Install dependencies

From the `Dressify` directory:

```bash
npm run setup
```

### 2) Run the app (frontend + backend)

```bash
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000/api`

## Useful Scripts

From `Dressify/`:

- `npm run setup` – install root, frontend, and backend dependencies
- `npm run dev` – run frontend and backend together
- `npm run dev:frontend` – run frontend only
- `npm run dev:backend` – run backend only

From `Dressify/frontend/`:

- `npm run dev`
- `npm run build`
- `npm run lint`

## API Overview

Base URL: `http://localhost:5000/api`

- `POST /register`
- `POST /login`
- `GET /categories`
- `POST /categories`
- `DELETE /categories/:id`
- `GET /products`
- `POST /products`
- `PUT /products/:id`
- `DELETE /products/:id`
- `GET /inventory`
- `GET /products/:product_id/inventory`
- `POST /inventory`
- `PUT /inventory/:id`
- `DELETE /inventory/:id`

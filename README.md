# 👗 Dressify
<img width="1918" height="872" alt="Screenshot 2026-08-30 140111" src="https://github.com/user-attachments/assets/75f02ae6-1361-4ff5-bef1-c665c709274b" />

<div align="center">

![Dressify Banner](https://img.shields.io/badge/DRESSIFY-INVENTORY%20%26%20CATALOG%20SYSTEM-00f0ff?style=for-the-badge&logo=react&logoColor=black)

**A sleek, modern full-stack fashion catalog and multi-variant inventory management application.**

[![React](https://img.shields.io/badge/React-19.2-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8.2-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-Express_5-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org/)
[![SQLite](https://img.shields.io/badge/SQLite-Database-003B57?style=flat-square&logo=sqlite&logoColor=white)](https://www.sqlite.org/)
[![License](https://img.shields.io/badge/License-ISC-blue?style=flat-square)](#license)

</div>

---

## 🌟 Overview

**Dressify** is an end-to-end apparel catalog and inventory management platform designed for clothing brands and fashion retailers. Featuring a futuristic glassmorphic UI, a product catalog with bag, delivery-address, and demo payment steps, and robust SQLite-backed persistence, Dressify enables management of products, size/color variant stocks, and categories with JWT authentication.

---

## ✨ Key Features

- 🔐 **Authentication & Security**
  - Secure user registration and login.
  - Password hashing using `bcrypt`.
  - Stateless JSON Web Token (`JWT`) authentication with protected frontend routes.

- 🛍️ **Product Catalog Management**
  - Full CRUD operations for clothing products (name, description, price, category).
  - Dynamic category linking with relational data integrity.
  - Real-time catalog search and interactive modal creation/editing.

- 📊 **Multi-Variant Inventory Tracking**
  - Track stock by **Product**, **Size** (`XS`, `S`, `M`, `L`, `XL`, `XXL`), and **Color**.
  - Real-time stock status monitoring with low-stock badges.
  - Granular adjustments and automated timestamps.

- 🏷️ **Category Organization**
  - Organize collections dynamically (e.g., *Streetwear*, *Formal*, *Activewear*, *Accessories*).
  - Instant category filtering and cascade management.

- 🎨 **Futuristic UI & Micro-interactions**
  - Cyberpunk-inspired dark glassmorphism theme.
  - Animated system initialization/loading terminal screen.
  - Custom toast notifications system for real-time user feedback.
  - Responsive layout powered by Lucide icons and modern CSS.

---

## 🏗️ Tech Stack

### **Frontend**
- **Framework:** React 19 + Vite
- **Routing:** React Router DOM (v7)
- **HTTP Client:** Axios (with Bearer Token Interceptors)
- **Icons:** Lucide React
- **Styling:** Modern Vanilla CSS (Glassmorphism, Custom Theme Variables)

### **Backend**
- **Runtime:** Node.js
- **Framework:** Express.js (v5)
- **Database:** SQLite3
- **Security:** `jsonwebtoken` (JWT), `bcrypt`
- **Utilities:** `cors`, `dotenv`, `concurrently`

---

## 📁 Project Structure

```text
dreeify/
└── Dressify/
    ├── backend/
    │   ├── controllers/         # Request handling logic (Auth, Product, Inventory, Category)
    │   │   ├── authController.js
    │   │   ├── categoryController.js
    │   │   ├── inventoryController.js
    │   │   └── productController.js
    │   ├── database/            # SQLite schema, seeds, and database connection
    │   │   ├── db.js
    │   │   ├── dressify.db
    │   │   ├── schema.sql
    │   │   └── seed.sql
    │   ├── routes/              # Express API route declarations
    │   │   └── index.js
    │   ├── package.json
    │   └── server.js            # Express app entry point (Port 5000)
    │
    ├── frontend/
    │   ├── public/              # Static assets
    │   ├── src/
    │   │   ├── components/      # UI components (ToastProvider, LoadingScreen)
    │   │   ├── context/         # AuthContext & state management
    │   │   ├── pages/           # Views (Catalog, Inventory, Categories, Login, Register)
    │   │   ├── api.js           # Centralized Axios client
    │   │   ├── App.jsx          # Route configuration and Top Navigation
    │   │   ├── index.css        # Cyberpunk/Glassmorphic design system
    │   │   └── main.jsx         # React application bootstrap
    │   ├── package.json
    │   └── vite.config.js
    │
    └── package.json             # Root workspace runner scripts (concurrently)
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** (v18.x or higher recommended)
- **npm** (v9.x or higher)

### 1. Clone the Repository
```bash
git clone https://github.com/Rasika00/dreeify.git
cd dreeify/Dressify
```

### 2. Install Dependencies
You can install dependencies for both the root, frontend, and backend in one command:
```bash
npm run setup
```
*(Alternatively, run `npm install` inside both `backend/` and `frontend/` directories.)*

### 3. Environment Setup (Optional)
In `Dressify/backend/`, you can create a `.env` file to customize settings:
```env
PORT=5000
JWT_SECRET=your_super_secret_jwt_key
```

### 4. Run the Application
Run both frontend and backend concurrently with a single command from `Dressify/`:

```bash
npm run dev
```

The services will start at:
- 🌐 **Frontend Client:** [http://localhost:5173](http://localhost:5173)
- ⚙️ **Backend API:** [http://localhost:5000](http://localhost:5000)

> **Note:** On first startup, the SQLite database (`dressify.db`) will automatically initialize tables and seed sample data if empty.

---

## 📡 API Reference

### **Authentication**
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/register` | Register a new user account (`email`, `password`) |
| `POST` | `/api/login` | Authenticate and obtain JWT token (`email`, `password`) |

### **Categories**
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/categories` | Get list of all categories |
| `POST` | `/api/categories` | Create a new category (`name`, `description`) |
| `DELETE` | `/api/categories/:id` | Delete category by ID |

### **Products**
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/products` | Retrieve all products with category names |
| `POST` | `/api/products` | Create product (`name`, `description`, `price`, `category_id`) |
| `PUT` | `/api/products/:id` | Update product details |
| `DELETE` | `/api/products/:id` | Delete product by ID |

### **Inventory**
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/inventory` | Retrieve full variant inventory list |
| `GET` | `/api/products/:product_id/inventory` | Retrieve inventory variants for a specific product |
| `POST` | `/api/inventory` | Add variant (`product_id`, `size`, `color`, `stock_quantity`) |
| `PUT` | `/api/inventory/:id` | Update stock quantity or variant details |
| `DELETE` | `/api/inventory/:id` | Remove inventory record by ID |

---

## 📜 Available Scripts

From the `Dressify/` directory:

| Command | Description |
| :--- | :--- |
| `npm run setup` | Installs root, frontend, and backend packages. |
| `npm run dev` | Starts both frontend & backend concurrently. |
| `npm run dev:backend` | Starts only the Node.js backend server (`PORT 5000`). |
| `npm run dev:frontend` | Starts only the Vite development server (`PORT 5173`). |

---

## 📄 License

This project is licensed under the ISC License.

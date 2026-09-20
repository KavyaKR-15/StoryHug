# 📚 StoryHug — Kids Book Rental Management System

[![React](https://img.shields.io/badge/Frontend-React_19-blue?logo=react)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Bundler-Vite_6-646CFF?logo=vite)](https://vitejs.dev/)
[![TailwindCSS](https://img.shields.io/badge/Styling-Tailwind_CSS_v3-38B2AC?logo=tailwind-css)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Backend-Node.js-green?logo=node.js)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Server-Express.js-black?logo=express)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/Database-MongoDB-47A248?logo=mongodb)](https://www.mongodb.com/)

**StoryHug** is a full-stack web application designed to cultivate and nurture reading habits in children. It provides a playful, kid-friendly reading club where students and parents can browse an enchanting library, subscribe to flexible reading plans, place rental orders delivered to their doorstep, track borrow countdowns, and return books seamlessly. For librarians and administrators, it offers a robust dashboard to manage books, track orders, monitor inventory, and view analytics.

Click and enjoy reading books [StoryHug](https://storyhug.netlify.app/)
---

## 📑 Table of Contents

- [Key Features](#-key-features)
  - [Reader & Parent Experience](#-reader--parent-experience)
  - [Admin & Librarian Portal](#-admin--librarian-portal)
- [Tech Stack](#-tech-stack)
- [System Architecture & Workflow](#-system-architecture--workflow)
- [Project Directory Structure](#-project-directory-structure)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [1. Clone Repository](#1-clone-repository)
  - [2. Backend Configuration & Setup](#2-backend-configuration--setup)
  - [3. Frontend Configuration & Setup](#3-frontend-configuration--setup)
- [Default Admin Credentials](#-default-admin-credentials)
- [Database Seeding & Utility Scripts](#-database-seeding--utility-scripts)
- [API Reference](#-api-reference)
- [Database Schema Overview](#-database-schema-overview)
- [Contributing & License](#-contributing--license)

---

## ✨ Key Features

### 👦 Reader & Parent Experience

* **Interactive Catalog**: Explore colorful, curated children's books categorized by genres (*Adventure, Sci-Fi, Fairy Tales, Picture Books, etc.*) and age groups (*3–5 years, 6–8 years, 9–12 years*).
* **Multi-Tier Subscription Plans**: Flexible pricing models with borrow allowances:
  * **₹100 Plan** (up to 2 books)
  * **₹150 Plan** (up to 3 books)
  * **₹200 Plan** (up to 2 books)
  * **₹250 Plan** (up to 5 books)
  * **₹400 Plan** (up to 10 books)
* **Cart & Order Placement**: Select multiple books and place doorstep delivery orders.
* **Order Delivery Pipeline**: Real-time progress tracker:
  $$\text{ORDER\_PLACED} \longrightarrow \text{ORDER\_CONFIRMED} \longrightarrow \text{OUT\_FOR\_DELIVERY} \longrightarrow \text{DELIVERED} \longrightarrow \text{BORROWED\_ACTIVE}$$
* **Confirm Receipt Activation**: Once an order is delivered, readers confirm receipt to initiate the 30-day borrowing countdown.
* **Smart Return Workflow**: Submit book return requests directly from the *My Rentals* shelf.
* **"Read Again" Prompt**: Automatically alerts readers if a selected book was already read in a previous borrow cycle, giving them the option to reread or explore new titles.
* **Personalized Dashboard & Shelf**: Track active borrows, remaining days before due date, and borrow history.
* **Notifications**: Receive instant alerts on order updates, delivery events, and return status confirmations.

### 🛠️ Admin & Librarian Portal

* **Analytics Dashboard**: Live overview of:
  * Total book titles & available copies in stock
  * Active student subscribers & borrowing readers
  * Currently rented books & books due within 5 days
  * Total revenue calculations across orders & plans
  * Order status distribution
* **Book Management (CRUD)**:
  * Add new titles with cover image URLs, age brackets, categories, total stock, and descriptions.
  * Edit book details and live copy counts.
  * Safe book deletion (prevented if copies are currently borrowed).
* **Order Fulfillment Center**:
  * Verify inventory availability.
  * Confirm new rental orders, dispatch (*Out for Delivery*), and mark as *Delivered*.
  * Automatic stock deduction and replenishment on cancellation.
* **Return Management**:
  * Review reader return requests.
  * Physically confirm returns (instantly increments shelf copies and marks rental as *Returned*).
  * Reject return requests with custom feedback/reasons.
* **User Management**:
  * Directory of all registered students with contact info, school, standard/grade, active plan, and currently borrowed books.
* **Reports & Insights**:
  * Charts and metrics for most borrowed categories, inventory utilization, and active reader activity.
* **Auto-Seeding**: Default administrator account automatically configured upon server launch if none exists.

---

## 💻 Tech Stack

### Frontend
* **Framework**: [React 19](https://react.dev/)
* **Build Tool**: [Vite](https://vitejs.dev/)
* **Routing**: [React Router DOM v7](https://reactrouter.com/)
* **Styling**: [Tailwind CSS v3](https://tailwindcss.com/) with `@tailwindcss/forms` and playful, kid-friendly design themes
* **Icons**: [Lucide React](https://lucide.dev/)
* **HTTP Client**: [Axios](https://axios-http.com/)

### Backend
* **Runtime**: [Node.js](https://nodejs.org/)
* **Web Framework**: [Express.js](https://expressjs.com/)
* **Database**: [MongoDB](https://www.mongodb.com/) with [Mongoose ODM](https://mongoosejs.com/)
* **Authentication**: [JSON Web Tokens (JWT)](https://jwt.io/) & [bcryptjs](https://github.com/dcodeIO/bcrypt.js)
* **Middleware**: CORS, Express JSON parser, custom auth & role guard middleware

---

## 🔄 System Architecture & Workflow

```mermaid
flowchart TD
    subgraph Readers
        R[Reader / Parent] -->|Browse & Select Books| CAT[Catalog]
        CAT -->|Place Order| ORD[Create Order]
        DELIV[Delivered] -->|Confirm Receipt| ACT[Active Borrow 30 Days]
        ACT -->|Request Return| RET[Return Request]
    end

    subgraph Server["Backend API & Business Logic"]
        AUTH[JWT & Auth Middleware]
        STOCK[Inventory Manager]
        NOTIF[Notification Engine]
    end

    subgraph AdminPortal["Admin / Librarian"]
        ADM[Admin Dashboard]
        ADM -->|Confirm Order & Deduct Stock| ORD
        ADM -->|Mark Out For Delivery / Delivered| DELIV
        ADM -->|Verify & Confirm Book Return| STOCK
        ADM -->|Add / Edit Books| CAT
    end

    ORD -.-> NOTIF
    DELIV -.-> NOTIF
    RET -.-> NOTIF
```

---

## 📁 Project Directory Structure

```text
StoryHug/
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB connection & admin auto-seeding
│   ├── middleware/
│   │   └── auth.js                # JWT protect & isAdmin verification middleware
│   ├── models/
│   │   ├── Book.js                # Book catalog schema
│   │   ├── History.js             # Reading activity logs
│   │   ├── Notification.js        # Real-time user & admin notifications
│   │   ├── Order.js               # Multi-book delivery order pipeline
│   │   ├── Rental.js              # Active & completed rentals
│   │   └── User.js                # User & admin accounts with plans
│   ├── routes/
│   │   ├── auth.js                # Register and login routes
│   │   ├── books.js               # Book catalog & inventory CRUD
│   │   ├── notifications.js       # In-app notifications
│   │   ├── orders.js              # Order lifecycle & receipt confirmations
│   │   ├── rentals.js             # Borrowing, returns & admin return approvals
│   │   └── users.js               # User profiles, admin metrics & reports
│   ├── seed-books.js              # Sample book dataset seeder
│   ├── seed-batch-history.js      # Sample rental history seeder
│   ├── server.js                  # Main Express application entrypoint
│   └── package.json
│
├── frontend/
│   ├── public/                    # Static assets & icons
│   ├── src/
│   │   ├── assets/                # Images and illustrations
│   │   ├── components/            # Reusable UI components (Navbar, BookCard, etc.)
│   │   ├── context/               # AuthContext for state & tokens
│   │   ├── pages/
│   │   │   ├── admin/             # Admin portal pages
│   │   │   │   ├── AdminDashboard.jsx
│   │   │   │   ├── ManageBooks.jsx
│   │   │   │   ├── ManageUsers.jsx
│   │   │   │   ├── RentalManagement.jsx
│   │   │   │   └── Reports.jsx
│   │   │   ├── About.jsx
│   │   │   ├── AdminLogin.jsx
│   │   │   ├── AvailableBooks.jsx
│   │   │   ├── History.jsx
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── MyRentals.jsx
│   │   │   ├── Profile.jsx
│   │   │   ├── Register.jsx
│   │   │   └── UserDashboard.jsx
│   │   ├── App.jsx                # Route declarations & role-based guards
│   │   ├── index.css              # Global styles & Tailwind directives
│   │   └── main.jsx
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── package.json
│
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

* **Node.js**: v18.0.0 or higher
* **npm**: v9.0.0 or higher
* **MongoDB**: A local instance (`mongodb://127.0.0.1:27017`) or a [MongoDB Atlas](https://www.mongodb.com/atlas) cluster URI

---

### 1. Clone Repository

```bash
git clone https://github.com/KavyaKR-15/StoryHug.git
cd StoryHug
```

---

### 2. Backend Configuration & Setup

1. Open the `backend` folder:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in `backend/` with the following variables:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/storyhug
   JWT_SECRET=your_jwt_secret_key_here

   # Default Administrator Credentials (auto-seeded on startup)
   ADMIN_EMAIL=admin@storyhug.com
   ADMIN_PASSWORD=admin123
   ```

4. *(Optional)* Seed initial book catalog:
   ```bash
   node seed-books.js
   ```

5. Start the backend server:
   ```bash
   # Development mode with nodemon
   npm run dev

   # Or standard production mode
   npm start
   ```
   The backend will start at `http://localhost:5000`.

---

### 3. Frontend Configuration & Setup

1. Open a new terminal and navigate to the `frontend` folder:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in `frontend/` if not present:
   ```env
   VITE_API_URL=http://localhost:5000
   ```

4. Start the Vite development server:
   ```bash
   npm run dev
   ```
   Open your browser at `http://localhost:5173`.

---

## 🔐 Default Admin Credentials

When the backend starts up, it automatically creates a default admin account if none exists (configured via `.env` or defaults):

* **Admin Portal URL**: `http://localhost:5173/admin-login`
* **Email**: `admin@storyhug.com` (or value of `ADMIN_EMAIL`)
* **Password**: `admin123` (or value of `ADMIN_PASSWORD`)

> [!NOTE]
> Readers can register independently via the registration page at `http://localhost:5173/register` by filling out reader and parent contact details.

---

## 📦 Database Seeding & Utility Scripts

Within the `backend/` folder, several utility scripts are provided to streamline development:

| Script | Command | Description |
|---|---|---|
| **Seed Books** | `node seed-books.js` | Populates sample children's books across categories and age brackets if catalog is empty. |
| **Batch History** | `node seed-batch-history.js` | Populates mock rental history and completed transactions for analytics testing. |
| **Verify DB** | `node verify-database.js` | Runs database health checks and prints document counts across collections. |
| **Verify API** | `node verify-api.js` | Tests backend endpoints for response codes and authentication guards. |

---

## 🔌 API Reference

All backend API routes are prefixed with `/api`.

### 🔑 Authentication (`/api`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/register` | Public | Register a new student/reader account |
| `POST` | `/login` | Public | Authenticate user or admin & obtain JWT token |

### 📖 Books Catalog (`/api`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/books` | Admin | Get all books (with search & filters) |
| `GET` | `/available-books`| Private | Get books with `availableCopies > 0` and active status |
| `POST` | `/books` | Admin | Add a new book to the library |
| `PUT` | `/books/:id` | Admin | Update book metadata, cover, or stock count |
| `DELETE`| `/books/:id` | Admin | Remove book (blocked if currently borrowed) |

### 📦 Orders & Delivery Pipeline (`/api`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/orders` | Private | Place a new rental delivery order |
| `GET` | `/orders` | Private | Get user orders (or all orders for Admin) |
| `GET` | `/orders/:id` | Private | Get single order details |
| `PUT` | `/orders/:id/status` | Admin | Update status (*CONFIRMED*, *OUT_FOR_DELIVERY*, *DELIVERED*, *CANCELLED*) |
| `POST` | `/orders/:id/confirm-receipt` | Private | Reader confirms book delivery to activate 30-day rental period |

### 🔄 Rentals & Returns (`/api`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/borrow/:bookId` | Private | Directly borrow a single book |
| `PUT` | `/return/:id` | Private | Reader submits a return request |
| `GET` | `/admin/returns` | Admin | Fetch pending return requests |
| `POST` | `/admin/returns/:id/confirm` | Admin | Confirm returned book & increment inventory |
| `POST` | `/admin/returns/:id/reject` | Admin | Reject return request with reason |
| `GET` | `/rentals` | Private | Retrieve active and completed rentals |

### 👤 Users, Reports & Stats (`/api`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/profile` | Private | Get logged-in user profile details |
| `GET` | `/history` | Private | Get borrowing and return activity logs |
| `GET` | `/users` | Admin | Get all registered readers with borrowed books |
| `GET` | `/dashboard-stats` | Admin | Get aggregated statistics and analytics |
| `GET` | `/notifications` | Private | Get reader or admin notifications |
| `PUT` | `/notifications/:id/read` | Private | Mark notification as read |

---

## 🗄️ Database Schema Overview

```
User ─────────┬─────< Order ─────< [Order Book Items]
              │
              ├─────< Rental ────> Book
              │
              ├─────< History ───> Book
              │
              └─────< Notification
```

* **User**: Name, email, password, phone, age, address, school, grade/standard, subscription plan, and role (`user` or `admin`).
* **Book**: Title, author, category, ageGroup, description, image, totalCopies, availableCopies, and status (`active` / `inactive`).
* **Order**: Order ID (`#ORDxxxxx`), items array, total amount, rental duration, delivery address, order status, and dates.
* **Rental**: User reference, Book reference, associated Order reference, borrow date, due date, return date, and return status (`NOT_REQUESTED`, `RETURN_REQUESTED`, `RETURNED`, `RETURN_REJECTED`).
* **Notification**: Title, message, recipient role/user ID, read status, and timestamp.
* **History**: User, Book, action (`Borrowed` / `Returned`), and action date.

---

## 🤝 Contributing

Contributions are welcome! If you'd like to improve StoryHug:

1. Fork the repository.
2. Create a descriptive feature branch (`git checkout -b feature/AmazingFeature`).
3. Commit your changes (`git commit -m 'Add AmazingFeature'`).
4. Push to your branch (`git push origin feature/AmazingFeature`).
5. Open a Pull Request.

---

## 📄 License

This project is created for educational and community book-sharing purposes. Distributed under the **MIT License**.

Made with ❤️ for little readers — **StoryHug Book Club**.

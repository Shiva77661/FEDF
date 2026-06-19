# 📚 LibraryMS — Library Management System

A full-stack, role-based Library Management System built with Node.js, Express, MongoDB and vanilla HTML/CSS/JS.

---

## 🚀 Quick Start

### Prerequisites
- [Node.js](https://nodejs.org) v16+
- [MongoDB](https://www.mongodb.com/try/download/community) running locally on port 27017

---

### 1 — Install dependencies
```bash
cd backend
npm install
```

### 2 — Start the server
```bash
cd backend
npm start
```

Open **http://localhost:5000/login.html** in your browser.

> **Auto-seed:** On first launch the server detects an empty database and automatically inserts 15 books, 6 users, and 12 issue records so the UI is immediately populated with realistic data.

---

### Optional — Re-seed / reset all data
```bash
cd backend
node seed.js
```
This wipes all collections and re-inserts fresh sample data.

---

## 🔑 Demo Credentials

| Role    | Email                   | Password    |
|---------|-------------------------|-------------|
| Admin   | admin@library.com       | admin123    |
| Student | rahul@student.com       | student123  |
| Student | priya@student.com       | student123  |
| Student | amit@student.com        | student123  |
| Student | sneha@student.com       | student123  |
| Student | karan@student.com       | student123  |

---

## 📊 Pre-loaded Sample Data

| Type          | Count |
|---------------|-------|
| Books         | 15    |
| Students      | 5     |
| Issued books  | 3     |
| Overdue books | 3     |
| Returned      | 6     |

### Book Categories
Artificial Intelligence · Machine Learning · Web Development · Data Structures ·
Software Engineering · Programming · History · Science · Psychology ·
Science Fiction · Mathematics · Education

---

## 🗂️ Project Structure

```
lms/
├── backend/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── .env
│   ├── package.json
│   ├── seed.js        ← standalone reset + auto-seed export
│   └── server.js
└── frontend/
    ├── css/style.css
    ├── js/api.js
    ├── js/books.js
    ├── login.html
    ├── signup.html
    ├── admin-dashboard.html
    ├── books.html
    ├── users.html
    ├── issued-books.html
    ├── student-dashboard.html
    └── my-books.html
```

---

## 🔌 API Endpoints

| Method | Endpoint              | Access  | Description           |
|--------|-----------------------|---------|-----------------------|
| POST   | /auth/signup          | Public  | Register student      |
| POST   | /auth/login           | Public  | Login                 |
| GET    | /auth/me              | Private | Current user profile  |
| GET    | /books                | Private | List / search books   |
| POST   | /books                | Admin   | Add book              |
| PUT    | /books/:id            | Admin   | Update book           |
| DELETE | /books/:id            | Admin   | Delete book           |
| GET    | /books/categories     | Private | Unique categories     |
| POST   | /issue-book           | Private | Borrow a book         |
| POST   | /return-book          | Private | Return a book         |
| GET    | /issued-books         | Admin   | All issued books      |
| GET    | /issued-books/my      | Private | My borrowing history  |
| GET    | /issued-books/stats   | Admin   | Dashboard stats       |
| GET    | /users                | Admin   | All students          |
| PUT    | /users/:id/toggle     | Admin   | Enable/disable user   |
| DELETE | /users/:id            | Admin   | Delete student        |

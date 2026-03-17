# 🎬 BookMyShow Backend

A **backend-only** implementation of a simplified BookMyShow-like system using **Node.js, Express, and PostgreSQL**.

This project is designed to be tested **only via Postman** and focuses on **core backend concepts like SQL queries, transactions, and concurrency control**.

---

## 🚀 Tech Stack

* **Runtime:** Node.js (ES Modules)
* **Framework:** Express.js
* **Database:** PostgreSQL
* **Driver:** pg
* **Environment Config:** dotenv

---

## 📦 Features (Strict Scope)

### 🗄️ Database Tables

* `users (user_id, name, latitude, longitude)`
* `theaters (theater_id, name, city, latitude, longitude)`
* `shows (show_id, theater_id, movie_name, show_time)`
* `seats (seat_id, show_id, seat_number, is_booked)`
* `bookings (booking_id, user_id, show_id, seat_id, booking_time)`

---

### 🔗 API Endpoints (Only 4)

1. **GET /theaters/nearby?lat=...&lng=...**
2. **GET /shows?theater_id=...**
3. **GET /seats?show_id=...**
4. **POST /book**

---

### ⚙️ Behavior

* Nearest theaters calculated using **Haversine Formula (SQL)**
* Fetch shows by theater
* Fetch only **available seats (`is_booked = false`)**
* **Concurrency-safe booking**:

  * PostgreSQL transactions
  * `SELECT ... FOR UPDATE` row locking

❗ No authentication, no frontend, no extra APIs.

---

## 📁 Project Structure

```
.
├── package.json
├── .env.example
├── .env
├── src
│   ├── app.js
│   └── db.js
└── sql
    └── schema.sql
```

---

## ⚙️ Setup & Installation

### 1️⃣ Clone the repository

```
git clone <your-repo-url>.git
cd <your-repo-folder>
```

---

### 2️⃣ Install dependencies

```
npm install
```

---

### 3️⃣ Configure Environment Variables

```
copy .env.example .env   # Windows
```

Example `.env`:

```
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=1234
DB_NAME=bookmyshow_db
PORT=3000
```

---

### 4️⃣ Setup Database

Create database:

```
psql -h localhost -U postgres -c "CREATE DATABASE bookmyshow_db;"
```

Run schema:

```
psql -h localhost -U postgres -d bookmyshow_db -f sql/schema.sql
```

✔️ Creates tables
✔️ Inserts sample data
✔️ Generates seats (A1–A5)

---

### 5️⃣ Run Server

```
npm start
```

Server runs at:

```
http://localhost:3000
```

---

## 📡 API Usage

### 1️⃣ Get Nearby Theaters

```
GET /theaters/nearby?lat=19.0760&lng=72.8777
```

---

### 2️⃣ Get Shows

```
GET /shows?theater_id=1
```

---

### 3️⃣ Get Available Seats

```
GET /seats?show_id=1
```

---

### 4️⃣ Book Seat

```
POST /book
```

#### Request Body

```json
{
  "user_id": 1,
  "show_id": 1,
  "seat_id": 1
}
```

---

### ✅ Success Response

```json
{
  "message": "Seat booked successfully",
  "booking": {
    "booking_id": 1,
    "user_id": 1,
    "show_id": 1,
    "seat_id": 1,
    "booking_time": "2026-03-17T10:00:00.000Z"
  }
}
```

---

### ❌ Error (Seat Already Booked)

```json
{
  "error": "Seat is already booked"
}
```

Status: `409 Conflict`

---

## 🔒 Concurrency Handling (Important)

Booking is **transaction-safe**:

```
BEGIN
SELECT ... FOR UPDATE
CHECK is_booked
UPDATE seats
INSERT booking
COMMIT
```

### Why?

Prevents:

❌ Double booking
❌ Race conditions
❌ Data inconsistency

---

## 🧠 Key Concepts Demonstrated

* REST API design
* PostgreSQL relationships (FK, constraints)
* SQL joins & filtering
* Transactions & locking
* Haversine distance calculation
* Backend-only architecture

---

## 📝 Notes

* No authentication
* No frontend
* Only 4 APIs
* Designed for Postman testing

---

## 📌 How to Push to GitHub

```
git init
git add .
git commit -m "Minimal BookMyShow backend"
git remote add origin <your-repo-url>
git push -u origin main
```

---

## ⭐ Summary

This project demonstrates how a **real-world booking system works internally**, focusing on:

* Database design
* Concurrency control
* Clean API structure

---

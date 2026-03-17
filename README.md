## Minimal BookMyShow Backend (Node.js + Express + PostgreSQL)

### Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: PostgreSQL

### Features (as required)

- **Tables**: `users`, `theaters`, `shows`, `seats`, `bookings`
- **APIs**:
  - `GET /theaters/nearby?lat=...&lng=...`
  - `GET /shows?theater_id=...`
  - `GET /seats?show_id=...`
  - `POST /book`
- **Nearest theaters**: Uses Haversine distance calculation in SQL.
- **Concurrency-safe booking**: PostgreSQL transactions + `SELECT ... FOR UPDATE`.

---

### Setup Instructions

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment**

   Copy `.env.example` to `.env` and adjust values if needed:

   ```bash
   cp .env.example .env
   ```

3. **Create database and load schema**

   ```bash
   psql -h localhost -U postgres -c "CREATE DATABASE bookmyshow_db;"
   psql -h localhost -U postgres -d bookmyshow_db -f sql/schema.sql
   ```

4. **Run the server**

   ```bash
   npm start
   ```

   Server runs by default on `http://localhost:3000`.

---

### API Usage (Postman)

All requests are unauthenticated and JSON-based.

- **Nearest theaters**

  - `GET http://localhost:3000/theaters/nearby?lat=19.0760&lng=72.8777`

- **Shows for a theater**

  - `GET http://localhost:3000/shows?theater_id=1`

- **Available seats for a show**

  - `GET http://localhost:3000/seats?show_id=1`

- **Book a seat**

  - `POST http://localhost:3000/book`
  - Headers: `Content-Type: application/json`
  - Body:

    ```json
    {
      "user_id": 1,
      "show_id": 1,
      "seat_id": 1
    }
    ```


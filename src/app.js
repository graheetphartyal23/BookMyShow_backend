import express from "express";
import { query, getClient } from "./db.js";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

// GET /theaters/nearby?lat=...&lng=...
app.get("/theaters/nearby", async (req, res) => {
  try {
    const { lat, lng } = req.query;

    if (!lat || !lng) {
      return res.status(400).json({
        error: "lat and lng query parameters are required"
      });
    }

    const latitude = parseFloat(lat);
    const longitude = parseFloat(lng);

    if (Number.isNaN(latitude) || Number.isNaN(longitude)) {
      return res.status(400).json({
        error: "lat and lng must be valid numbers"
      });
    }

    const radiusEarthKm = 6371;

    const sql = `
      SELECT
        theater_id,
        name,
        city,
        latitude,
        longitude,
        (
          ${radiusEarthKm} * acos(
            cos(radians($1)) * cos(radians(latitude)) *
            cos(radians(longitude) - radians($2)) +
            sin(radians($1)) * sin(radians(latitude))
          )
        ) AS distance_km
      FROM theaters
      ORDER BY distance_km ASC;
    `;

    const result = await query(sql, [latitude, longitude]);

    return res.json(result.rows);
  } catch (err) {
    console.error("Error in /theaters/nearby:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// GET /shows?theater_id=...
app.get("/shows", async (req, res) => {
  try {
    const { theater_id } = req.query;

    if (!theater_id) {
      return res.status(400).json({
        error: "theater_id query parameter is required"
      });
    }

    const theaterId = parseInt(theater_id, 10);

    if (Number.isNaN(theaterId)) {
      return res.status(400).json({
        error: "theater_id must be a valid number"
      });
    }

    const sql = `
      SELECT
        show_id,
        theater_id,
        movie_name,
        show_time
      FROM shows
      WHERE theater_id = $1
      ORDER BY show_time ASC;
    `;

    const result = await query(sql, [theaterId]);

    return res.json(result.rows);
  } catch (err) {
    console.error("Error in /shows:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// GET /seats?show_id=...
app.get("/seats", async (req, res) => {
  try {
    const { show_id } = req.query;

    if (!show_id) {
      return res.status(400).json({
        error: "show_id query parameter is required"
      });
    }

    const showId = parseInt(show_id, 10);

    if (Number.isNaN(showId)) {
      return res.status(400).json({
        error: "show_id must be a valid number"
      });
    }

    const sql = `
      SELECT
        seat_id,
        show_id,
        seat_number,
        is_booked
      FROM seats
      WHERE show_id = $1
        AND is_booked = false
      ORDER BY seat_number ASC;
    `;

    const result = await query(sql, [showId]);

    return res.json(result.rows);
  } catch (err) {
    console.error("Error in /seats:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// POST /book
app.post("/book", async (req, res) => {
  const { user_id, show_id, seat_id } = req.body || {};

  if (!user_id || !show_id || !seat_id) {
    return res.status(400).json({
      error: "user_id, show_id, and seat_id are required in the request body"
    });
  }

  const userId = parseInt(user_id, 10);
  const showId = parseInt(show_id, 10);
  const seatId = parseInt(seat_id, 10);

  if (
    Number.isNaN(userId) ||
    Number.isNaN(showId) ||
    Number.isNaN(seatId)
  ) {
    return res.status(400).json({
      error: "user_id, show_id, and seat_id must be valid numbers"
    });
  }

  let client;

  try {
    client = await getClient();
    await client.query("BEGIN");

    const userResult = await client.query(
      "SELECT user_id FROM users WHERE user_id = $1",
      [userId]
    );
    if (userResult.rowCount === 0) {
      await client.query("ROLLBACK");
      return res.status(400).json({ error: "Invalid user_id" });
    }

    const showResult = await client.query(
      "SELECT show_id FROM shows WHERE show_id = $1",
      [showId]
    );
    if (showResult.rowCount === 0) {
      await client.query("ROLLBACK");
      return res.status(400).json({ error: "Invalid show_id" });
    }

    const seatResult = await client.query(
      `
        SELECT seat_id, show_id, is_booked
        FROM seats
        WHERE seat_id = $1 AND show_id = $2
        FOR UPDATE;
      `,
      [seatId, showId]
    );

    if (seatResult.rowCount === 0) {
      await client.query("ROLLBACK");
      return res.status(400).json({
        error: "Seat does not exist for the given show_id"
      });
    }

    const seatRow = seatResult.rows[0];

    if (seatRow.is_booked) {
      await client.query("ROLLBACK");
      return res.status(409).json({
        error: "Seat is already booked"
      });
    }

    await client.query(
      `
        UPDATE seats
        SET is_booked = true
        WHERE seat_id = $1 AND show_id = $2;
      `,
      [seatId, showId]
    );

    const bookingResult = await client.query(
      `
        INSERT INTO bookings (user_id, show_id, seat_id, booking_time)
        VALUES ($1, $2, $3, NOW())
        RETURNING booking_id, user_id, show_id, seat_id, booking_time;
      `,
      [userId, showId, seatId]
    );

    await client.query("COMMIT");

    return res.status(201).json({
      message: "Seat booked successfully",
      booking: bookingResult.rows[0]
    });
  } catch (err) {
    if (client) {
      await client.query("ROLLBACK");
    }
    console.error("Error in /book:", err);
    return res.status(500).json({ error: "Internal server error" });
  } finally {
    if (client) {
      client.release();
    }
  }
});

const port = parseInt(process.env.PORT || "3000", 10);

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});


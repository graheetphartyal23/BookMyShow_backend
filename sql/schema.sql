DROP TABLE IF EXISTS bookings;
DROP TABLE IF EXISTS seats;
DROP TABLE IF EXISTS shows;
DROP TABLE IF EXISTS theaters;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  user_id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  latitude NUMERIC(9,6) NOT NULL,
  longitude NUMERIC(9,6) NOT NULL
);

CREATE TABLE theaters (
  theater_id SERIAL PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  city VARCHAR(100) NOT NULL,
  latitude NUMERIC(9,6) NOT NULL,
  longitude NUMERIC(9,6) NOT NULL
);

CREATE TABLE shows (
  show_id SERIAL PRIMARY KEY,
  theater_id INTEGER NOT NULL REFERENCES theaters(theater_id) ON DELETE CASCADE,
  movie_name VARCHAR(200) NOT NULL,
  show_time TIMESTAMP NOT NULL
);

CREATE TABLE seats (
  seat_id SERIAL PRIMARY KEY,
  show_id INTEGER NOT NULL REFERENCES shows(show_id) ON DELETE CASCADE,
  seat_number VARCHAR(10) NOT NULL,
  is_booked BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE bookings (
  booking_id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  show_id INTEGER NOT NULL REFERENCES shows(show_id) ON DELETE CASCADE,
  seat_id INTEGER NOT NULL REFERENCES seats(seat_id) ON DELETE CASCADE,
  booking_time TIMESTAMP NOT NULL
);

ALTER TABLE bookings
ADD CONSTRAINT unique_seat_booking UNIQUE (show_id, seat_id);

INSERT INTO users (name, latitude, longitude) VALUES
  ('Alice', 19.076000, 72.877700),
  ('Bob',   19.218330, 72.978090),
  ('Charlie', 18.520430, 73.856744);

INSERT INTO theaters (name, city, latitude, longitude) VALUES
  ('PVR Andheri', 'Mumbai', 19.119700, 72.846800),
  ('INOX Malad',  'Mumbai', 19.186000, 72.848400),
  ('Cinepolis Pune', 'Pune', 18.520400, 73.856700);

INSERT INTO shows (theater_id, movie_name, show_time) VALUES
  (1, 'Inception',      NOW() + INTERVAL '1 hour'),
  (1, 'Interstellar',   NOW() + INTERVAL '3 hours'),
  (2, 'Avengers',       NOW() + INTERVAL '2 hours'),
  (3, 'The Dark Knight',NOW() + INTERVAL '4 hours');

DO $$
DECLARE
  s_id INTEGER;
  show_rec RECORD;
  seat_label TEXT;
BEGIN
  FOR show_rec IN SELECT show_id FROM shows LOOP
    FOR s_id IN 1..5 LOOP
      seat_label := 'A' || s_id;
      INSERT INTO seats (show_id, seat_number, is_booked)
      VALUES (show_rec.show_id, seat_label, FALSE);
    END LOOP;
  END LOOP;
END;
$$;


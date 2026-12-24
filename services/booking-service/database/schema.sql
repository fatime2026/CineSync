
-- Cinema halls
CREATE TABLE IF NOT EXISTS halls (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL
);

-- Seats belonging to each hall
CREATE TABLE IF NOT EXISTS seats (
    id SERIAL PRIMARY KEY,
    hall_id INTEGER NOT NULL REFERENCES halls(id),
    seat_number VARCHAR(10) NOT NULL,
    UNIQUE (hall_id, seat_number),
    UNIQUE (id, hall_id)
);

-- Movie showtimes
CREATE TABLE IF NOT EXISTS showtimes (
    id SERIAL PRIMARY KEY,
    movie_id INTEGER NOT NULL REFERENCES movies(id),
    hall_id INTEGER NOT NULL REFERENCES halls(id),
    start_time TIMESTAMPTZ NOT NULL,
    UNIQUE (id, hall_id)
);

-- Seat reservations
CREATE TABLE IF NOT EXISTS bookings (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL,
    showtime_id INTEGER NOT NULL,
    hall_id INTEGER NOT NULL,
    seat_id INTEGER NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'confirmed',
    created_at TIMESTAMPTZ DEFAULT NOW(),

    CHECK (status IN ('confirmed', 'cancelled')),

    FOREIGN KEY (showtime_id, hall_id)
        REFERENCES showtimes(id, hall_id),

    FOREIGN KEY (seat_id, hall_id)
        REFERENCES seats(id, hall_id)
);

-- Prevent double booking of active reservations
CREATE UNIQUE INDEX IF NOT EXISTS unique_active_booking
ON bookings (showtime_id, seat_id)
WHERE status = 'confirmed';

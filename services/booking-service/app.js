
const express = require("express");
const pool = require("./db");

const app = express();
const PORT = 3002;

app.use(express.json());

// Check if Booking Service is running
app.get("/health", (req, res) => {
    res.json({
        service: "Booking Service",
        status: "running"
    });
});

// Get all movies from PostgreSQL
app.get("/movies", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM movies ORDER BY id"
        );

        res.json(result.rows);

    } catch (error) {
        console.error("Database error:", error.message);

        res.status(500).json({
            error: "Failed to fetch movies"
        });
    }
});


 // Get all movie showtimes
app.get("/showtimes", async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                s.id,
                m.title AS movie,
                h.name AS hall,
                s.start_time
            FROM showtimes s
            JOIN movies m ON s.movie_id = m.id
            JOIN halls h ON s.hall_id = h.id
            ORDER BY s.start_time
        `);

        res.json(result.rows);

    } catch (error) {
        console.error("Showtimes error:", error.message);

        res.status(500).json({
            error: "Failed to fetch showtimes"
        });
    }
});


// Get seat availability for a specific showtime
app.get("/showtimes/:id/seats", async (req, res) => {
    const showtimeId = Number(req.params.id);

    if (!Number.isSafeInteger(showtimeId) || showtimeId <= 0) {
        return res.status(400).json({
            error: "Invalid showtime ID"
        });
    }

    try {
        const showtime = await pool.query(
            "SELECT hall_id FROM showtimes WHERE id = $1",
            [showtimeId]
        );

        if (showtime.rows.length === 0) {
            return res.status(404).json({
                error: "Showtime not found"
            });
        }

        const result = await pool.query(`
            SELECT
                s.id,
                s.seat_number,
                CASE
                    WHEN EXISTS (
                        SELECT 1
                        FROM bookings b
                        WHERE b.showtime_id = $1
                          AND b.seat_id = s.id
                          AND b.status = 'confirmed'
                    )
                    THEN 'booked'
                    ELSE 'available'
                END AS status
            FROM seats s
            WHERE s.hall_id = $2
            ORDER BY s.seat_number
        `, [showtimeId, showtime.rows[0].hall_id]);

        res.json(result.rows);

    } catch (error) {
        console.error("Seats error:", error.message);

        res.status(500).json({
            error: "Failed to fetch seats"
        });
    }
});


 // Create a new seat booking
app.post("/bookings", async (req, res) => {
    const { user_id, showtime_id, seat_id } = req.body;

    // Validate input
    if (![user_id, showtime_id, seat_id].every(
        id => Number.isSafeInteger(id) && id > 0
    )) {
        return res.status(400).json({
            error: "Valid user_id, showtime_id and seat_id are required"
        });
    }

    try {
        const result = await pool.query(
            `INSERT INTO bookings
                (user_id, showtime_id, hall_id, seat_id)
             SELECT $1, s.id, s.hall_id, $3
             FROM showtimes s
             JOIN seats st
               ON st.hall_id = s.hall_id
             WHERE s.id = $2
               AND st.id = $3
             RETURNING *`,
            [user_id, showtime_id, seat_id]
        );

        if (result.rows.length === 0) {
            return res.status(400).json({
                error: "Invalid showtime or seat for this hall"
            });
        }

        res.status(201).json({
            message: "Booking created successfully",
            booking: result.rows[0]
        });

    } catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({
                error: "Seat is already booked for this showtime"
            });
        }

        console.error("Booking error:", error.message);

        res.status(500).json({
            error: "Failed to create booking"
        });
    }
});


// Cancel an existing booking
app.patch("/bookings/:id/cancel", async (req, res) => {
    const bookingId = Number(req.params.id);

    if (!Number.isSafeInteger(bookingId) || bookingId <= 0) {
        return res.status(400).json({
            error: "Invalid booking ID"
        });
    }

    try {
        const result = await pool.query(
            `UPDATE bookings
             SET status = 'cancelled'
             WHERE id = $1 AND status = 'confirmed'
             RETURNING *`,
            [bookingId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: "Active booking not found"
            });
        }

        res.json({
            message: "Booking cancelled successfully",
            booking: result.rows[0]
        });

    } catch (error) {
        console.error("Cancellation error:", error.message);

        res.status(500).json({
            error: "Failed to cancel booking"
        });
    }
});


// Register Booking Service in Consul
async function registerWithConsul() {
    const service = {
        ID: "booking-service-1",
        Name: "booking-service",
        Address: "127.0.0.1",
        Port: PORT,
        Check: {
            HTTP: `http://host.docker.internal:${PORT}/health`,
            Interval: "10s",
            Timeout: "3s"
        }
    };

    try {
        const response = await fetch(
            "http://127.0.0.1:8500/v1/agent/service/register",
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(service)
            }
        );

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        console.log("Booking Service registered in Consul!");

    } catch (error) {
        console.error(
            "Consul registration failed:",
            error.message
        );
    }
}

// Start the server
app.listen(PORT, async () => {
    console.log(`Booking Service running on port ${PORT}`);
    await registerWithConsul();
});

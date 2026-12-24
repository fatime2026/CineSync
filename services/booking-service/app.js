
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

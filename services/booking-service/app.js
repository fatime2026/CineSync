
const express = require("express");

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

// Temporary movie data
const movies = [
    { id: 1, title: "Interstellar", duration: 169 },
    { id: 2, title: "Inception", duration: 148 },
    { id: 3, title: "Avatar", duration: 162 }
];

// Get all movies
app.get("/movies", (req, res) => {
    res.json(movies);
});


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
        console.error("Consul registration failed:", error.message);
    }
}


// Start the server
app.listen(PORT, async () => {
    console.log(`Booking Service running on port ${PORT}`);
    await registerWithConsul();
});

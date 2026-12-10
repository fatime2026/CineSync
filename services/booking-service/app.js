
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

// Start the server
app.listen(PORT, () => {
    console.log(`Booking Service running on port ${PORT}`);
});

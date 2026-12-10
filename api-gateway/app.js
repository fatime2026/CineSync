
const express = require("express");
const { createProxyMiddleware } = require("http-proxy-middleware");

const app = express();
const PORT = 3000;

// Gateway health check
app.get("/health", (req, res) => {
    res.json({
        service: "API Gateway",
        status: "running"
    });
});

// Forward API requests to Booking Service
app.use(
    "/api",
    createProxyMiddleware({
        target: "http://127.0.0.1:3002",
        changeOrigin: true
    })
);

// Start API Gateway
app.listen(PORT, () => {
    console.log(`API Gateway running on port ${PORT}`);
});


const express = require("express");
const { createProxyMiddleware } = require("http-proxy-middleware");

const app = express();
const PORT = 3000;

const CONSUL_URL = "http://127.0.0.1:8500";

// Find Booking Service through Consul
async function discoverBookingService() {
    const response = await fetch(
        `${CONSUL_URL}/v1/health/service/booking-service?passing=true`
    );

    if (!response.ok) {
        throw new Error("Consul request failed");
    }

    const services = await response.json();

    if (services.length === 0) {
        throw new Error("No healthy Booking Service found");
    }

    const service = services[0].Service;
    const address = service.Address;
    const port = service.Port;

    return `http://${address}:${port}`;
}

// Gateway health check
app.get("/health", (req, res) => {
    res.json({
        service: "API Gateway",
        status: "running"
    });
});

// Forward requests using Service Discovery
app.use(
    "/api",
    createProxyMiddleware({
        changeOrigin: true,

        router: async () => {
            const target = await discoverBookingService();
            console.log(`Booking Service discovered: ${target}`);
            return target;
        },

        on: {
            error: (err, req, res) => {
                console.error("Gateway error:", err.message);

                if (!res.headersSent) {
                    res.writeHead(503, {
                        "Content-Type": "application/json"
                    });
                }

                res.end(JSON.stringify({
                    error: "Booking Service unavailable"
                }));
            }
        }
    })
);

// Start API Gateway
app.listen(PORT, () => {
    console.log(`API Gateway running on port ${PORT}`);
});

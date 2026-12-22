const express = require("express");
const cors = require("cors");

const requestLogger = require("./middleware/requestLogger");

const trackRoutes = require("./Routes/trackRoutes");
const userRoutes = require("./Routes/userRoutes");
const projectRoutes = require("./Routes/projectRoutes");
const applicationRoutes = require("./Routes/applicationRoutes");

const app = express();

const PORT = process.env.PORT || 5000;

// Middleware
app.use(
  cors({
    origin: ["http://127.0.0.1:5500", "http://localhost:5500"],
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Accept"],
  })
);
app.options("*", cors());
app.use(requestLogger);
app.use(express.json());

// Health Check
app.get("/api/health", (req, res) => {
    res.status(200).json({
        status: "ok",
        service: "capstone-backend",
        timestamp: new Date().toISOString()
    });
});

// API Routes
app.use("/api/tracks", trackRoutes);
app.use("/api/users", userRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/applications", applicationRoutes);

// 404 Handler
app.use((req, res) => {
    res.status(404).json({
        error: {
            status: 404,
            message: "Route not found"
        }
    });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
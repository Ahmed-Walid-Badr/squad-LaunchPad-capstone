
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
app.use(requestLogger);
app.use(cors({ origin: "http://localhost:3000" }));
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

// Malformed JSON handler
app.use((error, req, res, next) => {
    if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
        return res.status(400).json({
            error: {
                status: 400,
                message: "Invalid JSON body"
            }
        });
    }
    return next(error);
});

// 404 Handler
app.use((req, res) => {
    res.status(404).json({
        error: {
            status: 404,
            message: "Route not found"
        }
    });
});

app.listen(PORT, () => {console.log(`Server running on http://localhost:${PORT}`);
});

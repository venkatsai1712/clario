
import express from "express";
import {
    notFoundHandler,
    errorHandler
} from "./middleware/errors.js";

const app = express();

// Normal middleware: parse incoming JSON requests
app.use(express.json());

// Existing health-check route from CLA-001
app.get("/api/v1/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Clario API is running"
    });
});

// Add future application routes above the error handlers.

// Handle requests to routes that do not exist
app.use(notFoundHandler);

// Handle all errors
app.use(errorHandler);

export default app;

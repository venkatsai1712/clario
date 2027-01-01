
import { describe, it, expect } from "vitest";
import express from "express";
import request from "supertest";

import app from "../../src/app.js";
import {
    notFoundHandler,
    errorHandler
} from "../../src/middleware/errors.js";

// Create a separate Express application for testing unexpected errors.
const errorTestApp = express();

errorTestApp.use(express.json());

// This route deliberately throws an error.
errorTestApp.get("/throw", () => {
    throw new Error("CLA003_SECRET_SENTINEL");
});

// Use the same middleware as our real Clario application.
errorTestApp.use(notFoundHandler);
errorTestApp.use(errorHandler);


describe("Clario API error handling", () => {

    it("returns 404 JSON for an unknown route", async () => {
        const response = await request(app)
            .get("/missing");

        expect(response.status).toBe(404);

        expect(response.headers["content-type"])
            .toMatch(/application\/json/);

        expect(response.body).toEqual({
            success: false,
            error: {
                code: "NOT_FOUND",
                message: "Route not found"
            }
        });
    });


    it("returns 400 INVALID_JSON for malformed JSON", async () => {
        const response = await request(app)
            .post("/api/v1/missing")
            .set("Content-Type", "application/json")
            .send("{");

        expect(response.status).toBe(400);

        expect(response.headers["content-type"])
            .toMatch(/application\/json/);

        expect(response.body).toEqual({
            success: false,
            error: {
                code: "INVALID_JSON",
                message: "Malformed JSON"
            }
        });
    });


    it("returns safe 500 JSON for unexpected errors", async () => {
        const response = await request(errorTestApp)
            .get("/throw");

        expect(response.status).toBe(500);

        expect(response.headers["content-type"])
            .toMatch(/application\/json/);

        expect(response.body).toEqual({
            success: false,
            error: {
                code: "INTERNAL_ERROR",
                message: "Request failed"
            }
        });

        // Ensure internal error details are not exposed.
        expect(JSON.stringify(response.body))
            .not.toContain("CLA003_SECRET_SENTINEL");

        expect(JSON.stringify(response.body))
            .not.toContain("stack");
    });


    it("keeps the existing health check working", async () => {
        const response = await request(app)
            .get("/api/v1/health");

        expect(response.status).toBe(200);

        expect(response.body).toEqual({
            success: true,
            message: "Clario API is running"
        });
    });

});

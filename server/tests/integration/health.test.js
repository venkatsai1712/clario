import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../../src/app.js";

describe("Health Check API", () => {
    it("Should return API running status", async () => {
        const response = await request(app)
            .get("/api/v1/health");

        expect(response.status).toBe(200);

        expect(response.headers["content-type"])
            .toMatch(/application\/json/);

        expect(response.body).toEqual({
            success: true,
            message: "Clario API is running"
        });
    });
});

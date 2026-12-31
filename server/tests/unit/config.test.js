import { describe, it, expect } from "vitest";
import { parseEnv } from "../../src/config/env.js";

const validEnv = {
    MONGODB_URI: "mongodb://127.0.0.1:27017/clario_test"
};

describe("Environment configuration", () => {
    it("defaults PORT to 3000 when PORT is absent", () => {
        const result = parseEnv(validEnv);
        expect(result.PORT).toBe(3000);
    });

    it("accepts a numeric string as PORT", () => {
        const result = parseEnv({
            ...validEnv,
            PORT: "4000"
        });
        expect(result.PORT).toBe(4000);
    });

    it.each([0, 65536, 3000.5])(
        "rejects invalid PORT value %s",
        (port) => {
            expect(() => parseEnv({
                ...validEnv,
                PORT: port
            })).toThrow();
        }
    );

    it("rejects a missing MongoDB URI", () => {
        expect(() => parseEnv({ PORT: "3000" })).toThrow();
    });

    it("rejects a MongoDB URI with the wrong scheme", () => {
        expect(() => parseEnv({
            ...validEnv,
            MONGODB_URI: "https://localhost:27017/clario"
        })).toThrow();
    });

    it("rejects a MongoDB URI without a hostname", () => {
        expect(() => parseEnv({
            ...validEnv,
            MONGODB_URI: "mongodb://"
        })).toThrow();
    });
});

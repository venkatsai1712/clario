import { z } from "zod";

const envSchema = z.object({
    PORT: z.preprocess(
        (value) => {
            if (value === undefined) return 3000;
            if (typeof value === "string" && value.trim() !== "") {
                return Number(value);
            }
            return value;
        },
        z.number().int().min(1).max(65535)
    ),

    MONGODB_URI: z.string()
        .trim()
        .min(1, "MongoDB URI is required")
        .refine((uri) => {
            try {
                const parsed = new URL(uri);
                return (
                    ["mongodb:", "mongodb+srv:"].includes(parsed.protocol) &&
                    parsed.hostname.length > 0
                );
            } catch {
                return false;
            }
        }, "A valid MongoDB connection URI is required")
});

export function parseEnv(env) {
    return envSchema.parse(env);
}

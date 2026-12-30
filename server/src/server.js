import app from "./app.js";
import { parseEnv } from "./config/env.js";
import { connectDatabase } from "./config/database.js";

export async function startServer() {
    try {
        const config = parseEnv(process.env);

        await connectDatabase(config.MONGODB_URI);

        app.listen(config.PORT, () => {
            console.log(`Clario API running on port ${config.PORT}`);
        });
    } catch (error) {
        console.error(
            "Clario startup failed: check configuration and database availability."
        );
        process.exit(1);
    }
}

startServer();

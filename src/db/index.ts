import { Pool } from "pg";
import { config } from "../config";

export const pool = new Pool({
    connectionString: config.DATABASE_URL
});

export const initDB = async () => {
    try {
        await pool.query("SELECT NOW()");
        console.log("DB connected successfully");
    } catch (error) {
        console.error("Database connection failed:", error);
        throw error;
    }
};
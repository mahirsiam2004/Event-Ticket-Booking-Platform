import dotenv from "dotenv";
import path from "path";
import type { SignOptions } from "jsonwebtoken";

dotenv.config({
    path: path.join(process.cwd(), ".env")
});

const getRequiredEnv = (key: string): string => {
    const value = process.env[key];
    if (!value || value.trim() === "") {
        throw new Error(`Missing required environment variable: ${key}`);
    }
    return value;
};

export const config = {
    port: Number(process.env.PORT) || 5000,
    DATABASE_URL: getRequiredEnv("DATABASE_URL"),
    JWT_SECRET: getRequiredEnv("JWT_SECRET"),
    JWT_EXPIRES_IN: (process.env.JWT_EXPIRES_IN || "7d") as NonNullable<SignOptions["expiresIn"]>
};

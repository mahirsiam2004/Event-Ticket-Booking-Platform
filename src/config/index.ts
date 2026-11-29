import dotenv from "dotenv"
import path from "path"

dotenv.config({
    path: path.join(process.cwd(), ".env")
})

export const config = {
    port: Number(process.env.PORT) || 5000,
    DATABASE_URL: process.env.DATABASE_URL as string
}
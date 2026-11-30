
import { Pool } from "pg";
import { config } from "../config";


export const pool = new Pool({
    connectionString: config.DATABASE_URL
});

export const initDB = async () => {
    try {
      
        await pool.query(`
            CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                email VARCHAR(150) UNIQUE NOT NULL,
                password TEXT NOT NULL,
                role VARCHAR(20) NOT NULL DEFAULT 'attendee'
                    CHECK (role IN ('attendee', 'organizer')),
                created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
            );
        `);

        console.log("Users table created successfully");

     
        await pool.query(`
            CREATE TABLE IF NOT EXISTS events (
                id SERIAL PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                description TEXT NOT NULL,
                category VARCHAR(100) NOT NULL,
                date TIMESTAMP NOT NULL,
                location VARCHAR(255) NOT NULL,
                total_seats INTEGER NOT NULL
                    CHECK (total_seats > 0),
                available_seats INTEGER NOT NULL
                    CHECK (
                        available_seats >= 0
                        AND available_seats <= total_seats
                    ),
                price NUMERIC(10, 2) NOT NULL
                    CHECK (price >= 0),
                organizer_id INTEGER NOT NULL
                    REFERENCES users(id),
                created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
            );
        `);

        console.log("Events table created successfully");

       
        await pool.query(`
            CREATE TABLE IF NOT EXISTS bookings (
                id SERIAL PRIMARY KEY,
                event_id INTEGER NOT NULL
                    REFERENCES events(id) ON DELETE CASCADE,
                attendee_id INTEGER NOT NULL
                    REFERENCES users(id),
                tickets_booked INTEGER NOT NULL
                    CHECK (tickets_booked > 0),
                total_price NUMERIC(10, 2) NOT NULL,
                status VARCHAR(20) NOT NULL DEFAULT 'confirmed'
                    CHECK (status IN ('confirmed', 'cancelled')),
                created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
            );
        `);

        console.log("Bookings table created successfully");

       
        await pool.query("SELECT NOW()");

        console.log("Database connected successfully");

    } catch (error) {
        console.error("Database initialization failed:", error);
        throw error;
    }
};

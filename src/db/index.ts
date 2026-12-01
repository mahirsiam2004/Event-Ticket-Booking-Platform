import { Pool } from "pg";
import { config } from "../config";

export const pool = new Pool({
    connectionString: config.DATABASE_URL
});

let initPromise: Promise<void> | null = null;

export const initDB = async (): Promise<void> => {
    if (!initPromise) {
        initPromise = runInitDB().catch((error) => {
            initPromise = null;
            throw error;
        });
    }
    return initPromise;
};

const runInitDB = async (): Promise<void> => {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                email VARCHAR(150) UNIQUE NOT NULL,
                password TEXT NOT NULL,
                role VARCHAR(20) NOT NULL DEFAULT 'attendee'
                    CHECK (role IN ('attendee', 'organizer')),
                created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
            );
        `);

        await pool.query(`
            CREATE TABLE IF NOT EXISTS events (
                id SERIAL PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                description TEXT NOT NULL,
                category VARCHAR(100) NOT NULL,
                date TIMESTAMPTZ NOT NULL,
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
                created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
            );
        `);

        await pool.query(`
            CREATE TABLE IF NOT EXISTS bookings (
                id SERIAL PRIMARY KEY,
                event_id INTEGER NOT NULL
                    REFERENCES events(id) ON DELETE CASCADE,
                attendee_id INTEGER NOT NULL
                    REFERENCES users(id),
                tickets_booked INTEGER NOT NULL
                    CHECK (tickets_booked > 0),
                total_price NUMERIC(10, 2) NOT NULL
                    CHECK (total_price >= 0),
                status VARCHAR(20) NOT NULL DEFAULT 'confirmed'
                    CHECK (status IN ('confirmed', 'cancelled')),
                created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
            );
        `);

        // Ensure existing tables created earlier with TIMESTAMP WITHOUT TIME ZONE
        // are migrated to TIMESTAMPTZ so ISO UTC timestamps round-trip identically.
        await pool.query(`
            DO $$
            BEGIN
                IF EXISTS (
                    SELECT 1 FROM information_schema.columns
                    WHERE table_schema = 'public' AND table_name = 'users'
                      AND column_name = 'created_at' AND data_type = 'timestamp without time zone'
                ) THEN
                    ALTER TABLE users
                        ALTER COLUMN created_at TYPE TIMESTAMPTZ USING created_at AT TIME ZONE 'UTC',
                        ALTER COLUMN updated_at TYPE TIMESTAMPTZ USING updated_at AT TIME ZONE 'UTC';
                END IF;

                IF EXISTS (
                    SELECT 1 FROM information_schema.columns
                    WHERE table_schema = 'public' AND table_name = 'events'
                      AND column_name = 'date' AND data_type = 'timestamp without time zone'
                ) THEN
                    ALTER TABLE events
                        ALTER COLUMN date TYPE TIMESTAMPTZ USING date AT TIME ZONE 'UTC',
                        ALTER COLUMN created_at TYPE TIMESTAMPTZ USING created_at AT TIME ZONE 'UTC',
                        ALTER COLUMN updated_at TYPE TIMESTAMPTZ USING updated_at AT TIME ZONE 'UTC';
                END IF;

                IF EXISTS (
                    SELECT 1 FROM information_schema.columns
                    WHERE table_schema = 'public' AND table_name = 'bookings'
                      AND column_name = 'created_at' AND data_type = 'timestamp without time zone'
                ) THEN
                    ALTER TABLE bookings
                        ALTER COLUMN created_at TYPE TIMESTAMPTZ USING created_at AT TIME ZONE 'UTC',
                        ALTER COLUMN updated_at TYPE TIMESTAMPTZ USING updated_at AT TIME ZONE 'UTC';
                END IF;
            END $$;
        `);

        await pool.query("SELECT NOW()");
        console.log("Database initialized and connected successfully");
    } catch (error) {
        console.error("Database initialization failed:", error);
        throw error;
    }
};

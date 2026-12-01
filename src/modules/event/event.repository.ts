import type { PoolClient } from "pg";
import { pool } from "../../db";

export interface EventRecord {
    id: number;
    title: string;
    description: string;
    category: string;
    date: Date;
    location: string;
    total_seats: number;
    available_seats: number;
    price: string;
    organizer_id: number;
    created_at: Date;
    updated_at: Date;
}

export interface EventWithOrganizer extends EventRecord {
    organizer: {
        id: number;
        name: string;
        email: string;
    };
}

interface EventJoinRow extends EventRecord {
    org_id: number;
    org_name: string;
    org_email: string;
}

export interface CreateEventInput {
    title: string;
    description: string;
    category: string;
    date: string;
    location: string;
    total_seats: number;
    price: number;
    organizer_id: number;
}

export interface UpdateEventFields {
    title?: string | undefined;
    description?: string | undefined;
    category?: string | undefined;
    date?: string | undefined;
    location?: string | undefined;
    total_seats?: number | undefined;
    available_seats?: number | undefined;
    price?: number | undefined;
}

const EVENT_COLUMNS = `
    id, title, description, category, date, location,
    total_seats, available_seats, price, organizer_id,
    created_at, updated_at
`;

export const insertEvent = async (
    input: CreateEventInput
): Promise<EventRecord> => {
    const result = await pool.query<EventRecord>(
        `INSERT INTO events (
            title, description, category, date, location,
            total_seats, available_seats, price, organizer_id
        )
        VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
        RETURNING ${EVENT_COLUMNS}`,
        [
            input.title,
            input.description,
            input.category,
            input.date,
            input.location,
            input.total_seats,
            input.price,
            input.organizer_id
        ]
    );

    const created = result.rows[0];
    if (!created) {
        throw new Error("Failed to insert event record");
    }

    return created;
};

export const findAllEvents = async (
    search?: string
): Promise<EventRecord[]> => {
    const trimmedSearch = search?.trim();

    if (trimmedSearch) {
        const escaped = trimmedSearch.replace(/[\\%_]/g, "\\$&");
        const pattern = `%${escaped}%`;
        const result = await pool.query<EventRecord>(
            `SELECT ${EVENT_COLUMNS}
             FROM events
             WHERE title ILIKE $1 ESCAPE '\\' OR description ILIKE $1 ESCAPE '\\'
             ORDER BY created_at DESC, id DESC`,
            [pattern]
        );
        return result.rows;
    }

    const result = await pool.query<EventRecord>(
        `SELECT ${EVENT_COLUMNS}
         FROM events
         ORDER BY created_at DESC, id DESC`
    );

    return result.rows;
};

export const findEventWithOrganizerById = async (
    id: number
): Promise<EventWithOrganizer | null> => {
    const result = await pool.query<EventJoinRow>(
        `SELECT
            e.id, e.title, e.description, e.category, e.date, e.location,
            e.total_seats, e.available_seats, e.price, e.organizer_id,
            e.created_at, e.updated_at,
            u.id AS org_id, u.name AS org_name, u.email AS org_email
         FROM events e
         INNER JOIN users u ON e.organizer_id = u.id
         WHERE e.id = $1`,
        [id]
    );

    const row = result.rows[0];
    if (!row) {
        return null;
    }

    return {
        id: row.id,
        title: row.title,
        description: row.description,
        category: row.category,
        date: row.date,
        location: row.location,
        total_seats: row.total_seats,
        available_seats: row.available_seats,
        price: row.price,
        organizer_id: row.organizer_id,
        organizer: {
            id: row.org_id,
            name: row.org_name,
            email: row.org_email
        },
        created_at: row.created_at,
        updated_at: row.updated_at
    };
};

export const findEventForUpdate = async (
    client: PoolClient,
    id: number
): Promise<EventRecord | null> => {
    const result = await client.query<EventRecord>(
        `SELECT ${EVENT_COLUMNS}
         FROM events
         WHERE id = $1
         FOR UPDATE`,
        [id]
    );

    return result.rows[0] ?? null;
};

export const countConfirmedTicketsByEvent = async (
    client: PoolClient,
    eventId: number
): Promise<number> => {
    const result = await client.query<{ sold: number }>(
        `SELECT COALESCE(SUM(tickets_booked), 0)::int AS sold
         FROM bookings
         WHERE event_id = $1 AND status = 'confirmed'`,
        [eventId]
    );

    return result.rows[0]?.sold ?? 0;
};

export const hasConfirmedBookingsByEvent = async (
    client: PoolClient,
    eventId: number
): Promise<boolean> => {
    const result = await client.query<{ has_confirmed: boolean }>(
        `SELECT EXISTS (
            SELECT 1 FROM bookings
            WHERE event_id = $1 AND status = 'confirmed'
        ) AS has_confirmed`,
        [eventId]
    );

    return result.rows[0]?.has_confirmed ?? false;
};

const UPDATABLE_COLUMNS: ReadonlyArray<keyof UpdateEventFields> = [
    "title",
    "description",
    "category",
    "date",
    "location",
    "total_seats",
    "available_seats",
    "price"
];

export const updateEventRecord = async (
    client: PoolClient,
    id: number,
    fields: UpdateEventFields
): Promise<EventRecord> => {
    const setClauses: string[] = [];
    const values: unknown[] = [];

    for (const column of UPDATABLE_COLUMNS) {
        const value = fields[column];
        if (value !== undefined) {
            values.push(value);
            setClauses.push(`${column} = $${values.length}`);
        }
    }

    setClauses.push("updated_at = CURRENT_TIMESTAMP");
    values.push(id);

    const result = await client.query<EventRecord>(
        `UPDATE events
         SET ${setClauses.join(", ")}
         WHERE id = $${values.length}
         RETURNING ${EVENT_COLUMNS}`,
        values
    );

    const updated = result.rows[0];
    if (!updated) {
        throw new Error("Failed to update event record");
    }

    return updated;
};

export const deleteEventRecord = async (
    client: PoolClient,
    id: number
): Promise<void> => {
    await client.query(`DELETE FROM events WHERE id = $1`, [id]);
};

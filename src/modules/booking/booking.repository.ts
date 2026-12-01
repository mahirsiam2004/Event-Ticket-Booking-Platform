import type { PoolClient } from "pg";
import { pool } from "../../db";

export type BookingStatus = "confirmed" | "cancelled";

export interface BookingRecord {
    id: number;
    event_id: number;
    attendee_id: number;
    tickets_booked: number;
    total_price: string;
    status: BookingStatus;
    created_at: Date;
    updated_at: Date;
}

export interface UserBookingItem {
    id: number;
    event: {
        id: number;
        title: string;
        date: Date;
        location: string;
    };
    tickets_booked: number;
    total_price: string;
    status: BookingStatus;
    created_at: Date;
}

interface UserBookingRow {
    id: number;
    tickets_booked: number;
    total_price: string;
    status: BookingStatus;
    created_at: Date;
    event_id: number;
    event_title: string;
    event_date: Date;
    event_location: string;
}

export interface BookingWithEventDate extends BookingRecord {
    event_date: Date;
}

const BOOKING_COLUMNS = `
    id, event_id, attendee_id, tickets_booked,
    total_price, status, created_at, updated_at
`;

export const decrementEventSeats = async (
    client: PoolClient,
    eventId: number,
    ticketsBooked: number
): Promise<void> => {
    await client.query(
        `UPDATE events
         SET available_seats = available_seats - $1,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $2`,
        [ticketsBooked, eventId]
    );
};

export const incrementEventSeats = async (
    client: PoolClient,
    eventId: number,
    ticketsBooked: number
): Promise<void> => {
    await client.query(
        `UPDATE events
         SET available_seats = available_seats + $1,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $2`,
        [ticketsBooked, eventId]
    );
};

export const insertBooking = async (
    client: PoolClient,
    eventId: number,
    attendeeId: number,
    ticketsBooked: number,
    unitPrice: string
): Promise<BookingRecord> => {
    const result = await client.query<BookingRecord>(
        `INSERT INTO bookings (
            event_id, attendee_id, tickets_booked, total_price, status
        )
        VALUES ($1, $2, $3::integer, ($4::numeric(10, 2) * $3::integer)::numeric(10, 2), 'confirmed')
        RETURNING ${BOOKING_COLUMNS}`,
        [eventId, attendeeId, ticketsBooked, unitPrice]
    );

    const created = result.rows[0];
    if (!created) {
        throw new Error("Failed to insert booking record");
    }

    return created;
};

export const findBookingsByUserId = async (
    attendeeId: number
): Promise<UserBookingItem[]> => {
    const result = await pool.query<UserBookingRow>(
        `SELECT
            b.id,
            b.tickets_booked,
            b.total_price,
            b.status,
            b.created_at,
            e.id AS event_id,
            e.title AS event_title,
            e.date AS event_date,
            e.location AS event_location
         FROM bookings b
         INNER JOIN events e ON b.event_id = e.id
         WHERE b.attendee_id = $1
         ORDER BY b.created_at DESC, b.id DESC`,
        [attendeeId]
    );

    return result.rows.map((row) => ({
        id: row.id,
        event: {
            id: row.event_id,
            title: row.event_title,
            date: row.event_date,
            location: row.event_location
        },
        tickets_booked: row.tickets_booked,
        total_price: row.total_price,
        status: row.status,
        created_at: row.created_at
    }));
};

export const findBookingForCancel = async (
    client: PoolClient,
    bookingId: number
): Promise<BookingWithEventDate | null> => {
    const result = await client.query<BookingWithEventDate>(
        `SELECT
            b.id, b.event_id, b.attendee_id, b.tickets_booked,
            b.total_price, b.status, b.created_at, b.updated_at,
            e.date AS event_date
         FROM bookings b
         INNER JOIN events e ON b.event_id = e.id
         WHERE b.id = $1
         FOR UPDATE OF b`,
        [bookingId]
    );

    return result.rows[0] ?? null;
};

export const markBookingCancelled = async (
    client: PoolClient,
    bookingId: number
): Promise<BookingRecord> => {
    const result = await client.query<BookingRecord>(
        `UPDATE bookings
         SET status = 'cancelled',
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $1
         RETURNING ${BOOKING_COLUMNS}`,
        [bookingId]
    );

    const updated = result.rows[0];
    if (!updated) {
        throw new Error("Failed to cancel booking record");
    }

    return updated;
};

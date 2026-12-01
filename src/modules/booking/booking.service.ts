import { pool } from "../../db";
import { AppError } from "../../utils/AppError";
import { findEventForUpdate } from "../event/event.repository";
import {
    decrementEventSeats,
    findBookingForCancel,
    findBookingsByUserId,
    incrementEventSeats,
    insertBooking,
    markBookingCancelled,
    type BookingRecord,
    type UserBookingItem
} from "./booking.repository";
import type { CreateBookingBody } from "./booking.validation";

export const createBooking = async (
    payload: CreateBookingBody,
    attendeeId: number
): Promise<BookingRecord> => {
    const { event_id, tickets_booked } = payload;
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const event = await findEventForUpdate(client, event_id);
        if (!event) {
            throw new AppError(404, "Event not found");
        }

        if (event.organizer_id === attendeeId) {
            throw new AppError(
                403,
                "Forbidden: Organizers cannot book tickets for their own events"
            );
        }

        if (new Date(event.date) <= new Date()) {
            throw new AppError(
                400,
                "Cannot book tickets for an event that has already passed"
            );
        }

        if (event.available_seats < tickets_booked) {
            throw new AppError(
                400,
                "Insufficient available seats for this event"
            );
        }

        await decrementEventSeats(client, event_id, tickets_booked);

        const booking = await insertBooking(
            client,
            event_id,
            attendeeId,
            tickets_booked,
            event.price
        );

        await client.query("COMMIT");
        return booking;
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};

export const getUserBookings = async (
    attendeeId: number
): Promise<UserBookingItem[]> => {
    return findBookingsByUserId(attendeeId);
};

export const cancelBooking = async (
    bookingId: number,
    userId: number
): Promise<BookingRecord> => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const booking = await findBookingForCancel(client, bookingId);
        if (!booking) {
            throw new AppError(404, "Booking not found");
        }

        if (booking.attendee_id !== userId) {
            throw new AppError(
                403,
                "Forbidden: You are not allowed to cancel this booking"
            );
        }

        if (booking.status === "cancelled") {
            throw new AppError(409, "Booking is already cancelled");
        }

        if (new Date(booking.event_date) <= new Date()) {
            throw new AppError(
                400,
                "Cannot cancel booking after the event has started"
            );
        }

        const cancelledBooking = await markBookingCancelled(client, bookingId);
        await incrementEventSeats(
            client,
            booking.event_id,
            booking.tickets_booked
        );

        await client.query("COMMIT");
        return cancelledBooking;
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};

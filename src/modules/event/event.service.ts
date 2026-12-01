import { pool } from "../../db";
import { AppError } from "../../utils/AppError";
import {
    countConfirmedTicketsByEvent,
    deleteEventRecord,
    findAllEvents,
    findEventForUpdate,
    findEventWithOrganizerById,
    hasConfirmedBookingsByEvent,
    insertEvent,
    updateEventRecord,
    type EventRecord,
    type EventWithOrganizer,
    type UpdateEventFields
} from "./event.repository";
import type { CreateEventBody, UpdateEventBody } from "./event.validation";

export const createEvent = async (
    payload: CreateEventBody,
    organizerId: number
): Promise<EventRecord> => {
    return insertEvent({
        ...payload,
        organizer_id: organizerId
    });
};

export const getAllEvents = async (
    search?: string
): Promise<EventRecord[]> => {
    return findAllEvents(search);
};

export const getEventById = async (
    id: number
): Promise<EventWithOrganizer> => {
    const event = await findEventWithOrganizerById(id);
    if (!event) {
        throw new AppError(404, "Event not found");
    }
    return event;
};

export const updateEvent = async (
    id: number,
    organizerId: number,
    payload: UpdateEventBody
): Promise<EventRecord> => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const existingEvent = await findEventForUpdate(client, id);
        if (!existingEvent) {
            throw new AppError(404, "Event not found");
        }

        if (existingEvent.organizer_id !== organizerId) {
            throw new AppError(
                403,
                "Forbidden: You are not allowed to update this event"
            );
        }

        const updateFields: UpdateEventFields = {
            title: payload.title,
            description: payload.description,
            category: payload.category,
            date: payload.date,
            location: payload.location,
            total_seats: payload.total_seats,
            price: payload.price
        };

        if (payload.total_seats !== undefined) {
            const soldTickets = await countConfirmedTicketsByEvent(client, id);
            const newAvailableSeats = payload.total_seats - soldTickets;

            if (newAvailableSeats < 0) {
                throw new AppError(
                    400,
                    "Total seats cannot be lower than confirmed tickets already sold"
                );
            }

            updateFields.available_seats = newAvailableSeats;
        }

        const updatedEvent = await updateEventRecord(client, id, updateFields);

        await client.query("COMMIT");
        return updatedEvent;
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};

export const deleteEvent = async (
    id: number,
    organizerId: number
): Promise<void> => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const existingEvent = await findEventForUpdate(client, id);
        if (!existingEvent) {
            throw new AppError(404, "Event not found");
        }

        if (existingEvent.organizer_id !== organizerId) {
            throw new AppError(
                403,
                "Forbidden: You are not allowed to delete this event"
            );
        }

        const hasConfirmed = await hasConfirmedBookingsByEvent(client, id);
        if (hasConfirmed) {
            throw new AppError(
                400,
                "Cannot delete event with confirmed bookings"
            );
        }

        await deleteEventRecord(client, id);
        await client.query("COMMIT");
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};

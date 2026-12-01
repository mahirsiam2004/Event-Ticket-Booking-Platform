import type { Request, Response } from "express";
import {
    createEvent,
    deleteEvent,
    getAllEvents,
    getEventById,
    updateEvent
} from "./event.service";
import type { CreateEventBody, UpdateEventBody } from "./event.validation";

export const handleCreateEvent = async (
    req: Request,
    res: Response
): Promise<void> => {
    const organizerId = req.user!.id;
    const event = await createEvent(req.body as CreateEventBody, organizerId);

    res.status(201).json({
        success: true,
        message: "Event created successfully",
        data: event
    });
};

export const handleGetAllEvents = async (
    req: Request,
    res: Response
): Promise<void> => {
    const search =
        typeof req.query.search === "string" ? req.query.search : undefined;
    const events = await getAllEvents(search);

    res.status(200).json({
        success: true,
        message: "Events retrieved successfully",
        data: events
    });
};

export const handleGetEventById = async (
    req: Request,
    res: Response
): Promise<void> => {
    const eventId = Number(req.params.id);
    const event = await getEventById(eventId);

    res.status(200).json({
        success: true,
        message: "Event retrieved successfully",
        data: event
    });
};

export const handleUpdateEvent = async (
    req: Request,
    res: Response
): Promise<void> => {
    const eventId = Number(req.params.id);
    const organizerId = req.user!.id;
    const updated = await updateEvent(
        eventId,
        organizerId,
        req.body as UpdateEventBody
    );

    res.status(200).json({
        success: true,
        message: "Event updated successfully",
        data: updated
    });
};

export const handleDeleteEvent = async (
    req: Request,
    res: Response
): Promise<void> => {
    const eventId = Number(req.params.id);
    const organizerId = req.user!.id;
    await deleteEvent(eventId, organizerId);

    res.status(200).json({
        success: true,
        message: "Event deleted successfully",
        data: null
    });
};

import type { Request, Response } from "express";
import {
    cancelBooking,
    createBooking,
    getUserBookings
} from "./booking.service";
import type { CreateBookingBody } from "./booking.validation";

export const handleCreateBooking = async (
    req: Request,
    res: Response
): Promise<void> => {
    const attendeeId = req.user!.id;
    const booking = await createBooking(
        req.body as CreateBookingBody,
        attendeeId
    );

    res.status(201).json({
        success: true,
        message: "Tickets booked successfully",
        data: booking
    });
};

export const handleGetUserBookings = async (
    req: Request,
    res: Response
): Promise<void> => {
    const attendeeId = req.user!.id;
    const bookings = await getUserBookings(attendeeId);

    res.status(200).json({
        success: true,
        message: "Bookings retrieved successfully",
        data: bookings
    });
};

export const handleCancelBooking = async (
    req: Request,
    res: Response
): Promise<void> => {
    const bookingId = Number(req.params.id);
    const userId = req.user!.id;
    const cancelled = await cancelBooking(bookingId, userId);

    res.status(200).json({
        success: true,
        message: "Booking cancelled successfully",
        data: cancelled
    });
};

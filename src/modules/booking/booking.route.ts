import { Router } from "express";
import { authenticate, authorize } from "../../middleware/auth.middleware";
import { validate } from "../../middleware/validate.middleware";
import {
    handleCancelBooking,
    handleCreateBooking,
    handleGetUserBookings
} from "./booking.controller";
import {
    bookingIdParamSchema,
    createBookingSchema
} from "./booking.validation";

const router = Router();

router.post(
    "/",
    authenticate,
    authorize("attendee", "organizer"),
    validate({ body: createBookingSchema }),
    handleCreateBooking
);

router.get("/", authenticate, handleGetUserBookings);

router.patch(
    "/:id/cancel",
    authenticate,
    validate({ params: bookingIdParamSchema }),
    handleCancelBooking
);

export default router;

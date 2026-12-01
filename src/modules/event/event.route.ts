import { Router } from "express";
import { authenticate, authorize } from "../../middleware/auth.middleware";
import { validate } from "../../middleware/validate.middleware";
import {
    handleCreateEvent,
    handleDeleteEvent,
    handleGetAllEvents,
    handleGetEventById,
    handleUpdateEvent
} from "./event.controller";
import {
    createEventSchema,
    eventIdParamSchema,
    listEventsQuerySchema,
    updateEventSchema
} from "./event.validation";

const router = Router();

router.post(
    "/",
    authenticate,
    authorize("organizer"),
    validate({ body: createEventSchema }),
    handleCreateEvent
);

router.get(
    "/",
    validate({ query: listEventsQuerySchema }),
    handleGetAllEvents
);

router.get(
    "/:id",
    validate({ params: eventIdParamSchema }),
    handleGetEventById
);

router.patch(
    "/:id",
    authenticate,
    authorize("organizer"),
    validate({ params: eventIdParamSchema, body: updateEventSchema }),
    handleUpdateEvent
);

router.delete(
    "/:id",
    authenticate,
    authorize("organizer"),
    validate({ params: eventIdParamSchema }),
    handleDeleteEvent
);

export default router;

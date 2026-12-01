import cors from "cors";
import express, { type Application, type NextFunction, type Request, type Response } from "express";
import { initDB } from "./db";
import { globalErrorHandler } from "./middleware/error.middleware";
import authRouter from "./modules/auth/auth.route";
import bookingRouter from "./modules/booking/booking.route";
import eventRouter from "./modules/event/event.route";
import { AppError } from "./utils/AppError";

const app: Application = express();

app.use(cors());
app.use(express.json());

app.use(async (_req: Request, _res: Response, next: NextFunction) => {
    await initDB();
    next();
});

app.get("/", (_req: Request, res: Response) => {
    res.status(200).json({
        success: true,
        message: "EventHive API is running",
        data: null
    });
});

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/events", eventRouter);
app.use("/api/v1/bookings", bookingRouter);

app.use((_req: Request, _res: Response) => {
    throw new AppError(404, "Route not found");
});

app.use(globalErrorHandler);

export default app;

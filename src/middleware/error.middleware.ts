import type { ErrorRequestHandler } from "express";
import { AppError } from "../utils/AppError";

interface PgErrorShape {
    code?: string;
}

export const globalErrorHandler: ErrorRequestHandler = (
    err,
    _req,
    res,
    _next
) => {
    if (err instanceof AppError) {
        res.status(err.statusCode).json({
            success: false,
            message: err.message,
            ...(err.errors ? { errors: err.errors } : {})
        });
        return;
    }

    if (err instanceof SyntaxError && "body" in err) {
        res.status(400).json({
            success: false,
            message: "Invalid JSON payload"
        });
        return;
    }

    const pgErr = err as PgErrorShape | undefined;
    if (pgErr?.code === "23505") {
        res.status(409).json({
            success: false,
            message: "Resource already exists"
        });
        return;
    }

    if (pgErr?.code === "22P02" || pgErr?.code === "22003") {
        res.status(400).json({
            success: false,
            message: "Invalid input value"
        });
        return;
    }

    console.error("Unhandled error:", err);

    res.status(500).json({
        success: false,
        message: "Internal Server Error"
    });
};

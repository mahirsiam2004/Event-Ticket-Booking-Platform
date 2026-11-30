
import type { ErrorRequestHandler } from "express";
import { AppError } from "../utils/AppError";

export const globalErrorHandler: ErrorRequestHandler = (
    err,
    req,
    res,
    next
) => {
    console.error(err);

    
    if (err instanceof AppError) {
        res.status(err.statusCode).json({
            success: false,
            message: err.message
        });
        return;
    }

   
    res.status(500).json({
        success: false,
        message: "Internal Server Error"
    });
};

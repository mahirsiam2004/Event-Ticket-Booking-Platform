import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { config } from "../config";
import type { UserRole } from "../types/express";
import { AppError } from "../utils/AppError";

interface JwtPayloadShape {
    id: unknown;
    role: unknown;
}

const isValidRole = (role: unknown): role is UserRole => {
    return role === "attendee" || role === "organizer";
};

const extractToken = (authHeader: string | undefined): string => {
    if (!authHeader || authHeader.trim() === "") {
        throw new AppError(401, "Unauthorized: Missing authentication token");
    }

    const trimmed = authHeader.trim();
    const bearerMatch = /^Bearer\s+(.+)$/i.exec(trimmed);

    if (bearerMatch && bearerMatch[1]) {
        return bearerMatch[1].trim();
    }

    // Reject headers with spaces that do not follow "Bearer <token>"
    if (/\s/.test(trimmed)) {
        throw new AppError(401, "Unauthorized: Invalid authorization header format");
    }

    return trimmed;
};

export const authenticate = (
    req: Request,
    _res: Response,
    next: NextFunction
): void => {
    const token = extractToken(req.headers.authorization);

    try {
        const decoded = jwt.verify(token, config.JWT_SECRET) as JwtPayloadShape;

        if (
            typeof decoded !== "object" ||
            decoded === null ||
            typeof decoded.id !== "number" ||
            !Number.isInteger(decoded.id) ||
            decoded.id <= 0 ||
            !isValidRole(decoded.role)
        ) {
            throw new AppError(401, "Unauthorized: Invalid token payload");
        }

        req.user = {
            id: decoded.id,
            role: decoded.role
        };

        next();
    } catch (error) {
        if (error instanceof AppError) {
            throw error;
        }
        throw new AppError(401, "Unauthorized: Invalid or expired token");
    }
};

export const authorize = (...allowedRoles: UserRole[]) => {
    return (req: Request, _res: Response, next: NextFunction): void => {
        if (!req.user) {
            throw new AppError(401, "Unauthorized: Authentication required");
        }

        if (!allowedRoles.includes(req.user.role)) {
            throw new AppError(403, "Forbidden: Insufficient permissions");
        }

        next();
    };
};

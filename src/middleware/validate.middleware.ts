import type { NextFunction, Request, Response } from "express";
import type { ZodType } from "zod";
import { AppError, type ErrorDetail } from "../utils/AppError";

interface ValidationSchemas {
    body?: ZodType;
    params?: ZodType;
    query?: ZodType;
}

const collectIssues = (
    issues: ReadonlyArray<{ path: PropertyKey[]; message: string }>,
    fallbackField: string
): ErrorDetail[] => {
    return issues.map((issue) => ({
        field: issue.path.map(String).join(".") || fallbackField,
        message: issue.message
    }));
};

export const validate = (schemas: ValidationSchemas) => {
    return (req: Request, _res: Response, next: NextFunction): void => {
        const errors: ErrorDetail[] = [];

        if (schemas.params) {
            const result = schemas.params.safeParse(req.params);
            if (!result.success) {
                errors.push(...collectIssues(result.error.issues, "params"));
            }
        }

        if (schemas.query) {
            const result = schemas.query.safeParse(req.query);
            if (!result.success) {
                errors.push(...collectIssues(result.error.issues, "query"));
            }
        }

        if (schemas.body) {
            const result = schemas.body.safeParse(req.body ?? {});
            if (!result.success) {
                errors.push(...collectIssues(result.error.issues, "body"));
            } else {
                req.body = result.data;
            }
        }

        if (errors.length > 0) {
            throw new AppError(400, "Validation Error", errors);
        }

        next();
    };
};

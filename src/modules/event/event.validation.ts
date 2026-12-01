import { z } from "zod";

const dateStringSchema = z
    .string({ message: "Date must be a string" })
    .trim()
    .min(1, "Date is required")
    .refine((val) => !Number.isNaN(Date.parse(val)), {
        message: "Invalid date format"
    });

export const eventIdParamSchema = z.object({
    id: z.string().regex(/^[1-9]\d*$/, "Invalid event id")
});

export const listEventsQuerySchema = z.object({
    search: z.string().optional()
});

export const createEventSchema = z.object({
    title: z
        .string({ message: "Title must be a string" })
        .trim()
        .min(1, "Title is required")
        .max(255, "Title must be at most 255 characters"),
    description: z
        .string({ message: "Description must be a string" })
        .trim()
        .min(1, "Description is required"),
    category: z
        .string({ message: "Category must be a string" })
        .trim()
        .min(1, "Category is required")
        .max(100, "Category must be at most 100 characters"),
    date: dateStringSchema,
    location: z
        .string({ message: "Location must be a string" })
        .trim()
        .min(1, "Location is required")
        .max(255, "Location must be at most 255 characters"),
    total_seats: z
        .number({ message: "total_seats must be a number" })
        .int("total_seats must be an integer")
        .positive("total_seats must be greater than 0"),
    price: z
        .number({ message: "price must be a number" })
        .finite("price must be a valid number")
        .min(0, "price must be 0 or greater")
});

export const updateEventSchema = z
    .object({
        title: z
            .string({ message: "Title must be a string" })
            .trim()
            .min(1, "Title cannot be empty")
            .max(255, "Title must be at most 255 characters")
            .optional(),
        description: z
            .string({ message: "Description must be a string" })
            .trim()
            .min(1, "Description cannot be empty")
            .optional(),
        category: z
            .string({ message: "Category must be a string" })
            .trim()
            .min(1, "Category cannot be empty")
            .max(100, "Category must be at most 100 characters")
            .optional(),
        date: dateStringSchema.optional(),
        location: z
            .string({ message: "Location must be a string" })
            .trim()
            .min(1, "Location cannot be empty")
            .max(255, "Location must be at most 255 characters")
            .optional(),
        total_seats: z
            .number({ message: "total_seats must be a number" })
            .int("total_seats must be an integer")
            .positive("total_seats must be greater than 0")
            .optional(),
        price: z
            .number({ message: "price must be a number" })
            .finite("price must be a valid number")
            .min(0, "price must be 0 or greater")
            .optional()
    })
    .refine(
        (data) => Object.values(data).some((value) => value !== undefined),
        { message: "At least one updatable field is required" }
    );

export type CreateEventBody = z.infer<typeof createEventSchema>;
export type UpdateEventBody = z.infer<typeof updateEventSchema>;

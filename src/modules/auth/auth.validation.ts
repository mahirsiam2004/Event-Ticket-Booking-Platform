import { z } from "zod";

export const signupSchema = z.object({
    name: z
        .string({ message: "Name must be a string" })
        .trim()
        .min(1, "Name is required")
        .max(100, "Name must be at most 100 characters"),
    email: z
        .string({ message: "Email must be a string" })
        .trim()
        .email("Invalid email address")
        .max(150, "Email must be at most 150 characters"),
    password: z
        .string({ message: "Password must be a string" })
        .min(1, "Password is required"),
    role: z
        .enum(["attendee", "organizer"], {
            message: "Role must be either 'attendee' or 'organizer'"
        })
        .optional()
});

export const loginSchema = z.object({
    email: z
        .string({ message: "Email must be a string" })
        .trim()
        .email("Invalid email address"),
    password: z
        .string({ message: "Password must be a string" })
        .min(1, "Password is required")
});

export type SignupBody = z.infer<typeof signupSchema>;
export type LoginBody = z.infer<typeof loginSchema>;


import { pool } from "../../db";


export interface UserRecord {
    id: number;
    name: string;
    email: string;
    password: string;
    role: "attendee" | "organizer";
    created_at: Date;
    updated_at: Date;
}


export interface PublicUser {
    id: number;
    name: string;
    email: string;
    role: "attendee" | "organizer";
    created_at: Date;
    updated_at: Date;
}


export const findUserByEmail = async (
    email: string
): Promise<UserRecord | null> => {
    const result = await pool.query(
        `SELECT * FROM users WHERE email = $1`,
        [email]
    );

    return result.rows[0] ?? null;
};


export const createUser = async (
    name: string,
    email: string,
    hashedPassword: string,
    role: "attendee" | "organizer"
): Promise<PublicUser> => {
    const result = await pool.query(
        `INSERT INTO users (name, email, password, role)
         VALUES ($1, $2, $3, $4)
         RETURNING id, name, email, role, created_at, updated_at`,
        [name, email, hashedPassword, role]
    );

    return result.rows[0];
};

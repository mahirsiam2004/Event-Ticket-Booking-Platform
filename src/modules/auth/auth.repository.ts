import { pool } from "../../db";
import type { UserRole } from "../../types/express";

export interface UserRecord {
    id: number;
    name: string;
    email: string;
    password: string;
    role: UserRole;
    created_at: Date;
    updated_at: Date;
}

export interface PublicUser {
    id: number;
    name: string;
    email: string;
    role: UserRole;
    created_at: Date;
    updated_at: Date;
}

export const findUserByEmail = async (
    email: string
): Promise<UserRecord | null> => {
    const result = await pool.query<UserRecord>(
        `SELECT id, name, email, password, role, created_at, updated_at
         FROM users
         WHERE LOWER(email) = LOWER($1)`,
        [email]
    );

    return result.rows[0] ?? null;
};

export const createUser = async (
    name: string,
    email: string,
    hashedPassword: string,
    role: UserRole
): Promise<PublicUser> => {
    const result = await pool.query<PublicUser>(
        `INSERT INTO users (name, email, password, role)
         VALUES ($1, $2, $3, $4)
         RETURNING id, name, email, role, created_at, updated_at`,
        [name, email, hashedPassword, role]
    );

    const created = result.rows[0];
    if (!created) {
        throw new Error("Failed to insert user record");
    }

    return created;
};

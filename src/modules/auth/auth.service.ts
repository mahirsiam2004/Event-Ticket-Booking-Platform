import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { config } from "../../config";
import type { UserRole } from "../../types/express";
import { AppError } from "../../utils/AppError";
import {
    createUser,
    findUserByEmail,
    type PublicUser
} from "./auth.repository";
import type { LoginBody, SignupBody } from "./auth.validation";

const BCRYPT_SALT_ROUNDS = 10;

export interface LoginResult {
    token: string;
    user: {
        id: number;
        name: string;
        email: string;
        role: UserRole;
    };
}

export const signupUser = async (payload: SignupBody): Promise<PublicUser> => {
    const { name, email, password } = payload;
    const role: UserRole = payload.role ?? "attendee";

    const existingUser = await findUserByEmail(email);
    if (existingUser) {
        throw new AppError(409, "Email already registered");
    }

    const hashedPassword = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);

    return createUser(name, email, hashedPassword, role);
};

export const loginUser = async (payload: LoginBody): Promise<LoginResult> => {
    const { email, password } = payload;

    const user = await findUserByEmail(email);
    if (!user) {
        throw new AppError(401, "Invalid email or password");
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
        throw new AppError(401, "Invalid email or password");
    }

    const token = jwt.sign(
        { id: user.id, role: user.role },
        config.JWT_SECRET,
        { expiresIn: config.JWT_EXPIRES_IN }
    );

    return {
        token,
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        }
    };
};

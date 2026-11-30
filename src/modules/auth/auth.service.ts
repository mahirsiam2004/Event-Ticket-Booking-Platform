
import bcrypt from "bcrypt";
import {
    createUser,
    findUserByEmail
} from "./auth.repository";
import { AppError } from "../../utils/AppError";

interface SignupInput {
    name: string;
    email: string;
    password: string;
    role?: "attendee" | "organizer";
}

export const signupUser = async (payload: SignupInput) => {
    const { name, email, password } = payload;

    const role = payload.role ?? "attendee";

  
    const existingUser = await findUserByEmail(email);

    if (existingUser) {
        throw new AppError(409, "Email already exists");
    }

  
    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await createUser(
        name,
        email,
        hashedPassword,
        role
    );

    return newUser;
};

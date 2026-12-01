import type { Request, Response } from "express";
import { loginUser, signupUser } from "./auth.service";
import type { LoginBody, SignupBody } from "./auth.validation";

export const signup = async (req: Request, res: Response): Promise<void> => {
    const result = await signupUser(req.body as SignupBody);

    res.status(201).json({
        success: true,
        message: "User registered successfully",
        data: result
    });
};

export const login = async (req: Request, res: Response): Promise<void> => {
    const result = await loginUser(req.body as LoginBody);

    res.status(200).json({
        success: true,
        message: "Login successful",
        data: result
    });
};

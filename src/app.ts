import express, { type Application } from "express"
import authRouter from "./modules/auth/auth.route";

const app:Application = express()
app.use(express.json())

app.use("/api/v1/auth", authRouter);


export default app
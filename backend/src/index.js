import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { attachUserIfPresent, requireAuth } from "./middleware/auth.js";
import { errorHandler } from "./middleware/error.js";
import authRouter from "./routes/auth.js";
import jobsRouter from "./routes/jobs.js";


const app = express();

const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || "http://localhost:5173";
app.use(cors({ origin: FRONTEND_ORIGIN, credentials: true }));
app.use(express.json());
app.use(cookieParser());
app.use(attachUserIfPresent);


app.use("/api/auth", authRouter);
app.use("/api/jobs", requireAuth, jobsRouter); // protect all jobs routes

app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`API on http://localhost:${PORT}`));

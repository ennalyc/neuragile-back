import dotenv from 'dotenv'
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import authRoutes from "./routes/auth";
import collectionsRoutes from "./routes/collections";
import userRoutes from './routes/user'
import cardRoutes from './routes/cards'

const app = express();

app.use(cors({ origin: "http://localhost:3000", credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.use("/auth", authRoutes);
app.use("/collections", collectionsRoutes);
app.use("/api", userRoutes);
app.use("/", cardRoutes);

app.listen(4000, () => {
  console.log("API running on http://localhost:4000");
});

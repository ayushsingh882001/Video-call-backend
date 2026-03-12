import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import cors from "cors";
import authRoutes from "./routes/auth.js";
import userRoute from "./routes/userroute.js";
import { connectDB } from "./config/db.js";
import chatRoute from './routes/chatroute.js'

dotenv.config();
connectDB();

const app = express();
const PORT = process.env.PORT || 5001;

app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: "http://localhost:5173", 
    credentials: true,              
  })
);

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoute);
app.use("/api/chat", chatRoute);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import dotenv from "dotenv";
import bookRoutes from "./routes/bookRoutes.js";
import authRoutes from "./routes/authRoutes.js";



dotenv.config();

const app = express();

// Configure CORS and middleware with proper limits
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));


// YAHAN ROUTES USE KARNE HAIN
// Books routes
app.use("/api/books", bookRoutes);

// Auth routes
app.use("/api/auth", authRoutes);


// Routes test karne ke lie 
app.get("/", (req, res) => {
  res.send("Backend is running...");
});

// DB connect
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("DB Connected"))
  .catch((err) => console.log(err));

// Create server with maxHeaderSize configuration
const server = app.listen(5000, () => console.log("Server running on port 5000"));
server.maxHeaderSize = 8000;


import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";

import { initWhatsApp } from "./whatsapp.js"; // ✅ WhatsApp

dotenv.config();

// ✅ MongoDB connect
connectDB();

const app = express();

// ✅ middlewares
app.use(cors());
app.use(express.json());

// ✅ path fix for ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ✅ Serve static assets (images/video)
app.use("/assets", express.static(path.join(__dirname, "../assets")));

// ✅ test route
app.get("/", (req, res) => {
  res.status(200).send("✅ QuickBite Backend Running Successfully");
});

// ✅ routes
app.use("/api/auth", authRoutes);
app.use("/api/orders", orderRoutes);

// ✅ start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`✅ Server running on: http://localhost:${PORT}`);

  // ✅ start whatsapp bot after server start
  initWhatsApp();
});

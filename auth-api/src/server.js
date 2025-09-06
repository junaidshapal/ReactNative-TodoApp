import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import authRoutes from "./routes/auth.js";

dotenv.config();
const app = express();

app.use(cors());               // allow your Expo app
app.use(express.json());       // parse JSON
app.use("/auth", authRoutes);  // mount routes

// Error handler (last)
app.use((err, req, res, next) => {
  const status = err.status || 500;
  res.status(status).json({ error: err.message || "Server error" });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Auth API on http://localhost:${PORT}`));

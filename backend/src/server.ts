import "./config/env";
import express from "express";
import cors from "cors";
import rateLimit from "express-rate-limit";
import aiRoutes from "./routes/ai.routes";
import tenderRoutes from "./routes/tender.routes";

const app = express();
const PORT = process.env.PORT || 5000;
const allowedOrigins = [
  process.env.FRONTEND_ORIGIN || "http://localhost:5173",
  "http://localhost:8080",
];

const aiRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    const bidderId = typeof req.body?.bidderId === "string" ? req.body.bidderId.trim() : "";
    if (bidderId) {
      return bidderId;
    }
    return req.ip || "anonymous";
  },
});

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
  })
);
app.use(express.json({ limit: "10mb" }));

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/tenders", tenderRoutes);
app.use("/api/ai", aiRateLimiter, aiRoutes);

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

app.listen(PORT, () => {
  console.log(`TenderFlow backend listening on port ${PORT}`);
});

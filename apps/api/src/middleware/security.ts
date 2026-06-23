import cors from "cors";
import rateLimit from "express-rate-limit";
import helmet from "helmet";

export const secureHeaders = (helmet as any)({
  crossOriginResourcePolicy: { policy: "cross-origin" }
});

export const corsPolicy = cors({
  origin: process.env.APP_URL?.split(",") ?? ["http://localhost:3000"],
  credentials: true
});

export const apiRateLimit = (rateLimit as any)({
  windowMs: 60_000,
  limit: 120,
  standardHeaders: true,
  legacyHeaders: false
});

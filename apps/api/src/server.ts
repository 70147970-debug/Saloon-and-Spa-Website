import "dotenv/config";
import express from "express";
import authRoutes from "./modules/auth/auth.routes.js";
import businessRoutes from "./modules/businesses/business.routes.js";
import bookingRoutes from "./modules/bookings/booking.routes.js";
import paymentRoutes from "./modules/payments/payment.routes.js";
import adminRoutes from "./modules/admin/admin.routes.js";
import aiRoutes from "./modules/ai/ai.routes.js";
import notificationRoutes from "./modules/notifications/notification.routes.js";
import { apiRateLimit, corsPolicy, secureHeaders } from "./middleware/security.js";

const app = express();

app.use(secureHeaders);
app.use(corsPolicy);
app.use(apiRateLimit);
app.use(express.json({ limit: "1mb" }));

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "salonsphere-api" });
});

app.use("/auth", authRoutes);
app.use("/businesses", businessRoutes);
app.use("/bookings", bookingRoutes);
app.use("/payments", paymentRoutes);
app.use("/admin", adminRoutes);
app.use("/ai", aiRoutes);
app.use("/notifications", notificationRoutes);

app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  const message = error instanceof Error ? error.message : "Unexpected error";
  res.status(400).json({ error: message });
});

const port = Number(process.env.PORT ?? 4000);

app.listen(port, () => {
  console.log(`SalonSphere API listening on :${port}`);
});

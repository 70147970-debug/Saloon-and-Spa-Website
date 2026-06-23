import { Router } from "express";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { authenticate } from "../../middleware/auth.js";
import { prisma } from "../../lib/prisma.js";

const router = Router();

router.use(authenticate);

router.get("/", async (req, res) => {
  const notifications = await prisma.notification.findMany({
    where: { userId: req.user?.id },
    orderBy: { createdAt: "desc" },
    take: 50
  });

  res.json({ notifications });
});

router.post("/", async (req, res) => {
  const input = z.object({
    userId: z.string(),
    channel: z.enum(["EMAIL", "SMS", "PUSH", "WHATSAPP"]),
    title: z.string().min(2),
    body: z.string().min(2),
    metadata: z.record(z.unknown()).default({})
  }).parse(req.body);

  const notification = await prisma.notification.create({
    data: {
      ...input,
      metadata: input.metadata as Prisma.InputJsonValue
    }
  });
  res.status(201).json({ notification, deliveryStatus: "queued" });
});

router.patch("/:notificationId/read", async (req, res) => {
  const notification = await prisma.notification.update({
    where: { id: req.params.notificationId },
    data: { readAt: new Date() }
  });

  res.json({ notification });
});

export default router;

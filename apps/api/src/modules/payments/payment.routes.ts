import { Router } from "express";
import { z } from "zod";
import { CANCELLATION_WINDOW_MINUTES, quoteBooking } from "@salonsphere/shared";
import { authenticate } from "../../middleware/auth.js";
import { prisma } from "../../lib/prisma.js";

const router = Router();

router.post("/quote", authenticate, (req, res) => {
  const input = z.object({
    subtotal: z.number().positive(),
    method: z.enum(["CARD", "CASH", "WALLET", "PAYPAL"]),
    couponCode: z.string().optional(),
    loyaltyPoints: z.number().int().min(0).default(0)
  }).parse(req.body);

  const quote = quoteBooking(input.subtotal, input.method);
  res.json({ quote, couponCode: input.couponCode, loyaltyPointsApplied: input.loyaltyPoints });
});

router.post("/:paymentId/capture", authenticate, async (req, res) => {
  const { paymentId } = z.object({ paymentId: z.string() }).parse(req.params);
  const input = z.object({ provider: z.enum(["stripe", "paypal", "wallet", "cash"]), providerRef: z.string().optional() }).parse(req.body);

  const payment = await prisma.payment.update({
    where: { id: paymentId },
    data: {
      status: input.provider === "cash" ? "PARTIALLY_PAID" : "PAID",
      provider: input.provider,
      providerRef: input.providerRef
    }
  });

  await prisma.transaction.create({
    data: {
      paymentId: payment.id,
      bookingId: payment.bookingId,
      type: "PAYMENT_CAPTURED",
      amount: payment.depositDue,
      metadata: { provider: input.provider, providerRef: input.providerRef }
    }
  });

  res.json({ payment });
});

router.post("/:paymentId/refund", authenticate, async (req, res) => {
  const { paymentId } = z.object({ paymentId: z.string() }).parse(req.params);
  const input = z.object({ amount: z.number().positive(), reason: z.string().min(3) }).parse(req.body);
  const payment = await prisma.payment.findUniqueOrThrow({ where: { id: paymentId } });
  const booking = await prisma.booking.findUniqueOrThrow({ where: { id: payment.bookingId } });
  const minutesUntilBooking = (booking.startsAt.getTime() - Date.now()) / 60_000;

  if (minutesUntilBooking < CANCELLATION_WINDOW_MINUTES) {
    return res.status(422).json({ error: "Refund window closed for this booking" });
  }

  const refund = await prisma.refund.create({
    data: {
      paymentId: payment.id,
      bookingId: payment.bookingId,
      amount: input.amount,
      reason: input.reason,
      status: "PROCESSING"
    }
  });

  res.status(201).json({ refund });
});

export default router;

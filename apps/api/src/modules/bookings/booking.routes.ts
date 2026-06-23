import { Router } from "express";
import { nanoid } from "nanoid";
import { z } from "zod";
import { quoteBooking } from "@salonsphere/shared";
import { authenticate } from "../../middleware/auth.js";
import { prisma } from "../../lib/prisma.js";
import { createDemoBooking } from "../../data/demo.js";

const router = Router();

const bookingRequestSchema = z.object({
  businessId: z.string(),
  staffId: z.string().optional(),
  serviceIds: z.array(z.string()).min(1),
  startsAt: z.coerce.date(),
  endsAt: z.coerce.date(),
  persons: z.number().int().min(1).default(1),
  notes: z.string().optional(),
  recurrenceRule: z.string().optional(),
  paymentMethod: z.enum(["CARD", "CASH", "WALLET", "PAYPAL"])
});

const bookingSchema = bookingRequestSchema.extend({
  customerId: z.string()
});

router.post("/demo", async (req, res) => {
  const input = bookingRequestSchema.parse(req.body);
  const booking = createDemoBooking(input);

  res.status(201).json({ booking, mode: "demo" });
});

router.post("/", authenticate, async (req, res) => {
  const input = bookingSchema.parse(req.body);

  const conflict = await prisma.booking.findFirst({
    where: {
      businessId: input.businessId,
      staffId: input.staffId,
      status: { in: ["PENDING", "ACCEPTED", "RESCHEDULED"] },
      startsAt: { lt: input.endsAt },
      endsAt: { gt: input.startsAt }
    }
  });

  if (conflict) {
    return res.status(409).json({ error: "Selected slot is no longer available" });
  }

  const services = await prisma.service.findMany({ where: { id: { in: input.serviceIds }, isActive: true } });
  const subtotal = services.reduce((sum, service) => sum + Number(service.price), 0) * input.persons;
  const quote = quoteBooking(subtotal, input.paymentMethod);
  const bookingNumber = `SSP-${nanoid(10).toUpperCase()}`;

  const booking = await prisma.booking.create({
    data: {
      bookingNumber,
      customerId: input.customerId,
      businessId: input.businessId,
      staffId: input.staffId,
      startsAt: input.startsAt,
      endsAt: input.endsAt,
      persons: input.persons,
      notes: input.notes,
      recurrenceRule: input.recurrenceRule,
      invoiceNumber: `INV-${bookingNumber}`,
      qrCodePayload: JSON.stringify({ bookingNumber, businessId: input.businessId }),
      services: {
        create: services.map((service) => ({ serviceId: service.id, price: service.price, quantity: input.persons }))
      },
      payment: {
        create: {
          method: input.paymentMethod,
          subtotal: quote.subtotal,
          discount: quote.discount,
          depositDue: quote.depositDue,
          totalDue: quote.totalDue,
          status: input.paymentMethod === "CASH" ? "PARTIALLY_PAID" : "REQUIRES_ACTION"
        }
      }
    },
    include: { services: true, payment: true }
  });

  await prisma.commission.create({
    data: {
      businessId: input.businessId,
      bookingId: booking.id,
      amount: quote.commission,
      rate: 0.05
    }
  });

  res.status(201).json({ booking });
});

router.patch("/:bookingId/status", authenticate, async (req, res) => {
  const { bookingId } = z.object({ bookingId: z.string() }).parse(req.params);
  const input = z.object({ status: z.enum(["ACCEPTED", "REJECTED", "RESCHEDULED", "COMPLETED", "CANCELLED"]) }).parse(req.body);
  const booking = await prisma.booking.update({
    where: { id: bookingId },
    data: { status: input.status, cancelledAt: input.status === "CANCELLED" ? new Date() : undefined }
  });

  res.json({ booking });
});

export default router;

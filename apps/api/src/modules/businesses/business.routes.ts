import { Router } from "express";
import { z } from "zod";
import { authenticate, authorize } from "../../middleware/auth.js";
import { prisma } from "../../lib/prisma.js";
import { buildDemoAvailability, demoBusinesses, findDemoBusiness } from "../../data/demo.js";

const router = Router();

function serializeBusiness<T extends { ratingAverage?: unknown; services?: { price?: unknown }[] }>(business: T) {
  return {
    ...business,
    ratingAverage: Number(business.ratingAverage ?? 0),
    services: business.services?.map((service) => ({ ...service, price: Number(service.price ?? 0) })) ?? []
  };
}

router.get("/", async (req, res) => {
  const query = z.object({
    city: z.string().optional(),
    openNow: z.string().optional(),
    minRating: z.coerce.number().optional(),
    type: z.enum(["SALON", "SPA", "SALON_AND_SPA"]).optional()
  }).parse(req.query);

  try {
    const businesses = await prisma.business.findMany({
      where: {
        city: query.city,
        type: query.type,
        ratingAverage: query.minRating ? { gte: query.minRating } : undefined,
        deletedAt: null,
        isSuspended: false
      },
      include: {
        services: { where: { isActive: true }, take: 4 },
        staff: { take: 4, include: { user: { select: { name: true, avatarUrl: true } } } }
      },
      take: 24,
      orderBy: [{ isVerified: "desc" }, { ratingAverage: "desc" }]
    });

    if (businesses.length > 0) {
      return res.json({ businesses: businesses.map(serializeBusiness) });
    }
  } catch (error) {
    console.warn("Business database unavailable, serving demo data", error);
  }

  const businesses = demoBusinesses
    .filter((business) => (query.city ? business.city === query.city : true))
    .filter((business) => (query.type ? business.type === query.type : true))
    .filter((business) => (query.minRating ? business.ratingAverage >= query.minRating : true));

  res.json({ businesses });
});

router.post("/", authenticate, authorize("SALON_OWNER", "SPA_OWNER", "SUPER_ADMIN"), async (req, res) => {
  const input = z.object({
    ownerId: z.string(),
    name: z.string().min(2),
    slug: z.string().min(2),
    type: z.enum(["SALON", "SPA", "SALON_AND_SPA"]),
    address: z.string(),
    city: z.string(),
    country: z.string(),
    phone: z.string(),
    email: z.string().email()
  }).parse(req.body);

  const business = await prisma.business.create({ data: input });
  res.status(201).json({ business });
});

router.get("/:businessId/availability", async (req, res) => {
  const input = z.object({
    businessId: z.string(),
    date: z.string().optional(),
    serviceId: z.string().optional(),
    durationMin: z.coerce.number().int().min(1).optional()
  }).parse({ ...req.params, ...req.query });

  const selectedDate = input.date ?? new Date().toISOString().slice(0, 10);
  const selectedDay = new Date(`${selectedDate}T00:00:00.000Z`);
  const nextDay = new Date(selectedDay.getTime() + 24 * 60 * 60 * 1000);

  try {
    const business = await prisma.business.findFirstOrThrow({
      where: { OR: [{ id: input.businessId }, { slug: input.businessId }] },
      select: {
        id: true,
        name: true,
        slug: true,
        address: true,
        city: true,
        type: true,
        services: { where: { isActive: true }, select: { id: true, name: true, durationMin: true, price: true } }
      }
    });

    const service = input.serviceId
      ? await prisma.service.findFirstOrThrow({
          where: { id: input.serviceId, businessId: business.id, isActive: true },
          select: { id: true, name: true, durationMin: true, price: true }
        })
      : null;

    const staff = await prisma.staff.findMany({
      where: {
        businessId: business.id,
        isActive: true,
        services: input.serviceId ? { some: { serviceId: input.serviceId } } : undefined
      },
      select: {
        id: true,
        title: true,
        skills: true,
        user: { select: { name: true, avatarUrl: true } },
        timeslots: {
          where: {
            startsAt: { gte: selectedDay, lt: nextDay },
            isAvailable: true
          },
          orderBy: { startsAt: "asc" }
        }
      }
    });

    return res.json({
      business: serializeBusiness(business),
      date: selectedDate,
      service: service ? { ...service, price: Number(service.price) } : null,
      durationMin: service?.durationMin ?? input.durationMin ?? 30,
      staff: staff.map((member) => ({
        id: member.id,
        title: member.title,
        user: member.user,
        name: member.user.name,
        avatarUrl: member.user.avatarUrl,
        skills: member.skills,
        timeslots: member.timeslots.map((slot) => ({
          id: slot.id,
          startsAt: slot.startsAt,
          endsAt: slot.endsAt,
          capacity: slot.capacity
        }))
      }))
    });
  } catch (error) {
    console.warn("Availability database unavailable, serving demo data", error);
    return res.json(buildDemoAvailability(input.businessId, selectedDate, input.serviceId));
  }
});

router.get("/:businessId", async (req, res) => {
  const { businessId } = z.object({ businessId: z.string() }).parse(req.params);

  try {
    const business = await prisma.business.findFirstOrThrow({
      where: { OR: [{ id: businessId }, { slug: businessId }] },
      include: {
        services: { where: { isActive: true }, take: 12 },
        staff: { where: { isActive: true }, take: 12, include: { user: { select: { name: true, avatarUrl: true } } } },
        categories: true,
        reviews: { take: 5, orderBy: { createdAt: "desc" } }
      }
    });

    return res.json({ business: serializeBusiness(business) });
  } catch (error) {
    const business = findDemoBusiness(businessId);
    if (!business) {
      return res.status(404).json({ error: "Business not found" });
    }

    console.warn("Business detail database unavailable, serving demo data", error);
    return res.json({ business });
  }
});

router.post("/:businessId/publish", authenticate, authorize("SALON_OWNER", "SPA_OWNER", "SUPER_ADMIN"), async (req, res) => {
  const { businessId } = z.object({ businessId: z.string() }).parse(req.params);
  const business = await prisma.business.update({
    where: { id: businessId },
    data: { isVerified: false }
  });

  res.json({ business, status: "pending-admin-verification" });
});

export default router;

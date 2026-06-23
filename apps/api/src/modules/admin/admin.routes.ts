import { Router } from "express";
import { authenticate, authorize } from "../../middleware/auth.js";
import { prisma } from "../../lib/prisma.js";

const router = Router();
router.use(authenticate, authorize("SUPER_ADMIN"));

router.get("/dashboard", async (_req, res) => {
  const [users, businesses, bookings, refunds, payments] = await Promise.all([
    prisma.user.count({ where: { deletedAt: null } }),
    prisma.business.count({ where: { deletedAt: null } }),
    prisma.booking.count({ where: { deletedAt: null } }),
    prisma.refund.count(),
    prisma.payment.groupBy({ by: ["status"], _sum: { totalDue: true }, _count: true })
  ]);

  res.json({ users, businesses, bookings, refunds, payments });
});

router.patch("/businesses/:businessId/approve", async (req, res) => {
  const business = await prisma.business.update({
    where: { id: req.params.businessId },
    data: { isVerified: true, isSuspended: false }
  });

  res.json({ business });
});

router.patch("/businesses/:businessId/suspend", async (req, res) => {
  const business = await prisma.business.update({
    where: { id: req.params.businessId },
    data: { isSuspended: true }
  });

  res.json({ business });
});

router.get("/financial-reports", async (_req, res) => {
  const [commissions, settlements, wallets] = await Promise.all([
    prisma.commission.groupBy({ by: ["status"], _sum: { amount: true }, _count: true }),
    prisma.transaction.findMany({ where: { type: { contains: "SETTLEMENT" } }, take: 50, orderBy: { createdAt: "desc" } }),
    prisma.wallet.findMany({ take: 50, orderBy: { updatedAt: "desc" } })
  ]);

  res.json({ commissions, settlements, wallets });
});

export default router;

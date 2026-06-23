import bcrypt from "bcryptjs";
import { Router } from "express";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { prisma } from "../../lib/prisma.js";

const router = Router();

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(["CUSTOMER", "SALON_OWNER", "SPA_OWNER"])
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});

function issueTokens(user: { id: string; roles: { role: { name: string } }[] }) {
  const payload = { id: user.id, roles: user.roles.map((entry) => entry.role.name) };
  return {
    accessToken: jwt.sign(payload, process.env.JWT_ACCESS_SECRET ?? "dev-access", { expiresIn: "15m" }),
    refreshToken: jwt.sign(payload, process.env.JWT_REFRESH_SECRET ?? "dev-refresh", { expiresIn: "30d" })
  };
}

router.post("/register", async (req, res) => {
  const input = registerSchema.parse(req.body);
  const passwordHash = await bcrypt.hash(input.password, 12);

  const user = await prisma.user.create({
    data: {
      name: input.name,
      email: input.email,
      passwordHash,
      roles: {
        create: {
          role: {
            connectOrCreate: {
              where: { name: input.role },
              create: { name: input.role }
            }
          }
        }
      },
      customer: input.role === "CUSTOMER" ? { create: {} } : undefined,
      owner: input.role !== "CUSTOMER" ? { create: {} } : undefined
    },
    include: { roles: { include: { role: true } } }
  });

  res.status(201).json({ user: { id: user.id, email: user.email, name: user.name }, ...issueTokens(user) });
});

router.post("/login", async (req, res) => {
  const input = loginSchema.parse(req.body);
  const user = await prisma.user.findUnique({
    where: { email: input.email },
    include: { roles: { include: { role: true } } }
  });

  if (!user?.passwordHash || !(await bcrypt.compare(input.password, user.passwordHash))) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  res.json({ user: { id: user.id, email: user.email, name: user.name }, ...issueTokens(user) });
});

router.get("/oauth/:provider", (req, res) => {
  res.json({
    provider: req.params.provider,
    status: "configure-provider",
    supported: ["google", "facebook", "apple"]
  });
});

export default router;

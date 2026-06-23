import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import type { RoleName } from "@salonsphere/shared";

export type AuthUser = {
  id: string;
  roles: RoleName[];
};

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export function authenticate(req: Request, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.replace("Bearer ", "");

  if (!token) {
    return res.status(401).json({ error: "Missing bearer token" });
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_ACCESS_SECRET ?? "dev-access") as AuthUser;
    return next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}

export function authorize(...roles: RoleName[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !req.user.roles.some((role) => roles.includes(role))) {
      return res.status(403).json({ error: "Insufficient permissions" });
    }

    return next();
  };
}

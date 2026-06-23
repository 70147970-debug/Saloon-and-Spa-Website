# API Architecture

## Public APIs

- `POST /auth/register` - create customers or owners with role assignment.
- `POST /auth/login` - issue access and refresh tokens.
- `GET /auth/oauth/:provider` - OAuth integration hook for Google, Facebook, and Apple.
- `GET /businesses` - marketplace search with location, type, rating, and availability filters.
- `POST /bookings` - multi-service booking with staff slot conflict prevention, invoice, QR payload, payment record, and commission record.
- `POST /payments/quote` - card discount, cash deposit, wallet, coupon, and loyalty quote calculation.
- `POST /payments/:paymentId/capture` - capture Stripe, PayPal, wallet, or cash payments.
- `POST /payments/:paymentId/refund` - cancellation-window-aware refund request.
- `GET /ai/recommendations` - location, history, preference, and rating recommendations.

## Protected Admin APIs

- `GET /admin/dashboard`
- `PATCH /admin/businesses/:businessId/approve`
- `PATCH /admin/businesses/:businessId/suspend`
- `GET /admin/financial-reports`

## Security Baseline

JWT access tokens, refresh token persistence, OAuth hooks, RBAC middleware, secure headers, CORS policy, rate limiting, Zod input validation, Prisma parameterized queries, audit logs, soft deletes, and encrypted secret management through environment variables.

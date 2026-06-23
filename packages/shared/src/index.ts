export const PLATFORM_COMMISSION_RATE = 0.05;
export const CASH_ADVANCE_DEPOSIT_RATE = 0.1;
export const CARD_DISCOUNT_RATE = 0.05;
export const MINIMUM_OWNER_WALLET_BALANCE = 1000;
export const CANCELLATION_WINDOW_MINUTES = 30;

export const roles = ["CUSTOMER", "SALON_OWNER", "SPA_OWNER", "STAFF", "SUPER_ADMIN"] as const;
export type RoleName = (typeof roles)[number];

export const paymentMethods = ["CARD", "CASH", "WALLET", "PAYPAL"] as const;
export type PaymentMethod = (typeof paymentMethods)[number];

export type BookingQuote = {
  subtotal: number;
  method: PaymentMethod;
  discount: number;
  depositDue: number;
  totalDue: number;
  commission: number;
};

export function quoteBooking(subtotal: number, method: PaymentMethod): BookingQuote {
  const discount = method === "CARD" ? subtotal * CARD_DISCOUNT_RATE : 0;
  const adjusted = subtotal - discount;
  const depositDue = method === "CASH" ? adjusted * CASH_ADVANCE_DEPOSIT_RATE : adjusted;

  return {
    subtotal,
    method,
    discount,
    depositDue,
    totalDue: adjusted,
    commission: adjusted * PLATFORM_COMMISSION_RATE
  };
}

import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SalonSphere Pro | Enterprise Salon & Spa Marketplace",
  description: "Multi-tenant SaaS platform for salons, spas, bookings, payments, staff, analytics, and admin operations.",
  openGraph: {
    title: "SalonSphere Pro",
    description: "Luxury marketplace and business operating system for salons and spas.",
    type: "website"
  }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="dark">
      <body>{children}</body>
    </html>
  );
}

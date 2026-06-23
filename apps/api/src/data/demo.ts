import { quoteBooking, type PaymentMethod } from "@salonsphere/shared";

export type DemoService = {
  id: string;
  name: string;
  description: string;
  durationMin: number;
  price: number;
};

export type DemoBusiness = {
  id: string;
  slug: string;
  name: string;
  type: "SALON" | "SPA" | "SALON_AND_SPA";
  description: string;
  city: string;
  country: string;
  address: string;
  phone: string;
  email: string;
  ratingAverage: number;
  ratingCount: number;
  isVerified: boolean;
  services: DemoService[];
  staff: {
    id: string;
    title: string;
    skills: string[];
    user: { name: string; avatarUrl?: string };
  }[];
  categories: { id: string; name: string; slug: string }[];
  reviews: { id: string; rating: number; comment: string; createdAt: string }[];
};

export const demoBusinesses: DemoBusiness[] = [
  {
    id: "demo-aurum",
    slug: "aurum-house-salon",
    name: "Aurum House Salon",
    type: "SALON",
    description: "Dimensional color, bridal styling, and restorative hair treatments in a refined studio.",
    city: "Downtown",
    country: "US",
    address: "123 Main St",
    phone: "+1 555 0101",
    email: "hello@aurum.example",
    ratingAverage: 4.98,
    ratingCount: 328,
    isVerified: true,
    categories: [
      { id: "cat-hair", name: "Hair", slug: "hair" },
      { id: "cat-bridal", name: "Bridal", slug: "bridal" }
    ],
    services: [
      { id: "svc-balayage", name: "Balayage", description: "Hand-painted color with gloss and finish.", durationMin: 90, price: 180 },
      { id: "svc-keratin", name: "Keratin", description: "Smoothing treatment for shine and control.", durationMin: 120, price: 240 },
      { id: "svc-bridal", name: "Bridal Styling", description: "Trial, styling, and day-of polish.", durationMin: 180, price: 450 }
    ],
    staff: [
      { id: "staff-mira", title: "Color Director", skills: ["Balayage", "Gloss", "Bridal"], user: { name: "Mira Chen" } },
      { id: "staff-lena", title: "Senior Stylist", skills: ["Keratin", "Cut", "Finish"], user: { name: "Lena Ortiz" } }
    ],
    reviews: [
      { id: "rev-aurum-1", rating: 5, comment: "Beautiful color work and calm service from start to finish.", createdAt: "2026-04-12T10:00:00.000Z" }
    ]
  },
  {
    id: "demo-velvet",
    slug: "velvet-stone-spa",
    name: "Velvet Stone Spa",
    type: "SPA",
    description: "Quiet massage, facial, and hydrotherapy rooms designed for restorative wellness.",
    city: "Riverside",
    country: "US",
    address: "650 Riverwalk Ave",
    phone: "+1 555 0102",
    email: "book@velvet.example",
    ratingAverage: 4.94,
    ratingCount: 281,
    isVerified: true,
    categories: [
      { id: "cat-body", name: "Body", slug: "body" },
      { id: "cat-skin", name: "Skin", slug: "skin" }
    ],
    services: [
      { id: "svc-massage", name: "Therapeutic Massage", description: "Focused release with aromatherapy.", durationMin: 60, price: 120 },
      { id: "svc-facial", name: "Radiance Facial", description: "Cleanse, exfoliation, mask, and hydration.", durationMin: 50, price: 95 },
      { id: "svc-hydro", name: "Hydrotherapy", description: "Mineral soak and recovery ritual.", durationMin: 80, price: 160 }
    ],
    staff: [
      { id: "staff-nora", title: "Spa Therapist", skills: ["Massage", "Recovery"], user: { name: "Nora Brooks" } },
      { id: "staff-iman", title: "Esthetician", skills: ["Facials", "Hydration"], user: { name: "Iman Reyes" } }
    ],
    reviews: [
      { id: "rev-velvet-1", rating: 5, comment: "Deeply relaxing, punctual, and spotless.", createdAt: "2026-03-18T10:00:00.000Z" }
    ]
  },
  {
    id: "demo-noir",
    slug: "noir-beauty-atelier",
    name: "Noir Beauty Atelier",
    type: "SALON_AND_SPA",
    description: "Makeup, brows, nails, and finishing services for polished event-ready appointments.",
    city: "Uptown",
    country: "US",
    address: "410 Luxe Blvd",
    phone: "+1 555 0103",
    email: "studio@noir.example",
    ratingAverage: 4.91,
    ratingCount: 219,
    isVerified: true,
    categories: [
      { id: "cat-beauty", name: "Beauty", slug: "beauty" },
      { id: "cat-nails", name: "Nails", slug: "nails" }
    ],
    services: [
      { id: "svc-makeup", name: "Event Makeup", description: "Camera-ready complexion, eyes, and lip.", durationMin: 60, price: 120 },
      { id: "svc-brows", name: "Brow Sculpt", description: "Shape, tint, and detail work.", durationMin: 30, price: 40 },
      { id: "svc-nails", name: "Gel Manicure", description: "Prep, gel color, and cuticle care.", durationMin: 45, price: 75 }
    ],
    staff: [
      { id: "staff-selene", title: "Makeup Artist", skills: ["Makeup", "Brows"], user: { name: "Selene Hart" } },
      { id: "staff-ava", title: "Nail Specialist", skills: ["Gel", "Nail Art"], user: { name: "Ava Malik" } }
    ],
    reviews: [
      { id: "rev-noir-1", rating: 5, comment: "Fast, precise, and the finish lasted all night.", createdAt: "2026-02-27T10:00:00.000Z" }
    ]
  }
];

export function findDemoBusiness(identifier: string) {
  return demoBusinesses.find((business) => business.id === identifier || business.slug === identifier);
}

export function buildDemoAvailability(identifier: string, date?: string, serviceId?: string) {
  const business = findDemoBusiness(identifier) ?? demoBusinesses[0];
  const selectedService = serviceId ? business.services.find((service) => service.id === serviceId) : business.services[0];
  const selectedDate = date ?? new Date().toISOString().slice(0, 10);
  const slots = ["09:00", "10:30", "12:00", "14:00", "15:30", "17:00"];

  return {
    business,
    date: selectedDate,
    service: selectedService ?? null,
    durationMin: selectedService?.durationMin ?? 60,
    staff: business.staff.map((member, memberIndex) => ({
      ...member,
      timeslots: slots.slice(memberIndex, memberIndex + 4).map((time) => {
        const startsAt = new Date(`${selectedDate}T${time}:00.000Z`);
        const endsAt = new Date(startsAt.getTime() + (selectedService?.durationMin ?? 60) * 60_000);
        return {
          id: `${member.id}-${time}`,
          startsAt: startsAt.toISOString(),
          endsAt: endsAt.toISOString(),
          capacity: 1
        };
      })
    }))
  };
}

export function createDemoBooking(input: {
  businessId: string;
  staffId?: string;
  serviceIds: string[];
  startsAt: Date;
  endsAt: Date;
  persons: number;
  notes?: string;
  paymentMethod: PaymentMethod;
}) {
  const business = findDemoBusiness(input.businessId) ?? demoBusinesses[0];
  const services = business.services.filter((service) => input.serviceIds.includes(service.id));
  const subtotal = services.reduce((sum, service) => sum + service.price, 0) * input.persons;
  const quote = quoteBooking(subtotal, input.paymentMethod);
  const bookingNumber = `SSP-DEMO-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

  return {
    id: `booking-${bookingNumber.toLowerCase()}`,
    bookingNumber,
    businessId: business.id,
    staffId: input.staffId,
    status: "PENDING",
    startsAt: input.startsAt.toISOString(),
    endsAt: input.endsAt.toISOString(),
    persons: input.persons,
    notes: input.notes,
    invoiceNumber: `INV-${bookingNumber}`,
    qrCodePayload: JSON.stringify({ bookingNumber, businessId: business.id }),
    services: services.map((service) => ({ serviceId: service.id, quantity: input.persons, price: service.price })),
    payment: {
      status: input.paymentMethod === "CASH" ? "PARTIALLY_PAID" : "REQUIRES_ACTION",
      ...quote
    }
  };
}

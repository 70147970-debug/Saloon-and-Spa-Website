import type { Business } from "@/types";

export const defaultBusinesses: Business[] = [
  {
    id: "1",
    slug: "aurum-house-salon",
    name: "Aurum House Salon",
    type: "Luxury Gold",
    city: "Downtown",
    address: "123 Main St",
    ratingAverage: 4.98,
    description: "Dimensional color, bridal styling, and restorative hair treatments in a refined studio.",
    services: [
      { id: "svc-balayage", name: "Balayage", description: "Hand-painted color with gloss and finish.", durationMin: 90, price: 180 },
      { id: "svc-keratin", name: "Keratin", description: "Smoothing treatment for shine and control.", durationMin: 120, price: 240 },
      { id: "svc-bridal", name: "Bridal Styling", description: "Trial, styling, and day-of polish.", durationMin: 180, price: 450 }
    ],
    staff: [
      { id: "staff-mira", title: "Color Director", user: { name: "Mira Chen" } },
      { id: "staff-lena", title: "Senior Stylist", user: { name: "Lena Ortiz" } }
    ],
    categories: [{ id: "cat-hair", name: "Hair" }, { id: "cat-bridal", name: "Bridal" }],
    reviews: [{ id: "rev-aurum-1", rating: 5, comment: "Beautiful color work and calm service from start to finish.", createdAt: "2026-04-12T10:00:00.000Z" }]
  },
  {
    id: "2",
    slug: "velvet-stone-spa",
    name: "Velvet Stone Spa",
    type: "Wellness Premium",
    city: "Riverside",
    address: "650 Riverwalk Ave",
    ratingAverage: 4.94,
    description: "Quiet massage, facial, and hydrotherapy rooms designed for restorative wellness.",
    services: [
      { id: "svc-massage", name: "Therapeutic Massage", description: "Focused release with aromatherapy.", durationMin: 60, price: 120 },
      { id: "svc-facial", name: "Radiance Facial", description: "Cleanse, exfoliation, mask, and hydration.", durationMin: 50, price: 95 },
      { id: "svc-hydro", name: "Hydrotherapy", description: "Mineral soak and recovery ritual.", durationMin: 80, price: 160 }
    ],
    staff: [
      { id: "staff-nora", title: "Spa Therapist", user: { name: "Nora Brooks" } },
      { id: "staff-iman", title: "Esthetician", user: { name: "Iman Reyes" } }
    ],
    categories: [{ id: "cat-body", name: "Body" }, { id: "cat-skin", name: "Skin" }],
    reviews: [{ id: "rev-velvet-1", rating: 5, comment: "Deeply relaxing, punctual, and spotless.", createdAt: "2026-03-18T10:00:00.000Z" }]
  },
  {
    id: "3",
    slug: "noir-beauty-atelier",
    name: "Noir Beauty Atelier",
    type: "Dark Luxury",
    city: "Uptown",
    address: "410 Luxe Blvd",
    ratingAverage: 4.91,
    description: "Makeup, brows, nails, and finishing services for polished event-ready appointments.",
    services: [
      { id: "svc-makeup", name: "Event Makeup", description: "Camera-ready complexion, eyes, and lip.", durationMin: 60, price: 120 },
      { id: "svc-brows", name: "Brow Sculpt", description: "Shape, tint, and detail work.", durationMin: 30, price: 40 },
      { id: "svc-nails", name: "Gel Manicure", description: "Prep, gel color, and cuticle care.", durationMin: 45, price: 75 }
    ],
    staff: [
      { id: "staff-selene", title: "Makeup Artist", user: { name: "Selene Hart" } },
      { id: "staff-ava", title: "Nail Specialist", user: { name: "Ava Malik" } }
    ],
    categories: [{ id: "cat-beauty", name: "Beauty" }, { id: "cat-nails", name: "Nails" }],
    reviews: [{ id: "rev-noir-1", rating: 5, comment: "Fast, precise, and the finish lasted all night.", createdAt: "2026-02-27T10:00:00.000Z" }]
  }
];

export function findDefaultBusinessBySlug(slug: string) {
  return defaultBusinesses.find((business) => business.slug === slug);
}

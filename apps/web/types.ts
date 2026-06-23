export type Service = {
  id: string;
  name: string;
  description?: string;
  durationMin: number;
  price: number;
};

export type Review = {
  id: string;
  rating: number;
  comment?: string;
  createdAt: string;
};

export type Business = {
  id: string;
  name: string;
  slug: string;
  type: string;
  description?: string;
  city: string;
  address: string;
  ratingAverage: number;
  services: Service[];
  staff: { id: string; title: string; user: { name: string; avatarUrl?: string } }[];
  categories?: { id: string; name: string }[];
  reviews?: Review[];
};

export type AvailabilitySlot = {
  id: string;
  startsAt: string;
  endsAt: string;
  capacity: number;
};

export type AvailabilityStaff = Business["staff"][number] & {
  name?: string;
  avatarUrl?: string;
  skills: string[];
  timeslots: AvailabilitySlot[];
};

export type Availability = {
  business: Business;
  date: string;
  service: Service | null;
  durationMin: number;
  staff: AvailabilityStaff[];
};

export type BookingResponse = {
  booking: {
    id: string;
    bookingNumber: string;
    status: string;
    startsAt: string;
    endsAt: string;
    persons: number;
    invoiceNumber: string;
    payment: {
      method: string;
      status: string;
      subtotal: number;
      discount: number;
      depositDue: number;
      totalDue: number;
      commission: number;
    };
  };
  mode?: "demo";
};

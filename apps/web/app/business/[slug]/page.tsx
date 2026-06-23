"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { CalendarDays, CheckCircle2, Clock, CreditCard, MapPin, Minus, Plus, Star, Users } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { fetchApi } from "@/lib/api";
import { defaultBusinesses, findDefaultBusinessBySlug } from "@/lib/defaultBusinesses";
import type { Availability, BookingResponse, Business } from "@/types";

const paymentMethods = ["CARD", "CASH", "WALLET", "PAYPAL"] as const;

function money(value: number) {
  return new Intl.NumberFormat("en-US", { currency: "USD", style: "currency" }).format(value);
}

function toDateInput(date: Date) {
  return date.toISOString().slice(0, 10);
}

function buildFallbackAvailability(business: Business, date: string, serviceId: string): Availability {
  const service = business.services.find((item) => item.id === serviceId) ?? business.services[0];
  const slots = ["09:00", "10:30", "12:00", "14:00", "15:30", "17:00"];

  return {
    business,
    date,
    service,
    durationMin: service?.durationMin ?? 60,
    staff: (business.staff.length ? business.staff : [{ id: "open-chair", title: "Open chair", user: { name: "First available" } }]).map((member, index) => ({
      ...member,
      name: member.user.name,
      avatarUrl: member.user.avatarUrl,
      skills: business.services.map((item) => item.name),
      timeslots: slots.slice(index, index + 4).map((time) => {
        const startsAt = new Date(`${date}T${time}:00.000Z`);
        const endsAt = new Date(startsAt.getTime() + (service?.durationMin ?? 60) * 60_000);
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

export default function BusinessDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;
  const fallbackBusiness = findDefaultBusinessBySlug(slug) ?? defaultBusinesses[0];
  const [business, setBusiness] = useState<Business>(fallbackBusiness);
  const [selectedServiceId, setSelectedServiceId] = useState(fallbackBusiness.services[0]?.id ?? "");
  const [date, setDate] = useState(toDateInput(new Date()));
  const [availability, setAvailability] = useState<Availability>(() => buildFallbackAvailability(fallbackBusiness, toDateInput(new Date()), fallbackBusiness.services[0]?.id ?? ""));
  const [selectedStaffId, setSelectedStaffId] = useState("");
  const [selectedSlotId, setSelectedSlotId] = useState("");
  const [persons, setPersons] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState<(typeof paymentMethods)[number]>("CARD");
  const [notes, setNotes] = useState("");
  const [isOffline, setIsOffline] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmation, setConfirmation] = useState<BookingResponse | null>(null);

  useEffect(() => {
    async function loadBusiness() {
      setBusiness(fallbackBusiness);
      setSelectedServiceId(fallbackBusiness.services[0]?.id ?? "");

      try {
        const response = await fetchApi<{ business: Business }>(`/businesses/${slug}`);
        setBusiness(response.business);
        setSelectedServiceId(response.business.services[0]?.id ?? "");
        setIsOffline(false);
      } catch (loadError) {
        console.warn("API unavailable, falling back to local business", loadError);
        setIsOffline(true);
      }
    }

    loadBusiness();
  }, [fallbackBusiness, slug]);

  useEffect(() => {
    async function loadAvailability() {
      if (!selectedServiceId) {
        return;
      }

      try {
        const response = await fetchApi<Availability>(`/businesses/${business.slug}/availability?date=${date}&serviceId=${selectedServiceId}`);
        setAvailability(response);
        setSelectedStaffId(response.staff[0]?.id ?? "");
        setSelectedSlotId(response.staff[0]?.timeslots[0]?.id ?? "");
        setIsOffline(false);
      } catch (loadError) {
        console.warn("Availability unavailable, falling back to local slots", loadError);
        const fallback = buildFallbackAvailability(business, date, selectedServiceId);
        setAvailability(fallback);
        setSelectedStaffId(fallback.staff[0]?.id ?? "");
        setSelectedSlotId(fallback.staff[0]?.timeslots[0]?.id ?? "");
        setIsOffline(true);
      }
    }

    loadAvailability();
  }, [business, date, selectedServiceId]);

  const selectedService = business.services.find((service) => service.id === selectedServiceId) ?? business.services[0];
  const selectedStaff = availability.staff.find((staff) => staff.id === selectedStaffId) ?? availability.staff[0];
  const selectedSlot = selectedStaff?.timeslots.find((slot) => slot.id === selectedSlotId) ?? selectedStaff?.timeslots[0];
  const quote = useMemo(() => {
    const subtotal = (selectedService?.price ?? 0) * persons;
    const discount = paymentMethod === "CARD" ? subtotal * 0.05 : 0;
    const totalDue = subtotal - discount;
    const depositDue = paymentMethod === "CASH" ? totalDue * 0.1 : totalDue;

    return { subtotal, discount, totalDue, depositDue };
  }, [paymentMethod, persons, selectedService?.price]);

  async function submitBooking() {
    if (!selectedService || !selectedSlot) {
      setError("Choose a service and available time before confirming.");
      return;
    }

    setIsSubmitting(true);
    setError("");
    setConfirmation(null);

    try {
      const response = await fetchApi<BookingResponse>("/bookings/demo", {
        method: "POST",
        body: JSON.stringify({
          businessId: business.id,
          staffId: selectedStaff?.id,
          serviceIds: [selectedService.id],
          startsAt: selectedSlot.startsAt,
          endsAt: selectedSlot.endsAt,
          persons,
          notes,
          paymentMethod
        })
      });
      setConfirmation(response);
    } catch (submitError) {
      console.warn("Booking failed", submitError);
      setError("Booking could not be submitted. Confirm the API is running and try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-ink px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <Link className="inline-flex text-sm font-bold text-gold transition hover:text-champagne" href="/businesses">Back to marketplace</Link>

        {isOffline ? (
          <div className="rounded-2xl border border-rose/30 bg-rose/10 px-5 py-4 text-sm text-rose-100" role="status">
            API unavailable or unseeded — showing demo data and local availability.
          </div>
        ) : null}

        <section className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="glass overflow-hidden rounded-3xl">
            <div className="min-h-72 bg-[url('https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1400&q=85')] bg-cover bg-center" role="img" aria-label={`${business.name} salon interior`} />
            <div className="p-6 sm:p-8">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-sm uppercase tracking-[0.2em] text-champagne/50">{business.type}</p>
                  <h1 className="mt-3 text-4xl font-black text-white sm:text-5xl">{business.name}</h1>
                  <p className="mt-4 flex items-center gap-2 text-champagne/70"><MapPin size={18} aria-hidden /> {business.address}, {business.city}</p>
                  <p className="mt-4 max-w-3xl text-champagne/75">{business.description}</p>
                </div>
                <div className="w-fit rounded-2xl bg-black/40 px-5 py-4 text-champagne/70">
                  <p className="flex items-center gap-2 text-sm uppercase tracking-[0.18em]"><Star size={16} className="text-gold" aria-hidden /> Rating</p>
                  <p className="mt-2 text-3xl font-black text-gold">{business.ratingAverage.toFixed(2)}</p>
                </div>
              </div>
            </div>
          </div>

          <aside className="glass rounded-3xl p-6">
            <h2 className="text-2xl font-black text-white">Book an appointment</h2>
            <div className="mt-5 grid gap-4">
              <label>
                <span className="mb-2 block text-sm font-bold text-champagne/80">Date</span>
                <input
                  className="h-12 w-full rounded-xl border border-white/15 bg-black/35 px-3 text-white outline-none transition focus:border-gold"
                  type="date"
                  min={toDateInput(new Date())}
                  value={date}
                  onChange={(event) => setDate(event.target.value)}
                />
              </label>

              <div>
                <span className="mb-2 block text-sm font-bold text-champagne/80">Staff</span>
                <div className="grid gap-2">
                  {availability.staff.map((member) => (
                    <button
                      className={`cursor-pointer rounded-xl border px-4 py-3 text-left transition ${selectedStaffId === member.id ? "border-gold bg-gold/15" : "border-white/10 bg-black/25 hover:border-gold/50"}`}
                      key={member.id}
                      type="button"
                      onClick={() => {
                        setSelectedStaffId(member.id);
                        setSelectedSlotId(member.timeslots[0]?.id ?? "");
                      }}
                    >
                      <span className="block font-bold">{member.user?.name ?? member.name}</span>
                      <span className="text-sm text-champagne/65">{member.title}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="mb-2 block text-sm font-bold text-champagne/80">Available times</span>
                <div className="grid grid-cols-2 gap-2">
                  {(selectedStaff?.timeslots ?? []).map((slot) => (
                    <button
                      className={`h-11 cursor-pointer rounded-xl border text-sm font-bold transition ${selectedSlotId === slot.id ? "border-gold bg-gold text-ink" : "border-white/10 bg-black/25 hover:border-gold/50"}`}
                      key={slot.id}
                      type="button"
                      onClick={() => setSelectedSlotId(slot.id)}
                    >
                      {new Date(slot.startsAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="mb-2 block text-sm font-bold text-champagne/80">Guests</span>
                  <div className="flex h-12 items-center justify-between rounded-xl border border-white/15 bg-black/35 px-2">
                    <button className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg bg-white/10 transition hover:bg-white/20" type="button" onClick={() => setPersons((value) => Math.max(1, value - 1))} aria-label="Decrease guests">
                      <Minus size={16} aria-hidden />
                    </button>
                    <span className="font-black">{persons}</span>
                    <button className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg bg-white/10 transition hover:bg-white/20" type="button" onClick={() => setPersons((value) => Math.min(8, value + 1))} aria-label="Increase guests">
                      <Plus size={16} aria-hidden />
                    </button>
                  </div>
                </div>
                <label>
                  <span className="mb-2 block text-sm font-bold text-champagne/80">Payment</span>
                  <select className="h-12 w-full cursor-pointer rounded-xl border border-white/15 bg-black/35 px-3 text-white outline-none transition focus:border-gold" value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value as (typeof paymentMethods)[number])}>
                    {paymentMethods.map((method) => <option key={method}>{method}</option>)}
                  </select>
                </label>
              </div>

              <label>
                <span className="mb-2 block text-sm font-bold text-champagne/80">Notes</span>
                <textarea className="min-h-20 w-full rounded-xl border border-white/15 bg-black/35 px-3 py-3 text-white outline-none transition placeholder:text-champagne/35 focus:border-gold" placeholder="Preference, occasion, or accessibility needs" value={notes} onChange={(event) => setNotes(event.target.value)} />
              </label>
            </div>
          </aside>
        </section>

        <section className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="glass rounded-3xl p-6">
            <h2 className="text-2xl font-black text-white">Choose a service</h2>
            <div className="mt-5 grid gap-3">
              {business.services.map((service) => (
                <button
                  className={`cursor-pointer rounded-2xl border p-5 text-left transition ${selectedServiceId === service.id ? "border-gold bg-gold/15" : "border-white/10 bg-black/20 hover:border-gold/50"}`}
                  key={service.id}
                  type="button"
                  onClick={() => setSelectedServiceId(service.id)}
                >
                  <span className="flex items-start justify-between gap-4">
                    <span>
                      <span className="block text-lg font-black">{service.name}</span>
                      <span className="mt-2 block text-sm text-champagne/70">{service.description ?? "Premium appointment service"}</span>
                    </span>
                    <span className="text-lg font-black text-gold">{money(service.price)}</span>
                  </span>
                  <span className="mt-4 flex items-center gap-2 text-sm text-champagne/65"><Clock size={16} aria-hidden /> {service.durationMin} minutes</span>
                </button>
              ))}
            </div>
          </div>

          <aside className="glass rounded-3xl p-6">
            <h2 className="text-2xl font-black text-white">Review</h2>
            <div className="mt-5 space-y-4 text-sm text-champagne/75">
              <div className="flex items-center justify-between gap-3"><span className="flex items-center gap-2"><CalendarDays size={16} aria-hidden /> Date</span><strong className="text-white">{date}</strong></div>
              <div className="flex items-center justify-between gap-3"><span className="flex items-center gap-2"><Clock size={16} aria-hidden /> Time</span><strong className="text-white">{selectedSlot ? new Date(selectedSlot.startsAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : "Select time"}</strong></div>
              <div className="flex items-center justify-between gap-3"><span className="flex items-center gap-2"><Users size={16} aria-hidden /> Guests</span><strong className="text-white">{persons}</strong></div>
              <div className="flex items-center justify-between gap-3"><span className="flex items-center gap-2"><CreditCard size={16} aria-hidden /> Payment</span><strong className="text-white">{paymentMethod}</strong></div>
            </div>
            <div className="mt-6 rounded-2xl border border-white/10 bg-black/25 p-4">
              <div className="flex justify-between text-sm text-champagne/70"><span>Subtotal</span><span>{money(quote.subtotal)}</span></div>
              <div className="mt-2 flex justify-between text-sm text-champagne/70"><span>Card discount</span><span>-{money(quote.discount)}</span></div>
              <div className="mt-2 flex justify-between text-sm text-champagne/70"><span>Deposit due</span><span>{money(quote.depositDue)}</span></div>
              <div className="mt-4 flex justify-between border-t border-white/10 pt-4 text-lg font-black text-white"><span>Total</span><span>{money(quote.totalDue)}</span></div>
            </div>
            {error ? <p className="mt-4 rounded-2xl border border-rose/30 bg-rose/10 px-4 py-3 text-sm text-rose-100" role="alert">{error}</p> : null}
            {confirmation ? (
              <div className="mt-4 rounded-2xl border border-teal/40 bg-teal/10 px-4 py-3 text-sm text-teal-100" role="status">
                <p className="flex items-center gap-2 font-black"><CheckCircle2 size={18} aria-hidden /> Booking requested</p>
                <p className="mt-2">Reference {confirmation.booking.bookingNumber}. Deposit due {money(confirmation.booking.payment.depositDue)}.</p>
              </div>
            ) : null}
            <button
              className="mt-5 h-12 w-full cursor-pointer rounded-xl bg-gold font-black text-ink transition hover:bg-gold/90 disabled:cursor-not-allowed disabled:opacity-60"
              type="button"
              onClick={submitBooking}
              disabled={isSubmitting}
            >
              {isSubmitting ? "Submitting..." : "Confirm booking"}
            </button>
          </aside>
        </section>
      </div>
    </main>
  );
}

import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";
import type { Business } from "@/types";

export function BusinessCard({ business }: { business: Business }) {
  return (
    <article className="glass rounded-3xl p-5 transition hover:-translate-y-1 hover:border-gold/40">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-xl font-black">{business.name}</h3>
          <p className="mt-1 text-sm text-champagne/[0.62]">{business.type} · {business.city}</p>
        </div>
        <div className="flex items-center gap-1 rounded-full bg-gold/15 px-3 py-1 text-gold">
          <Star size={15} aria-hidden />
          {business.ratingAverage.toFixed(2)}
        </div>
      </div>
      <p className="mt-4 text-sm text-champagne/70">{business.description ?? "Stylish salon and spa experiences with premium services."}</p>
      <div className="mt-5 flex flex-wrap gap-2">
        {business.services.slice(0, 4).map((service) => (
          <span key={service.id} className="rounded-full bg-white/10 px-3 py-1 text-sm">{service.name}</span>
        ))}
      </div>
      <Link
        className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-full bg-gold px-4 py-2 text-sm font-bold text-ink transition hover:bg-gold/90 focus:outline-none focus:ring-2 focus:ring-gold focus:ring-offset-2 focus:ring-offset-ink"
        href={`/business/${business.slug}`}
      >
        View availability
        <ArrowRight size={16} aria-hidden />
      </Link>
    </article>
  );
}

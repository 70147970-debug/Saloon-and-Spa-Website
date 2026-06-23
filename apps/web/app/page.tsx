"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { BarChart3, CalendarCheck, CreditCard, MapPin, Search, ShieldCheck, Sparkles, Star, Users, WalletCards } from "lucide-react";

import { fetchApi } from "@/lib/api";
import { defaultBusinesses } from "@/lib/defaultBusinesses";
import type { Business } from "@/types";

const bookingSteps = ["Business", "Services", "Staff", "Date", "Time", "Persons", "Review", "Payment", "Confirm"];
const ownerMetrics = ["Revenue", "Profit", "Bookings", "Growth", "Retention", "Top Services", "Popular Staff"];
const adminModules = ["Users", "Businesses", "Staff", "Bookings", "Refunds", "Payments", "Commissions", "Analytics"];

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="glass rounded-3xl p-5">
      <div className="text-2xl font-black text-gold">{value}</div>
      <div className="mt-2 text-sm text-champagne/70">{label}</div>
    </div>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <motion.h2 initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="max-w-3xl text-3xl font-black sm:text-5xl">
        {title}
      </motion.h2>
      <div className="mt-7">{children}</div>
    </section>
  );
}

export default function Home() {
  const [businesses, setBusinesses] = useState<Business[]>(defaultBusinesses);

  useEffect(() => {
    async function loadBusinesses() {
      try {
        const response = await fetchApi<{ businesses: Business[] }>('/businesses');
        setBusinesses(response.businesses.slice(0, 3));
      } catch (error) {
        console.warn('API unavailable, using fallback businesses', error);
      }
    }

    loadBusinesses();
  }, []);

  return (
    <main className="min-h-screen overflow-hidden">
      <header className="sticky top-0 z-50 border-b border-white/10 bg-ink/[0.80] backdrop-blur-xl">
        <nav className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">
          <a className="text-lg font-black" href="#home">SalonSphere Pro</a>
          <div className="flex flex-wrap gap-2 text-sm">
            {["Marketplace", "Booking", "BI", "Commerce", "Pricing", "Contact"].map((item) => (
              <a key={item} className="rounded-full border border-white/15 px-3 py-2 text-champagne/85 transition hover:border-gold hover:text-white" href={`#${item.toLowerCase()}`}>
                {item}
              </a>
            ))}
          </div>
        </nav>
      </header>

      <section id="home" className="mx-auto grid min-h-[calc(100vh-73px)] w-full max-w-7xl items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1.05fr_.95fr] lg:px-8">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
          <div className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-4 py-2 text-sm text-gold">
            <Sparkles size={16} /> Beauty marketplace operating system
          </div>
          <h1 className="mt-6 text-5xl font-black leading-none sm:text-7xl lg:text-8xl">A marketplace for salons, spas, and beauty brands with a powerful operating system inside.</h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-champagne/[0.72]">
            SalonSphere Pro delivers customer booking, owner intelligence, staff scheduling, payments, commissions, and admin controls in one premium platform.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link className="rounded-full bg-gold px-5 py-3 font-bold text-ink transition hover:bg-gold/90" href="/businesses">Get started</Link>
            <a className="rounded-full border border-white/15 px-5 py-3 font-bold transition hover:border-gold hover:text-white" href="#contact">Schedule demo</a>
          </div>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {["Premium search", "Real-time availability", "Owner analytics", "Admin approval workflows"].map((feature) => (
              <div key={feature} className="rounded-3xl border border-white/10 bg-black/20 p-4 text-sm text-champagne/80">{feature}</div>
            ))}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, delay: 0.1 }} className="glass rounded-[24px] p-5 shadow-glow">
          <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-[url('https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1200&q=85')] bg-cover bg-center" />
          <div id="search" className="mt-5 grid gap-3">
            <div className="grid gap-3 sm:grid-cols-[1.4fr_1fr]">
              <label className="relative">
                <Search className="absolute left-3 top-3.5 text-gold" size={18} />
                <input className="w-full rounded-xl border border-white/15 bg-black/35 py-3 pl-10 pr-3 outline-none" defaultValue="Hair color, massage, facial" />
              </label>
              <label className="relative">
                <MapPin className="absolute left-3 top-3.5 text-teal" size={18} />
                <select className="w-full rounded-xl border border-white/15 bg-black/35 py-3 pl-10 pr-3 outline-none">
                  <option>Within 5 miles</option>
                  <option>Open now</option>
                  <option>Rating 4.8+</option>
                </select>
              </label>
            </div>
            <Link className="rounded-xl bg-champagne px-4 py-3 font-black text-ink transition hover:bg-champagne/90 text-center" href="/businesses">Search premium salons</Link>
          </div>
        </motion.div>
      </section>

      <Section id="marketplace" title="Premium salons, spas, and featured services">
        <div className="grid gap-4 lg:grid-cols-3">
          {businesses.map((business) => (
            <article key={business.id} className="glass rounded-3xl p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-xl font-black">{business.name}</h3>
                  <p className="mt-1 text-sm text-champagne/[0.62]">{business.type} · {business.city}</p>
                </div>
                <div className="flex items-center gap-1 rounded-full bg-gold/15 px-3 py-1 text-gold">
                  <Star size={15} /> {business.ratingAverage.toFixed(2)}
                </div>
              </div>
              <p className="mt-4 text-sm text-champagne/70">{business.description ?? "Stylish salon and spa experiences with premium services."}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                {business.services.slice(0, 3).map((service) => (
                  <span key={service.id} className="rounded-full bg-white/10 px-3 py-1 text-sm">{service.name}</span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </Section>

      <Section id="spotlight" title="Spotlight: marketplace winners and premium experiences">
        <div className="grid gap-5 lg:grid-cols-3">
          {businesses.map((business) => (
            <div key={business.id} className="glass rounded-3xl p-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm uppercase tracking-[0.25em] text-champagne/50">Featured</p>
                  <h3 className="mt-2 text-xl font-black">{business.name}</h3>
                </div>
                <div className="rounded-full bg-gold/15 px-3 py-1 text-gold">{business.ratingAverage.toFixed(2)}</div>
              </div>
              <p className="mt-4 text-sm text-champagne/70">{business.type} · {business.city}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                {business.services.slice(0, 4).map((service) => (
                  <span key={service.id} className="rounded-full bg-white/10 px-3 py-1 text-sm">{service.name}</span>
                ))}
              </div>
              <div className="mt-6 flex items-center justify-between gap-3">
                <Link className="rounded-full bg-gold px-4 py-2 text-sm font-bold text-ink transition hover:bg-gold/90" href={`/business/${business.slug}`}>
                  View salon
                </Link>
                <span className="text-sm text-champagne/70">Top rated in local market</span>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-10 text-center">
          <Link className="inline-flex rounded-full bg-champagne px-6 py-3 font-bold text-ink transition hover:bg-champagne/90" href="/businesses">
            Explore full marketplace
          </Link>
        </div>
      </Section>

      <Section id="booking" title="Customer booking journeys and staff coordination">
        <div className="grid gap-5 lg:grid-cols-[.9fr_1.1fr]">
          <div className="glass rounded-3xl p-6">
            <h3 className="text-xl font-black">Smart customer dashboards</h3>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {["Nearby salons", "Wishlist & favorites", "Reschedule anytime", "Secure payments", "Group bookings", "Instant confirmations"].map((item) => (
                <div key={item} className="rounded-3xl border border-white/10 bg-black/25 p-4 text-sm text-champagne/80">{item}</div>
              ))}
            </div>
          </div>
          <div className="glass rounded-3xl p-6">
            <h3 className="text-xl font-black">Conflict-safe appointment flow</h3>
            <div className="mt-4 grid gap-2 sm:grid-cols-9">
              {bookingSteps.map((step, index) => (
                <div key={step} className="rounded-3xl border border-white/10 bg-black/25 p-2 text-center text-[11px] uppercase tracking-[0.25em] text-champagne/70">
                  <div className="mx-auto mb-2 grid h-7 w-7 place-items-center rounded-full bg-gold text-sm font-black text-ink">{index + 1}</div>
                  {step}
                </div>
              ))}
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <Metric label="Card discount" value="5%" />
              <Metric label="Cash deposit" value="10%" />
              <Metric label="QR invoice" value="Auto" />
            </div>
          </div>
        </div>
      </Section>

      <Section id="dashboards" title="Owner analytics, staff tools, and admin control panels">
        <div className="grid gap-5 lg:grid-cols-3">
          <div className="glass rounded-3xl p-5">
            <BarChart3 className="text-gold" />
            <h3 className="mt-4 text-xl font-black">Owner BI</h3>
            <div className="mt-4 grid grid-cols-2 gap-2">{ownerMetrics.map((metric) => <span key={metric} className="rounded-3xl bg-white/[0.08] p-3 text-sm">{metric}</span>)}</div>
          </div>
          <div className="glass rounded-3xl p-5">
            <Users className="text-teal" />
            <h3 className="mt-4 text-xl font-black">Staff management</h3>
            <p className="mt-3 text-champagne/70">Staff scheduling, availability, skills, service profiles, and performance analytics for each team member.</p>
            <div className="mt-4 h-24 rounded-3xl bg-gradient-to-r from-gold/30 via-rose/25 to-teal/30" />
          </div>
          <div className="glass rounded-3xl p-5">
            <ShieldCheck className="text-rose" />
            <h3 className="mt-4 text-xl font-black">Admin command center</h3>
            <div className="mt-4 grid grid-cols-2 gap-2">{adminModules.map((module) => <span key={module} className="rounded-3xl bg-white/[0.08] p-3 text-sm">{module}</span>)}</div>
          </div>
        </div>
      </Section>

      <Section id="commerce" title="Payments, wallets, refunds, referrals, and commission automation">
        <div className="grid gap-4 md:grid-cols-4">
          <Metric label="Platform commission" value="5%" />
          <Metric label="Minimum owner wallet" value="$1,000" />
          <Metric label="Refund tracking" value="Live" />
          <Metric label="Loyalty & referrals" value="Built in" />
        </div>
        <div className="mt-5 grid gap-4 lg:grid-cols-3">
          {[
            {
              title: "Modern payments",
              description: "Stripe, PayPal, cards, vouchers, and wallet payouts with settlement reporting.",
              icon: CreditCard
            },
            {
              title: "Wallets & commissions",
              description: "Automated owners' wallets, commission rules, holdbacks, and payout scheduling.",
              icon: WalletCards
            },
            {
              title: "Booking operations",
              description: "Accept, reject, reschedule, complete, cancel, refund, notify, and update bookings instantly.",
              icon: CalendarCheck
            }
          ].map((item) => (
            <div key={item.title} className="glass rounded-3xl p-5">
              <item.icon className="text-gold" />
              <h3 className="mt-4 text-xl font-black">{item.title}</h3>
              <p className="mt-3 text-champagne/70">{item.description}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section id="architecture" title="Cloud-native architecture built for modern marketplaces">
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="glass rounded-3xl p-5">
            <h3 className="text-xl font-black">API-first platform</h3>
            <p className="mt-3 text-champagne/70">Express, TypeScript, Prisma, PostgreSQL, Redis, JWT, RBAC, rate limiting, validation, and audit logging for every workflow.</p>
          </div>
          <div className="glass rounded-3xl p-5">
            <h3 className="text-xl font-black">Customer and staff ready</h3>
            <p className="mt-3 text-champagne/70">Versioned JSON APIs ready for Next.js, React Native, Flutter, iOS, and Android clients with geolocation, notifications, and media support.</p>
          </div>
        </div>
      </Section>

      <Section id="pricing" title="Flexible pricing for boutique, growing, and enterprise beauty brands">
        <div className="grid gap-4 lg:grid-cols-3">
          {[
            {
              title: "Launch",
              price: "$149",
              description: "For boutique salons bringing bookings online.",
              features: ["Marketplace listing", "Booking dashboard", "Payments", "Basic analytics"]
            },
            {
              title: "Scale",
              price: "$399",
              description: "For multi-location brands needing BI and operations tools.",
              features: ["Multi-location support", "Advanced analytics", "Wallets", "Commission rules"]
            },
            {
              title: "Enterprise",
              price: "Custom",
              description: "For national platforms requiring custom SLAs and integrations.",
              features: ["Custom integrations", "Dedicated onboarding", "SLA support", "White label"]
            }
          ].map((plan) => (
            <div key={plan.title} className="glass rounded-3xl p-5">
              <h3 className="text-xl font-black">{plan.title}</h3>
              <div className="mt-4 text-3xl font-black text-gold">{plan.price}</div>
              <p className="mt-3 text-champagne/70">{plan.description}</p>
              <ul className="mt-5 space-y-2 text-sm text-champagne/75">
                {plan.features.map((feature) => <li key={feature}>• {feature}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      <Section id="contact" title="Start your beauty marketplace journey">
        <div className="grid gap-8 lg:grid-cols-[1.1fr_.9fr]">
          <div className="glass rounded-3xl p-8">
            <h3 className="text-xl font-black">Book a demo</h3>
            <p className="mt-3 text-champagne/70">Speak with our team, explore integrations, and find the right plan for your salon, studio, or spa marketplace.</p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {[
                { label: "Email", value: "hello@salonsphere.pro" },
                { label: "Phone", value: "+1 (555) 0198 345" }
              ].map((item) => (
                <div key={item.label} className="rounded-3xl border border-white/10 bg-black/20 p-5">
                  <p className="text-sm uppercase tracking-[0.2em] text-champagne/50">{item.label}</p>
                  <p className="mt-2 text-lg font-semibold text-white">{item.value}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="glass rounded-3xl p-8">
            <h3 className="text-xl font-black">Request a consultation</h3>
            <form className="mt-6 space-y-4">
              <input className="w-full rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm text-white outline-none" placeholder="Name" />
              <input className="w-full rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm text-white outline-none" placeholder="Business email" />
              <textarea className="w-full rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm text-white outline-none" rows={4} placeholder="Tell us about your business" />
              <button className="w-full rounded-full bg-gold px-4 py-3 font-bold text-ink transition hover:bg-gold/90">Request demo</button>
            </form>
          </div>
        </div>
      </Section>

      <footer className="border-t border-white/10 bg-ink/70 py-8 text-sm text-champagne/60">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 sm:px-6 lg:px-8 lg:flex-row lg:items-center lg:justify-between">
          <span>SalonSphere Pro — built for salons, spas, and wellness marketplaces.</span>
          <span>© 2026 SalonSphere. All rights reserved.</span>
        </div>
      </footer>
    </main>
  );
}

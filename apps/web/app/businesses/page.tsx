"use client";

import { Search, SlidersHorizontal } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { BusinessCard } from "@/components/BusinessCard";
import { fetchApi } from "@/lib/api";
import { defaultBusinesses } from "@/lib/defaultBusinesses";
import type { Business } from "@/types";

export default function BusinessesPage() {
  const [businesses, setBusinesses] = useState<Business[]>(defaultBusinesses);
  const [isOffline, setIsOffline] = useState(false);
  const [search, setSearch] = useState("");
  const [city, setCity] = useState("All");
  const [type, setType] = useState("All");

  useEffect(() => {
    async function loadBusinesses() {
      try {
        const response = await fetchApi<{ businesses: Business[] }>("/businesses");
        setBusinesses(response.businesses);
      } catch (error) {
        console.warn("API unavailable, using fallback businesses", error);
        setIsOffline(true);
      }
    }

    loadBusinesses();
  }, []);

  const cities = useMemo(() => ["All", ...Array.from(new Set(businesses.map((business) => business.city)))], [businesses]);
  const types = useMemo(() => ["All", ...Array.from(new Set(businesses.map((business) => business.type)))], [businesses]);
  const filteredBusinesses = useMemo(() => {
    const normalized = search.trim().toLowerCase();

    return businesses.filter((business) => {
      const matchesSearch = normalized
        ? [business.name, business.city, business.type, business.description, ...business.services.map((service) => service.name)]
            .filter(Boolean)
            .join(" ")
            .toLowerCase()
            .includes(normalized)
        : true;
      const matchesCity = city === "All" || business.city === city;
      const matchesType = type === "All" || business.type === type;

      return matchesSearch && matchesCity && matchesType;
    });
  }, [businesses, city, search, type]);

  return (
    <main className="min-h-screen bg-ink px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-champagne/50">Marketplace</p>
            <h1 className="mt-3 text-4xl font-black text-white">Discover premium salons and spas</h1>
            <p className="mt-3 max-w-2xl text-champagne/70">Search by service, city, or venue type and move straight into availability.</p>
          </div>
          <div className="rounded-full bg-white/10 px-4 py-2 text-sm text-champagne/75">{filteredBusinesses.length} results</div>
        </div>
        {isOffline ? (
          <div className="mb-6 rounded-2xl border border-rose/30 bg-rose/10 px-5 py-4 text-sm text-rose-100" role="status">
            API unavailable — showing local fallback marketplace data.
          </div>
        ) : null}
        <section className="mb-8 grid gap-3 rounded-2xl border border-white/10 bg-black/20 p-4 md:grid-cols-[1fr_auto_auto]">
          <label className="relative block">
            <span className="sr-only">Search businesses and services</span>
            <Search className="absolute left-3 top-3.5 text-gold" size={18} aria-hidden />
            <input
              className="h-12 w-full rounded-xl border border-white/15 bg-black/35 pl-10 pr-3 text-white outline-none transition placeholder:text-champagne/35 focus:border-gold"
              placeholder="Search hair, massage, facial..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
          <label className="relative block">
            <span className="sr-only">Filter by city</span>
            <SlidersHorizontal className="absolute left-3 top-3.5 text-teal" size={18} aria-hidden />
            <select
              className="h-12 min-w-40 cursor-pointer rounded-xl border border-white/15 bg-black/35 pl-10 pr-8 text-white outline-none transition focus:border-gold"
              value={city}
              onChange={(event) => setCity(event.target.value)}
            >
              {cities.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="sr-only">Filter by type</span>
            <select
              className="h-12 min-w-44 cursor-pointer rounded-xl border border-white/15 bg-black/35 px-3 text-white outline-none transition focus:border-gold"
              value={type}
              onChange={(event) => setType(event.target.value)}
            >
              {types.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
        </section>
        <div className="grid gap-5 lg:grid-cols-3">
          {filteredBusinesses.map((business) => <BusinessCard key={business.id} business={business} />)}
        </div>
      </div>
    </main>
  );
}

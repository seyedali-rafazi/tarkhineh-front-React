"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import toast from "react-hot-toast";
import "leaflet/dist/leaflet.css";
import {
  ALL_PRESET_LOCATIONS,
  DEFAULT_LOCATION,
  IRAN_CITIES,
  findNearestLocation,
  normalizePersianText,
  type SearchLocationOption,
} from "../../data/searchConfig";

interface LocationPickerModalProps {
  open: boolean;
  onClose: () => void;
  initialLat?: number;
  initialLon?: number;
  initialLabel?: string;
  onConfirm: (selected: SearchLocationOption) => void;
}

interface NominatimSearchResult {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
}

function toPersianDigits(num: number | string): string {
  return String(num).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
}

function PinFilledIcon({ className = "w-8 h-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2.25c-4.14 0-7.5 3.31-7.5 7.4 0 5.38 6.46 11.46 6.74 11.72a1.1 1.1 0 0 0 1.52 0c.28-.26 6.74-6.34 6.74-11.72 0-4.09-3.36-7.4-7.5-7.4Zm0 10.1a2.7 2.7 0 1 1 0-5.4 2.7 2.7 0 0 1 0 5.4Z" />
    </svg>
  );
}

function TargetLocateIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="6.5" stroke="currentColor" strokeWidth="1.9" />
      <circle cx="12" cy="12" r="2.2" fill="currentColor" />
      <path
        d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  );
}

function buildCompactPersianAddress(raw: {
  display_name?: string;
  address?: {
    neighbourhood?: string;
    suburb?: string;
    city_district?: string;
    road?: string;
    state?: string;
    province?: string;
    city?: string;
    town?: string;
    county?: string;
    village?: string;
  };
}): { label: string; district: string; city: string } | null {
  const addr = raw.address;
  if (!addr) {
    if (!raw.display_name) return null;
    const parts = raw.display_name.split(/[،,]/).map((s) => s.trim()).filter(Boolean);
    const cityGuess = parts[1] || parts[0] || "ایران";
    return {
      label: parts.slice(0, 2).join("، ") || "موقعیت انتخابی",
      district: parts.slice(2, 4).join("، ") || cityGuess,
      city: cityGuess,
    };
  }

  const city =
    addr.city ||
    addr.town ||
    addr.village ||
    addr.county ||
    addr.state ||
    addr.province ||
    "ایران";
  const area = addr.neighbourhood || addr.suburb || addr.city_district || "";
  const road = addr.road || "";

  const label = area
    ? `${city}، ${area}`
    : road
      ? `${city}، ${road}`
      : city;

  const districtParts = [road, addr.city_district, addr.suburb, addr.state]
    .filter((p): p is string => Boolean(p && p !== area && p !== city))
    .slice(0, 2);

  return {
    label,
    district: districtParts.join("، ") || city,
    city,
  };
}

export default function LocationPickerModal({
  open,
  onClose,
  initialLat = DEFAULT_LOCATION.lat,
  initialLon = DEFAULT_LOCATION.lon,
  initialLabel,
  onConfirm,
}: LocationPickerModalProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<import("leaflet").Map | null>(null);
  const reverseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchAbortRef = useRef<AbortController | null>(null);

  const [coords, setCoords] = useState<{ lat: number; lon: number }>({
    lat: initialLat,
    lon: initialLon,
  });
  const [resolvedLabel, setResolvedLabel] = useState(
    initialLabel || findNearestLocation(initialLat, initialLon).label
  );
  const [resolvedDistrict, setResolvedDistrict] = useState(
    findNearestLocation(initialLat, initialLon).district
  );
  const [resolvedCity, setResolvedCity] = useState(
    findNearestLocation(initialLat, initialLon).city
  );
  const [isDragging, setIsDragging] = useState(false);
  const [isResolvingAddress, setIsResolvingAddress] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [searchResults, setSearchResults] = useState<NominatimSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [mapReady, setMapReady] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [tileError, setTileError] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const resolveAddress = useCallback(async (lat: number, lon: number) => {
    const nearest = findNearestLocation(lat, lon);
    setIsResolvingAddress(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=16&addressdetails=1&accept-language=fa`,
        {
          headers: { Accept: "application/json" },
          signal: AbortSignal.timeout(6000),
        }
      );
      if (!res.ok) throw new Error("reverse geocode failed");
      const data = (await res.json()) as {
        display_name?: string;
        address?: Record<string, string>;
      };
      const parsed = buildCompactPersianAddress(data);
      if (parsed) {
        setResolvedLabel(parsed.label);
        setResolvedDistrict(parsed.district);
        setResolvedCity(parsed.city);
        return;
      }
    } catch {
      // Graceful fallback to nearest Iranian city / district
    } finally {
      setIsResolvingAddress(false);
    }
    setResolvedLabel(nearest.label);
    setResolvedDistrict(nearest.district);
    setResolvedCity(nearest.city);
  }, []);

  const scheduleReverseGeocode = useCallback(
    (lat: number, lon: number) => {
      if (reverseTimerRef.current) clearTimeout(reverseTimerRef.current);
      const nearest = findNearestLocation(lat, lon);
      setResolvedLabel(nearest.label);
      setResolvedDistrict(nearest.district);
      setResolvedCity(nearest.city);
      reverseTimerRef.current = setTimeout(() => {
        resolveAddress(lat, lon);
      }, 450);
    },
    [resolveAddress]
  );

  // Lock body scroll and listen for Escape while modal is open
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  // Reset initial coordinates when modal opens
  useEffect(() => {
    if (!open) return;
    setCoords({ lat: initialLat, lon: initialLon });
    const nearest = findNearestLocation(initialLat, initialLon);
    setResolvedLabel(initialLabel || nearest.label);
    setResolvedDistrict(nearest.district);
    setResolvedCity(nearest.city);
    setSearchText("");
    setSearchResults([]);
    setTileError(false);
  }, [open, initialLat, initialLon, initialLabel]);

  // Initialize Leaflet map client-side once BOTH `open` AND `mounted` are true
  useEffect(() => {
    if (!open || !mounted) return;

    let cancelled = false;
    let initFrame = 0;
    setMapReady(false);

    initFrame = window.requestAnimationFrame(async () => {
      const container = mapContainerRef.current;
      if (!container || cancelled) return;

      const L = await import("leaflet");
      if (cancelled || !mapContainerRef.current) return;

      // Clean up any previous instance
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }

      const map = L.map(mapContainerRef.current, {
        center: [initialLat, initialLon],
        zoom: 13,
        zoomControl: false,
        attributionControl: false,
      });

      let switchedToFallback = false;
      let errorCount = 0;

      const primaryLayer = L.tileLayer(
        "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
          maxZoom: 19,
          minZoom: 5,
        }
      ).addTo(map);

      primaryLayer.on("tileerror", () => {
        errorCount++;
        if (!switchedToFallback && errorCount >= 3) {
          switchedToFallback = true;
          map.removeLayer(primaryLayer);
          const fallbackLayer = L.tileLayer(
            "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
            {
              subdomains: "abcd",
              maxZoom: 19,
              minZoom: 5,
            }
          ).addTo(map);
          fallbackLayer.on("tileerror", () => {
            setTileError(true);
          });
        }
      });

      L.control.zoom({ position: "bottomleft" }).addTo(map);

      map.on("movestart", () => {
        setIsDragging(true);
      });

      map.on("move", () => {
        const c = map.getCenter();
        setCoords({ lat: c.lat, lon: c.lng });
      });

      map.on("moveend", () => {
        setIsDragging(false);
        const c = map.getCenter();
        setCoords({ lat: c.lat, lon: c.lng });
        scheduleReverseGeocode(c.lat, c.lng);
      });

      map.on("click", (e: import("leaflet").LeafletMouseEvent) => {
        map.flyTo(e.latlng, Math.max(map.getZoom(), 13), {
          duration: 0.45,
        });
      });

      mapInstanceRef.current = map;
      setMapReady(true);

      // Ensure tiles render properly after modal animation
      setTimeout(() => {
        if (!cancelled) map.invalidateSize();
      }, 150);
      setTimeout(() => {
        if (!cancelled) map.invalidateSize();
      }, 450);
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(initFrame);
      if (reverseTimerRef.current) clearTimeout(reverseTimerRef.current);
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
      setMapReady(false);
    };
  }, [open, mounted, initialLat, initialLon, scheduleReverseGeocode]);

  // Search places across ALL of Iran (local city/district presets + Nominatim)
  const localAreaMatches = searchText.trim()
    ? ALL_PRESET_LOCATIONS.filter((loc) =>
        normalizePersianText(`${loc.label} ${loc.city} ${loc.district}`).includes(
          normalizePersianText(searchText)
        )
      ).slice(0, 6)
    : [];

  useEffect(() => {
    const q = searchText.trim();
    if (!open || q.length < 2) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    const timer = setTimeout(async () => {
      if (searchAbortRef.current) searchAbortRef.current.abort();
      const ctrl = new AbortController();
      searchAbortRef.current = ctrl;
      setIsSearching(true);
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
            q
          )}&countrycodes=ir&limit=6&accept-language=fa`,
          { signal: ctrl.signal }
        );
        if (!res.ok) throw new Error("search failed");
        const data = (await res.json()) as NominatimSearchResult[];
        setSearchResults(Array.isArray(data) ? data : []);
      } catch {
        if (!ctrl.signal.aborted) setSearchResults([]);
      } finally {
        if (!ctrl.signal.aborted) setIsSearching(false);
      }
    }, 450);

    return () => clearTimeout(timer);
  }, [searchText, open]);

  const flyToLocation = (
    lat: number,
    lon: number,
    label?: string,
    district?: string,
    city?: string
  ) => {
    setCoords({ lat, lon });
    if (label) setResolvedLabel(label);
    if (district) setResolvedDistrict(district);
    if (city) setResolvedCity(city);
    setSearchResults([]);
    const map = mapInstanceRef.current;
    if (map) {
      map.flyTo([lat, lon], 13, { duration: 0.6 });
    }
  };

  const handleLocateMe = () => {
    if (typeof window === "undefined" || !navigator.geolocation) {
      toast.error("مرورگر شما از موقعیت‌یابی پشتیبانی نمی‌کند");
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsLocating(false);
        flyToLocation(pos.coords.latitude, pos.coords.longitude, "موقعیت فعلی شما");
        resolveAddress(pos.coords.latitude, pos.coords.longitude);
        toast.success("موقعیت فعلی شما روی نقشه پیدا شد");
      },
      () => {
        setIsLocating(false);
        toast.error("دسترسی به موقعیت مکانی داده نشد");
      },
      { timeout: 8000 }
    );
  };

  const handleConfirm = () => {
    onConfirm({
      id: "custom",
      label: resolvedLabel || "موقعیت انتخابی روی نقشه",
      city: resolvedCity || "ایران",
      district: resolvedDistrict || "مختصات انتخابی شما",
      lat: Number(coords.lat.toFixed(5)),
      lon: Number(coords.lon.toFixed(5)),
    });
    onClose();
  };

  if (!open || !mounted) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="map-picker-modal-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#0F1E14]/55 backdrop-blur-[3px] animate-fade-in"
        onClick={onClose}
      />

      {/* Modal Card */}
      <div className="relative z-10 w-full max-w-[760px] max-h-[calc(100dvh-28px)] sm:max-h-[calc(100dvh-44px)] rounded-[28px] bg-[#FAF9F4] border border-white shadow-[0_30px_70px_-20px_rgba(10,32,18,0.5)] overflow-hidden flex flex-col animate-fade-in-up">
        {/* Header */}
        <div className="shrink-0 px-5 sm:px-6 pt-4 sm:pt-5 pb-3.5 border-b border-[#EAECE4] flex items-start justify-between gap-3 bg-[#FAF9F4]">
          <div>
            <h2
              id="map-picker-modal-title"
              className="text-base sm:text-lg font-extrabold text-[#1E2520] flex items-center gap-2"
            >
              <span className="w-8 h-8 rounded-full bg-[#E7F2EA] text-[#1B5733] flex items-center justify-center shrink-0">
                <PinFilledIcon className="w-4 h-4" />
              </span>
              <span>انتخاب موقعیت روی نقشه</span>
            </h2>
            <p className="text-[12px] text-[#6B746E] mt-1 pr-10">
              نام هر شهر یا محله در ایران را جستجو کنید یا نقشه را جابه‌جا کنید و روی نقطه دلخواه کلیک کنید.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن نقشه"
            className="w-9 h-9 rounded-full bg-[#EFEFE8] hover:bg-[#E3E6DC] text-[#2B332E] flex items-center justify-center text-xl leading-none shrink-0 transition-colors"
          >
            ×
          </button>
        </div>

        {/* Search Input + Quick Tehran District Chips */}
        <div className="shrink-0 px-4 sm:px-6 py-3 bg-[#F6F7F1] border-b border-[#EAECE4] flex flex-col gap-2.5">
          <div className="relative">
            <div className="flex items-center gap-2 rounded-2xl bg-white border border-[#E2E6DC] focus-within:border-[#1B5733] px-3.5 py-2 shadow-sm transition-colors">
              <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4 text-[#6B746E] shrink-0">
                <circle cx="11" cy="11" r="6.8" stroke="currentColor" strokeWidth="2" />
                <path d="m20 20-4.1-4.1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="جستجوی شهر، محله یا خیابان در سراسر ایران (مشهد، اصفهان، شیراز، رشت...)"
                className="w-full bg-transparent text-[13px] font-medium text-[#1E2520] placeholder:text-[#8E9690] focus:outline-none select-text"
              />
              {isSearching && (
                <span className="w-4 h-4 rounded-full border-2 border-[#1B5733] border-t-transparent animate-spin shrink-0" />
              )}
              {searchText && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchText("");
                    setSearchResults([]);
                  }}
                  className="text-xs text-[#6B746E] hover:text-[#1E2520] px-1"
                >
                  ×
                </button>
              )}
            </div>

            {/* Search Results Dropdown */}
            {searchText.trim().length > 0 &&
              (localAreaMatches.length > 0 || searchResults.length > 0) && (
                <div className="absolute top-[calc(100%+6px)] right-0 left-0 z-[500] rounded-2xl bg-white border border-[#E2E6DC] shadow-[0_18px_40px_-14px_rgba(16,42,26,0.28)] p-1.5 max-h-[210px] overflow-y-auto no-scrollbar">
                  {localAreaMatches.map((loc) => (
                    <button
                      key={loc.id}
                      type="button"
                      onClick={() => {
                        flyToLocation(loc.lat, loc.lon, loc.label, loc.district, loc.city);
                        setSearchText("");
                      }}
                      className="w-full text-right rounded-xl px-3 py-2 hover:bg-[#EDF5EF] transition-colors"
                    >
                      <div className="text-[12.5px] font-bold text-[#1B5733]">{loc.label}</div>
                      <div className="text-[11px] text-[#747E78]">{loc.district}</div>
                    </button>
                  ))}
                  {searchResults.map((res) => (
                    <button
                      key={res.place_id}
                      type="button"
                      onClick={() => {
                        const lat = Number(res.lat);
                        const lon = Number(res.lon);
                        const parts = res.display_name
                          .split(/[،,]/)
                          .map((s) => s.trim())
                          .filter(Boolean);
                        flyToLocation(
                          lat,
                          lon,
                          parts.slice(0, 2).join("، ") || "موقعیت انتخابی",
                          parts.slice(2, 4).join("، ") || "ایران",
                          parts[1] || parts[0] || "ایران"
                        );
                        setSearchText("");
                      }}
                      className="w-full text-right rounded-xl px-3 py-2 hover:bg-[#F4F6F1] transition-colors border-t border-[#F3F4EE] first:border-t-0"
                    >
                      <div className="text-[12px] font-semibold text-[#232A25] line-clamp-1">
                        {res.display_name}
                      </div>
                    </button>
                  ))}
                </div>
              )}
          </div>

          {/* Quick Iranian Cities Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {IRAN_CITIES.map((loc) => (
              <button
                key={loc.id}
                type="button"
                onClick={() => flyToLocation(loc.lat, loc.lon, loc.label, loc.district, loc.city)}
                className="rounded-full bg-white hover:bg-[#1B5733] text-[#2B342E] hover:text-white border border-[#E3E6DC] hover:border-[#1B5733] px-3 py-1 text-[11.5px] font-bold whitespace-nowrap transition-colors shrink-0"
              >
                {loc.label}
              </button>
            ))}
          </div>
        </div>

        {/* Map Canvas */}
        <div className="relative w-full h-[300px] sm:h-[360px] max-h-[48dvh] shrink-0 bg-[#E8ECE5] overflow-hidden">
          <div ref={mapContainerRef} className="w-full h-full z-0" />

          {tileError && (
            <div className="absolute top-3 right-3 z-[430] rounded-xl bg-white/95 border border-[#F1D4A7] px-3 py-1.5 text-[11px] font-semibold text-[#8A5A11] shadow-sm">
              بارگذاری تصویر نقشه کند است — همچنان می‌توانید شهر را از بالا انتخاب کنید.
            </div>
          )}

          {!mapReady && (
            <div className="absolute inset-0 z-10 bg-[#EEF1EA] flex flex-col items-center justify-center gap-2 text-[#1B5733]">
              <span className="w-7 h-7 rounded-full border-2 border-[#1B5733] border-t-transparent animate-spin" />
              <span className="text-[12.5px] font-bold">در حال بارگذاری نقشه...</span>
            </div>
          )}

          {/* Fixed Center Pin */}
          <div className="pointer-events-none absolute inset-0 z-[400] flex items-center justify-center">
            <div className="relative flex flex-col items-center -mt-9">
              <div
                className={`transition-transform duration-150 ${
                  isDragging ? "-translate-y-2.5 scale-110" : "translate-y-0 scale-100"
                }`}
              >
                <PinFilledIcon className="w-11 h-11 text-[#1B6639] drop-shadow-[0_6px_12px_rgba(12,48,26,0.45)]" />
              </div>
              <span
                className={`block rounded-full bg-[#0F2B1A]/35 transition-all duration-150 ${
                  isDragging ? "w-5 h-1.5 opacity-60 blur-[1px]" : "w-3.5 h-1 opacity-80"
                }`}
              />
            </div>
          </div>

          {/* Floating Locate Me Button */}
          <button
            type="button"
            onClick={handleLocateMe}
            disabled={isLocating}
            title="رفتن به موقعیت فعلی من"
            aria-label="رفتن به موقعیت فعلی من"
            className="absolute bottom-4 right-4 z-[420] h-11 px-3.5 rounded-2xl bg-white hover:bg-[#F3F8F4] text-[#1B5733] border border-[#DCE5DD] shadow-[0_10px_24px_-6px_rgba(14,42,24,0.3)] flex items-center gap-2 text-[12px] font-bold transition-all active:scale-95 disabled:opacity-70"
          >
            <TargetLocateIcon
              className={`w-[18px] h-[18px] ${isLocating ? "animate-spin" : ""}`}
            />
            <span className="hidden sm:inline">
              {isLocating ? "در حال یافتن..." : "موقعیت فعلی من"}
            </span>
          </button>

          {/* Attribution micro badge */}
          <span className="pointer-events-none absolute top-2.5 left-2.5 z-[410] rounded-full bg-white/85 backdrop-blur-sm px-2.5 py-0.5 text-[10px] text-[#5B645E]">
            © OpenStreetMap
          </span>
        </div>

        {/* Footer Confirm Bar */}
        <div className="shrink-0 px-5 sm:px-6 py-4 bg-[#FAF9F4] border-t border-[#EAECE4] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="text-[13.5px] sm:text-[14.5px] font-extrabold text-[#1E2520] truncate">
                {resolvedLabel}
              </span>
              {isResolvingAddress && (
                <span className="w-3.5 h-3.5 rounded-full border-2 border-[#1B5733] border-t-transparent animate-spin shrink-0" />
              )}
            </div>
            <div className="mt-0.5 text-[11.5px] text-[#6E7771] flex items-center gap-2 flex-wrap">
              <span className="truncate">{resolvedDistrict}</span>
              <span className="text-[#CBD0C8]">•</span>
              <span dir="ltr" className="text-[10.5px] text-[#838C86]">
                {toPersianDigits(coords.lat.toFixed(4))}, {toPersianDigits(coords.lon.toFixed(4))}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full bg-[#EFEFE8] hover:bg-[#E3E6DC] text-[#2F3832] px-5 py-2.5 text-[13px] font-bold transition-colors"
            >
              انصراف
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              className="flex-1 sm:flex-none rounded-full bg-gradient-to-br from-[#23693E] to-[#154A2B] hover:from-[#1E5C36] hover:to-[#113D23] text-white px-7 py-2.5 text-[13px] font-bold shadow-[0_10px_24px_-8px_rgba(24,88,49,0.65)] transition-all active:scale-[0.98]"
            >
              تایید این موقعیت
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

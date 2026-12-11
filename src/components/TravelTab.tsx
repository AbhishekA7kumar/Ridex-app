import { useState } from 'react';
import { ArrowRight, Clock, MapPin, Plane, Sparkles } from 'lucide-react';
import { POPULAR_PLACES, VEHICLE_ASSETS } from '../data/presets';
import type { TranslationDict } from '../i18n/translations';
import type { PlaceStop } from '../types/ride';

interface TravelTabProps {
  t: TranslationDict;
  pickup: PlaceStop;
  onBookTravel: (params: {
    packageTitle: string;
    drop: PlaceStop;
    distanceKm: number;
    durationMin: number;
    totalFare: number;
  }) => void;
}

const RENTAL_PACKAGES = [
  { id: 'pkg_2h', label: '2 Hr · 20 km', hours: 2, km: 20, fare: 249, desc: 'Quick errands & multiple stops' },
  { id: 'pkg_4h', label: '4 Hr · 40 km', hours: 4, km: 40, fare: 449, desc: 'Half-day city Auto at your call' },
  { id: 'pkg_6h', label: '6 Hr · 60 km', hours: 6, km: 60, fare: 629, desc: 'Meetings & shopping tour' },
];

export function TravelTab({ t, pickup, onBookTravel }: TravelTabProps) {
  const [selectedPkgId, setSelectedPkgId] = useState(RENTAL_PACKAGES[0].id);

  const selectedPkg =
    RENTAL_PACKAGES.find((p) => p.id === selectedPkgId) || RENTAL_PACKAGES[0];

  const airportPlace =
    POPULAR_PLACES.find((p) => p.label.includes('Airport')) || POPULAR_PLACES[5];
  const railwayPlace =
    POPULAR_PLACES.find((p) => p.label.includes('Railway')) || POPULAR_PLACES[2];

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto clean-scroll p-4 space-y-5">
        <div className="p-4 rounded-3xl bg-slate-900 text-white flex items-center gap-3.5">
          <div className="w-16 h-16 rounded-2xl bg-white overflow-hidden shrink-0">
            <img
              src={VEHICLE_ASSETS.travel}
              alt="Travel & Rentals"
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain p-1"
            />
          </div>
          <div>
            <h2 className="text-base font-bold">rydex Travel & Rentals</h2>
            <p className="text-xs text-slate-300 mt-0.5">
              Hourly Auto rentals, Airport transfers & Railway express drops.
            </p>
          </div>
        </div>

        {/* Hourly Rentals */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
            <Clock className="w-4 h-4 text-yellow-600" />
            Hourly Auto Packages
          </div>
          {RENTAL_PACKAGES.map((pkg) => {
            const active = pkg.id === selectedPkgId;
            return (
              <button
                key={pkg.id}
                type="button"
                onClick={() => setSelectedPkgId(pkg.id)}
                className={`w-full p-3.5 rounded-2xl border text-left flex items-center justify-between gap-3 transition-all ${
                  active
                    ? 'bg-yellow-50/70 border-slate-900 ring-2 ring-yellow-400'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div>
                  <div className="text-sm font-bold text-slate-900">
                    {pkg.label}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">{pkg.desc}</div>
                </div>
                <div className="text-base font-bold font-mono text-slate-950 tabular-nums">
                  ₹{pkg.fare}
                </div>
              </button>
            );
          })}
        </div>

        {/* Quick Airport & Station Express */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
            <Plane className="w-4 h-4 text-slate-700" />
            Express Transfers from {pickup.label}
          </div>
          <div className="grid grid-cols-1 gap-2.5">
            <button
              type="button"
              onClick={() =>
                onBookTravel({
                  packageTitle: 'Airport Express Auto',
                  drop: airportPlace,
                  distanceKm: 34,
                  durationMin: 55,
                  totalFare: 445,
                })
              }
              className="p-3.5 rounded-2xl bg-white border border-slate-200 hover:border-slate-900 flex items-center justify-between text-left"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-yellow-400/20 text-slate-900 flex items-center justify-center shrink-0">
                  <Plane className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-slate-900 truncate">
                    Airport Terminal 1 Express
                  </div>
                  <div className="text-xs text-slate-500">
                    34 km · Guaranteed pickup
                  </div>
                </div>
              </div>
              <div className="text-sm font-bold font-mono text-slate-900 shrink-0 tabular-nums">
                ₹445
              </div>
            </button>

            <button
              type="button"
              onClick={() =>
                onBookTravel({
                  packageTitle: 'Railway Express Bike',
                  drop: railwayPlace,
                  distanceKm: 8.5,
                  durationMin: 22,
                  totalFare: 79,
                })
              }
              className="p-3.5 rounded-2xl bg-white border border-slate-200 hover:border-slate-900 flex items-center justify-between text-left"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-900 flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-slate-900 truncate">
                    Majestic Railway Station
                  </div>
                  <div className="text-xs text-slate-500">
                    8.5 km · Beat station traffic
                  </div>
                </div>
              </div>
              <div className="text-sm font-bold font-mono text-slate-900 shrink-0 tabular-nums">
                ₹79
              </div>
            </button>
          </div>
        </div>
      </div>

      <div className="p-4 border-t border-slate-200 bg-white">
        <button
          type="button"
          onClick={() =>
            onBookTravel({
              packageTitle: `Rental ${selectedPkg.label}`,
              drop: {
                label: `${selectedPkg.label} Round Trip`,
                address: pickup.address,
                lat: pickup.lat + 0.015,
                lng: pickup.lng + 0.015,
              },
              distanceKm: selectedPkg.km,
              durationMin: selectedPkg.hours * 60,
              totalFare: selectedPkg.fare,
            })
          }
          className="w-full min-h-[48px] px-5 rounded-2xl bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-bold text-sm flex items-center justify-between"
        >
          <span className="flex items-center gap-1.5">
            <Sparkles className="w-4 h-4" />
            {t.bookTravel}
          </span>
          <span className="font-mono tabular-nums flex items-center gap-1.5">
            ₹{selectedPkg.fare}
            <ArrowRight className="w-4 h-4" />
          </span>
        </button>
      </div>
    </div>
  );
}

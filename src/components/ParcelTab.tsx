import { useState } from 'react';
import { ArrowRight, Package, Phone, User } from 'lucide-react';
import { VEHICLE_ASSETS, haversineKm } from '../data/presets';
import type { TranslationDict } from '../i18n/translations';
import type { PlaceStop, RouteSummary } from '../types/ride';

interface ParcelTabProps {
  t: TranslationDict;
  pickup: PlaceStop;
  drop: PlaceStop | null;
  routeSummary: RouteSummary | null;
  onOpenSearch: (field: 'pickup' | 'drop') => void;
  onBookParcel: (params: {
    receiverName: string;
    receiverPhone: string;
    packageType: string;
    weightKg: string;
    totalFare: number;
    distanceKm: number;
    durationMin: number;
  }) => void;
}

export function ParcelTab({
  t,
  pickup,
  drop,
  routeSummary,
  onOpenSearch,
  onBookParcel,
}: ParcelTabProps) {
  const [receiverName, setReceiverName] = useState('Aarav Sharma');
  const [receiverPhone, setReceiverPhone] = useState('9876543210');
  const [packageType, setPackageType] = useState('Documents / Keys');
  const [weightKg, setWeightKg] = useState('Up to 2 kg');
  const [formError, setFormError] = useState('');

  const distanceKm = routeSummary
    ? Math.max(1, routeSummary.distanceMeters / 1000)
    : drop
    ? haversineKm(pickup, drop)
    : 4.0;
  const durationMin = routeSummary
    ? Math.max(8, routeSummary.durationMillis / 60000)
    : Math.round(distanceKm * 3.2);
  const weightExtra = weightKg === '2–5 kg' ? 15 : 0;
  const billedKm = Math.max(1, Number(distanceKm.toFixed(1)));
  const parcelFare = Math.max(15, Math.ceil(Number((billedKm * 11).toFixed(2))) + weightExtra);

  const handleSubmit = () => {
    if (!drop) {
      onOpenSearch('drop');
      return;
    }
    if (!receiverName.trim() || receiverPhone.trim().length < 8) {
      setFormError('Please enter receiver name and valid 10-digit phone number.');
      return;
    }
    setFormError('');
    onBookParcel({
      receiverName: receiverName.trim(),
      receiverPhone: receiverPhone.trim(),
      packageType,
      weightKg,
      totalFare: parcelFare,
      distanceKm,
      durationMin,
    });
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto clean-scroll p-4 space-y-4">
        <div className="p-4 rounded-3xl bg-yellow-50 border border-yellow-200 flex items-center gap-3">
          <div className="w-16 h-16 rounded-2xl bg-white border border-yellow-100 overflow-hidden shrink-0">
            <img
              src={VEHICLE_ASSETS.parcel}
              alt="Parcel Delivery"
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain p-1"
            />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              rydex Express Parcel
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Door-to-door Bike Courier across the city in minutes. Up to 5 kg.
            </p>
          </div>
        </div>

        {/* Pickup & Drop Selectors */}
        <div className="p-3.5 rounded-2xl bg-white border border-slate-200 space-y-2.5">
          <button
            type="button"
            onClick={() => onOpenSearch('pickup')}
            className="w-full flex items-center gap-2.5 text-left py-1.5"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
            <div className="min-w-0 flex-1">
              <div className="text-[11px] text-slate-500">Pickup From</div>
              <div className="text-sm font-semibold text-slate-900 truncate">
                {pickup.label}
              </div>
            </div>
          </button>
          <div className="h-px bg-slate-100" />
          <button
            type="button"
            onClick={() => onOpenSearch('drop')}
            className="w-full flex items-center gap-2.5 text-left py-1.5"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shrink-0" />
            <div className="min-w-0 flex-1">
              <div className="text-[11px] text-slate-500">Deliver To</div>
              <div className="text-sm font-semibold text-slate-900 truncate">
                {drop ? drop.label : 'Tap to choose drop address'}
              </div>
            </div>
          </button>
        </div>

        {/* Receiver Details */}
        <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-3">
          <div className="text-xs font-bold text-slate-700">
            Receiver Details
          </div>
          <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl border border-slate-200">
            <User className="w-4 h-4 text-slate-500 shrink-0" />
            <input
              type="text"
              value={receiverName}
              onChange={(e) => setReceiverName(e.target.value)}
              placeholder="Receiver name"
              className="w-full text-sm text-slate-900 focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl border border-slate-200">
            <Phone className="w-4 h-4 text-slate-500 shrink-0" />
            <input
              type="tel"
              value={receiverPhone}
              onChange={(e) => setReceiverPhone(e.target.value)}
              placeholder="Receiver phone number"
              className="w-full text-sm font-mono text-slate-900 focus:outline-none"
            />
          </div>
        </div>

        {/* Package Type & Weight */}
        <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-3">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
            <Package className="w-4 h-4" />
            Package Category
          </div>
          <div className="flex flex-wrap gap-2">
            {['Documents / Keys', 'Food / Tiffin', 'Clothes / Gifts', 'Electronics'].map(
              (cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setPackageType(cat)}
                  className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold border transition-colors ${
                    packageType === cat
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {cat}
                </button>
              )
            )}
          </div>

          <div className="text-xs font-bold text-slate-700 pt-1">
            Weight Bracket
          </div>
          <div className="grid grid-cols-2 gap-2">
            {['Up to 2 kg', '2–5 kg'].map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => setWeightKg(w)}
                className={`min-h-[42px] px-3 rounded-xl text-xs font-semibold border ${
                  weightKg === w
                    ? 'bg-yellow-400/30 border-slate-900 text-slate-950'
                    : 'bg-white border-slate-200 text-slate-700'
                }`}
              >
                {w}
              </button>
            ))}
          </div>
        </div>

        {formError && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
            {formError}
          </div>
        )}
      </div>

      <div className="p-4 border-t border-slate-200 bg-white">
        <button
          type="button"
          onClick={handleSubmit}
          className="w-full min-h-[48px] px-5 rounded-2xl bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-bold text-sm flex items-center justify-between"
        >
          <span>{drop ? t.bookParcel : 'Select Drop Address'}</span>
          <span className="font-mono tabular-nums flex items-center gap-1.5">
            {drop ? `₹${parcelFare}` : ''}
            <ArrowRight className="w-4 h-4" />
          </span>
        </button>
      </div>
    </div>
  );
}

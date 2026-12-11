import { useState } from 'react';
import { useMapsLibrary } from '@vis.gl/react-google-maps';
import {
  ArrowLeft,
  ArrowUpDown,
  Bookmark,
  Briefcase,
  Crosshair,
  Home,
  Loader2,
  MapPin,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { POPULAR_PLACES } from '../data/presets';
import { useAutocompleteSuggestions } from '../hooks/useAutocompleteSuggestions';
import type { PlaceStop, SavedPlace } from '../types/ride';

interface PlaceSearchModalProps {
  open: boolean;
  initialField: 'pickup' | 'drop';
  pickup: PlaceStop;
  drop: PlaceStop | null;
  savedPlaces: SavedPlace[];
  onClose: () => void;
  onSelectPickup: (stop: PlaceStop) => void;
  onSelectDrop: (stop: PlaceStop) => void;
  onSwapLocations: () => void;
  onRequestMapPick: (target: 'pickup' | 'drop') => void;
  onUseCurrentLocation: () => void;
  onAddSavedPlace: (place: Omit<SavedPlace, 'id' | 'userId'>) => Promise<void>;
  onRemoveSavedPlace: (id: string) => Promise<void>;
}

export function PlaceSearchModal({
  open,
  initialField,
  pickup,
  drop,
  savedPlaces,
  onClose,
  onSelectPickup,
  onSelectDrop,
  onSwapLocations,
  onRequestMapPick,
  onUseCurrentLocation,
  onAddSavedPlace,
  onRemoveSavedPlace,
}: PlaceSearchModalProps) {
  const placesLib = useMapsLibrary('places');
  const [activeField, setActiveField] = useState<'pickup' | 'drop'>(initialField);
  const [pickupQuery, setPickupQuery] = useState(pickup.label);
  const [dropQuery, setDropQuery] = useState(drop?.label ?? '');
  const [savingPlaceForm, setSavingPlaceForm] = useState(false);
  const [newPlaceLabel, setNewPlaceLabel] = useState('');
  const [newPlaceType, setNewPlaceType] = useState<'home' | 'work' | 'pin'>('pin');
  const [fetchingDetails, setFetchingDetails] = useState(false);

  const activeInput = activeField === 'pickup' ? pickupQuery : dropQuery;
  const { suggestions, isLoading, error, retry, resetSession } =
    useAutocompleteSuggestions(activeInput, {
      includedRegionCodes: ['IN'],
    });

  if (!open) return null;

  const applyStop = (stop: PlaceStop) => {
    if (activeField === 'pickup') {
      onSelectPickup(stop);
      setPickupQuery(stop.label);
      if (!drop) {
        setActiveField('drop');
      } else {
        onClose();
      }
    } else {
      onSelectDrop(stop);
      setDropQuery(stop.label);
      onClose();
    }
  };

  const handlePredictionSelect = async (
    suggestion: google.maps.places.AutocompleteSuggestion
  ) => {
    if (!placesLib || !suggestion.placePrediction) return;
    setFetchingDetails(true);
    try {
      const place = suggestion.placePrediction.toPlace();
      await place.fetchFields({
        fields: ['displayName', 'formattedAddress', 'location'],
      });
      const loc = place.location;
      if (loc) {
        const lat = typeof loc.lat === 'function' ? loc.lat() : Number(loc.lat);
        const lng = typeof loc.lng === 'function' ? loc.lng() : Number(loc.lng);
        const label =
          place.displayName || suggestion.placePrediction.text.text.split(',')[0];
        const address =
          place.formattedAddress || suggestion.placePrediction.text.text;
        resetSession();
        applyStop({
          label,
          address,
          lat,
          lng,
          placeId: place.id,
        });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
        window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
      }
    } finally {
      setFetchingDetails(false);
    }
  };

  const handleSaveCurrentStop = async () => {
    const target = activeField === 'pickup' ? pickup : drop ?? pickup;
    const cleanLabel = newPlaceLabel.trim() || target.label;
    await onAddSavedPlace({
      label: cleanLabel,
      address: target.address,
      lat: target.lat,
      lng: target.lng,
      iconType: newPlaceType,
    });
    setNewPlaceLabel('');
    setSavingPlaceForm(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/45 backdrop-blur-sm flex items-end lg:items-center justify-center p-0 lg:p-6">
      <div className="bg-white w-full lg:max-w-xl h-[92vh] lg:h-[82vh] rounded-t-3xl lg:rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-slate-200">
        {/* Header */}
        <div className="px-4 py-3.5 border-b border-slate-100 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              aria-label="Back"
              className="min-h-[44px] min-w-[44px] rounded-xl hover:bg-slate-100 flex items-center justify-center text-slate-800"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h2 className="text-base font-bold text-slate-900">
              Set Pickup & Drop
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              onRequestMapPick(activeField);
              onClose();
            }}
            className="min-h-[40px] px-3 rounded-xl bg-yellow-400/20 border border-yellow-400 text-slate-900 text-xs font-semibold flex items-center gap-1.5 hover:bg-yellow-400/35 whitespace-nowrap shrink-0"
          >
            <MapPin className="w-3.5 h-3.5" />
            Choose on Map
          </button>
        </div>

        {/* Inputs Card */}
        <div className="p-4 bg-slate-50 border-b border-slate-200/80">
          <div className="flex items-center gap-2">
            <div className="flex-1 space-y-2.5">
              {/* Pickup Input */}
              <div
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-2xl bg-white border transition-colors ${
                  activeField === 'pickup'
                    ? 'border-slate-900 ring-2 ring-yellow-400/40'
                    : 'border-slate-200'
                }`}
              >
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
                <input
                  type="text"
                  value={pickupQuery}
                  onFocus={() => setActiveField('pickup')}
                  onChange={(e) => {
                    setActiveField('pickup');
                    setPickupQuery(e.target.value);
                  }}
                  placeholder="Enter pickup location"
                  className="w-full text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none bg-transparent"
                />
                {pickupQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setPickupQuery('');
                      setActiveField('pickup');
                    }}
                    aria-label="Clear pickup"
                    className="p-1 text-slate-400 hover:text-slate-700"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Drop Input */}
              <div
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-2xl bg-white border transition-colors ${
                  activeField === 'drop'
                    ? 'border-slate-900 ring-2 ring-yellow-400/40'
                    : 'border-slate-200'
                }`}
              >
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shrink-0" />
                <input
                  type="text"
                  value={dropQuery}
                  autoFocus={initialField === 'drop'}
                  onFocus={() => setActiveField('drop')}
                  onChange={(e) => {
                    setActiveField('drop');
                    setDropQuery(e.target.value);
                  }}
                  placeholder="Where do you want to go?"
                  className="w-full text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none bg-transparent"
                />
                {dropQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setDropQuery('');
                      setActiveField('drop');
                    }}
                    aria-label="Clear drop"
                    className="p-1 text-slate-400 hover:text-slate-700"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onSwapLocations();
                const prevP = pickupQuery;
                setPickupQuery(dropQuery || pickup.label);
                setDropQuery(prevP);
              }}
              aria-label="Swap pickup and drop"
              title="Swap Pickup and Drop"
              className="min-h-[44px] min-w-[44px] rounded-2xl bg-white border border-slate-200 hover:bg-slate-100 flex items-center justify-center text-slate-700 shrink-0"
            >
              <ArrowUpDown className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => {
                onUseCurrentLocation();
                onClose();
              }}
              className="min-h-[38px] px-3 rounded-xl bg-white border border-slate-200 hover:border-slate-400 text-xs font-semibold text-slate-800 flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Crosshair className="w-3.5 h-3.5 text-emerald-600" />
              Use Current GPS
            </button>
            <button
              type="button"
              onClick={() => setSavingPlaceForm((v) => !v)}
              className="min-h-[38px] px-3 rounded-xl bg-white border border-slate-200 hover:border-slate-400 text-xs font-semibold text-slate-800 flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5 text-slate-700" />
              Save Current Place
            </button>
          </div>

          {savingPlaceForm && (
            <div className="mt-3 p-3 rounded-2xl bg-white border border-slate-200 space-y-2.5">
              <div className="text-xs font-semibold text-slate-700">
                Save {activeField === 'pickup' ? pickup.label : drop?.label || pickup.label} as:
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={newPlaceLabel}
                  onChange={(e) => setNewPlaceLabel(e.target.value)}
                  placeholder="Label (e.g. Gym, College, Home)"
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-slate-900"
                />
                <select
                  value={newPlaceType}
                  onChange={(e) =>
                    setNewPlaceType(e.target.value as 'home' | 'work' | 'pin')
                  }
                  className="px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-medium bg-white"
                >
                  <option value="home">Home</option>
                  <option value="work">Work</option>
                  <option value="pin">Custom</option>
                </select>
                <button
                  type="button"
                  onClick={() => void handleSaveCurrentStop()}
                  className="min-h-[38px] px-4 rounded-xl bg-slate-900 text-white text-xs font-semibold whitespace-nowrap shrink-0"
                >
                  Save
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Scrollable Suggestions & Saved Places */}
        <div className="flex-1 overflow-y-auto clean-scroll p-4 space-y-5">
          {/* Live Places API Suggestions */}
          {(isLoading || fetchingDetails) && (
            <div className="flex items-center gap-2 text-xs text-slate-500 py-2">
              <Loader2 className="w-4 h-4 animate-spin text-slate-700" />
              <span>Searching Google Maps places...</span>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center justify-between gap-2">
              <span>Live address search unavailable. Pick a landmark below or retry.</span>
              <button
                type="button"
                onClick={retry}
                className="px-3 py-1.5 rounded-lg bg-amber-900 text-white font-semibold shrink-0"
              >
                Retry
              </button>
            </div>
          )}

          {suggestions.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold text-slate-500 mb-2">
                Search Results
              </h3>
              <div className="divide-y divide-slate-100">
                {suggestions.map((suggestion) => {
                  const pred = suggestion.placePrediction;
                  if (!pred) return null;
                  return (
                    <button
                      key={pred.placeId || pred.text.text}
                      type="button"
                      onClick={() => void handlePredictionSelect(suggestion)}
                      className="w-full min-h-[56px] py-2.5 px-2 flex items-start gap-3 text-left hover:bg-slate-50 rounded-xl transition-colors"
                    >
                      <div className="w-9 h-9 rounded-full bg-yellow-400/20 text-slate-900 flex items-center justify-center shrink-0 mt-0.5">
                        <Search className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-semibold text-slate-900 truncate">
                          {pred.mainText?.text || pred.text.text}
                        </div>
                        <div className="text-xs text-slate-500 truncate">
                          {pred.secondaryText?.text || pred.text.text}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Saved Places */}
          {savedPlaces.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold text-slate-500 mb-2">
                Saved Places
              </h3>
              <div className="divide-y divide-slate-100">
                {savedPlaces.map((sp) => (
                  <div
                    key={sp.id}
                    className="flex items-center justify-between gap-2 py-2"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        applyStop({
                          label: sp.label,
                          address: sp.address,
                          lat: sp.lat,
                          lng: sp.lng,
                        })
                      }
                      className="flex-1 min-h-[48px] flex items-center gap-3 text-left hover:bg-slate-50 rounded-xl px-2 py-1"
                    >
                      <div className="w-9 h-9 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                        {sp.iconType === 'home' ? (
                          <Home className="w-4 h-4" />
                        ) : sp.iconType === 'work' ? (
                          <Briefcase className="w-4 h-4" />
                        ) : (
                          <Bookmark className="w-4 h-4" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-slate-900 truncate">
                          {sp.label}
                        </div>
                        <div className="text-xs text-slate-500 truncate">
                          {sp.address}
                        </div>
                      </div>
                    </button>
                    {!sp.id.startsWith('saved_') && (
                      <button
                        type="button"
                        onClick={() => void onRemoveSavedPlace(sp.id)}
                        aria-label={`Delete ${sp.label}`}
                        className="min-h-[40px] min-w-[40px] flex items-center justify-center text-slate-400 hover:text-rose-600 rounded-xl"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Popular City Hubs */}
          <div>
            <h3 className="text-xs font-semibold text-slate-500 mb-2">
              Popular Hubs & Metro Stations
            </h3>
            <div className="divide-y divide-slate-100">
              {POPULAR_PLACES.filter((p) => {
                const q = activeInput.trim().toLowerCase();
                if (q.length < 2 || q === pickup.label.toLowerCase()) return true;
                return (
                  p.label.toLowerCase().includes(q) ||
                  p.address.toLowerCase().includes(q)
                );
              }).map((hub) => (
                <button
                  key={hub.label}
                  type="button"
                  onClick={() => applyStop(hub)}
                  className="w-full min-h-[56px] py-2.5 px-2 flex items-center gap-3 text-left hover:bg-slate-50 rounded-xl transition-colors"
                >
                  <div className="w-9 h-9 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-slate-900 truncate">
                      {hub.label}
                    </div>
                    <div className="text-xs text-slate-500 truncate">
                      {hub.address}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

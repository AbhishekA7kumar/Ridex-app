import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  ChevronRight,
  Clock,
  Info,
  LayoutGrid,
  MapPin,
  MessageSquare,
  Phone,
  Search,
  Share2,
  ShieldAlert,
  Star,
  Tag,
  Wallet,
  X,
} from 'lucide-react';
import {
  POPULAR_PLACES,
  PROMO_OFFERS,
  VEHICLE_ASSETS,
  calculateFareQuotes,
} from '../data/presets';
import type { TranslationDict } from '../i18n/translations';
import type {
  ActiveRide,
  AppTab,
  FareQuote,
  PaymentMethod,
  PlaceStop,
  PowerPassTier,
  RouteSummary,
  SavedPlace,
  ServiceType,
} from '../types/ride';

interface RideBookingPanelProps {
  t: TranslationDict;
  pickup: PlaceStop;
  drop: PlaceStop | null;
  routeSummary: RouteSummary | null;
  selectedService: ServiceType;
  paymentMethod: PaymentMethod;
  walletBalance: number;
  coins: number;
  powerPass: PowerPassTier;
  promoCode: string;
  savedPlaces: SavedPlace[];
  activeRide: ActiveRide | null;
  emergencyName: string;
  emergencyPhone: string;
  onOpenSearch: (field: 'pickup' | 'drop') => void;
  onSelectDropQuick: (stop: PlaceStop) => void;
  onClearDrop: () => void;
  onSelectService: (service: ServiceType) => void;
  onChangePayment: (method: PaymentMethod) => void;
  onChangePromo: (code: string) => void;
  onBookRide: (quote: FareQuote) => void;
  onCancelRide: (reason: string) => void;
  onVerifyOtpStart: () => void;
  onCompleteRide: () => void;
  onSubmitRating: (stars: number, tip: number) => void;
  onSwitchTab: (tab: AppTab) => void;
  onSwitchToCaptainMode: () => void;
  onNotifyToast: (msg: string) => void;
}

export function RideBookingPanel({
  t,
  pickup,
  drop,
  routeSummary,
  selectedService,
  paymentMethod,
  walletBalance,
  coins,
  powerPass,
  promoCode,
  savedPlaces,
  activeRide,
  emergencyName,
  emergencyPhone,
  onOpenSearch,
  onSelectDropQuick,
  onClearDrop,
  onSelectService,
  onChangePayment,
  onChangePromo,
  onBookRide,
  onCancelRide,
  onVerifyOtpStart,
  onCompleteRide,
  onSubmitRating,
  onSwitchTab,
  onSwitchToCaptainMode,
  onNotifyToast,
}: RideBookingPanelProps) {
  const [showAllServices, setShowAllServices] = useState(false);
  const [showPromoModal, setShowPromoModal] = useState(false);
  const [showFareDetails, setShowFareDetails] = useState(false);
  const [showSosModal, setShowSosModal] = useState(false);
  const [showContactModal, setShowContactModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [promoInput, setPromoInput] = useState(promoCode);
  const [chatMessages, setChatMessages] = useState<
    Array<{ from: 'user' | 'captain'; text: string }>
  >([
    { from: 'captain', text: 'On my way! Reaching your pickup shortly.' },
  ]);
  const [chatDraft, setChatDraft] = useState('');
  const [ratingStars, setRatingStars] = useState(5);
  const [selectedTip, setSelectedTip] = useState(0);

  const distanceKm = routeSummary
    ? Math.max(0.8, routeSummary.distanceMeters / 1000)
    : 3.5;
  const durationMin = routeSummary
    ? Math.max(4, routeSummary.durationMillis / 60000)
    : 12;

  const quotes = calculateFareQuotes(distanceKm, durationMin, promoCode, powerPass);
  const activeQuote =
    quotes.find((q) => q.serviceType === selectedService) || quotes[0];

  const handleSendChat = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    setChatMessages((prev) => [
      ...prev,
      { from: 'user', text: clean },
      { from: 'captain', text: 'Got it, see you at the pickup point!' },
    ]);
    setChatDraft('');
  };

  // ACTIVE RIDE TRACKING VIEW
  if (activeRide) {
    return (
      <div className="flex flex-col h-full">
        <div className="flex-1 overflow-y-auto clean-scroll p-4 space-y-4">
          {/* Status Banner */}
          <div className="p-4 rounded-2xl bg-slate-900 text-white">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-medium text-yellow-400">
                  {activeRide.serviceType === 'bike'
                    ? 'Bike Taxi'
                    : activeRide.serviceType === 'auto'
                    ? 'Auto'
                    : activeRide.serviceType === 'parcel'
                    ? 'Bike Parcel'
                    : activeRide.serviceType === 'travel'
                    ? 'Travel Package'
                    : 'E-Rickshaw'}
                </div>
                <h2 className="text-lg font-bold mt-0.5">
                  {activeRide.phase === 'searching_captain' && t.searchingCaptain}
                  {activeRide.phase === 'captain_assigned' && t.captainOnTheWay}
                  {activeRide.phase === 'captain_arrived' && t.captainArrived}
                  {activeRide.phase === 'ride_in_progress' && t.rideInProgress}
                  {activeRide.phase === 'completed' && t.rideCompleted}
                </h2>
              </div>
              <div className="text-right tabular-nums">
                <div className="text-lg font-bold font-mono text-yellow-400">
                  ₹{activeRide.totalFare}
                </div>
                <div className="text-[11px] text-slate-300 uppercase">
                  {activeRide.paymentMethod}
                </div>
              </div>
            </div>

            {activeRide.phase === 'ride_in_progress' && (
              <div className="mt-3">
                <div className="flex justify-between text-xs text-slate-300 mb-1.5 tabular-nums">
                  <span>Trip Progress</span>
                  <span>{Math.round(activeRide.progressRatio * 100)}%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-700 overflow-hidden">
                  <div
                    className="h-full bg-yellow-400 transition-all duration-300"
                    style={{ width: `${Math.round(activeRide.progressRatio * 100)}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {activeRide.phase === 'searching_captain' && (
            <div className="p-5 rounded-2xl bg-yellow-50 border border-yellow-200 text-center space-y-3">
              <div className="w-14 h-14 rounded-full bg-yellow-400/30 border-2 border-yellow-400 flex items-center justify-center mx-auto">
                <Search className="w-6 h-6 text-slate-900 animate-pulse" />
              </div>
              <p className="text-sm text-slate-700">
                Contacting nearby Captains around{' '}
                <span className="font-semibold text-slate-900">
                  {activeRide.pickup.label}
                </span>
              </p>
              <button
                type="button"
                onClick={() => setShowCancelModal(true)}
                className="min-h-[44px] px-5 rounded-xl bg-white border border-slate-300 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                {t.cancelRide}
              </button>
            </div>
          )}

          {activeRide.phase !== 'searching_captain' && activeRide.phase !== 'completed' && (
            <>
              {/* OTP Box */}
              {(activeRide.phase === 'captain_assigned' ||
                activeRide.phase === 'captain_arrived') && (
                <div className="p-4 rounded-2xl bg-yellow-400/15 border border-yellow-400 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-slate-700">
                      {t.shareOtpWithCaptain}
                    </div>
                    <div className="text-xs text-slate-600 mt-0.5">
                      Required before trip begins
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 font-mono text-xl font-bold text-slate-950 tabular-nums">
                    {activeRide.otp.split('').map((digit, i) => (
                      <span
                        key={i}
                        className="w-8 h-10 rounded-lg bg-yellow-400 border border-slate-900/20 flex items-center justify-center shadow-xs"
                      >
                        {digit}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Captain Card */}
              <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-2xl bg-slate-100 overflow-hidden shrink-0 border border-slate-200">
                      <img
                        src={
                          activeRide.serviceType === 'auto' ||
                          activeRide.serviceType === 'e_rickshaw'
                            ? VEHICLE_ASSETS.auto
                            : VEHICLE_ASSETS.bike
                        }
                        alt={activeRide.captain.vehicleModel}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-900 truncate">
                        {activeRide.captain.name}
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-slate-600 tabular-nums">
                        <Star className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500" />
                        <span>{activeRide.captain.rating}</span>
                        <span aria-hidden="true">·</span>
                        <span>{activeRide.captain.totalRides} rides</span>
                      </div>
                      <div className="text-xs text-slate-500 truncate mt-0.5">
                        {activeRide.captain.vehicleModel} ·{' '}
                        <span className="font-mono font-semibold text-slate-900">
                          {activeRide.captain.vehiclePlate}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Row: Call/Chat, Share, SOS */}
                <div className="grid grid-cols-3 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowContactModal(true)}
                    className="min-h-[44px] px-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs font-semibold flex items-center justify-center gap-1.5"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span className="truncate">{t.callCaptain}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const summary = `rydex Trip: ${activeRide.pickup.label} -> ${activeRide.drop.label}. Captain ${activeRide.captain.name} (${activeRide.captain.vehiclePlate}). OTP: ${activeRide.otp}`;
                      if (navigator.clipboard) {
                        void navigator.clipboard.writeText(summary);
                      }
                      onNotifyToast('Live trip details copied to share!');
                    }}
                    className="min-h-[44px] px-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs font-semibold flex items-center justify-center gap-1.5"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span className="truncate">{t.shareTrip}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowSosModal(true)}
                    className="min-h-[44px] px-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    <ShieldAlert className="w-3.5 h-3.5" />
                    <span>{t.sosSafety}</span>
                  </button>
                </div>
              </div>

              {/* Route Summary Card */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5 text-xs">
                <div className="flex items-start gap-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 mt-1 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-slate-500">Pickup</div>
                    <div className="font-semibold text-slate-900 truncate">
                      {activeRide.pickup.label}
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 mt-1 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-slate-500">Drop</div>
                    <div className="font-semibold text-slate-900 truncate">
                      {activeRide.drop.label}
                    </div>
                  </div>
                </div>
              </div>

              {/* Controls for simulation / Captain handoff */}
              <div className="space-y-2">
                {(activeRide.phase === 'captain_assigned' ||
                  activeRide.phase === 'captain_arrived') && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={onVerifyOtpStart}
                      className="min-h-[48px] px-4 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-slate-950 text-sm font-bold flex items-center justify-center gap-2 shadow-sm"
                    >
                      <Check className="w-4 h-4" />
                      {t.verifyOtpAndStart}
                    </button>
                    <button
                      type="button"
                      onClick={onSwitchToCaptainMode}
                      className="min-h-[48px] px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center justify-center gap-1.5"
                    >
                      Verify in Captain Mode
                    </button>
                  </div>
                )}

                {activeRide.phase === 'ride_in_progress' && (
                  <button
                    type="button"
                    onClick={onCompleteRide}
                    className="w-full min-h-[48px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold flex items-center justify-center gap-2"
                  >
                    <Check className="w-4 h-4" />
                    {t.completeRide}
                  </button>
                )}

                {activeRide.phase !== 'ride_in_progress' && (
                  <button
                    type="button"
                    onClick={() => setShowCancelModal(true)}
                    className="w-full min-h-[44px] rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold"
                  >
                    {t.cancelRide}
                  </button>
                )}
              </div>
            </>
          )}

          {/* RIDE COMPLETED & RATING RECEIPT */}
          {activeRide.phase === 'completed' && (
            <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-4">
              <div className="text-center space-y-1">
                <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                  <Check className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">
                  Paid ₹{activeRide.totalFare + selectedTip}
                </h3>
                <p className="text-xs text-slate-500 tabular-nums">
                  {activeRide.distanceKm.toFixed(1)} km · {Math.round(activeRide.durationMin)} min ·{' '}
                  {activeRide.paymentMethod.toUpperCase()}
                </p>
              </div>

              <div className="border-t border-slate-100 pt-4 text-center space-y-3">
                <div className="text-sm font-semibold text-slate-900">
                  Rate Captain {activeRide.captain.name}
                </div>
                <div className="flex items-center justify-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRatingStars(star)}
                      aria-label={`Rate ${star} stars`}
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl hover:bg-yellow-50"
                    >
                      <Star
                        className={`w-7 h-7 ${
                          star <= ratingStars
                            ? 'text-yellow-400 fill-yellow-400'
                            : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>

                <div>
                  <div className="text-xs text-slate-500 mb-2">
                    Add optional tip for Captain
                  </div>
                  <div className="flex items-center justify-center gap-2">
                    {[0, 10, 20, 30].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setSelectedTip(amt)}
                        className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold border transition-colors ${
                          selectedTip === amt
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {amt === 0 ? 'No tip' : `+₹${amt}`}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSubmitRating(ratingStars, selectedTip)}
                className="w-full min-h-[48px] rounded-xl bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-bold text-sm"
              >
                Done & Save Receipt
              </button>
            </div>
          )}
        </div>

        {/* Contact Captain Modal */}
        {showContactModal && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
            <div className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl p-5 space-y-4 shadow-2xl">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {activeRide.captain.name}
                  </h3>
                  <p className="text-xs text-slate-500 font-mono">
                    {activeRide.captain.phone}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowContactModal(false)}
                  aria-label="Close contact dialog"
                  className="min-h-[40px] min-w-[40px] rounded-xl hover:bg-slate-100 flex items-center justify-center"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <a
                href={`tel:${activeRide.captain.phone.replace(/\s+/g, '')}`}
                className="w-full min-h-[44px] rounded-xl bg-emerald-600 text-white text-sm font-semibold flex items-center justify-center gap-2"
              >
                <Phone className="w-4 h-4" />
                Dial Masked Captain Number
              </a>

              <div className="max-h-48 overflow-y-auto space-y-2 bg-slate-50 rounded-2xl p-3 border border-slate-100">
                {chatMessages.map((m, idx) => (
                  <div
                    key={idx}
                    className={`flex ${
                      m.from === 'user' ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    <div
                      className={`px-3 py-2 rounded-2xl text-xs max-w-[80%] ${
                        m.from === 'user'
                          ? 'bg-slate-900 text-white'
                          : 'bg-white border border-slate-200 text-slate-800'
                      }`}
                    >
                      {m.text}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-1.5">
                {["I'm at the gate", 'Coming in 2 mins', 'Please call me'].map(
                  (quick) => (
                    <button
                      key={quick}
                      type="button"
                      onClick={() => handleSendChat(quick)}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-medium text-slate-800"
                    >
                      {quick}
                    </button>
                  )
                )}
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={chatDraft}
                  onChange={(e) => setChatDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSendChat(chatDraft);
                  }}
                  placeholder="Message Captain..."
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-slate-900"
                />
                <button
                  type="button"
                  onClick={() => handleSendChat(chatDraft)}
                  className="min-h-[44px] px-4 rounded-xl bg-yellow-400 text-slate-950 font-bold text-xs flex items-center gap-1"
                >
                  <MessageSquare className="w-4 h-4" />
                  Send
                </button>
              </div>
            </div>
          </div>
        )}

        {/* SOS Modal */}
        {showSosModal && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
            <div className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl p-5 space-y-4 shadow-2xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-rose-600">
                  <AlertTriangle className="w-5 h-5" />
                  <h3 className="text-base font-bold">Emergency SOS</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowSosModal(false)}
                  className="min-h-[40px] min-w-[40px] rounded-xl hover:bg-slate-100 flex items-center justify-center"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-sm text-slate-600">
                Your live coordinates ({activeRide.captainLocation.lat.toFixed(4)},{' '}
                {activeRide.captainLocation.lng.toFixed(4)}) and vehicle plate{' '}
                <span className="font-mono font-bold text-slate-900">
                  {activeRide.captain.vehiclePlate}
                </span>{' '}
                are ready to share.
              </p>
              <div className="space-y-2">
                <a
                  href="tel:112"
                  className="w-full min-h-[48px] rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-sm flex items-center justify-center gap-2"
                >
                  <Phone className="w-4 h-4" />
                  Call Police / Emergency (112)
                </a>
                <button
                  type="button"
                  onClick={() => {
                    onNotifyToast(
                      `Live SOS alert shared with ${emergencyName} (${emergencyPhone})`
                    );
                    setShowSosModal(false);
                  }}
                  className="w-full min-h-[48px] rounded-xl bg-slate-900 text-white font-semibold text-sm flex items-center justify-center gap-2"
                >
                  <Share2 className="w-4 h-4" />
                  Alert {emergencyName} ({emergencyPhone})
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Cancel Reason Modal */}
        {showCancelModal && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
            <div className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl p-5 space-y-3 shadow-2xl">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900">
                  Cancel Ride?
                </h3>
                <button
                  type="button"
                  onClick={() => setShowCancelModal(false)}
                  className="min-h-[40px] min-w-[40px] rounded-xl hover:bg-slate-100 flex items-center justify-center"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-xs text-slate-500">
                Select a reason so we can improve Captain matching:
              </p>
              {[
                'Captain is taking too long',
                'Plans changed',
                'Entered wrong pickup/drop',
                'Captain asked to cancel',
              ].map((reason) => (
                <button
                  key={reason}
                  type="button"
                  onClick={() => {
                    setShowCancelModal(false);
                    onCancelRide(reason);
                  }}
                  className="w-full min-h-[44px] px-4 rounded-xl border border-slate-200 hover:bg-rose-50 hover:border-rose-200 text-left text-sm font-medium text-slate-800"
                >
                  {reason}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // ROUTE SELECTED: VEHICLE & FARE COMPARISON VIEW
  if (drop) {
    return (
      <div className="flex flex-col h-full">
        <div className="flex-1 overflow-y-auto clean-scroll p-4 space-y-4">
          {/* Compact Route Bar */}
          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => onOpenSearch('pickup')}
                className="flex items-center gap-2 min-w-0 flex-1 text-left py-1"
              >
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
                <span className="text-xs font-semibold text-slate-800 truncate">
                  {pickup.label}
                </span>
              </button>
              <button
                type="button"
                onClick={onClearDrop}
                className="text-xs font-semibold text-slate-500 hover:text-slate-900 px-2 py-1 rounded-lg"
              >
                Change
              </button>
            </div>
            <div className="h-px bg-slate-200" />
            <button
              type="button"
              onClick={() => onOpenSearch('drop')}
              className="flex items-center justify-between gap-2 w-full text-left py-1"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shrink-0" />
                <span className="text-sm font-bold text-slate-900 truncate">
                  {drop.label}
                </span>
              </div>
              <span className="text-xs font-mono text-slate-600 shrink-0 tabular-nums">
                {distanceKm.toFixed(1)} km · {Math.round(durationMin)} min
              </span>
            </button>
          </div>

          {/* Vehicle Quotes */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">{t.selectRide}</h3>
              <button
                type="button"
                onClick={() => setShowFareDetails((v) => !v)}
                className="text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1"
              >
                <Info className="w-3.5 h-3.5" />
                {t.fareBreakdown}
              </button>
            </div>

            {quotes.map((q) => {
              const selected = q.serviceType === selectedService;
              return (
                <button
                  key={q.serviceType}
                  type="button"
                  onClick={() => onSelectService(q.serviceType)}
                  className={`w-full p-3 rounded-2xl border text-left transition-all flex items-center gap-3 ${
                    selected
                      ? 'bg-yellow-50/70 border-slate-900 ring-2 ring-yellow-400 shadow-xs'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="w-16 h-14 rounded-xl bg-white border border-slate-100 overflow-hidden shrink-0 flex items-center justify-center">
                    <img
                      src={q.imageUrl}
                      alt={q.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain p-1"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">
                        {q.title}
                      </span>
                      <span className="text-[11px] font-medium text-slate-500 tabular-nums">
                        · {q.etaMinutes} min away · {q.capacity}
                      </span>
                    </div>
                    <div className="text-xs text-slate-600 truncate mt-0.5">
                      {q.subtitle}
                    </div>
                  </div>
                  <div className="text-right shrink-0 tabular-nums">
                    <div className="text-base font-bold font-mono text-slate-950">
                      ₹{q.totalFare}
                    </div>
                    {q.discount > 0 && (
                      <div className="text-[11px] text-emerald-700 font-semibold">
                        -₹{q.discount} off
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Expandable Fare Breakdown */}
          {showFareDetails && (
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1.5 tabular-nums">
              <div className="font-bold text-slate-900 mb-1">
                {activeQuote.title} — Fare Details
              </div>
              {activeQuote.baseFare > 0 && (
                <div className="flex justify-between text-slate-600">
                  <span>Base Fare</span>
                  <span>₹{activeQuote.baseFare}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>
                  Distance Charge ({Math.max(1, Number(distanceKm.toFixed(1))).toFixed(1)} km × ₹{activeQuote.perKm}/km)
                </span>
                <span>₹{activeQuote.distanceFare}</span>
              </div>
              {activeQuote.platformFee > 0 && (
                <div className="flex justify-between text-slate-600">
                  <span>Safety & Platform Fee</span>
                  <span>₹{activeQuote.platformFee}</span>
                </div>
              )}
              {activeQuote.discount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Promo / Pass Savings</span>
                  <span>-₹{activeQuote.discount}</span>
                </div>
              )}
              <div className="border-t border-slate-200 pt-1.5 flex justify-between font-bold text-slate-900">
                <span>Total Estimate</span>
                <span>₹{activeQuote.totalFare}</span>
              </div>
            </div>
          )}

          {/* Payment & Promo Strip */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="p-2.5 rounded-2xl bg-white border border-slate-200">
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                Payment Method
              </label>
              <div className="flex items-center gap-1.5">
                <Wallet className="w-4 h-4 text-slate-700 shrink-0" />
                <select
                  value={paymentMethod}
                  onChange={(e) => onChangePayment(e.target.value as PaymentMethod)}
                  className="w-full text-xs font-bold text-slate-900 bg-transparent focus:outline-none"
                >
                  <option value="upi">UPI (Instant)</option>
                  <option value="cash">Cash</option>
                  <option value="wallet">Wallet (₹{walletBalance})</option>
                  <option value="coins">Coins ({coins})</option>
                </select>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowPromoModal(true)}
              className="p-2.5 rounded-2xl bg-white border border-slate-200 hover:border-slate-400 text-left flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <div className="text-[11px] font-semibold text-slate-500">
                  Offers & Coupon
                </div>
                <div className="text-xs font-bold text-slate-900 truncate mt-0.5 flex items-center gap-1">
                  <Tag className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>{promoCode ? promoCode : t.applyPromo}</span>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
            </button>
          </div>
        </div>

        {/* Sticky Book CTA */}
        <div className="p-4 border-t border-slate-200 bg-white">
          <button
            type="button"
            onClick={() => onBookRide(activeQuote)}
            className="w-full min-h-[48px] px-5 rounded-2xl bg-yellow-400 hover:bg-yellow-300 active:scale-[0.99] transition-all text-slate-950 font-bold text-sm flex items-center justify-between shadow-sm"
          >
            <span>
              {activeQuote.serviceType === 'bike'
                ? t.bookBike
                : activeQuote.serviceType === 'auto'
                ? t.bookAuto
                : t.bookERickshaw}
            </span>
            <span className="font-mono tabular-nums flex items-center gap-1.5">
              ₹{activeQuote.totalFare}
              <ArrowRight className="w-4 h-4" />
            </span>
          </button>
        </div>

        {/* Promo Modal */}
        {showPromoModal && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
            <div className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl p-5 space-y-4 shadow-2xl">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900">
                  Apply Promo Code
                </h3>
                <button
                  type="button"
                  onClick={() => setShowPromoModal(false)}
                  className="min-h-[40px] min-w-[40px] rounded-xl hover:bg-slate-100 flex items-center justify-center"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                  placeholder="Enter code (e.g. FIRST50)"
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono uppercase focus:outline-none focus:border-slate-900"
                />
                <button
                  type="button"
                  onClick={() => {
                    onChangePromo(promoInput.trim());
                    setShowPromoModal(false);
                  }}
                  className="min-h-[44px] px-4 rounded-xl bg-slate-900 text-white text-xs font-bold"
                >
                  Apply
                </button>
              </div>

              <div className="space-y-2">
                {PROMO_OFFERS.map((offer) => (
                  <button
                    key={offer.code}
                    type="button"
                    onClick={() => {
                      setPromoInput(offer.code);
                      onChangePromo(offer.code);
                      setShowPromoModal(false);
                    }}
                    className="w-full p-3 rounded-2xl border border-slate-200 hover:border-slate-900 text-left flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-xs font-mono font-bold text-slate-900">
                        {offer.code}
                      </div>
                      <div className="text-sm font-bold text-emerald-700">
                        {offer.title}
                      </div>
                      <div className="text-xs text-slate-500">
                        {offer.description}
                      </div>
                    </div>
                    <span className="text-xs font-bold text-slate-900 shrink-0">
                      Apply
                    </span>
                  </button>
                ))}
              </div>
              {promoCode && (
                <button
                  type="button"
                  onClick={() => {
                    setPromoInput('');
                    onChangePromo('');
                    setShowPromoModal(false);
                  }}
                  className="w-full min-h-[40px] rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50"
                >
                  Remove Active Promo
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  // HOME ZERO-STATE (INSPIRED BY SCREENSHOT 2)
  return (
    <div className="flex-1 overflow-y-auto clean-scroll p-4 space-y-5">
      {/* Pickup Location Pill Trigger */}
      <button
        type="button"
        onClick={() => onOpenSearch('pickup')}
        className="w-full min-h-[44px] px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 hover:border-slate-400 flex items-center justify-between gap-2.5 text-left transition-colors"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
          <div className="min-w-0">
            <div className="text-[11px] font-medium text-slate-500">
              {t.pickupPlaceholder}
            </div>
            <div className="text-xs font-bold text-slate-900 truncate">
              {pickup.label}
            </div>
          </div>
        </div>
        <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
      </button>

      {/* Main Search Trigger ("Where do you want to go?" with yellow glow bar) */}
      <button
        type="button"
        onClick={() => onOpenSearch('drop')}
        className="w-full min-h-[54px] px-4 py-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm hover:border-slate-900 transition-all text-left relative overflow-hidden group"
      >
        <div className="flex items-center gap-3">
          <Search className="w-5 h-5 text-slate-900 shrink-0" />
          <span className="text-base font-bold text-slate-900">
            {t.whereToGo}
          </span>
        </div>
        <div className="absolute bottom-0 left-6 right-6 h-[2.5px] bg-gradient-to-r from-transparent via-yellow-400 to-transparent opacity-80 group-hover:opacity-100" />
      </button>

      {/* Suggested Places */}
      <div>
        <div className="flex items-center justify-between mb-2.5">
          <h3 className="text-xs font-semibold text-slate-500">
            {t.suggestedPlaces}
          </h3>
          <button
            type="button"
            onClick={() => onOpenSearch('drop')}
            className="text-xs font-semibold text-slate-800 hover:underline"
          >
            See all
          </button>
        </div>

        <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200/80 bg-white overflow-hidden">
          {[...savedPlaces.slice(0, 2), ...POPULAR_PLACES.slice(0, 2)].map(
            (place) => (
              <button
                key={place.label}
                type="button"
                onClick={() =>
                  onSelectDropQuick({
                    label: place.label,
                    address: place.address,
                    lat: place.lat,
                    lng: place.lng,
                  })
                }
                className="w-full min-h-[56px] px-3.5 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 truncate">
                      {place.label}
                    </div>
                    <div className="text-xs text-slate-500 truncate">
                      {place.address}
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
              </button>
            )
          )}
        </div>
      </div>

      {/* Everything in minutes — Bento Grid matching Screenshot 2 */}
      <div>
        <h3 className="text-base font-bold text-slate-900 mb-3">
          {t.everythingInMinutes}
        </h3>
        <div className="grid grid-cols-2 gap-3">
          {/* Left Tall Card: Auto / E-Rickshaw */}
          <button
            type="button"
            onClick={() => {
              onSelectService('auto');
              onOpenSearch('drop');
            }}
            className="rounded-3xl bg-slate-50 border border-slate-200/80 hover:border-slate-900 p-4 flex flex-col justify-between text-left transition-all min-h-[210px] group overflow-hidden"
          >
            <div>
              <div className="text-xs font-medium text-slate-500">
                {t.affordableRides}
              </div>
              <div className="text-base font-bold text-slate-900 mt-0.5">
                {t.autoTitle} & {t.eRickshawTitle}
              </div>
            </div>
            <div className="mt-3 h-32 w-full rounded-2xl bg-white flex items-center justify-center overflow-hidden">
              <img
                src={VEHICLE_ASSETS.auto}
                alt="Auto Rickshaw"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-200"
              />
            </div>
          </button>

          {/* Right Stacked Column: Bike Taxi + All Services */}
          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={() => {
                onSelectService('bike');
                onOpenSearch('drop');
              }}
              className="flex-1 rounded-3xl bg-slate-50 border border-slate-200/80 hover:border-slate-900 p-3.5 flex flex-col justify-between text-left transition-all group overflow-hidden"
            >
              <div>
                <div className="text-xs font-medium text-slate-500">
                  {t.beatTraffic}
                </div>
                <div className="text-base font-bold text-slate-900 mt-0.5">
                  {t.bikeTaxiTitle}
                </div>
              </div>
              <div className="mt-2 h-20 w-full rounded-xl bg-white flex items-center justify-center overflow-hidden">
                <img
                  src={VEHICLE_ASSETS.bike}
                  alt="Bike Taxi"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-200"
                />
              </div>
            </button>

            <button
              type="button"
              onClick={() => setShowAllServices(true)}
              className="min-h-[68px] rounded-3xl bg-slate-50 border border-slate-200/80 hover:border-slate-900 px-4 py-3 flex items-center justify-between gap-2 text-left transition-all"
            >
              <span className="text-sm font-bold text-slate-900 leading-tight">
                {t.allServices}
              </span>
              <div className="w-10 h-10 rounded-xl bg-yellow-400/20 border border-yellow-400/60 flex items-center justify-center text-slate-900 shrink-0">
                <LayoutGrid className="w-5 h-5" />
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* All Services Modal */}
      {showAllServices && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                {t.allServices}
              </h3>
              <button
                type="button"
                onClick={() => setShowAllServices(false)}
                className="min-h-[40px] min-w-[40px] rounded-xl hover:bg-slate-100 flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                {
                  id: 'bike',
                  title: 'Bike Taxi',
                  sub: 'Solo & fastest',
                  img: VEHICLE_ASSETS.bike,
                  action: () => {
                    onSelectService('bike');
                    setShowAllServices(false);
                    onOpenSearch('drop');
                  },
                },
                {
                  id: 'auto',
                  title: 'Auto',
                  sub: 'Up to 3 seats',
                  img: VEHICLE_ASSETS.auto,
                  action: () => {
                    onSelectService('auto');
                    setShowAllServices(false);
                    onOpenSearch('drop');
                  },
                },
                {
                  id: 'e_rickshaw',
                  title: 'E-Rickshaw',
                  sub: 'Short eco hops',
                  img: VEHICLE_ASSETS.auto,
                  action: () => {
                    onSelectService('e_rickshaw');
                    setShowAllServices(false);
                    onOpenSearch('drop');
                  },
                },
                {
                  id: 'parcel',
                  title: 'Parcel Delivery',
                  sub: 'Same-day courier',
                  img: VEHICLE_ASSETS.parcel,
                  action: () => {
                    setShowAllServices(false);
                    onSwitchTab('parcel');
                  },
                },
                {
                  id: 'travel',
                  title: 'Travel & Rentals',
                  sub: 'Hourly & Airport',
                  img: VEHICLE_ASSETS.travel,
                  action: () => {
                    setShowAllServices(false);
                    onSwitchTab('travel');
                  },
                },
                {
                  id: 'map',
                  title: 'Pin on Map',
                  sub: 'Drop exact pin',
                  img: '',
                  action: () => {
                    setShowAllServices(false);
                    onOpenSearch('drop');
                  },
                },
              ].map((svc) => (
                <button
                  key={svc.id}
                  type="button"
                  onClick={svc.action}
                  className="p-3 rounded-2xl border border-slate-200 hover:border-slate-900 bg-slate-50/70 text-left flex flex-col gap-2"
                >
                  <div className="h-14 w-full rounded-xl bg-white flex items-center justify-center overflow-hidden">
                    {svc.img ? (
                      <img
                        src={svc.img}
                        alt={svc.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain p-1"
                      />
                    ) : (
                      <MapPin className="w-6 h-6 text-slate-800" />
                    )}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-900">
                      {svc.title}
                    </div>
                    <div className="text-[11px] text-slate-500">{svc.sub}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

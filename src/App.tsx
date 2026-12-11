/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { APIProvider } from '@vis.gl/react-google-maps';
import {
  Briefcase,
  Navigation,
  Package,
  ShieldCheck,
  User,
} from 'lucide-react';
import { AuthScreen } from './components/AuthScreen';
import { CaptainModePanel } from './components/CaptainModePanel';
import { ErrorBoundary } from './components/ErrorBoundary';
import { MapViewport } from './components/MapViewport';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { ParcelTab } from './components/ParcelTab';
import { PlaceSearchModal } from './components/PlaceSearchModal';
import { ProfileTab } from './components/ProfileTab';
import { RideBookingPanel } from './components/RideBookingPanel';
import { RydexIcon } from './components/RydexIcon';
import { TravelTab } from './components/TravelTab';
import {
  CAPTAIN_POOL,
  DEFAULT_PICKUP,
  INITIAL_NOTIFICATIONS,
  generateOtp,
  haversineKm,
} from './data/presets';
import { FirebaseProvider, useFirebaseWorkspace } from './firebase/firebase';
import { TRANSLATIONS } from './i18n/translations';
import type {
  ActiveRide,
  AppNotification,
  AppTab,
  FareQuote,
  LatLngLiteral,
  PlaceStop,
  RouteSummary,
  ServiceType,
  WorkspaceMode,
} from './types/ride';

const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

function interpolateAlongPath(
  path: LatLngLiteral[],
  ratio: number
): LatLngLiteral {
  if (path.length === 0) return DEFAULT_PICKUP;
  if (path.length === 1 || ratio <= 0) return path[0];
  if (ratio >= 1) return path[path.length - 1];
  const exactIdx = ratio * (path.length - 1);
  const idx = Math.floor(exactIdx);
  const frac = exactIdx - idx;
  const a = path[idx];
  const b = path[Math.min(idx + 1, path.length - 1)];
  return {
    lat: a.lat + (b.lat - a.lat) * frac,
    lng: a.lng + (b.lng - a.lng) * frac,
  };
}

function RaftarShell() {
  const {
    user,
    profile,
    savedPlaces,
    rideHistory,
    claims,
    authBusy,
    signInWithGoogle,
    signOutUser,
    resendVerificationEmail,
    updateProfileState,
    addSavedPlace,
    removeSavedPlace,
    recordRide,
    submitClaim,
  } = useFirebaseWorkspace();

  const t = TRANSLATIONS[profile.language];

  const [quotaExceeded, setQuotaExceeded] = useState(false);
  const [activeTab, setActiveTab] = useState<AppTab>('ride');
  const [workspaceMode, setWorkspaceMode] = useState<WorkspaceMode>('passenger');

  const [pickup, setPickup] = useState<PlaceStop>(DEFAULT_PICKUP);
  const [drop, setDrop] = useState<PlaceStop | null>(null);
  const [routeSummary, setRouteSummary] = useState<RouteSummary | null>(null);
  const [selectedService, setSelectedService] = useState<ServiceType>('bike');
  const [promoCode, setPromoCode] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchField, setSearchField] = useState<'pickup' | 'drop'>('drop');
  const [mapPickTarget, setMapPickTarget] = useState<'pickup' | 'drop' | null>(
    null
  );
  const [locatingGps, setLocatingGps] = useState(false);

  const [activeRide, setActiveRide] = useState<ActiveRide | null>(null);
  const [notifications, setNotifications] = useState<AppNotification[]>(
    INITIAL_NOTIFICATIONS
  );
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const timer = window.setTimeout(() => setToastMsg(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMsg]);

  useEffect(() => {
    const handler = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handler);
    return () => window.removeEventListener('gmp-quota-exceeded', handler);
  }, []);

  // Attempt lightweight geolocation on user trigger
  const handleDetectGps = useCallback(() => {
    if (!navigator.geolocation) {
      showToast('GPS unavailable in browser; using Indiranagar pickup.');
      return;
    }
    setLocatingGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocatingGps(false);
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setPickup({
          label: 'Current GPS Location',
          address: `Lat ${lat.toFixed(4)}, Lng ${lng.toFixed(4)}`,
          lat,
          lng,
        });
        showToast('Pickup updated to your current GPS coordinates.');
      },
      () => {
        setLocatingGps(false);
        showToast('Location permission declined; using default pickup.');
      },
      { timeout: 6000 }
    );
  }, [showToast]);

  // Simulate Captain assignment & vehicle movement
  useEffect(() => {
    if (!activeRide) return;

    if (activeRide.phase === 'searching_captain') {
      const assignTimer = window.setTimeout(() => {
        setActiveRide((prev) =>
          prev && prev.phase === 'searching_captain'
            ? { ...prev, phase: 'captain_assigned' }
            : prev
        );
      }, 2200);
      return () => window.clearTimeout(assignTimer);
    }

    if (activeRide.phase === 'captain_assigned') {
      const moveInterval = window.setInterval(() => {
        setActiveRide((prev) => {
          if (!prev || prev.phase !== 'captain_assigned') return prev;
          const nextLat =
            prev.captainLocation.lat +
            (prev.pickup.lat - prev.captainLocation.lat) * 0.28;
          const nextLng =
            prev.captainLocation.lng +
            (prev.pickup.lng - prev.captainLocation.lng) * 0.28;
          const closeEnough =
            Math.abs(nextLat - prev.pickup.lat) < 0.0005 &&
            Math.abs(nextLng - prev.pickup.lng) < 0.0005;
          if (closeEnough) {
            return {
              ...prev,
              phase: 'captain_arrived',
              captainLocation: { lat: prev.pickup.lat, lng: prev.pickup.lng },
            };
          }
          return {
            ...prev,
            captainLocation: { lat: nextLat, lng: nextLng },
          };
        });
      }, 700);
      return () => window.clearInterval(moveInterval);
    }

    if (activeRide.phase === 'ride_in_progress') {
      const tripInterval = window.setInterval(() => {
        setActiveRide((prev) => {
          if (!prev || prev.phase !== 'ride_in_progress') return prev;
          const nextProgress = Math.min(1, prev.progressRatio + 0.08);
          const path =
            routeSummary && routeSummary.path.length >= 2
              ? routeSummary.path
              : [
                  { lat: prev.pickup.lat, lng: prev.pickup.lng },
                  { lat: prev.drop.lat, lng: prev.drop.lng },
                ];
          const nextLoc = interpolateAlongPath(path, nextProgress);
          if (nextProgress >= 1) {
            return {
              ...prev,
              phase: 'completed',
              progressRatio: 1,
              captainLocation: nextLoc,
            };
          }
          return {
            ...prev,
            progressRatio: nextProgress,
            captainLocation: nextLoc,
          };
        });
      }, 650);
      return () => window.clearInterval(tripInterval);
    }
  }, [activeRide, routeSummary]);

  const startActiveRide = useCallback(
    (params: {
      serviceType: ServiceType;
      dropStop: PlaceStop;
      distanceKm: number;
      durationMin: number;
      baseFare: number;
      distanceFare: number;
      discount: number;
      totalFare: number;
      parcelNote?: string;
      receiverName?: string;
      receiverPhone?: string;
    }) => {
      const pool = CAPTAIN_POOL[params.serviceType] || CAPTAIN_POOL.bike;
      const captain = pool[Math.floor(Math.random() * pool.length)];
      const otp = generateOtp();

      setDrop(params.dropStop);
      setActiveRide({
        id: `live_${Date.now()}`,
        serviceType: params.serviceType,
        pickup,
        drop: params.dropStop,
        distanceKm: params.distanceKm,
        durationMin: params.durationMin,
        baseFare: params.baseFare,
        distanceFare: params.distanceFare,
        discount: params.discount,
        totalFare: params.totalFare,
        paymentMethod: profile.preferredPayment,
        promoCode: promoCode || undefined,
        otp,
        phase: 'searching_captain',
        captain,
        captainLocation: {
          lat: pickup.lat + 0.0065,
          lng: pickup.lng - 0.0055,
        },
        progressRatio: 0,
        parcelNote: params.parcelNote,
        receiverName: params.receiverName,
        receiverPhone: params.receiverPhone,
        createdAtIso: new Date().toISOString(),
      });
      setWorkspaceMode('passenger');
      setActiveTab('ride');
    },
    [pickup, profile.preferredPayment, promoCode]
  );

  const handleBookQuote = (quote: FareQuote) => {
    if (!drop) return;
    const distanceKm = routeSummary
      ? Math.max(0.8, routeSummary.distanceMeters / 1000)
      : haversineKm(pickup, drop);
    const durationMin = routeSummary
      ? Math.max(4, routeSummary.durationMillis / 60000)
      : Math.round(distanceKm * 3);
    startActiveRide({
      serviceType: quote.serviceType,
      dropStop: drop,
      distanceKm,
      durationMin,
      baseFare: quote.baseFare,
      distanceFare: quote.distanceFare,
      discount: quote.discount,
      totalFare: quote.totalFare,
    });
  };

  const handleCancelRide = async (reason: string) => {
    if (!activeRide) return;
    await recordRide({
      serviceType: activeRide.serviceType,
      pickupAddress: activeRide.pickup.label,
      pickupLat: activeRide.pickup.lat,
      pickupLng: activeRide.pickup.lng,
      dropAddress: activeRide.drop.label,
      dropLat: activeRide.drop.lat,
      dropLng: activeRide.drop.lng,
      distanceKm: activeRide.distanceKm,
      durationMin: activeRide.durationMin,
      totalFare: 0,
      paymentMethod: activeRide.paymentMethod,
      otp: activeRide.otp,
      captainName: activeRide.captain.name,
      vehicleModel: activeRide.captain.vehicleModel,
      vehiclePlate: activeRide.captain.vehiclePlate,
      status: 'cancelled',
      passengerRating: 0,
      createdAtIso: new Date().toISOString(),
    });
    setActiveRide(null);
    showToast(`Ride cancelled (${reason})`);
  };

  const handleSubmitRating = async (stars: number, tip: number) => {
    if (!activeRide) return;
    const finalFare = activeRide.totalFare + tip;

    await recordRide({
      serviceType: activeRide.serviceType,
      pickupAddress: activeRide.pickup.label,
      pickupLat: activeRide.pickup.lat,
      pickupLng: activeRide.pickup.lng,
      dropAddress: activeRide.drop.label,
      dropLat: activeRide.drop.lat,
      dropLng: activeRide.drop.lng,
      distanceKm: activeRide.distanceKm,
      durationMin: activeRide.durationMin,
      totalFare: finalFare,
      paymentMethod: activeRide.paymentMethod,
      otp: activeRide.otp,
      captainName: activeRide.captain.name,
      vehicleModel: activeRide.captain.vehicleModel,
      vehiclePlate: activeRide.captain.vehiclePlate,
      status: 'completed',
      passengerRating: stars,
      promoCode: activeRide.promoCode,
      createdAtIso: new Date().toISOString(),
    });

    // Deduct Wallet/Coins if used and reward +15 Coins
    const patch: Partial<typeof profile> = {
      coins: profile.coins + 15,
    };
    if (activeRide.paymentMethod === 'wallet') {
      patch.walletBalance = Math.max(0, profile.walletBalance - finalFare);
    } else if (activeRide.paymentMethod === 'coins') {
      patch.coins = Math.max(0, profile.coins - finalFare * 10 + 15);
    }
    await updateProfileState(patch);

    setActiveRide(null);
    setDrop(null);
    setRouteSummary(null);
    setPromoCode('');
    showToast('Trip saved! +15 Rydex Coins earned.');
  };

  const handleMapPick = (coords: LatLngLiteral) => {
    const pickedStop: PlaceStop = {
      label:
        mapPickTarget === 'pickup'
          ? `Pinned Pickup (${coords.lat.toFixed(3)}, ${coords.lng.toFixed(3)})`
          : `Pinned Drop (${coords.lat.toFixed(3)}, ${coords.lng.toFixed(3)})`,
      address: `Map Coordinates ${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}`,
      lat: coords.lat,
      lng: coords.lng,
    };
    if (mapPickTarget === 'pickup') {
      setPickup(pickedStop);
    } else if (mapPickTarget === 'drop') {
      setDrop(pickedStop);
    }
    setMapPickTarget(null);
  };

  const navItems: Array<{
    id: AppTab;
    label: string;
    icon: React.ReactNode;
  }> = [
    { id: 'ride', label: t.tabRide, icon: <Navigation className="w-5 h-5" /> },
    { id: 'parcel', label: t.tabParcel, icon: <Package className="w-5 h-5" /> },
    { id: 'travel', label: t.tabTravel, icon: <Briefcase className="w-5 h-5" /> },
    { id: 'profile', label: t.tabProfile, icon: <User className="w-5 h-5" /> },
  ];

  const hideMobileMap = activeTab === 'profile' && workspaceMode === 'passenger';

  return (
    <div className="h-screen w-full flex flex-col bg-slate-50 overflow-hidden">
      {/* Required Google Maps Platform Demo Key Quota Banner */}
      {quotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm shrink-0">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* Desktop Top Bar (3-Zone Contract) */}
      <header className="hidden lg:flex items-center justify-between gap-8 px-6 h-14 bg-white border-b border-slate-200 shrink-0 z-30">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setWorkspaceMode('passenger');
            setActiveTab('ride');
          }}
          className="whitespace-nowrap shrink-0 flex items-center gap-2"
        >
          <RydexIcon size="md" />
        </a>

        <nav className="flex items-center gap-7 text-sm font-semibold text-slate-600">
          {navItems.map((item) => {
            const active = workspaceMode === 'passenger' && activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setWorkspaceMode('passenger');
                  setActiveTab(item.id);
                }}
                className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'border-slate-950 text-slate-950'
                    : 'border-transparent hover:text-slate-950'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <PWAInstallButton variant="header" />
          <button
            type="button"
            onClick={() =>
              setWorkspaceMode((m) =>
                m === 'passenger' ? 'captain' : 'passenger'
              )
            }
            className={`min-h-[40px] px-4 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-colors flex items-center gap-1.5 ${
              workspaceMode === 'captain'
                ? 'bg-yellow-400 text-slate-950'
                : 'bg-slate-900 text-white hover:bg-slate-800'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            {workspaceMode === 'captain' ? t.passengerMode : t.captainMode}
          </button>
        </div>
      </header>

      {/* Main Responsive Split Canvas */}
      <main className="flex-1 min-h-0 flex flex-col lg:flex-row relative">
        {/* Map Column (Top 38% on mobile unless Profile tab; Full Right on desktop) */}
        <div
          className={`${
            hideMobileMap ? 'hidden lg:block' : 'h-[38%] lg:h-full'
          } w-full lg:flex-1 lg:order-2 relative isolate shrink-0`}
        >
          <MapViewport
            pickup={pickup}
            drop={drop}
            selectedService={selectedService}
            activeRide={activeRide}
            mapPickTarget={mapPickTarget}
            onMapPick={handleMapPick}
            onCancelMapPick={() => setMapPickTarget(null)}
            onUseCurrentLocation={handleDetectGps}
            onRouteComputed={setRouteSummary}
            locatingGps={locatingGps}
          />

          {/* Mobile Floating Brand + Install + Captain Switcher over Map */}
          <div className="lg:hidden absolute top-3 left-3 right-3 z-10 flex items-center justify-between gap-2 pointer-events-none">
            <div className="pointer-events-auto rounded-xl bg-white/95 backdrop-blur-md border border-slate-200 shadow-sm p-1 flex items-center">
              <RydexIcon size="sm" />
            </div>
            <div className="pointer-events-auto flex items-center gap-1.5">
              <PWAInstallButton variant="header" />
              <button
                type="button"
                onClick={() =>
                  setWorkspaceMode((m) =>
                    m === 'passenger' ? 'captain' : 'passenger'
                  )
                }
                className="min-h-[36px] px-3 rounded-xl bg-slate-900/95 text-yellow-400 text-xs font-bold shadow-md border border-slate-700"
              >
                {workspaceMode === 'captain' ? t.passengerMode : t.captainMode}
              </button>
            </div>
          </div>
        </div>

        {/* Interactive Panel / Mobile Bottom Sheet */}
        <section
          className={`${
            hideMobileMap ? 'flex-1' : 'flex-1 -mt-5 lg:mt-0'
          } lg:w-[440px] lg:flex-none lg:order-1 bg-white rounded-t-3xl lg:rounded-none border-t lg:border-t-0 lg:border-r border-slate-200 shadow-2xl lg:shadow-none flex flex-col min-h-0 relative overflow-hidden pb-16 lg:pb-0`}
        >
          {/* Mobile Drag Handle */}
          {!hideMobileMap && (
            <div className="lg:hidden pt-2.5 pb-1 flex justify-center shrink-0">
              <div className="w-10 h-1 rounded-full bg-slate-300" />
            </div>
          )}

          {workspaceMode === 'captain' ? (
            <CaptainModePanel
              activeRide={activeRide}
              pickup={pickup}
              onAcceptPassengerRide={() => {
                setActiveRide((prev) =>
                  prev ? { ...prev, phase: 'captain_assigned' } : prev
                );
                showToast('Ride accepted! Head to pickup.');
              }}
              onVerifyOtpAsCaptain={(enteredOtp) => {
                if (!activeRide || enteredOtp !== activeRide.otp) {
                  return false;
                }
                setActiveRide((prev) =>
                  prev ? { ...prev, phase: 'ride_in_progress' } : prev
                );
                showToast('OTP verified! Trip started.');
                return true;
              }}
              onCompleteRideAsCaptain={() => {
                setActiveRide((prev) =>
                  prev
                    ? { ...prev, phase: 'completed', progressRatio: 1 }
                    : prev
                );
                showToast('Trip completed!');
              }}
              onCreateSimulatedDispatch={(vehicleType, randomDrop) => {
                const km = Math.max(1, Number(haversineKm(pickup, randomDrop).toFixed(1)));
                const perKm = vehicleType === 'bike' ? 11 : 16;
                const fare = Math.max(15, Math.ceil(Number((km * perKm).toFixed(2))));
                startActiveRide({
                  serviceType: vehicleType,
                  dropStop: randomDrop,
                  distanceKm: km,
                  durationMin: Math.round(km * 3),
                  baseFare: 0,
                  distanceFare: fare,
                  discount: 0,
                  totalFare: fare,
                });
                setWorkspaceMode('captain');
              }}
              onExitCaptainMode={() => setWorkspaceMode('passenger')}
              onNotifyToast={showToast}
            />
          ) : activeTab === 'ride' ? (
            <RideBookingPanel
              t={t}
              pickup={pickup}
              drop={drop}
              routeSummary={routeSummary}
              selectedService={selectedService}
              paymentMethod={profile.preferredPayment}
              walletBalance={profile.walletBalance}
              coins={profile.coins}
              powerPass={profile.activePowerPass}
              promoCode={promoCode}
              savedPlaces={savedPlaces}
              activeRide={activeRide}
              emergencyName={profile.emergencyName}
              emergencyPhone={profile.emergencyPhone}
              onOpenSearch={(field) => {
                setSearchField(field);
                setSearchOpen(true);
              }}
              onSelectDropQuick={(stop) => {
                setDrop(stop);
              }}
              onClearDrop={() => {
                setDrop(null);
                setRouteSummary(null);
              }}
              onSelectService={setSelectedService}
              onChangePayment={(method) =>
                void updateProfileState({ preferredPayment: method })
              }
              onChangePromo={setPromoCode}
              onBookRide={handleBookQuote}
              onCancelRide={(reason) => void handleCancelRide(reason)}
              onVerifyOtpStart={() => {
                setActiveRide((prev) =>
                  prev ? { ...prev, phase: 'ride_in_progress' } : prev
                );
                showToast('OTP Verified — Enjoy your ride!');
              }}
              onCompleteRide={() => {
                setActiveRide((prev) =>
                  prev
                    ? { ...prev, phase: 'completed', progressRatio: 1 }
                    : prev
                );
              }}
              onSubmitRating={(stars, tip) => void handleSubmitRating(stars, tip)}
              onSwitchTab={setActiveTab}
              onSwitchToCaptainMode={() => setWorkspaceMode('captain')}
              onNotifyToast={showToast}
            />
          ) : activeTab === 'parcel' ? (
            <ParcelTab
              t={t}
              pickup={pickup}
              drop={drop}
              routeSummary={routeSummary}
              onOpenSearch={(field) => {
                setSearchField(field);
                setSearchOpen(true);
              }}
              onBookParcel={(params) => {
                if (!drop) return;
                startActiveRide({
                  serviceType: 'parcel',
                  dropStop: drop,
                  distanceKm: params.distanceKm,
                  durationMin: params.durationMin,
                  baseFare: 0,
                  distanceFare: params.totalFare,
                  discount: 0,
                  totalFare: params.totalFare,
                  parcelNote: `${params.packageType} (${params.weightKg})`,
                  receiverName: params.receiverName,
                  receiverPhone: params.receiverPhone,
                });
              }}
            />
          ) : activeTab === 'travel' ? (
            <TravelTab
              t={t}
              pickup={pickup}
              onBookTravel={(params) => {
                startActiveRide({
                  serviceType: 'travel',
                  dropStop: params.drop,
                  distanceKm: params.distanceKm,
                  durationMin: params.durationMin,
                  baseFare: 49,
                  distanceFare: params.totalFare - 49,
                  discount: 0,
                  totalFare: params.totalFare,
                  parcelNote: params.packageTitle,
                });
              }}
            />
          ) : (
            <ProfileTab
              t={t}
              user={user}
              authBusy={authBusy}
              profile={profile}
              rideHistory={rideHistory}
              claims={claims}
              notifications={notifications}
              onSignInGoogle={signInWithGoogle}
              onSignOut={signOutUser}
              onResendVerification={resendVerificationEmail}
              onUpdateProfile={updateProfileState}
              onSubmitClaim={submitClaim}
              onMarkAllNotificationsRead={() =>
                setNotifications((prev) =>
                  prev.map((n) => ({ ...n, read: true }))
                )
              }
              onApplyPromoAndBook={(code) => {
                setPromoCode(code);
                setActiveTab('ride');
                showToast(`Promo ${code} applied to your next ride!`);
              }}
              onRebookRide={(p, d) => {
                setPickup(p);
                setDrop(d);
                setActiveTab('ride');
              }}
              onSwitchToCaptainMode={() => setWorkspaceMode('captain')}
              onNotifyToast={showToast}
            />
          )}
        </section>
      </main>

      {/* Mobile Fixed Bottom Navigation Bar (4 Tabs matching Screenshots 1 & 2) */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-4 items-center">
        {navItems.map((item) => {
          const active = workspaceMode === 'passenger' && activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setWorkspaceMode('passenger');
                setActiveTab(item.id);
              }}
              className={`h-full flex flex-col items-center justify-center gap-0.5 transition-colors ${
                active ? 'text-slate-950 font-bold' : 'text-slate-500 font-medium'
              }`}
            >
              <div
                className={`px-3 py-1 rounded-full transition-colors ${
                  active ? 'bg-yellow-400/35 text-slate-950' : ''
                }`}
              >
                {item.icon}
              </div>
              <span className="text-[11px] leading-none">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Pickup & Drop Search Overlay */}
      <PlaceSearchModal
        open={searchOpen}
        initialField={searchField}
        pickup={pickup}
        drop={drop}
        savedPlaces={savedPlaces}
        onClose={() => setSearchOpen(false)}
        onSelectPickup={(stop) => setPickup(stop)}
        onSelectDrop={(stop) => setDrop(stop)}
        onSwapLocations={() => {
          if (!drop) return;
          const prevPickup = pickup;
          setPickup(drop);
          setDrop(prevPickup);
        }}
        onRequestMapPick={(target) => setMapPickTarget(target)}
        onUseCurrentLocation={handleDetectGps}
        onAddSavedPlace={addSavedPlace}
        onRemoveSavedPlace={removeSavedPlace}
      />

      {/* Toast Feedback */}
      {toastMsg && (
        <div className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-2xl bg-slate-900 text-white text-xs font-semibold shadow-xl border border-slate-700 max-w-[90vw] text-center">
          {toastMsg}
        </div>
      )}
    </div>
  );
}

function RootGate() {
  const {
    authReady,
    user,
    authBusy,
    authError,
    clearAuthError,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
  } = useFirebaseWorkspace();

  if (!authReady) {
    return (
      <div className="min-h-screen w-full bg-slate-50 flex flex-col items-center justify-center gap-3 p-6">
        <RydexIcon size="lg" />
        <div className="text-sm font-bold text-slate-700">Loading rydex...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <AuthScreen
        authBusy={authBusy}
        authError={authError}
        onClearError={clearAuthError}
        onSignInGoogle={signInWithGoogle}
        onSignInEmail={signInWithEmail}
        onSignUpEmail={signUpWithEmail}
      />
    );
  }

  return (
    <APIProvider
      apiKey={MAPS_API_KEY}
      language="en"
      region="IN"
      libraries={['places', 'routes', 'marker']}
    >
      <RaftarShell />
    </APIProvider>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <FirebaseProvider>
        <RootGate />
        <OfflineIndicator />
      </FirebaseProvider>
    </ErrorBoundary>
  );
}

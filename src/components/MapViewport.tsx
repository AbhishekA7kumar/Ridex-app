import { useEffect, useMemo, useRef } from 'react';
import {
  AdvancedMarker,
  Map as GoogleMap,
  type MapMouseEvent,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { Crosshair, MapPin, Navigation } from 'lucide-react';
import { haversineKm } from '../data/presets';
import type {
  ActiveRide,
  LatLngLiteral,
  PlaceStop,
  RouteSummary,
  ServiceType,
} from '../types/ride';

interface MapViewportProps {
  pickup: PlaceStop;
  drop: PlaceStop | null;
  selectedService: ServiceType;
  activeRide: ActiveRide | null;
  mapPickTarget: 'pickup' | 'drop' | null;
  onMapPick: (coords: LatLngLiteral) => void;
  onCancelMapPick: () => void;
  onUseCurrentLocation: () => void;
  onRouteComputed: (summary: RouteSummary) => void;
  locatingGps: boolean;
}

type ComputeRoutesPromise = ReturnType<
  typeof google.maps.routes.Route.computeRoutes
>;

function isQuotaError(err: unknown): boolean {
  const str = err instanceof Error ? err.message : String(err);
  return (
    str.includes('RESOURCE_EXHAUSTED') ||
    str.includes('OVER_QUERY_LIMIT') ||
    str.includes('429') ||
    str.includes('QuotaExceeded')
  );
}

function buildFallbackPath(a: LatLngLiteral, b: LatLngLiteral): LatLngLiteral[] {
  const steps = 18;
  const pts: LatLngLiteral[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const arc = Math.sin(t * Math.PI) * 0.0025;
    pts.push({
      lat: a.lat + (b.lat - a.lat) * t + arc,
      lng: a.lng + (b.lng - a.lng) * t - arc * 0.6,
    });
  }
  return pts;
}

function RoutePolylineController({
  pickup,
  drop,
  onRouteComputed,
}: {
  pickup: PlaceStop;
  drop: PlaceStop | null;
  onRouteComputed: (summary: RouteSummary) => void;
}) {
  const map = useMap();
  const routesLib = useMapsLibrary('routes');
  const polylinesRef = useRef<google.maps.Polyline[]>([]);
  const lastFetchedKeyRef = useRef<string | null>(null);
  const inFlightRef = useRef<{
    key: string;
    promise: ComputeRoutesPromise;
  } | null>(null);
  const onRouteComputedRef = useRef(onRouteComputed);

  useEffect(() => {
    onRouteComputedRef.current = onRouteComputed;
  });

  const originKey = `${pickup.lat.toFixed(5)},${pickup.lng.toFixed(5)}`;
  const destKey = drop ? `${drop.lat.toFixed(5)},${drop.lng.toFixed(5)}` : '';

  useEffect(() => {
    if (!drop || !destKey) {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
      lastFetchedKeyRef.current = null;
      inFlightRef.current = null;
      return;
    }

    if (!map) return;

    const requestKey = `${originKey}->${destKey}`;
    if (lastFetchedKeyRef.current === requestKey) {
      polylinesRef.current.forEach((p) => {
        if (p.getMap() !== map) p.setMap(map);
      });
      return;
    }

    const drawFallbackRoute = () => {
      const km = haversineKm(pickup, drop);
      const path = buildFallbackPath(pickup, drop);
      const fallbackPoly = new google.maps.Polyline({
        path,
        strokeColor: '#0f172a',
        strokeWeight: 5,
        strokeOpacity: 0.9,
      });
      fallbackPoly.setMap(map);
      polylinesRef.current = [fallbackPoly];

      const bounds = new google.maps.LatLngBounds();
      path.forEach((pt) => bounds.extend(pt));
      map.fitBounds(bounds, { top: 80, bottom: 80, left: 60, right: 60 });

      onRouteComputedRef.current({
        distanceMeters: Math.round(km * 1000),
        durationMillis: Math.round((km / 22) * 60 * 60 * 1000),
        path,
      });
    };

    if (!routesLib) {
      return;
    }

    let cancelled = false;
    const reusesInFlight = inFlightRef.current?.key === requestKey;
    let activePromise: ComputeRoutesPromise;

    if (reusesInFlight && inFlightRef.current) {
      activePromise = inFlightRef.current.promise;
    } else {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
      lastFetchedKeyRef.current = null;

      const request: google.maps.routes.ComputeRoutesRequest = {
        origin: { lat: pickup.lat, lng: pickup.lng },
        destination: { lat: drop.lat, lng: drop.lng },
        travelMode: 'DRIVING',
        fields: ['path', 'distanceMeters', 'durationMillis', 'viewport'],
      };

      activePromise = routesLib.Route.computeRoutes(request);
      inFlightRef.current = { key: requestKey, promise: activePromise };
    }

    activePromise
      .then(({ routes }) => {
        if (cancelled) return;
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
        lastFetchedKeyRef.current = requestKey;

        if (!routes || routes.length === 0) {
          drawFallbackRoute();
          return;
        }

        const primaryRoute = routes[0];
        const newPolylines = primaryRoute.createPolylines();
        newPolylines.forEach((polyline: google.maps.Polyline) => {
          polyline.setOptions({
            strokeColor: '#0f172a',
            strokeWeight: 5,
            strokeOpacity: 0.92,
          });
          polyline.setMap(map);
        });
        polylinesRef.current = newPolylines;

        if (primaryRoute.viewport) {
          map.fitBounds(primaryRoute.viewport, {
            top: 80,
            bottom: 80,
            left: 50,
            right: 50,
          });
        }

        const rawPath = (primaryRoute.path ?? []).map((pt) => {
          const p = pt as unknown as {
            lat: number | (() => number);
            lng: number | (() => number);
          };
          return {
            lat: typeof p.lat === 'function' ? p.lat() : Number(p.lat),
            lng: typeof p.lng === 'function' ? p.lng() : Number(p.lng),
          };
        });

        const resolvedPath =
          rawPath.length >= 2 ? rawPath : buildFallbackPath(pickup, drop);

        onRouteComputedRef.current({
          distanceMeters: primaryRoute.distanceMeters ?? Math.round(haversineKm(pickup, drop) * 1000),
          durationMillis: primaryRoute.durationMillis ?? Math.round((haversineKm(pickup, drop) / 22) * 3600000),
          path: resolvedPath,
        });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
        lastFetchedKeyRef.current = requestKey;
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        drawFallbackRoute();
      });

    return () => {
      cancelled = true;
    };
  }, [routesLib, map, originKey, destKey, pickup, drop]);

  useEffect(() => {
    return () => {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
    };
  }, []);

  return null;
}

function CameraController({
  pickup,
  drop,
  activeRide,
}: {
  pickup: PlaceStop;
  drop: PlaceStop | null;
  activeRide: ActiveRide | null;
}) {
  const map = useMap();
  const prevPickupKey = useRef('');

  useEffect(() => {
    if (!map || drop || activeRide) return;
    const key = `${pickup.lat.toFixed(4)},${pickup.lng.toFixed(4)}`;
    if (prevPickupKey.current !== key) {
      prevPickupKey.current = key;
      map.panTo({ lat: pickup.lat, lng: pickup.lng });
      map.setZoom(14);
    }
  }, [map, pickup.lat, pickup.lng, drop, activeRide]);

  return null;
}

export function MapViewport({
  pickup,
  drop,
  selectedService,
  activeRide,
  mapPickTarget,
  onMapPick,
  onCancelMapPick,
  onUseCurrentLocation,
  onRouteComputed,
  locatingGps,
}: MapViewportProps) {
  const nearbyFleet = useMemo(() => {
    const offsets = [
      { dLat: 0.0042, dLng: 0.0038, type: 'bike' as const },
      { dLat: -0.0036, dLng: 0.0051, type: 'auto' as const },
      { dLat: 0.0029, dLng: -0.0048, type: 'bike' as const },
      { dLat: -0.0049, dLng: -0.0024, type: 'auto' as const },
      { dLat: 0.0061, dLng: -0.0012, type: 'bike' as const },
    ];
    return offsets.map((o, idx) => ({
      id: `fleet_${idx}`,
      lat: pickup.lat + o.dLat,
      lng: pickup.lng + o.dLng,
      type: o.type,
    }));
  }, [pickup.lat, pickup.lng]);

  const handleMapClick = (ev: MapMouseEvent) => {
    if (!mapPickTarget || !ev.detail.latLng) return;
    onMapPick({
      lat: ev.detail.latLng.lat,
      lng: ev.detail.latLng.lng,
    });
  };

  return (
    <div className="relative w-full h-full bg-slate-100 overflow-hidden">
      <GoogleMap
        mapId="DEMO_MAP_ID"
        defaultCenter={{ lat: pickup.lat, lng: pickup.lng }}
        defaultZoom={14}
        gestureHandling="greedy"
        disableDefaultUI
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        onClick={handleMapClick}
        style={{ width: '100%', height: '100%' }}
      >
        <CameraController pickup={pickup} drop={drop} activeRide={activeRide} />
        <RoutePolylineController
          pickup={pickup}
          drop={drop}
          onRouteComputed={onRouteComputed}
        />

        {/* Pickup Pin */}
        <AdvancedMarker position={{ lat: pickup.lat, lng: pickup.lng }} title="Pickup">
          <div className="flex flex-col items-center -translate-y-1/2">
            <div className="px-2.5 py-1 rounded-lg bg-slate-900 text-white text-[11px] font-semibold shadow-md whitespace-nowrap mb-1">
              Pickup
            </div>
            <div className="w-6 h-6 rounded-full bg-emerald-500 border-4 border-white shadow-lg flex items-center justify-center">
              <div className="w-2 h-2 rounded-full bg-white" />
            </div>
          </div>
        </AdvancedMarker>

        {/* Drop Pin */}
        {drop && (
          <AdvancedMarker position={{ lat: drop.lat, lng: drop.lng }} title="Drop">
            <div className="flex flex-col items-center -translate-y-1/2">
              <div className="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-[11px] font-semibold shadow-md whitespace-nowrap mb-1">
                Drop
              </div>
              <div className="w-6 h-6 rounded-full bg-rose-600 border-4 border-white shadow-lg flex items-center justify-center">
                <div className="w-2 h-2 rounded-full bg-white" />
              </div>
            </div>
          </AdvancedMarker>
        )}

        {/* Nearby idle fleet markers when not in active ride */}
        {!activeRide &&
          nearbyFleet.map((unit) => {
            const isHighlighted =
              (selectedService === 'bike' && unit.type === 'bike') ||
              ((selectedService === 'auto' || selectedService === 'e_rickshaw') &&
                unit.type === 'auto');
            return (
              <AdvancedMarker
                key={unit.id}
                position={{ lat: unit.lat, lng: unit.lng }}
                title={unit.type === 'bike' ? 'Nearby Bike' : 'Nearby Auto'}
              >
                <div
                  className={`px-2 py-1 rounded-full border shadow-md flex items-center gap-1 text-[11px] font-bold transition-transform ${
                    isHighlighted
                      ? 'bg-yellow-400 text-slate-950 border-slate-900 scale-105'
                      : 'bg-white text-slate-800 border-slate-300'
                  }`}
                >
                  <Navigation className="w-3 h-3" />
                  <span>{unit.type === 'bike' ? 'Bike' : 'Auto'}</span>
                </div>
              </AdvancedMarker>
            );
          })}

        {/* Active Animated Captain Marker */}
        {activeRide && activeRide.phase !== 'searching_captain' && (
          <AdvancedMarker
            position={activeRide.captainLocation}
            title={activeRide.captain.name}
          >
            <div className="flex flex-col items-center">
              <div className="px-2.5 py-1 rounded-lg bg-yellow-400 text-slate-950 border-2 border-slate-900 text-[11px] font-bold shadow-lg whitespace-nowrap mb-1">
                {activeRide.captain.vehiclePlate}
              </div>
              <div className="w-9 h-9 rounded-full bg-slate-900 text-yellow-400 border-2 border-white shadow-xl flex items-center justify-center">
                <Navigation className="w-4 h-4 fill-yellow-400" />
              </div>
            </div>
          </AdvancedMarker>
        )}
      </GoogleMap>

      {/* Map Pin-Drop Banner */}
      {mapPickTarget && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3 bg-slate-900 text-white px-4 py-2.5 rounded-2xl shadow-xl border border-slate-700 max-w-[92%]">
          <MapPin className="w-4 h-4 text-yellow-400 shrink-0" />
          <span className="text-xs sm:text-sm font-medium whitespace-nowrap">
            Tap anywhere on map to set {mapPickTarget === 'pickup' ? 'Pickup' : 'Drop'}
          </span>
          <button
            type="button"
            onClick={onCancelMapPick}
            className="min-h-[32px] px-2.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-semibold whitespace-nowrap shrink-0"
          >
            Cancel
          </button>
        </div>
      )}

      {/* Floating Re-center GPS Control */}
      <button
        type="button"
        onClick={onUseCurrentLocation}
        disabled={locatingGps}
        aria-label="Detect current GPS location"
        title="Use current GPS location"
        className="absolute bottom-4 right-4 z-10 min-h-[44px] min-w-[44px] px-3 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200 shadow-lg text-slate-900 hover:bg-yellow-50 active:scale-95 transition-all flex items-center gap-2 text-xs font-semibold"
      >
        <Crosshair className={`w-4 h-4 text-slate-900 ${locatingGps ? 'animate-spin' : ''}`} />
        <span className="hidden sm:inline whitespace-nowrap">
          {locatingGps ? 'Locating...' : 'My Location'}
        </span>
      </button>
    </div>
  );
}

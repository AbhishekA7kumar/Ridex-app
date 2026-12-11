export type ServiceType = 'bike' | 'auto' | 'e_rickshaw' | 'parcel' | 'travel';

export type PaymentMethod = 'upi' | 'cash' | 'wallet' | 'coins';

export type LanguageCode = 'en' | 'hi';

export type PowerPassTier = 'none' | 'weekly' | 'monthly';

export type AppTab = 'ride' | 'parcel' | 'travel' | 'profile';

export type WorkspaceMode = 'passenger' | 'captain';

export interface LatLngLiteral {
  lat: number;
  lng: number;
}

export interface PlaceStop {
  label: string;
  address: string;
  lat: number;
  lng: number;
  placeId?: string;
}

export interface RouteSummary {
  distanceMeters: number;
  durationMillis: number;
  path: LatLngLiteral[];
}

export interface FareQuote {
  serviceType: ServiceType;
  title: string;
  subtitle: string;
  etaMinutes: number;
  capacity: string;
  baseFare: number;
  perKm: number;
  distanceFare: number;
  platformFee: number;
  discount: number;
  totalFare: number;
  imageUrl: string;
}

export type RidePhase =
  | 'idle'
  | 'searching_captain'
  | 'captain_assigned'
  | 'captain_arrived'
  | 'ride_in_progress'
  | 'completed';

export interface CaptainProfile {
  id: string;
  name: string;
  rating: number;
  totalRides: number;
  phone: string;
  vehicleModel: string;
  vehiclePlate: string;
  serviceType: ServiceType;
}

export interface ActiveRide {
  id: string;
  serviceType: ServiceType;
  pickup: PlaceStop;
  drop: PlaceStop;
  distanceKm: number;
  durationMin: number;
  baseFare: number;
  distanceFare: number;
  discount: number;
  totalFare: number;
  paymentMethod: PaymentMethod;
  promoCode?: string;
  otp: string;
  phase: RidePhase;
  captain: CaptainProfile;
  captainLocation: LatLngLiteral;
  progressRatio: number;
  parcelNote?: string;
  receiverName?: string;
  receiverPhone?: string;
  createdAtIso: string;
}

export interface RideRecord {
  id: string;
  userId: string;
  serviceType: ServiceType;
  pickupAddress: string;
  pickupLat: number;
  pickupLng: number;
  dropAddress: string;
  dropLat: number;
  dropLng: number;
  distanceKm: number;
  durationMin: number;
  totalFare: number;
  paymentMethod: PaymentMethod;
  otp: string;
  captainName: string;
  vehicleModel: string;
  vehiclePlate: string;
  status: 'completed' | 'cancelled';
  passengerRating: number;
  promoCode?: string;
  createdAtIso: string;
}

export interface SavedPlace {
  id: string;
  userId: string;
  label: string;
  address: string;
  lat: number;
  lng: number;
  iconType: 'home' | 'work' | 'pin';
}

export interface UserProfile {
  uid: string;
  displayName: string;
  phone: string;
  email: string;
  rating: number;
  walletBalance: number;
  coins: number;
  preferredPayment: PaymentMethod;
  language: LanguageCode;
  activePowerPass: PowerPassTier;
  emergencyName: string;
  emergencyPhone: string;
}

export interface SupportClaim {
  id: string;
  userId: string;
  rideId?: string;
  topic: string;
  description: string;
  status: 'open' | 'resolved';
  createdAtIso: string;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  timeLabel: string;
  read: boolean;
}

export interface PromoOffer {
  code: string;
  title: string;
  description: string;
  discountPercent?: number;
  maxDiscount: number;
  flatDiscount?: number;
  minFare: number;
}

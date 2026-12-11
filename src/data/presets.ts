import type {
  AppNotification,
  CaptainProfile,
  FareQuote,
  PlaceStop,
  PowerPassTier,
  PromoOffer,
  RideRecord,
  SavedPlace,
  ServiceType,
} from '../types/ride';

export const VEHICLE_ASSETS = {
  bike: '/src/assets/images/bike_taxi_3d_1796879122332.jpg',
  auto: '/src/assets/images/auto_rickshaw_3d_1796879121071.jpg',
  parcel: '/src/assets/images/parcel_delivery_3d_1796879122535.jpg',
  travel: '/src/assets/images/travel_intercity_3d_1796879121665.jpg',
};

export const DEFAULT_PICKUP: PlaceStop = {
  label: 'Indiranagar 100 Feet Rd',
  address: '100 Feet Rd, HAL 2nd Stage, Indiranagar, Bengaluru',
  lat: 12.9784,
  lng: 77.6408,
};

export const POPULAR_PLACES: PlaceStop[] = [
  {
    label: 'MG Road Metro Station',
    address: 'Mahatma Gandhi Rd, Shivaji Nagar, Bengaluru',
    lat: 12.9756,
    lng: 77.6066,
  },
  {
    label: 'Koramangala 4th Block',
    address: '80 Feet Rd, 4th Block Koramangala, Bengaluru',
    lat: 12.9352,
    lng: 77.6245,
  },
  {
    label: 'Majestic Railway Station',
    address: 'Krantivira Sangolli Rayanna Station, Majestic, Bengaluru',
    lat: 12.9781,
    lng: 77.5714,
  },
  {
    label: 'HSR Layout Sector 2',
    address: '27th Main Rd, Sector 2, HSR Layout, Bengaluru',
    lat: 12.9121,
    lng: 77.6446,
  },
  {
    label: 'Whitefield ITPL Gate',
    address: 'ITPB Main Rd, Pattandur Agrahara, Whitefield, Bengaluru',
    lat: 12.9854,
    lng: 77.7366,
  },
  {
    label: 'Kempegowda International Airport',
    address: 'Terminal 1, Devanahalli, Bengaluru',
    lat: 13.1986,
    lng: 77.7066,
  },
];

export const DEFAULT_SAVED_PLACES: SavedPlace[] = [
  {
    id: 'saved_home',
    userId: 'guest',
    label: 'Home',
    address: '12th Main Rd, Indiranagar, Bengaluru',
    lat: 12.9718,
    lng: 77.6412,
    iconType: 'home',
  },
  {
    id: 'saved_work',
    userId: 'guest',
    label: 'Work',
    address: 'Bagmane Tech Park, CV Raman Nagar, Bengaluru',
    lat: 12.9806,
    lng: 77.6619,
    iconType: 'work',
  },
];

export const CAPTAIN_POOL: Record<ServiceType, CaptainProfile[]> = {
  bike: [
    {
      id: 'cap_bike_1',
      name: 'Rajesh Kumar',
      rating: 4.86,
      totalRides: 1420,
      phone: '+91 98450 32109',
      vehicleModel: 'Bajaj Pulsar 150',
      vehiclePlate: 'KA 05 MN 4821',
      serviceType: 'bike',
    },
    {
      id: 'cap_bike_2',
      name: 'Vikram Singh',
      rating: 4.91,
      totalRides: 980,
      phone: '+91 99801 77412',
      vehicleModel: 'Honda Shine SP',
      vehiclePlate: 'KA 03 JK 9104',
      serviceType: 'bike',
    },
  ],
  auto: [
    {
      id: 'cap_auto_1',
      name: 'Suresh Gowda',
      rating: 4.79,
      totalRides: 2310,
      phone: '+91 97412 65201',
      vehicleModel: 'Bajaj RE Compact',
      vehiclePlate: 'KA 01 AG 7732',
      serviceType: 'auto',
    },
    {
      id: 'cap_auto_2',
      name: 'Manjunath R',
      rating: 4.84,
      totalRides: 1850,
      phone: '+91 98862 41903',
      vehicleModel: 'TVS King Deluxe',
      vehiclePlate: 'KA 02 AD 3349',
      serviceType: 'auto',
    },
  ],
  e_rickshaw: [
    {
      id: 'cap_erick_1',
      name: 'Ramesh Yadav',
      rating: 4.75,
      totalRides: 760,
      phone: '+91 96114 20987',
      vehicleModel: 'Mahindra Treo EV',
      vehiclePlate: 'KA 04 EV 2190',
      serviceType: 'e_rickshaw',
    },
  ],
  parcel: [
    {
      id: 'cap_parcel_1',
      name: 'Arun Verma',
      rating: 4.92,
      totalRides: 1640,
      phone: '+91 99002 51823',
      vehicleModel: 'Hero Splendor+',
      vehiclePlate: 'KA 05 PQ 6412',
      serviceType: 'parcel',
    },
  ],
  travel: [
    {
      id: 'cap_travel_1',
      name: 'Mahesh Naik',
      rating: 4.88,
      totalRides: 1120,
      phone: '+91 98441 88920',
      vehicleModel: 'Piaggio Ape City+',
      vehiclePlate: 'KA 53 TR 1098',
      serviceType: 'travel',
    },
  ],
};

export const PROMO_OFFERS: PromoOffer[] = [
  {
    code: 'FIRST50',
    title: '50% OFF up to ₹30',
    description: 'Valid on your first Bike Taxi or Auto booking',
    discountPercent: 50,
    maxDiscount: 30,
    minFare: 25,
  },
  {
    code: 'RYDEX20',
    title: 'Flat ₹20 OFF',
    description: 'Save ₹20 on rides above ₹60',
    flatDiscount: 20,
    maxDiscount: 20,
    minFare: 60,
  },
  {
    code: 'BIKE15',
    title: 'Flat ₹15 OFF',
    description: 'Quick commuter discount on rides above ₹40',
    flatDiscount: 15,
    maxDiscount: 15,
    minFare: 40,
  },
];

export const INITIAL_RIDE_HISTORY: RideRecord[] = [
  {
    id: 'ride_seed_1',
    userId: 'guest',
    serviceType: 'bike',
    pickupAddress: 'Indiranagar 100 Feet Rd',
    pickupLat: 12.9784,
    pickupLng: 77.6408,
    dropAddress: 'MG Road Metro Station',
    dropLat: 12.9756,
    dropLng: 77.6066,
    distanceKm: 4.4,
    durationMin: 13,
    totalFare: 42,
    paymentMethod: 'upi',
    otp: '4829',
    captainName: 'Rajesh Kumar',
    vehicleModel: 'Bajaj Pulsar 150',
    vehiclePlate: 'KA 05 MN 4821',
    status: 'completed',
    passengerRating: 5,
    createdAtIso: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'ride_seed_2',
    userId: 'guest',
    serviceType: 'auto',
    pickupAddress: 'Koramangala 4th Block',
    pickupLat: 12.9352,
    pickupLng: 77.6245,
    dropAddress: 'HSR Layout Sector 2',
    dropLat: 12.9121,
    dropLng: 77.6446,
    distanceKm: 3.8,
    durationMin: 15,
    totalFare: 64,
    paymentMethod: 'cash',
    otp: '7391',
    captainName: 'Suresh Gowda',
    vehicleModel: 'Bajaj RE Compact',
    vehiclePlate: 'KA 01 AG 7732',
    status: 'completed',
    passengerRating: 5,
    createdAtIso: new Date(Date.now() - 172800000).toISOString(),
  },
];

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif_1',
    title: 'Flat ₹20 off on your next Auto ride',
    body: 'Use code RYDEX20 before midnight on rides above ₹60.',
    timeLabel: '2h ago',
    read: false,
  },
  {
    id: 'notif_2',
    title: 'Helmet safety reminder',
    body: 'Every rydex Bike Captain carries a sanitized pillion helmet for your trip.',
    timeLabel: '1d ago',
    read: true,
  },
  {
    id: 'notif_3',
    title: 'Power Pass Weekly is live at ₹49',
    body: 'Get ₹10 instant off on every ride for 7 days with zero surge pricing.',
    timeLabel: '3d ago',
    read: true,
  },
];

export const HELP_TOPICS = [
  {
    q: 'How does the 4-digit Ride OTP work?',
    a: 'Once a Captain accepts your ride, a unique 4-digit OTP appears on your screen. Share it with your Captain at pickup so the trip only begins with your confirmation.',
  },
  {
    q: 'What if the Captain asks for extra fare?',
    a: 'All rydex Bike Taxi and Auto fares are calculated upfront. Never pay more than the final receipt shown on your screen; report overcharging immediately under Claims.',
  },
  {
    q: 'Can I send parcels without riding?',
    a: 'Yes! Switch to the Parcel tab, enter pickup and receiver contact details, and a verified Bike Captain will deliver packages up to 5 kg.',
  },
  {
    q: 'How do Rydex Coins work?',
    a: 'You earn Rydex Coins on every completed trip and referral. 10 Rydex Coins equal ₹1, and you can pay directly with Coins at checkout.',
  },
];

export function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const s1 = Math.sin(dLat / 2);
  const s2 = Math.sin(dLng / 2);
  const c =
    s1 * s1 +
    Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * s2 * s2;
  return Math.max(0.8, 2 * R * Math.atan2(Math.sqrt(c), Math.sqrt(1 - c)));
}

export function calculateFareQuotes(
  distanceKm: number,
  durationMin: number,
  promoCode?: string,
  powerPass: PowerPassTier = 'none'
): FareQuote[] {
  const safeKm = Math.max(1, Number(distanceKm.toFixed(1)));
  const safeMin = Math.max(4, durationMin);

  const rawQuotes: Array<{
    serviceType: ServiceType;
    title: string;
    subtitle: string;
    etaMinutes: number;
    capacity: string;
    baseFare: number;
    perKm: number;
    platformFee: number;
    imageUrl: string;
  }> = [
    {
      serviceType: 'bike',
      title: 'Bike Taxi',
      subtitle: 'Fastest through traffic · ₹11/km · Helmet included',
      etaMinutes: 2,
      capacity: '1 Seat',
      baseFare: 0,
      perKm: 11,
      platformFee: 0,
      imageUrl: VEHICLE_ASSETS.bike,
    },
    {
      serviceType: 'auto',
      title: 'Auto',
      subtitle: 'Doorstep pickup · ₹16/km · Spacious 3-seater',
      etaMinutes: 3,
      capacity: '3 Seats',
      baseFare: 0,
      perKm: 16,
      platformFee: 0,
      imageUrl: VEHICLE_ASSETS.auto,
    },
    {
      serviceType: 'e_rickshaw',
      title: 'E-Rickshaw',
      subtitle: 'Zero emission · ₹13/km · Short hops',
      etaMinutes: 4,
      capacity: '4 Seats',
      baseFare: 0,
      perKm: 13,
      platformFee: 0,
      imageUrl: VEHICLE_ASSETS.auto,
    },
  ];

  const promo = PROMO_OFFERS.find((p) => p.code.toUpperCase() === (promoCode || '').trim().toUpperCase());

  return rawQuotes.map((q) => {
    const distanceFare = Math.ceil(Number((safeKm * q.perKm).toFixed(2)));
    const subtotal = q.baseFare + distanceFare + q.platformFee;
    let discount = 0;

    if (promo && subtotal >= promo.minFare) {
      if (promo.flatDiscount) {
        discount = Math.min(promo.flatDiscount, promo.maxDiscount);
      } else if (promo.discountPercent) {
        discount = Math.min(Math.round((subtotal * promo.discountPercent) / 100), promo.maxDiscount);
      }
    }

    if (powerPass === 'weekly') {
      discount += 10;
    } else if (powerPass === 'monthly') {
      discount += 15;
    }

    const totalFare = Math.max(15, subtotal - discount);

    return {
      serviceType: q.serviceType,
      title: q.title,
      subtitle: `${q.subtitle} · ${Math.round(safeMin)} min trip`,
      etaMinutes: q.etaMinutes,
      capacity: q.capacity,
      baseFare: q.baseFare,
      perKm: q.perKm,
      distanceFare,
      platformFee: q.platformFee,
      discount,
      totalFare,
      imageUrl: q.imageUrl,
    };
  });
}

export function generateOtp(): string {
  return String(Math.floor(1000 + Math.random() * 9000));
}

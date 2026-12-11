import type { LanguageCode } from '../types/ride';

export interface TranslationDict {
  appName: string;
  passengerMode: string;
  captainMode: string;
  tabRide: string;
  tabParcel: string;
  tabTravel: string;
  tabProfile: string;
  pickupPlaceholder: string;
  whereToGo: string;
  suggestedPlaces: string;
  everythingInMinutes: string;
  affordableRides: string;
  autoTitle: string;
  eRickshawTitle: string;
  beatTraffic: string;
  bikeTaxiTitle: string;
  allServices: string;
  selectRide: string;
  bookBike: string;
  bookAuto: string;
  bookERickshaw: string;
  bookParcel: string;
  bookTravel: string;
  fareBreakdown: string;
  applyPromo: string;
  searchingCaptain: string;
  captainOnTheWay: string;
  captainArrived: string;
  rideInProgress: string;
  rideCompleted: string;
  shareOtpWithCaptain: string;
  verifyOtpAndStart: string;
  completeRide: string;
  cancelRide: string;
  sosSafety: string;
  callCaptain: string;
  shareTrip: string;
  profileTitle: string;
  changeLanguage: string;
  myRating: string;
  help: string;
  payment: string;
  myRides: string;
  safety: string;
  referAndEarn: string;
  referSub: string;
  myRewards: string;
  powerPass: string;
  raftarCoins: string;
  notifications: string;
  claims: string;
  signInGoogle: string;
  signOut: string;
  settings: string;
  logout: string;
}

export const TRANSLATIONS: Record<LanguageCode, TranslationDict> = {
  en: {
    appName: 'rydex',
    passengerMode: 'Passenger',
    captainMode: 'Captain',
    tabRide: 'Ride',
    tabParcel: 'Parcel',
    tabTravel: 'Travel',
    tabProfile: 'Profile',
    pickupPlaceholder: 'Current pickup location',
    whereToGo: 'Where do you want to go?',
    suggestedPlaces: 'Suggested places for you',
    everythingInMinutes: 'Everything in minutes',
    affordableRides: 'Affordable rides',
    autoTitle: 'Auto',
    eRickshawTitle: 'E-Rickshaw',
    beatTraffic: 'Beat the traffic',
    bikeTaxiTitle: 'Bike Taxi',
    allServices: 'All Services',
    selectRide: 'Choose your ride',
    bookBike: 'Book Bike Taxi',
    bookAuto: 'Book Auto',
    bookERickshaw: 'Book E-Rickshaw',
    bookParcel: 'Send Parcel Now',
    bookTravel: 'Book Travel Package',
    fareBreakdown: 'Fare Breakdown',
    applyPromo: 'Apply Promo',
    searchingCaptain: 'Finding nearest Captain...',
    captainOnTheWay: 'Captain is on the way',
    captainArrived: 'Captain has arrived at pickup',
    rideInProgress: 'On your way to drop',
    rideCompleted: 'You have arrived!',
    shareOtpWithCaptain: 'Share OTP with Captain',
    verifyOtpAndStart: 'Verify OTP & Start Ride',
    completeRide: 'Finish Ride & Pay',
    cancelRide: 'Cancel Ride',
    sosSafety: 'SOS',
    callCaptain: 'Call / Chat',
    shareTrip: 'Share Trip',
    profileTitle: 'Profile',
    changeLanguage: 'Change Language',
    myRating: 'My Rating',
    help: 'Help',
    payment: 'Payment',
    myRides: 'My Rides',
    safety: 'Safety',
    referAndEarn: 'Refer and Earn',
    referSub: 'Get ₹50',
    myRewards: 'My Rewards',
    powerPass: 'Power Pass',
    raftarCoins: 'Rydex Coins',
    notifications: 'Notifications',
    claims: 'Claims',
    signInGoogle: 'Sync with Google',
    signOut: 'Sign Out',
    settings: 'Settings',
    logout: 'Logout',
  },
  hi: {
    appName: 'rydex',
    passengerMode: 'Yatri',
    captainMode: 'Captain',
    tabRide: 'Ride',
    tabParcel: 'Parcel',
    tabTravel: 'Travel',
    tabProfile: 'Profile',
    pickupPlaceholder: 'Aapka pickup location',
    whereToGo: 'Kahan jaana hai aapko?',
    suggestedPlaces: 'Aapke liye popular jagah',
    everythingInMinutes: 'Sab kuch kuch hi minutes mein',
    affordableRides: 'Sasti aur aaramdayak ride',
    autoTitle: 'Auto',
    eRickshawTitle: 'E-Rickshaw',
    beatTraffic: 'Traffic ko piche chhodein',
    bikeTaxiTitle: 'Bike Taxi',
    allServices: 'Saari Services',
    selectRide: 'Apni ride chunein',
    bookBike: 'Bike Taxi Book Karein',
    bookAuto: 'Auto Book Karein',
    bookERickshaw: 'E-Rickshaw Book Karein',
    bookParcel: 'Parcel Bhejein',
    bookTravel: 'Travel Package Book Karein',
    fareBreakdown: 'Kiraye ka Hisab',
    applyPromo: 'Promo Lagayein',
    searchingCaptain: 'Paas ke Captain dhundh rahe hain...',
    captainOnTheWay: 'Captain aapki taraf aa rahe hain',
    captainArrived: 'Captain pickup par pahunch gaye',
    rideInProgress: 'Aapki ride chal rahi hai',
    rideCompleted: 'Aap manzil par pahunch gaye!',
    shareOtpWithCaptain: 'Captain ko ye OTP batayein',
    verifyOtpAndStart: 'OTP Verify karke Ride Shuru Karein',
    completeRide: 'Ride Complete & Pay',
    cancelRide: 'Ride Cancel Karein',
    sosSafety: 'SOS',
    callCaptain: 'Call / Message',
    shareTrip: 'Trip Share Karein',
    profileTitle: 'Profile',
    changeLanguage: 'Bhasha Badlein',
    myRating: 'Meri Rating',
    help: 'Madad (Help)',
    payment: 'Payment & Wallet',
    myRides: 'Meri Rides',
    safety: 'Suraksha (Safety)',
    referAndEarn: 'Refer aur Kamayein',
    referSub: '₹50 Paayein',
    myRewards: 'Mere Rewards',
    powerPass: 'Power Pass',
    raftarCoins: 'Rydex Coins',
    notifications: 'Alerts',
    claims: 'Claims & Insurance',
    signInGoogle: 'Google se Sync Karein',
    signOut: 'Sign Out',
    settings: 'Settings',
    logout: 'Logout',
  },
};

import { useState } from 'react';
import {
  Award,
  Bell,
  Check,
  ChevronRight,
  CircleDollarSign,
  Copy,
  CreditCard,
  Gift,
  HelpCircle,
  History,
  Languages,
  LogIn,
  LogOut,
  Phone,
  Settings,
  Shield,
  ShieldCheck,
  Star,
  Ticket,
  User,
  X,
} from 'lucide-react';
import { HELP_TOPICS, PROMO_OFFERS } from '../data/presets';
import { PWAInstallButton } from './PWAInstallButton';
import type { TranslationDict } from '../i18n/translations';
import type {
  AppNotification,
  LanguageCode,
  PaymentMethod,
  PlaceStop,
  PowerPassTier,
  RideRecord,
  SupportClaim,
  UserProfile,
} from '../types/ride';
import type { User as FirebaseUser } from 'firebase/auth';

type ProfileSheetId =
  | null
  | 'edit_profile'
  | 'rating'
  | 'help'
  | 'payment'
  | 'my_rides'
  | 'safety'
  | 'refer'
  | 'rewards'
  | 'power_pass'
  | 'coins'
  | 'notifications'
  | 'claims'
  | 'settings';

interface ProfileTabProps {
  t: TranslationDict;
  user: FirebaseUser | null;
  authBusy: boolean;
  profile: UserProfile;
  rideHistory: RideRecord[];
  claims: SupportClaim[];
  notifications: AppNotification[];
  onSignInGoogle: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onResendVerification?: () => Promise<boolean>;
  onUpdateProfile: (patch: Partial<UserProfile>) => Promise<void>;
  onSubmitClaim: (claim: {
    rideId?: string;
    topic: string;
    description: string;
  }) => Promise<SupportClaim>;
  onMarkAllNotificationsRead: () => void;
  onApplyPromoAndBook: (code: string) => void;
  onRebookRide: (pickup: PlaceStop, drop: PlaceStop) => void;
  onSwitchToCaptainMode: () => void;
  onNotifyToast: (msg: string) => void;
}

export function ProfileTab({
  t,
  user,
  authBusy,
  profile,
  rideHistory,
  claims,
  notifications,
  onSignInGoogle,
  onSignOut,
  onResendVerification,
  onUpdateProfile,
  onSubmitClaim,
  onMarkAllNotificationsRead,
  onApplyPromoAndBook,
  onRebookRide,
  onSwitchToCaptainMode,
  onNotifyToast,
}: ProfileTabProps) {
  const [activeSheet, setActiveSheet] = useState<ProfileSheetId>(null);
  const [editName, setEditName] = useState(profile.displayName);
  const [editPhone, setEditPhone] = useState(profile.phone);
  const [emergencyName, setEmergencyName] = useState(profile.emergencyName);
  const [emergencyPhone, setEmergencyPhone] = useState(profile.emergencyPhone);
  const [helpQuery, setHelpQuery] = useState('');
  const [claimTopic, setClaimTopic] = useState('Overcharged / Fare Issue');
  const [claimDesc, setClaimDesc] = useState('');
  const [claimRideId, setClaimRideId] = useState('');
  const [rideAlertsEnabled, setRideAlertsEnabled] = useState(true);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const toggleLanguage = async () => {
    const nextLang: LanguageCode = profile.language === 'en' ? 'hi' : 'en';
    await onUpdateProfile({ language: nextLang });
    onNotifyToast(
      nextLang === 'hi'
        ? 'Language switched to Hinglish / हिंदी'
        : 'Language switched to English'
    );
  };

  const handleSaveProfile = async () => {
    if (!editName.trim() || editPhone.trim().length < 4) return;
    await onUpdateProfile({
      displayName: editName.trim(),
      phone: editPhone.trim(),
    });
    setActiveSheet(null);
    onNotifyToast('Profile updated');
  };

  const handleAddMoney = async (amount: number) => {
    await onUpdateProfile({ walletBalance: profile.walletBalance + amount });
    onNotifyToast(`₹${amount} added to Rydex Wallet`);
  };

  const handleActivatePass = async (tier: PowerPassTier, price: number) => {
    await onUpdateProfile({
      activePowerPass: tier,
      walletBalance: Math.max(0, profile.walletBalance - price),
    });
    onNotifyToast(
      tier === 'weekly'
        ? '7-Day Power Pass activated!'
        : '30-Day Power Pass activated!'
    );
  };

  const handleCreateClaim = async () => {
    if (claimDesc.trim().length < 5) {
      onNotifyToast('Please describe your issue (at least 5 characters).');
      return;
    }
    await onSubmitClaim({
      rideId: claimRideId || undefined,
      topic: claimTopic,
      description: claimDesc.trim(),
    });
    setClaimDesc('');
    onNotifyToast('Claim submitted. Support team will respond shortly.');
  };

  const menuRows: Array<{
    id: ProfileSheetId;
    label: string;
    sub?: string;
    badge?: string;
    icon: React.ReactNode;
  }> = [
    { id: 'help', label: t.help, icon: <HelpCircle className="w-5 h-5" /> },
    {
      id: 'payment',
      label: t.payment,
      sub: `Wallet ₹${profile.walletBalance} · ${profile.preferredPayment.toUpperCase()}`,
      icon: <CreditCard className="w-5 h-5" />,
    },
    {
      id: 'my_rides',
      label: t.myRides,
      sub: `${rideHistory.length} trips`,
      icon: <History className="w-5 h-5" />,
    },
    { id: 'safety', label: t.safety, icon: <Shield className="w-5 h-5" /> },
    {
      id: 'refer',
      label: t.referAndEarn,
      sub: t.referSub,
      icon: <Gift className="w-5 h-5" />,
    },
    { id: 'rewards', label: t.myRewards, icon: <Award className="w-5 h-5" /> },
    {
      id: 'power_pass',
      label: t.powerPass,
      sub:
        profile.activePowerPass === 'none'
          ? 'Save ₹10–₹15 every ride'
          : `${profile.activePowerPass === 'weekly' ? 'Weekly' : 'Monthly'} Pass Active`,
      icon: <Ticket className="w-5 h-5" />,
    },
    {
      id: 'coins',
      label: t.raftarCoins,
      sub: `${profile.coins} Coins (₹${Math.floor(profile.coins / 10)})`,
      icon: <CircleDollarSign className="w-5 h-5" />,
    },
    {
      id: 'notifications',
      label: t.notifications,
      sub: unreadCount > 0 ? `${unreadCount} unread` : undefined,
      icon: <Bell className="w-5 h-5" />,
    },
    {
      id: 'claims',
      label: t.claims,
      sub: claims.length > 0 ? `${claims.length} submitted` : undefined,
      icon: <ShieldCheck className="w-5 h-5" />,
    },
    {
      id: 'settings',
      label: t.settings,
      sub: `Language (${profile.language.toUpperCase()}) · ${t.logout}`,
      icon: <Settings className="w-5 h-5" />,
    },
  ];

  return (
    <div className="flex-1 overflow-y-auto clean-scroll bg-slate-50">
      {/* Header matching Screenshot 1 */}
      <div className="px-4 pt-4 pb-3 bg-white border-b border-slate-100 flex items-center justify-between gap-3 sticky top-0 z-10">
        <h2 className="text-xl font-bold text-slate-950">{t.profileTitle}</h2>
        <button
          type="button"
          onClick={() => void toggleLanguage()}
          className="min-h-[40px] px-3.5 rounded-full border-2 border-yellow-400 bg-white hover:bg-yellow-50 text-slate-900 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
        >
          <Languages className="w-4 h-4 text-slate-900" />
          <span>{t.changeLanguage}</span>
          <span className="text-slate-500 font-normal">
            ({profile.language === 'en' ? 'EN' : 'HI'})
          </span>
        </button>
      </div>

      <div className="p-4 space-y-4">
        {/* User Card + Rating matching Screenshot 1 */}
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
          <button
            type="button"
            onClick={() => {
              setEditName(profile.displayName);
              setEditPhone(profile.phone);
              setActiveSheet('edit_profile');
            }}
            className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-slate-50 transition-colors"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-12 h-12 rounded-full border-2 border-slate-800 bg-slate-100 flex items-center justify-center text-slate-700 shrink-0">
                <User className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <div className="text-base font-bold text-slate-900 truncate">
                  {profile.displayName}
                </div>
                <div className="text-sm font-mono text-slate-500 tabular-nums">
                  {profile.phone}
                </div>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />
          </button>

          <div className="h-px bg-slate-100 mx-4" />

          <button
            type="button"
            onClick={() => setActiveSheet('rating')}
            className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 transition-colors"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-full flex items-center justify-center">
                <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
              </div>
              <span className="text-sm font-bold text-slate-900 tabular-nums">
                {profile.rating.toFixed(2)} {t.myRating}
              </span>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />
          </button>
        </div>

        {/* Account Sync & Captain Mode Quick Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {user ? (
            <button
              type="button"
              onClick={() => setActiveSheet('settings')}
              disabled={authBusy}
              className="min-h-[48px] px-4 py-2.5 rounded-2xl bg-white border border-slate-200 hover:border-slate-900 flex items-center justify-between text-left"
            >
              <div className="min-w-0">
                <div
                  className={`text-xs font-bold ${
                    user.emailVerified ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  {user.emailVerified ? 'Account Synced' : 'Email Unverified'}
                </div>
                <div className="text-[11px] text-slate-500 truncate">
                  {user.email}
                </div>
              </div>
              <Settings className="w-4 h-4 text-slate-600 shrink-0" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void onSignInGoogle()}
              disabled={authBusy}
              className="min-h-[48px] px-4 py-2.5 rounded-2xl bg-white border border-slate-200 hover:border-slate-900 flex items-center justify-between text-left"
            >
              <div>
                <div className="text-xs font-bold text-slate-900">
                  {t.signInGoogle}
                </div>
                <div className="text-[11px] text-slate-500">
                  Save rides & places to cloud
                </div>
              </div>
              <LogIn className="w-4 h-4 text-slate-900 shrink-0" />
            </button>
          )}

          <button
            type="button"
            onClick={onSwitchToCaptainMode}
            className="min-h-[48px] px-4 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white flex items-center justify-between text-left"
          >
            <div>
              <div className="text-xs font-bold text-yellow-400">
                Earn with rydex
              </div>
              <div className="text-[11px] text-slate-300">
                Switch to Captain Mode
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-yellow-400 shrink-0" />
          </button>
        </div>

        {/* All 10 Menu Items matching Screenshot 1 */}
        <div className="bg-white rounded-3xl border border-slate-200/80 divide-y divide-slate-100 overflow-hidden">
          {menuRows.map((row) => (
            <button
              key={row.id}
              type="button"
              onClick={() => setActiveSheet(row.id)}
              className="w-full min-h-[60px] px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-50 transition-colors"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-slate-50 text-slate-700 flex items-center justify-center shrink-0">
                  {row.icon}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-900">
                    {row.label}
                  </div>
                  {row.sub && (
                    <div className="text-xs text-slate-500 truncate mt-0.5">
                      {row.sub}
                    </div>
                  )}
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
            </button>
          ))}
        </div>
      </div>

      {/* INTERACTIVE DETAIL SHEET FOR EVERY PROFILE ITEM */}
      {activeSheet && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-lg max-h-[85vh] rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden shadow-2xl">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between shrink-0">
              <h3 className="text-base font-bold text-slate-900">
                {activeSheet === 'edit_profile' && 'Edit Profile'}
                {activeSheet === 'rating' && t.myRating}
                {activeSheet === 'help' && t.help}
                {activeSheet === 'payment' && t.payment}
                {activeSheet === 'my_rides' && t.myRides}
                {activeSheet === 'safety' && t.safety}
                {activeSheet === 'refer' && t.referAndEarn}
                {activeSheet === 'rewards' && t.myRewards}
                {activeSheet === 'power_pass' && t.powerPass}
                {activeSheet === 'coins' && t.raftarCoins}
                {activeSheet === 'notifications' && t.notifications}
                {activeSheet === 'claims' && t.claims}
                {activeSheet === 'settings' && t.settings}
              </h3>
              <button
                type="button"
                onClick={() => setActiveSheet(null)}
                aria-label="Close"
                className="min-h-[40px] min-w-[40px] rounded-xl hover:bg-slate-100 flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto clean-scroll p-5 space-y-3.5">
              {activeSheet === 'edit_profile' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Mobile Number
                    </label>
                    <input
                      type="tel"
                      value={editPhone}
                      onChange={(e) => setEditPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:border-slate-900"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleSaveProfile()}
                    className="w-full min-h-[46px] rounded-xl bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-bold text-sm"
                  >
                    Save Changes
                  </button>
                </div>
              )}

              {activeSheet === 'rating' && (
                <div className="space-y-4 text-center">
                  <div className="p-5 rounded-2xl bg-yellow-50 border border-yellow-200">
                    <div className="text-3xl font-bold font-mono text-slate-950 tabular-nums">
                      {profile.rating.toFixed(2)} ★
                    </div>
                    <div className="text-xs text-slate-600 mt-1">
                      Based on Captain feedback across your recent Bike & Auto trips
                    </div>
                  </div>
                  <div className="text-left space-y-2 text-xs text-slate-600">
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <span className="font-bold text-slate-900">On-time pickup:</span>{' '}
                      Captains appreciate when you are ready at the pinned gate.
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <span className="font-bold text-slate-900">Quick OTP handoff:</span>{' '}
                      Sharing your 4-digit OTP keeps dispatch smooth.
                    </div>
                  </div>
                </div>
              )}

              {activeSheet === 'help' && (
                <div className="space-y-3">
                  <input
                    type="text"
                    value={helpQuery}
                    onChange={(e) => setHelpQuery(e.target.value)}
                    placeholder="Search FAQs (OTP, fare, parcel, coins)..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-slate-900"
                  />
                  {HELP_TOPICS.filter(
                    (h) =>
                      !helpQuery.trim() ||
                      h.q.toLowerCase().includes(helpQuery.toLowerCase()) ||
                      h.a.toLowerCase().includes(helpQuery.toLowerCase())
                  ).map((item) => (
                    <div
                      key={item.q}
                      className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1"
                    >
                      <div className="text-sm font-bold text-slate-900">
                        {item.q}
                      </div>
                      <div className="text-xs text-slate-600 leading-relaxed">
                        {item.a}
                      </div>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => setActiveSheet('claims')}
                    className="w-full min-h-[44px] rounded-xl bg-slate-900 text-white text-xs font-bold"
                  >
                    Still need help? Raise a Support Claim
                  </button>
                </div>
              )}

              {activeSheet === 'payment' && (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-slate-900 text-white flex items-center justify-between">
                    <div>
                      <div className="text-xs text-slate-300">Rydex Wallet Balance</div>
                      <div className="text-2xl font-bold font-mono text-yellow-400 tabular-nums mt-0.5">
                        ₹{profile.walletBalance}
                      </div>
                    </div>
                    <div className="flex gap-1.5">
                      {[100, 200, 500].map((amt) => (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => void handleAddMoney(amt)}
                          className="min-h-[38px] px-2.5 rounded-xl bg-yellow-400 text-slate-950 text-xs font-bold hover:bg-yellow-300"
                        >
                          +₹{amt}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="text-xs font-bold text-slate-600 mb-2">
                      Default Payment Method
                    </div>
                    <div className="space-y-2">
                      {(
                        [
                          { id: 'upi', label: 'UPI (GPay / PhonePe / Paytm)' },
                          { id: 'cash', label: 'Cash to Captain' },
                          { id: 'wallet', label: `Rydex Wallet (₹${profile.walletBalance})` },
                          { id: 'coins', label: `Rydex Coins (${profile.coins})` },
                        ] as Array<{ id: PaymentMethod; label: string }>
                      ).map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => void onUpdateProfile({ preferredPayment: m.id })}
                          className={`w-full min-h-[46px] px-4 rounded-xl border flex items-center justify-between text-sm font-semibold ${
                            profile.preferredPayment === m.id
                              ? 'border-slate-900 bg-yellow-50 text-slate-950'
                              : 'border-slate-200 text-slate-700'
                          }`}
                        >
                          <span>{m.label}</span>
                          {profile.preferredPayment === m.id && (
                            <Check className="w-4 h-4 text-slate-900" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeSheet === 'my_rides' && (
                <div className="space-y-3">
                  {rideHistory.length === 0 ? (
                    <div className="text-center py-8 text-sm text-slate-500">
                      No rides yet. Book your first Bike Taxi or Auto!
                    </div>
                  ) : (
                    rideHistory.map((r) => (
                      <div
                        key={r.id}
                        className="p-3.5 rounded-2xl border border-slate-200 bg-white space-y-2"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold uppercase text-slate-900">
                            {r.serviceType.replace('_', '-')} · {r.status}
                          </span>
                          <span className="font-mono font-bold text-slate-950 tabular-nums">
                            ₹{r.totalFare}
                          </span>
                        </div>
                        <div className="text-xs text-slate-600 space-y-1">
                          <div className="truncate">From: {r.pickupAddress}</div>
                          <div className="truncate">To: {r.dropAddress}</div>
                        </div>
                        <div className="flex items-center justify-between pt-1 border-t border-slate-100 text-[11px] text-slate-500">
                          <span>
                            {r.captainName} · {r.vehiclePlate}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setActiveSheet(null);
                              onRebookRide(
                                {
                                  label: r.pickupAddress,
                                  address: r.pickupAddress,
                                  lat: r.pickupLat,
                                  lng: r.pickupLng,
                                },
                                {
                                  label: r.dropAddress,
                                  address: r.dropAddress,
                                  lat: r.dropLat,
                                  lng: r.dropLng,
                                }
                              );
                            }}
                            className="font-bold text-slate-900 hover:underline"
                          >
                            Book Again
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeSheet === 'safety' && (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 space-y-2">
                    <div className="text-sm font-bold text-rose-800">
                      24×7 Emergency SOS Helpline
                    </div>
                    <p className="text-xs text-rose-700">
                      Save a trusted family contact. During any active ride, the SOS button alerts them with your live GPS coordinates.
                    </p>
                    <a
                      href="tel:112"
                      className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-xl bg-rose-600 text-white text-xs font-bold"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      Call 112 Emergency
                    </a>
                  </div>

                  <div className="space-y-2.5">
                    <div className="text-xs font-bold text-slate-700">
                      Trusted Emergency Contact
                    </div>
                    <input
                      type="text"
                      value={emergencyName}
                      onChange={(e) => setEmergencyName(e.target.value)}
                      placeholder="Contact Name"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                    <input
                      type="tel"
                      value={emergencyPhone}
                      onChange={(e) => setEmergencyPhone(e.target.value)}
                      placeholder="Contact Phone"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono"
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        await onUpdateProfile({
                          emergencyName: emergencyName.trim() || 'Family Emergency',
                          emergencyPhone: emergencyPhone.trim() || '112',
                        });
                        onNotifyToast('Emergency contact saved');
                      }}
                      className="w-full min-h-[44px] rounded-xl bg-slate-900 text-white text-xs font-bold"
                    >
                      Save Emergency Contact
                    </button>
                  </div>
                </div>
              )}

              {activeSheet === 'refer' && (
                <div className="space-y-4 text-center">
                  <div className="p-5 rounded-2xl bg-yellow-50 border border-yellow-300 space-y-2">
                    <Gift className="w-8 h-8 text-slate-900 mx-auto" />
                    <div className="text-lg font-bold text-slate-900">
                      Invite Friends & Get ₹50
                    </div>
                    <p className="text-xs text-slate-600">
                      Share your referral code. Your friend gets 50% off their first Bike Taxi or Auto ride and you earn 500 Rydex Coins (₹50).
                    </p>
                    <div className="mt-2 px-4 py-2.5 rounded-xl bg-white border border-dashed border-slate-400 font-mono font-bold text-base text-slate-950 tracking-wider">
                      RYDEX50
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        if (navigator.clipboard) {
                          void navigator.clipboard.writeText('RYDEX50');
                        }
                        onNotifyToast('Referral code RYDEX50 copied!');
                      }}
                      className="min-h-[44px] rounded-xl border border-slate-200 text-xs font-bold flex items-center justify-center gap-1.5"
                    >
                      <Copy className="w-4 h-4" />
                      Copy Code
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await onUpdateProfile({ coins: profile.coins + 50 });
                        onNotifyToast('Referral bonus +50 Coins credited!');
                      }}
                      className="min-h-[44px] rounded-xl bg-yellow-400 text-slate-950 text-xs font-bold"
                    >
                      Claim Demo Bonus
                    </button>
                  </div>
                </div>
              )}

              {activeSheet === 'rewards' && (
                <div className="space-y-3">
                  {PROMO_OFFERS.map((offer) => (
                    <div
                      key={offer.code}
                      className="p-4 rounded-2xl border border-slate-200 bg-white flex items-center justify-between gap-3"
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
                      <button
                        type="button"
                        onClick={() => {
                          setActiveSheet(null);
                          onApplyPromoAndBook(offer.code);
                        }}
                        className="min-h-[40px] px-3.5 rounded-xl bg-yellow-400 text-slate-950 text-xs font-bold shrink-0"
                      >
                        Use Now
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {activeSheet === 'power_pass' && (
                <div className="space-y-3">
                  <div className="p-4 rounded-2xl bg-slate-900 text-white">
                    <div className="text-xs text-yellow-400 font-semibold">
                      Current Status
                    </div>
                    <div className="text-base font-bold mt-0.5">
                      {profile.activePowerPass === 'none'
                        ? 'No Active Power Pass'
                        : `${profile.activePowerPass.toUpperCase()} Power Pass Active`}
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl border border-slate-200 space-y-2">
                    <div className="flex justify-between items-center">
                      <div className="text-sm font-bold text-slate-900">
                        7-Day Commuter Pass
                      </div>
                      <div className="font-mono font-bold text-slate-950">₹49</div>
                    </div>
                    <p className="text-xs text-slate-600">
                      Flat ₹10 instant off on every Bike & Auto ride for 7 days.
                    </p>
                    <button
                      type="button"
                      onClick={() => void handleActivatePass('weekly', 49)}
                      className="w-full min-h-[42px] rounded-xl bg-yellow-400 hover:bg-yellow-300 text-slate-950 text-xs font-bold"
                    >
                      {profile.activePowerPass === 'weekly'
                        ? 'Active'
                        : 'Activate Weekly Pass (₹49)'}
                    </button>
                  </div>

                  <div className="p-4 rounded-2xl border border-slate-200 space-y-2">
                    <div className="flex justify-between items-center">
                      <div className="text-sm font-bold text-slate-900">
                        30-Day Pro Pass
                      </div>
                      <div className="font-mono font-bold text-slate-950">₹149</div>
                    </div>
                    <p className="text-xs text-slate-600">
                      Flat ₹15 off every ride + priority Captain matching for 30 days.
                    </p>
                    <button
                      type="button"
                      onClick={() => void handleActivatePass('monthly', 149)}
                      className="w-full min-h-[42px] rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold"
                    >
                      {profile.activePowerPass === 'monthly'
                        ? 'Active'
                        : 'Activate Monthly Pass (₹149)'}
                    </button>
                  </div>
                </div>
              )}

              {activeSheet === 'coins' && (
                <div className="space-y-4">
                  <div className="p-5 rounded-2xl bg-yellow-50 border border-yellow-200 text-center">
                    <div className="text-3xl font-bold font-mono text-slate-950 tabular-nums">
                      {profile.coins} Coins
                    </div>
                    <div className="text-xs text-slate-600 mt-1">
                      Worth ₹{Math.floor(profile.coins / 10)} in ride discounts (10 Coins = ₹1)
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={profile.coins < 50}
                    onClick={async () => {
                      await onUpdateProfile({
                        coins: profile.coins - 50,
                        walletBalance: profile.walletBalance + 5,
                      });
                      onNotifyToast('Converted 50 Coins into ₹5 Wallet Cash!');
                    }}
                    className="w-full min-h-[46px] rounded-xl bg-slate-900 disabled:bg-slate-300 text-white text-xs font-bold"
                  >
                    Convert 50 Coins to ₹5 Wallet Cash
                  </button>
                </div>
              )}

              {activeSheet === 'notifications' && (
                <div className="space-y-3">
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={onMarkAllNotificationsRead}
                      className="text-xs font-bold text-slate-900 hover:underline"
                    >
                      Mark all read
                    </button>
                  </div>
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`p-3.5 rounded-2xl border ${
                        n.read
                          ? 'bg-white border-slate-200'
                          : 'bg-yellow-50/60 border-yellow-300'
                      }`}
                    >
                      <div className="flex justify-between items-start gap-2">
                        <div className="text-sm font-bold text-slate-900">
                          {n.title}
                        </div>
                        <span className="text-[11px] text-slate-500 shrink-0">
                          {n.timeLabel}
                        </span>
                      </div>
                      <div className="text-xs text-slate-600 mt-1">{n.body}</div>
                    </div>
                  ))}
                </div>
              )}

              {activeSheet === 'claims' && (
                <div className="space-y-4">
                  <div className="space-y-2.5 p-4 rounded-2xl bg-slate-50 border border-slate-200">
                    <div className="text-xs font-bold text-slate-900">
                      Submit Ride Claim or Lost Item Report
                    </div>
                    <select
                      value={claimTopic}
                      onChange={(e) => setClaimTopic(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold"
                    >
                      <option>Overcharged / Fare Issue</option>
                      <option>Lost Item in Auto / Bike</option>
                      <option>Safety / Helmet Feedback</option>
                      <option>Trip Insurance Claim</option>
                    </select>
                    <select
                      value={claimRideId}
                      onChange={(e) => setClaimRideId(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-xs"
                    >
                      <option value="">Select recent ride (optional)</option>
                      {rideHistory.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.pickupAddress} → {r.dropAddress} (₹{r.totalFare})
                        </option>
                      ))}
                    </select>
                    <textarea
                      rows={3}
                      value={claimDesc}
                      onChange={(e) => setClaimDesc(e.target.value)}
                      placeholder="Describe what happened..."
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:border-slate-900"
                    />
                    <button
                      type="button"
                      onClick={() => void handleCreateClaim()}
                      className="w-full min-h-[44px] rounded-xl bg-slate-900 text-white text-xs font-bold"
                    >
                      Submit Claim
                    </button>
                  </div>

                  {claims.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-xs font-bold text-slate-600">
                        Your Submitted Claims
                      </div>
                      {claims.map((c) => (
                        <div
                          key={c.id}
                          className="p-3 rounded-2xl border border-slate-200 bg-white text-xs space-y-1"
                        >
                          <div className="flex justify-between font-bold text-slate-900">
                            <span>{c.topic}</span>
                            <span className="uppercase text-emerald-700">
                              {c.status}
                            </span>
                          </div>
                          <p className="text-slate-600">{c.description}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeSheet === 'settings' && (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-slate-900 truncate">
                          {profile.displayName}
                        </div>
                        <div className="text-xs text-slate-500 truncate">
                          {user?.email || profile.email}
                        </div>
                      </div>
                      <span
                        className={`text-[11px] font-bold px-2.5 py-1 rounded-full shrink-0 ${
                          user?.emailVerified
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {user?.emailVerified ? 'Verified' : 'Verify Email'}
                      </span>
                    </div>

                    {user && !user.emailVerified && onResendVerification && (
                      <div className="pt-2 border-t border-slate-200 flex items-center justify-between gap-2">
                        <span className="text-[11px] text-slate-600">
                          Verify your email to enable cloud sync across devices.
                        </span>
                        <button
                          type="button"
                          onClick={async () => {
                            const sent = await onResendVerification();
                            onNotifyToast(
                              sent
                                ? 'Verification link sent to your email.'
                                : 'Could not send right now. Please try shortly.'
                            );
                          }}
                          className="px-3 py-1.5 rounded-xl bg-slate-900 text-white text-[11px] font-bold shrink-0"
                        >
                          Resend Link
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Language Setting */}
                  <div className="p-4 rounded-2xl border border-slate-200 bg-white flex items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-bold text-slate-900">
                        App Language
                      </div>
                      <div className="text-xs text-slate-500">
                        {profile.language === 'en' ? 'English' : 'Hinglish / हिंदी'}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => void toggleLanguage()}
                      className="min-h-[40px] px-3.5 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-slate-950 text-xs font-bold"
                    >
                      Switch to {profile.language === 'en' ? 'Hinglish' : 'English'}
                    </button>
                  </div>

                  {/* Ride Alerts Toggle */}
                  <div className="p-4 rounded-2xl border border-slate-200 bg-white flex items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-bold text-slate-900">
                        Ride Status & Offer Alerts
                      </div>
                      <div className="text-xs text-slate-500">
                        OTP arrival & fare drop alerts
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setRideAlertsEnabled((v) => !v);
                        onNotifyToast(
                          rideAlertsEnabled
                            ? 'Ride alerts muted'
                            : 'Ride alerts enabled'
                        );
                      }}
                      className={`min-h-[36px] px-3.5 rounded-xl text-xs font-bold border transition-colors ${
                        rideAlertsEnabled
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-slate-100 text-slate-600 border-slate-200'
                      }`}
                    >
                      {rideAlertsEnabled ? 'ON' : 'OFF'}
                    </button>
                  </div>

                  {/* Install App Card */}
                  <PWAInstallButton variant="card" />

                  {/* Base Rate Info */}
                  <div className="p-3.5 rounded-2xl bg-yellow-50 border border-yellow-200 flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700">
                      Distance Rates
                    </span>
                    <span className="font-mono font-bold text-slate-950">
                      Bike ₹11/km · Auto ₹16/km
                    </span>
                  </div>
                </div>
              )}
            </div>

            {activeSheet === 'settings' && (
              <div className="p-4 pb-6 sm:pb-4 border-t border-slate-100 bg-white shrink-0">
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={async () => {
                    setActiveSheet(null);
                    await onSignOut();
                  }}
                  className="w-full min-h-[48px] px-4 rounded-2xl bg-rose-600 hover:bg-rose-500 disabled:opacity-60 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm"
                >
                  <LogOut className="w-4 h-4" />
                  <span>{authBusy ? 'Logging out...' : t.logout}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

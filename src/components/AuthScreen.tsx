import { useState } from 'react';
import {
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  User,
} from 'lucide-react';
import { VEHICLE_ASSETS } from '../data/presets';
import { PWAInstallButton } from './PWAInstallButton';
import { RydexIcon } from './RydexIcon';

interface AuthScreenProps {
  authBusy: boolean;
  authError: string | null;
  onClearError: () => void;
  onSignInGoogle: () => Promise<void>;
  onSignInEmail: (email: string, password: string) => Promise<void>;
  onSignUpEmail: (
    name: string,
    phone: string,
    email: string,
    password: string
  ) => Promise<void>;
}

export function AuthScreen({
  authBusy,
  authError,
  onClearError,
  onSignInGoogle,
  onSignInEmail,
  onSignUpEmail,
}: AuthScreenProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const switchMode = (next: 'signin' | 'signup') => {
    setMode(next);
    setLocalError(null);
    onClearError();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    onClearError();

    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setLocalError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setLocalError('Password must be at least 6 characters.');
      return;
    }

    if (mode === 'signup') {
      if (!name.trim()) {
        setLocalError('Please enter your full name.');
        return;
      }
      if (phone.trim().length < 8) {
        setLocalError('Please enter a valid mobile number.');
        return;
      }
      await onSignUpEmail(name, phone, cleanEmail, password);
    } else {
      await onSignInEmail(cleanEmail, password);
    }
  };

  const activeError = localError || authError;

  return (
    <div className="min-h-screen w-full bg-slate-50 flex flex-col lg:flex-row overflow-y-auto">
      {/* Left Brand Showcase (Desktop) / Compact Top Banner (Mobile) */}
      <div className="lg:w-[48%] bg-slate-950 text-white p-6 sm:p-10 flex flex-col justify-between relative overflow-hidden shrink-0">
        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-yellow-400/15 blur-3xl pointer-events-none" />

        <div className="flex items-center justify-between gap-3 relative z-10 flex-wrap">
          <div className="flex items-center gap-3">
            <RydexIcon size="lg" />
          </div>
          <div className="flex items-center gap-2">
            <PWAInstallButton variant="header" />
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-yellow-400/15 text-yellow-300 border border-yellow-400/30 tabular-nums">
              Bike ₹11/km · Auto ₹16/km
            </span>
          </div>
        </div>

        <div className="my-6 lg:my-10 space-y-5 relative z-10">
          <h1 className="text-2xl sm:text-4xl font-extrabold leading-tight tracking-tight">
            Bike Taxi & Auto rides in minutes.
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-md">
            Beat city traffic at ₹11/km for Bike Taxi and ₹16/km for Auto with verified Captains, 4-digit OTP ride safety, and instant Parcel delivery.
          </p>

          <div className="grid grid-cols-2 gap-3 max-w-md pt-2">
            <div className="p-3.5 rounded-2xl bg-white/10 border border-white/10 flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-white overflow-hidden shrink-0">
                <img
                  src={VEHICLE_ASSETS.bike}
                  alt="Bike Taxi"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain p-1"
                />
              </div>
              <div>
                <div className="text-xs font-bold text-white">Bike Taxi</div>
                <div className="text-[11px] text-yellow-400 font-mono">₹11/km</div>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-white/10 border border-white/10 flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-white overflow-hidden shrink-0">
                <img
                  src={VEHICLE_ASSETS.auto}
                  alt="Auto Rickshaw"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain p-1"
                />
              </div>
              <div>
                <div className="text-xs font-bold text-white">Auto</div>
                <div className="text-[11px] text-yellow-400 font-mono">₹16/km</div>
              </div>
            </div>
          </div>
        </div>

        <div className="hidden lg:flex items-center gap-2 text-xs text-slate-400 relative z-10">
          <ShieldCheck className="w-4 h-4 text-yellow-400 shrink-0" />
          <span>OTP-verified pickups · 24×7 SOS & Live Trip Sharing</span>
        </div>
      </div>

      {/* Right Authentication Form Panel */}
      <div className="flex-1 flex items-center justify-center p-5 sm:p-10">
        <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-xl p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-950">
              {mode === 'signin' ? 'Welcome back' : 'Create your account'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              {mode === 'signin'
                ? 'Sign in to book Bike Taxi, Auto & Express Parcels.'
                : 'Sign up in seconds to start riding with rydex.'}
            </p>
          </div>

          {/* Segmented Tabs */}
          <div className="grid grid-cols-2 p-1 rounded-2xl bg-slate-100 border border-slate-200">
            <button
              type="button"
              onClick={() => switchMode('signin')}
              className={`min-h-[42px] rounded-xl text-sm font-bold transition-all ${
                mode === 'signin'
                  ? 'bg-white text-slate-950 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => switchMode('signup')}
              className={`min-h-[42px] rounded-xl text-sm font-bold transition-all ${
                mode === 'signup'
                  ? 'bg-white text-slate-950 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Sign Up
            </button>
          </div>

          {/* Error Banner */}
          {activeError && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 leading-relaxed">
              {activeError}
            </div>
          )}

          {/* Email / Password Form */}
          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3.5">
            {mode === 'signup' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Full Name
                  </label>
                  <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border border-slate-200 focus-within:border-slate-900 bg-white">
                    <User className="w-4 h-4 text-slate-400 shrink-0" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="OM Prakash Sah"
                      autoComplete="name"
                      className="w-full text-sm text-slate-900 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Mobile Number
                  </label>
                  <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border border-slate-200 focus-within:border-slate-900 bg-white">
                    <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="9876543210"
                      autoComplete="tel"
                      className="w-full text-sm font-mono text-slate-900 focus:outline-none"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Email Address
              </label>
              <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border border-slate-200 focus-within:border-slate-900 bg-white">
                <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  className="w-full text-sm text-slate-900 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Password
              </label>
              <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border border-slate-200 focus-within:border-slate-900 bg-white">
                <Lock className="w-4 h-4 text-slate-400 shrink-0" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                  className="w-full text-sm text-slate-900 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="text-slate-400 hover:text-slate-700"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={authBusy}
              className="w-full min-h-[48px] px-5 rounded-2xl bg-yellow-400 hover:bg-yellow-300 disabled:opacity-60 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-all"
            >
              <span>
                {authBusy
                  ? 'Please wait...'
                  : mode === 'signin'
                  ? 'Sign In'
                  : 'Create Account'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Divider */}
          <div className="relative flex items-center justify-center">
            <div className="w-full border-t border-slate-200" />
            <span className="px-3 bg-white text-[11px] font-semibold uppercase tracking-wider text-slate-400 shrink-0">
              OR
            </span>
            <div className="w-full border-t border-slate-200" />
          </div>

          {/* 1-Tap Google Sign In */}
          <button
            type="button"
            onClick={() => void onSignInGoogle()}
            disabled={authBusy}
            className="w-full min-h-[48px] px-5 rounded-2xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white font-bold text-sm flex items-center justify-center gap-2.5 transition-all"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            <span>Continue with Google</span>
          </button>
        </div>
      </div>
    </div>
  );
}

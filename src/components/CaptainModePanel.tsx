import { useState } from 'react';
import {
  CheckCircle2,
  Delete,
  IndianRupee,
  MapPin,
  Navigation,
  Power,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { POPULAR_PLACES, VEHICLE_ASSETS } from '../data/presets';
import type { ActiveRide, PlaceStop } from '../types/ride';

interface CaptainModePanelProps {
  activeRide: ActiveRide | null;
  pickup: PlaceStop;
  onAcceptPassengerRide: () => void;
  onVerifyOtpAsCaptain: (enteredOtp: string) => boolean;
  onCompleteRideAsCaptain: () => void;
  onCreateSimulatedDispatch: (
    vehicleType: 'bike' | 'auto',
    drop: PlaceStop
  ) => void;
  onExitCaptainMode: () => void;
  onNotifyToast: (msg: string) => void;
}

export function CaptainModePanel({
  activeRide,
  pickup,
  onAcceptPassengerRide,
  onVerifyOtpAsCaptain,
  onCompleteRideAsCaptain,
  onCreateSimulatedDispatch,
  onExitCaptainMode,
  onNotifyToast,
}: CaptainModePanelProps) {
  const [online, setOnline] = useState(true);
  const [captainVehicle, setCaptainVehicle] = useState<'bike' | 'auto'>('bike');
  const [otpInput, setOtpInput] = useState('');
  const [otpError, setOtpError] = useState('');
  const [todayEarnings, setTodayEarnings] = useState(485);
  const [tripsDone, setTripsDone] = useState(7);

  const handleDigit = (d: string) => {
    setOtpError('');
    if (otpInput.length < 4) {
      setOtpInput((prev) => prev + d);
    }
  };

  const handleVerifyOtp = () => {
    if (otpInput.length !== 4) {
      setOtpError('Enter the 4-digit passenger OTP.');
      return;
    }
    const ok = onVerifyOtpAsCaptain(otpInput);
    if (!ok) {
      setOtpError('Incorrect OTP. Check the Passenger screen OTP.');
      return;
    }
    setOtpInput('');
    setOtpError('');
  };

  const handleFinishTrip = () => {
    if (activeRide) {
      setTodayEarnings((e) => e + Math.round(activeRide.totalFare * 0.85));
      setTripsDone((c) => c + 1);
    }
    onCompleteRideAsCaptain();
  };

  return (
    <div className="flex flex-col h-full bg-slate-50">
      {/* Captain Top Duty Bar */}
      <div className="p-4 bg-slate-900 text-white space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-semibold text-yellow-400">
              Captain Partner Console
            </div>
            <h2 className="text-base font-bold">
              {online ? 'You are Online & Ready' : 'You are Offline'}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              setOnline((v) => !v);
              onNotifyToast(online ? 'Captain duty set Offline' : 'You are now Online!');
            }}
            className={`min-h-[42px] px-4 rounded-full font-bold text-xs flex items-center gap-1.5 transition-colors ${
              online
                ? 'bg-emerald-500 text-slate-950'
                : 'bg-slate-700 text-slate-200'
            }`}
          >
            <Power className="w-4 h-4" />
            {online ? 'ON DUTY' : 'OFFLINE'}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <div className="p-2.5 rounded-2xl bg-white/10">
            <div className="text-[11px] text-slate-300">Today&apos;s Earnings</div>
            <div className="text-lg font-bold font-mono text-yellow-400 tabular-nums flex items-center">
              <IndianRupee className="w-4 h-4" />
              {todayEarnings}
            </div>
          </div>
          <div className="p-2.5 rounded-2xl bg-white/10">
            <div className="text-[11px] text-slate-300">Trips Completed</div>
            <div className="text-lg font-bold font-mono text-white tabular-nums">
              {tripsDone}
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto clean-scroll p-4 space-y-4">
        {/* Vehicle Type Selector */}
        <div className="grid grid-cols-2 gap-2.5">
          {(['bike', 'auto'] as const).map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setCaptainVehicle(v)}
              className={`p-3 rounded-2xl border flex items-center gap-2.5 text-left ${
                captainVehicle === v
                  ? 'bg-yellow-50 border-slate-900 ring-2 ring-yellow-400'
                  : 'bg-white border-slate-200'
              }`}
            >
              <img
                src={v === 'bike' ? VEHICLE_ASSETS.bike : VEHICLE_ASSETS.auto}
                alt={v}
                referrerPolicy="no-referrer"
                className="w-10 h-10 object-contain rounded-lg bg-white"
              />
              <div>
                <div className="text-xs font-bold text-slate-900">
                  {v === 'bike' ? 'Bike Captain' : 'Auto Captain'}
                </div>
                <div className="text-[11px] text-slate-500">
                  {v === 'bike' ? 'KA 05 MN 4821' : 'KA 01 AG 7732'}
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Active Ride Management */}
        {!online ? (
          <div className="p-6 rounded-2xl bg-white border border-slate-200 text-center space-y-2">
            <p className="text-sm font-semibold text-slate-800">
              Go Online to receive Bike Taxi & Auto requests
            </p>
            <p className="text-xs text-slate-500">
              Toggle ON DUTY above whenever you are ready to accept passengers.
            </p>
          </div>
        ) : activeRide ? (
          <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-emerald-700">
                {activeRide.phase === 'searching_captain'
                  ? 'New Incoming Request'
                  : activeRide.phase === 'ride_in_progress'
                  ? 'Trip In Progress'
                  : activeRide.phase === 'completed'
                  ? 'Trip Completed'
                  : 'Pickup Passenger'}
              </span>
              <span className="font-mono font-bold text-base text-slate-950 tabular-nums">
                Est. ₹{Math.round(activeRide.totalFare * 0.85)}
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-start gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 mt-1 shrink-0" />
                <div>
                  <div className="text-slate-500">Pickup</div>
                  <div className="font-bold text-slate-900">
                    {activeRide.pickup.label}
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 mt-1 shrink-0" />
                <div>
                  <div className="text-slate-500">Drop</div>
                  <div className="font-bold text-slate-900">
                    {activeRide.drop.label}
                  </div>
                </div>
              </div>
            </div>

            {activeRide.phase === 'searching_captain' && (
              <button
                type="button"
                onClick={onAcceptPassengerRide}
                className="w-full min-h-[48px] rounded-xl bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-bold text-sm flex items-center justify-center gap-2"
              >
                <UserCheck className="w-4 h-4" />
                Accept Ride Request
              </button>
            )}

            {(activeRide.phase === 'captain_assigned' ||
              activeRide.phase === 'captain_arrived') && (
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-800 flex items-center gap-1">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    Enter Passenger 4-Digit OTP
                  </span>
                  <span className="font-mono text-slate-500">
                    Hint: {activeRide.otp}
                  </span>
                </div>

                <div className="flex justify-center gap-2">
                  {[0, 1, 2, 3].map((idx) => (
                    <div
                      key={idx}
                      className="w-11 h-12 rounded-xl border-2 border-slate-300 bg-slate-50 flex items-center justify-center font-mono text-xl font-bold text-slate-950"
                    >
                      {otpInput[idx] ?? '•'}
                    </div>
                  ))}
                </div>

                {otpError && (
                  <div className="text-xs text-rose-600 text-center font-medium">
                    {otpError}
                  </div>
                )}

                {/* Tactile Keypad */}
                <div className="grid grid-cols-3 gap-2">
                  {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'].map(
                    (key, idx) =>
                      key === '' ? (
                        <div key={idx} />
                      ) : key === 'del' ? (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setOtpInput((p) => p.slice(0, -1))}
                          className="min-h-[44px] rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-800"
                        >
                          <Delete className="w-4 h-4" />
                        </button>
                      ) : (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleDigit(key)}
                          className="min-h-[44px] rounded-xl bg-white border border-slate-200 hover:bg-slate-50 font-mono font-bold text-base text-slate-900"
                        >
                          {key}
                        </button>
                      )
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleVerifyOtp}
                  className="w-full min-h-[48px] rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm"
                >
                  Verify OTP & Start Trip
                </button>
              </div>
            )}

            {activeRide.phase === 'ride_in_progress' && (
              <button
                type="button"
                onClick={handleFinishTrip}
                className="w-full min-h-[48px] rounded-xl bg-slate-900 hover:bg-slate-800 text-yellow-400 font-bold text-sm flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                Complete Trip & Collect ₹{activeRide.totalFare}
              </button>
            )}
          </div>
        ) : (
          <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-3 text-center">
            <div className="w-12 h-12 rounded-2xl bg-yellow-400/20 text-slate-900 flex items-center justify-center mx-auto">
              <Navigation className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">
              No active passenger request right now
            </h3>
            <p className="text-xs text-slate-500">
              Trigger a sample commuter ping near {pickup.label} or book a ride from Passenger Mode to accept it here.
            </p>
            <button
              type="button"
              onClick={() => {
                const randomDrop =
                  POPULAR_PLACES[
                    Math.floor(Math.random() * POPULAR_PLACES.length)
                  ];
                onCreateSimulatedDispatch(captainVehicle, randomDrop);
              }}
              className="w-full min-h-[46px] rounded-xl bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-bold text-xs flex items-center justify-center gap-2"
            >
              <MapPin className="w-4 h-4" />
              Simulate Incoming {captainVehicle === 'bike' ? 'Bike' : 'Auto'} Request
            </button>
          </div>
        )}
      </div>

      <div className="p-4 border-t border-slate-200 bg-white">
        <button
          type="button"
          onClick={onExitCaptainMode}
          className="w-full min-h-[44px] rounded-xl border border-slate-300 hover:bg-slate-50 text-xs font-bold text-slate-800"
        >
          Switch Back to Passenger Mode
        </button>
      </div>
    </div>
  );
}

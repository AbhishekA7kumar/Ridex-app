import { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'card';
}

export function PWAInstallButton({ variant = 'header' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  if (variant === 'card') {
    return (
      <>
        <div className="p-4 rounded-2xl border border-yellow-300 bg-yellow-50/70 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-yellow-400 text-slate-950 flex items-center justify-center shrink-0">
              <Smartphone className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-slate-900">
                Install rydex App
              </div>
              <div className="text-xs text-slate-600 truncate">
                Add yellow rydex icon to home screen
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void handleClick()}
            className="min-h-[40px] px-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-yellow-400 text-xs font-bold shrink-0 flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Install</span>
          </button>
        </div>

        {showGuide && (
          <InstallGuideModal isIOS={isIOS} onClose={() => setShowGuide(false)} />
        )}
      </>
    );
  }

  if (!isInstallable && !isIOS) {
    return null;
  }

  return (
    <>
      <button
        type="button"
        onClick={() => void handleClick()}
        className="min-h-[36px] px-3 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-slate-950 text-xs font-bold flex items-center gap-1.5 shadow-xs whitespace-nowrap shrink-0 transition-colors"
      >
        <Download className="w-3.5 h-3.5" />
        <span>Install App</span>
      </button>

      {showGuide && (
        <InstallGuideModal isIOS={isIOS} onClose={() => setShowGuide(false)} />
      )}
    </>
  );
}

function InstallGuideModal({
  isIOS,
  onClose,
}: {
  isIOS: boolean;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4">
      <div className="w-full sm:max-w-sm rounded-t-3xl sm:rounded-3xl bg-white p-5 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img
              src="/pwa-192x192.png"
              alt="rydex icon"
              className="w-9 h-9 rounded-xl shadow-xs"
            />
            <h3 className="text-base font-bold text-slate-950">
              Install rydex App
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close install instructions"
            className="min-h-[38px] min-w-[38px] rounded-xl hover:bg-slate-100 flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {isIOS ? (
          <ol className="text-xs sm:text-sm text-slate-600 space-y-2 list-decimal pl-4">
            <li>
              Tap the <strong className="text-slate-900">Share</strong> button in
              Safari&apos;s toolbar.
            </li>
            <li>
              Scroll down and tap{' '}
              <strong className="text-slate-900">Add to Home Screen</strong>.
            </li>
            <li>
              Tap <strong className="text-slate-900">Add</strong> to place the
              yellow rydex icon on your phone.
            </li>
          </ol>
        ) : (
          <ol className="text-xs sm:text-sm text-slate-600 space-y-2 list-decimal pl-4">
            <li>
              Open this page directly in Chrome / Edge (outside preview frame if
              embedded).
            </li>
            <li>
              Tap the browser menu (<strong className="text-slate-900">⋮</strong>
              ) and select{' '}
              <strong className="text-slate-900">
                Install app / Add to Home screen
              </strong>
              .
            </li>
          </ol>
        )}

        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[44px] rounded-2xl bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-bold text-sm"
        >
          Got it
        </button>
      </div>
    </div>
  );
}

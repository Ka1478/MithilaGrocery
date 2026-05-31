// src/components/InstallPrompt.jsx
import React, { useState, useEffect } from 'react';
import { X, Download, Smartphone } from 'lucide-react';

const InstallPrompt = () => {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showAndroid, setShowAndroid]       = useState(false);
  const [showIOS, setShowIOS]               = useState(false);
  const [isInstalled, setIsInstalled]       = useState(false);

  useEffect(() => {
    // Already installed as PWA?
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstalled(true);
      return;
    }

    // Was dismissed recently? (within 3 days)
    const dismissed = localStorage.getItem('pwa_prompt_dismissed');
    if (dismissed) {
      const days = (Date.now() - Number(dismissed)) / (1000 * 60 * 60 * 24);
      if (days < 3) return;
    }

    // iOS detection
    const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) && !('MSStream' in window);
    const isInStandaloneMode = window.navigator.standalone === true;

    if (isIOS && !isInStandaloneMode) {
      // Show iOS prompt after 4 seconds
      const timer = setTimeout(() => setShowIOS(true), 4000);
      return () => clearTimeout(timer);
    }

    // Android / Chrome — capture the install event
    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      // Show banner after 3 seconds
      const timer = setTimeout(() => setShowAndroid(true), 3000);
      return () => clearTimeout(timer);
    };

    window.addEventListener('beforeinstallprompt', handler);

    // Also listen for successful install
    window.addEventListener('appinstalled', () => {
      setShowAndroid(false);
      setIsInstalled(true);
    });

    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setShowAndroid(false);
      setIsInstalled(true);
    }
    setDeferredPrompt(null);
  };

  const handleDismiss = () => {
    setShowAndroid(false);
    setShowIOS(false);
    localStorage.setItem('pwa_prompt_dismissed', String(Date.now()));
  };

  if (isInstalled) return null;

  // ── Android / Chrome Banner ───────────────────────────────────
  if (showAndroid && deferredPrompt) {
    return (
      <div
        className="fixed bottom-20 md:bottom-6 left-4 right-4 md:left-auto md:right-6 md:w-80 z-50"
        style={{ animation: 'slideUp 0.3s ease-out' }}
      >
        <style>{`@keyframes slideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }`}</style>
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          {/* Top accent */}
          <div className="h-1 bg-gradient-to-r from-green-500 to-emerald-400"/>
          <div className="p-4">
            <div className="flex items-start gap-3">
              {/* App icon */}
              <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-700 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-md">
                <span className="text-white font-black text-xl">A</span>
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-black text-gray-800 dark:text-white text-sm leading-tight">
                      Install MithilaGrocery
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                      Add to home screen for faster access
                    </p>
                  </div>
                  <button onClick={handleDismiss} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 p-0.5 flex-shrink-0 ml-2">
                    <X size={15}/>
                  </button>
                </div>

                {/* Benefits */}
                <div className="flex gap-2 mt-2 flex-wrap">
                  {['⚡ Fast', '📶 Offline', '🔔 Alerts'].map(b => (
                    <span key={b} className="text-[10px] bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 px-2 py-0.5 rounded-full font-bold">
                      {b}
                    </span>
                  ))}
                </div>

                <div className="flex gap-2 mt-3">
                  <button
                    onClick={handleInstall}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-green-500 hover:bg-green-600 text-white font-black text-xs rounded-xl transition-all active:scale-95 shadow-md"
                  >
                    <Download size={12}/> Install App
                  </button>
                  <button
                    onClick={handleDismiss}
                    className="px-3 py-2 text-gray-500 dark:text-gray-400 text-xs font-bold rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  >
                    Later
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── iOS Instructions Banner ───────────────────────────────────
  if (showIOS) {
    return (
      <div
        className="fixed bottom-20 left-4 right-4 z-50"
        style={{ animation: 'slideUp 0.3s ease-out' }}
      >
        <style>{`@keyframes slideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }`}</style>
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="h-1 bg-gradient-to-r from-green-500 to-emerald-400"/>
          <div className="p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-green-700 rounded-xl flex items-center justify-center">
                  <span className="text-white font-black text-sm">A</span>
                </div>
                <p className="font-black text-gray-800 dark:text-white text-sm">
                  Install on iPhone
                </p>
              </div>
              <button onClick={handleDismiss} className="text-gray-400 hover:text-gray-600">
                <X size={15}/>
              </button>
            </div>

            <div className="space-y-2.5">
              {[
                { step: '1', icon: '⬆️', text: 'Tap the Share button at the bottom of Safari' },
                { step: '2', icon: '➕', text: 'Tap "Add to Home Screen"' },
                { step: '3', icon: '✅', text: 'Tap "Add" — done!' },
              ].map(s => (
                <div key={s.step} className="flex items-center gap-3">
                  <div className="w-6 h-6 bg-green-500 text-white rounded-full flex items-center justify-center flex-shrink-0 text-xs font-black">
                    {s.step}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-base">{s.icon}</span>
                    <p className="text-xs text-gray-600 dark:text-gray-300">{s.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default InstallPrompt;

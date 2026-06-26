import React, { useState, useEffect } from 'react';
import { Share, PlusSquare, X, Info, Smartphone, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function PWAInstallGuide() {
  const [isOpen, setIsOpen] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    // Detect iOS
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIosDevice = /iphone|ipad|ipod/.test(userAgent);
    setIsIOS(isIosDevice);

    // Detect if already installed / running in standalone mode
    const isStandaloneMode = 
      (window.navigator as any).standalone === true || 
      window.matchMedia('(display-mode: standalone)').matches;
    setIsStandalone(isStandaloneMode);

    // Auto open first time on iOS if not installed yet
    const hasSeenGuide = localStorage.getItem('hasSeenPwaGuide');
    if (isIosDevice && !isStandaloneMode && !hasSeenGuide) {
      setTimeout(() => {
        setIsOpen(true);
      }, 1500);
    }
  }, []);

  const handleClose = () => {
    setIsOpen(false);
    localStorage.setItem('hasSeenPwaGuide', 'true');
  };

  const triggerOpen = () => {
    setIsOpen(true);
  };

  return (
    <>
      {/* Help trigger button on main page */}
      <div className="flex justify-center" id="pwa-trigger-container">
        <button
          onClick={triggerOpen}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-500 bg-slate-50 hover:bg-slate-100 hover:text-slate-800 rounded-full border border-slate-200/60 transition-all cursor-pointer shadow-sm hover:shadow"
          id="pwa-trigger-btn"
        >
          <Smartphone className="w-3.5 h-3.5 text-blue-500" />
          <span>Install on iPhone / iOS</span>
        </button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-4 z-50 animate-fade-in" id="pwa-modal-backdrop">
            {/* Modal Body */}
            <motion.div
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 100, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 350 }}
              className="bg-white rounded-t-3xl sm:rounded-3xl shadow-xl border border-slate-100 w-full max-w-md p-6 overflow-hidden relative"
              id="pwa-modal-content"
            >
              {/* Close Button */}
              <button
                onClick={handleClose}
                className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
                id="close-pwa-modal-btn"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Title Header */}
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center">
                  <Smartphone className="w-5.5 h-5.5 stroke-[2.5]" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-800">Install on Your iPhone</h3>
                  <p className="text-xs text-slate-400 font-medium">Enjoy full-screen, offline-capable schedule tracking</p>
                </div>
              </div>

              {/* Standalone status check */}
              {isStandalone ? (
                <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4 text-center space-y-2 mb-4">
                  <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center mx-auto">
                    <Check className="w-4.5 h-4.5 stroke-[3]" />
                  </div>
                  <h4 className="text-sm font-bold text-emerald-800">Already Installed!</h4>
                  <p className="text-xs text-emerald-600 font-medium">
                    You are running this application directly from your iPhone home screen.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-xs text-slate-500 leading-relaxed font-medium">
                    This schedule tracker is designed to act exactly like an iOS native app when installed. Follow these quick steps to add it to your iPhone:
                  </p>

                  <div className="space-y-3.5">
                    {/* Step 1 */}
                    <div className="flex gap-3.5 items-start">
                      <div className="w-6 h-6 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                        1
                      </div>
                      <div className="flex-1">
                        <p className="text-xs font-bold text-slate-700">Open in Safari</p>
                        <p className="text-[11px] text-slate-400 leading-normal">
                          Make sure you are viewing this page inside the official **Safari** app on iOS.
                        </p>
                      </div>
                    </div>

                    {/* Step 2 */}
                    <div className="flex gap-3.5 items-start">
                      <div className="w-6 h-6 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                        2
                      </div>
                      <div className="flex-1">
                        <p className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                          Tap the Share Icon
                          <span className="inline-flex items-center justify-center p-1 rounded bg-slate-100 text-blue-500">
                            <Share className="w-3.5 h-3.5" />
                          </span>
                        </p>
                        <p className="text-[11px] text-slate-400 leading-normal">
                          Tap the standard share button in Safari's bottom toolbar menu.
                        </p>
                      </div>
                    </div>

                    {/* Step 3 */}
                    <div className="flex gap-3.5 items-start">
                      <div className="w-6 h-6 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                        3
                      </div>
                      <div className="flex-1">
                        <p className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                          Select &quot;Add to Home Screen&quot;
                          <span className="inline-flex items-center justify-center p-1 rounded bg-slate-100 text-slate-700">
                            <PlusSquare className="w-3.5 h-3.5" />
                          </span>
                        </p>
                        <p className="text-[11px] text-slate-400 leading-normal">
                          Scroll down the share sheet and tap **Add to Home Screen** to place the app on your home layout!
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* iOS specific notice badge */}
                  {!isIOS && (
                    <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 flex items-start gap-2">
                      <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                      <p className="text-[10px] text-slate-400 leading-normal">
                        <strong>Non-iOS User Notice:</strong> We detected you are not using an iPhone right now. To install on Android, tap the three dots in your browser menu and choose &quot;Install App&quot; or &quot;Add to Home Screen&quot;.
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Bottom dismissal button */}
              <div className="mt-6 pt-4 border-t border-slate-100">
                <button
                  onClick={handleClose}
                  className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all text-center cursor-pointer"
                  id="pwa-dismiss-btn"
                >
                  Got It
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

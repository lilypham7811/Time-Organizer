import React, { useState, useEffect } from 'react';
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  User 
} from 'firebase/auth';
import { 
  Cloud, 
  CloudCheck, 
  CloudLightning, 
  User as UserIcon, 
  Mail, 
  Lock, 
  LogOut, 
  Loader2, 
  Check, 
  X,
  AlertCircle
} from 'lucide-react';
import { auth } from '../lib/firebase';

interface CloudSyncPanelProps {
  isSyncing: boolean;
}

export default function CloudSyncPanel({ isSyncing }: CloudSyncPanelProps) {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [isSignUp, setIsSignUp] = useState<boolean>(false);
  
  // Form fields
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccessMsg(null);

    try {
      if (isSignUp) {
        await createUserWithEmailAndPassword(auth, email, password);
        setSuccessMsg('Account created successfully! Cloud Sync is now active.');
        setTimeout(() => {
          setIsOpen(false);
          setSuccessMsg(null);
        }, 2000);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
        setSuccessMsg('Logged in successfully! Loading synced data.');
        setTimeout(() => {
          setIsOpen(false);
          setSuccessMsg(null);
        }, 1500);
      }
    } catch (err: any) {
      console.error(err);
      let errMsg = 'Authentication failed. Please check your details.';
      if (err.code === 'auth/email-already-in-use') {
        errMsg = 'This email is already registered. Please sign in instead.';
      } else if (err.code === 'auth/invalid-credential') {
        errMsg = 'Incorrect email or password.';
      } else if (err.code === 'auth/weak-password') {
        errMsg = 'Password should be at least 6 characters.';
      } else if (err.code === 'auth/invalid-email') {
        errMsg = 'Invalid email address format.';
      }
      setError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error("Sign out failed", err);
    }
  };

  if (authLoading) {
    return (
      <div className="bg-white border border-slate-100 rounded-2xl p-4 flex items-center justify-center gap-2" id="sync-loading">
        <Loader2 className="w-4 h-4 text-blue-600 animate-spin" />
        <span className="text-xs text-slate-500 font-medium">Checking sync status...</span>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-100 rounded-2xl p-4 md:p-5 shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden" id="cloud-sync-widget">
      {/* Visual background gradient accent */}
      <div className={`absolute top-0 left-0 w-1.5 h-full ${user ? 'bg-emerald-500' : 'bg-blue-600'}`} />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Status Section */}
        <div className="flex items-start gap-3.5">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
            user ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-blue-50 text-blue-600 border border-blue-100'
          }`}>
            {user ? (
              isSyncing ? (
                <Loader2 className="w-5 h-5 animate-spin text-emerald-500" />
              ) : (
                <Cloud className="w-5 h-5 text-emerald-600 animate-pulse" />
              )
            ) : (
              <CloudLightning className="w-5 h-5" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-800">
                {user ? 'Cloud Sync Active' : 'Local Only Mode'}
              </h3>
              {user ? (
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
              ) : (
                <span className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded-full font-bold">Local</span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
              {user 
                ? `Synced in real-time as ${user.email}. Everything you change on phone reflects on computer instantly.`
                : 'Your schedule is currently saved only on this device. Sign up to sync across computer & phone!'
              }
            </p>
          </div>
        </div>

        {/* Buttons Section */}
        <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
          {user ? (
            <button
              onClick={handleSignOut}
              className="px-3 py-1.5 text-xs font-bold text-slate-600 hover:text-rose-600 bg-slate-50 hover:bg-rose-50 border border-slate-100 hover:border-rose-100 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
              id="cloud-signout-btn"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          ) : (
            <button
              onClick={() => {
                setIsOpen(true);
                setError(null);
                setSuccessMsg(null);
              }}
              className="px-4 py-2 text-xs font-black text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-xl shadow-md shadow-blue-100 transition-all flex items-center gap-1.5 cursor-pointer"
              id="cloud-signin-btn"
            >
              <UserIcon className="w-3.5 h-3.5" />
              Set up Cloud Sync
            </button>
          )}
        </div>
      </div>

      {/* Auth Modal Modal Backdrop */}
      {isOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in" id="auth-modal">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl border border-slate-100/80 overflow-hidden relative animate-scale-up">
            
            {/* Modal Header */}
            <div className="p-6 pb-4 border-b border-slate-50 flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-slate-800 flex items-center gap-2">
                  <Cloud className="w-5 h-5 text-blue-600" />
                  {isSignUp ? 'Create Cloud Account' : 'Sign in to Cloud Sync'}
                </h3>
                <p className="text-xs text-slate-400 font-semibold mt-0.5">
                  Keep your Time Organizer synchronized on all devices
                </p>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-xl hover:bg-slate-50 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body / Form */}
            <form onSubmit={handleAuth} className="p-6 space-y-4">
              {error && (
                <div className="p-3 bg-rose-50 border border-rose-100 text-rose-700 rounded-xl text-xs font-semibold flex items-start gap-2 animate-shake">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {successMsg && (
                <div className="p-3 bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-xl text-xs font-bold flex items-start gap-2">
                  <Check className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{successMsg}</span>
                </div>
              )}

              {/* Email Input */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">Email Address</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full pl-9 pr-4 py-2.5 bg-slate-50/50 border border-slate-200/80 rounded-xl text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:outline-hidden focus:border-blue-500 focus:bg-white transition-all"
                  />
                </div>
              </div>

              {/* Password Input */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">Password</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    minLength={6}
                    className="w-full pl-9 pr-4 py-2.5 bg-slate-50/50 border border-slate-200/80 rounded-xl text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:outline-hidden focus:border-blue-500 focus:bg-white transition-all"
                  />
                </div>
              </div>

              {/* Action Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:cursor-not-allowed font-black text-xs text-white rounded-xl shadow-md shadow-blue-100 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Cloud className="w-4 h-4" />
                    {isSignUp ? 'Create Sync Account' : 'Sign In & Sync'}
                  </>
                )}
              </button>

              {/* Toggle Account Type */}
              <div className="pt-3 text-center border-t border-slate-50">
                <button
                  type="button"
                  onClick={() => {
                    setIsSignUp(!isSignUp);
                    setError(null);
                  }}
                  className="text-xs font-bold text-blue-600 hover:text-blue-700 transition-colors cursor-pointer"
                >
                  {isSignUp 
                    ? 'Already have an account? Sign In' 
                    : "Don't have an account? Sign Up Free"
                  }
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

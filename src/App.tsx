import React, { useState, useEffect, useMemo } from 'react';
import { 
  Calendar as CalendarIcon, 
  BarChart3, 
  Sparkles, 
  Smartphone, 
  Clock, 
  CheckCircle, 
  Compass,
  Github
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import DailySchedule from './components/DailySchedule';
import WeeklyStats from './components/WeeklyStats';
import PWAInstallGuide from './components/PWAInstallGuide';
import CloudSyncPanel from './components/CloudSyncPanel';
import { ScheduledItem, CompletionRecord } from './types';
import { getTodayDateString, getWeekDates, addDays } from './utils/dateUtils';
import { auth, db } from './lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, onSnapshot, setDoc, getDoc, getDocFromServer } from 'firebase/firestore';

export default function App() {
  const todayStr = getTodayDateString();
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [items, setItems] = useState<ScheduledItem[]>([]);
  const [completion, setCompletion] = useState<CompletionRecord>({});
  const [activeTab, setActiveTab] = useState<'daily' | 'weekly'>('daily');
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  // 1. Firebase Firestore Connection Validation (Mandatory Constraint)
  useEffect(() => {
    async function testConnection() {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
        console.log("Firebase Connection Verified Successfully.");
      } catch (error) {
        if (error instanceof Error && error.message.includes('the client is offline')) {
          console.error("Please check your Firebase configuration.");
        }
      }
    }
    testConnection();
  }, []);

  // 2. Setup Firebase Real-Time Synchronization Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setIsSyncing(true);
        const userDocRef = doc(db, 'users', currentUser.uid);

        try {
          // Check if there is data in Firestore for this user
          const docSnap = await getDoc(userDocRef);
          if (!docSnap.exists()) {
            // Newly signed-up user: publish current local data to Firestore so they don't lose progress
            const localItems = localStorage.getItem('schedule_items_v2');
            const localCompletion = localStorage.getItem('schedule_completion_v2');
            
            const itemsToUpload = localItems ? JSON.parse(localItems) : items;
            const completionToUpload = localCompletion ? JSON.parse(localCompletion) : completion;

            await setDoc(userDocRef, {
              items: itemsToUpload,
              completion: completionToUpload,
              updatedAt: new Date().toISOString()
            });
          }
        } catch (err) {
          console.error("Error doing initial cloud sync check:", err);
        }

        // Setup the real-time cloud sync listener
        const unsubDoc = onSnapshot(userDocRef, (snapshot) => {
          if (snapshot.exists()) {
            const data = snapshot.data();
            const remoteItems = data.items || [];
            const remoteCompletion = data.completion || {};

            // Compare with current local storage to prevent loop updates
            const currentItemsStr = localStorage.getItem('schedule_items_v2') || '[]';
            const currentCompletionStr = localStorage.getItem('schedule_completion_v2') || '{}';

            if (JSON.stringify(remoteItems) !== currentItemsStr) {
              setItems(remoteItems);
              localStorage.setItem('schedule_items_v2', JSON.stringify(remoteItems));
            }
            if (JSON.stringify(remoteCompletion) !== currentCompletionStr) {
              setCompletion(remoteCompletion);
              localStorage.setItem('schedule_completion_v2', JSON.stringify(remoteCompletion));
            }
          }
          setIsSyncing(false);
        }, (error) => {
          console.error("Firestore subscription sync error:", error);
          setIsSyncing(false);
        });

        return () => {
          unsubDoc();
        };
      } else {
        // Logged out: fallback to local storage
        setIsSyncing(false);
        const cachedItems = localStorage.getItem('schedule_items_v2');
        const cachedCompletion = localStorage.getItem('schedule_completion_v2');

        if (cachedItems && cachedCompletion) {
          const parsedItems = JSON.parse(cachedItems) as ScheduledItem[];
          let migrated = false;
          const updatedItems = parsedItems.map(item => {
            if (item.title === 'Doing Exercise' && item.category !== 'Health') {
              migrated = true;
              return { ...item, category: 'Health' as const };
            }
            return item;
          });
          setItems(updatedItems);
          if (migrated) {
            localStorage.setItem('schedule_items_v2', JSON.stringify(updatedItems));
          }
          setCompletion(JSON.parse(cachedCompletion));
        } else {
          // Setup dynamic dates for the current week to match the mockup exactly
          const currentWeekDates = getWeekDates(todayStr);
          const monDate = currentWeekDates[0]; // Monday
          const tueDate = currentWeekDates[1]; // Tuesday
          const wedDate = currentWeekDates[2]; // Wednesday
          const thuDate = currentWeekDates[3]; // Thursday
          const friDate = currentWeekDates[4]; // Friday
          const satDate = currentWeekDates[5]; // Saturday
          const sunDate = currentWeekDates[6]; // Sunday

          const defaultItems: ScheduledItem[] = [
            {
              id: 'item-1',
              title: 'Detailing Work',
              category: 'Working',
              date: monDate,
              startTime: '09:00',
              endTime: '10:00',
              isRecurring: true,
              recurringPattern: 'daily'
            },
            {
              id: 'item-2',
              title: 'Learn AI',
              category: 'Learning',
              date: wedDate,
              startTime: '11:00',
              endTime: '11:30',
              isRecurring: true,
              recurringPattern: 'weekly'
            },
            {
              id: 'item-3',
              title: 'Scroll Facebook',
              category: 'Entertainment',
              date: thuDate,
              startTime: '14:45',
              endTime: '15:30',
              isRecurring: false,
              recurringPattern: 'none'
            },
            {
              id: 'item-4',
              title: 'Reading Books',
              category: 'Learning',
              date: wedDate,
              startTime: '20:00',
              endTime: '22:00',
              isRecurring: true,
              recurringPattern: 'weekly'
            },
            {
              id: 'item-5',
              title: 'Doing Exercise',
              category: 'Health',
              date: wedDate,
              startTime: '17:00',
              endTime: '17:45',
              isRecurring: true,
              recurringPattern: 'weekly'
            },
            {
              id: 'item-6',
              title: 'Tekla API',
              category: 'Working',
              date: wedDate,
              startTime: '20:41',
              endTime: '21:15',
              isRecurring: true,
              recurringPattern: 'weekly'
            }
          ];

          const defaultCompletions: CompletionRecord = {
            'item-1': {
              [wedDate]: true,
              [thuDate]: true,
            },
            'item-2': {
              [wedDate]: true,
              [thuDate]: true,
            },
            'item-3': {
              [thuDate]: true,
              [friDate]: true,
            },
            'item-4': {
              [wedDate]: true,
              [thuDate]: true,
            },
            'item-5': {
              [wedDate]: true,
              [thuDate]: true,
            },
            'item-6': {
              [wedDate]: true,
              [thuDate]: true,
            }
          };

          setItems(defaultItems);
          setCompletion(defaultCompletions);
          localStorage.setItem('schedule_items_v2', JSON.stringify(defaultItems));
          localStorage.setItem('schedule_completion_v2', JSON.stringify(defaultCompletions));
        }
      }
    });

    return () => unsubscribe();
  }, []);

  // 3. Centralized Save and Cloud Sync Handler
  const syncToCloudAndLocal = async (newItems: ScheduledItem[], newCompletion: CompletionRecord) => {
    // Optimistic Local UI Updates
    setItems(newItems);
    setCompletion(newCompletion);
    localStorage.setItem('schedule_items_v2', JSON.stringify(newItems));
    localStorage.setItem('schedule_completion_v2', JSON.stringify(newCompletion));

    // If Authenticated, publish immediately to Cloud Database
    if (auth.currentUser) {
      const userDocRef = doc(db, 'users', auth.currentUser.uid);
      try {
        await setDoc(userDocRef, {
          items: newItems,
          completion: newCompletion,
          updatedAt: new Date().toISOString()
        }, { merge: true });
      } catch (e) {
        console.error("Failed to sync to Firebase Cloud Sync:", e);
      }
    }
  };

  // Add Item handler
  const handleAddItem = (newItem: Omit<ScheduledItem, 'id'>) => {
    const itemWithId: ScheduledItem = {
      ...newItem,
      id: `item-${Date.now()}`
    };
    const updated = [...items, itemWithId];
    syncToCloudAndLocal(updated, completion);
  };

  // Delete Item handler
  const handleDeleteItem = (id: string) => {
    const updated = items.filter(item => item.id !== id);
    const updatedCompletion = { ...completion };
    delete updatedCompletion[id];
    syncToCloudAndLocal(updated, updatedCompletion);
  };

  // Delete Activity by Title handler
  const handleDeleteActivityByTitle = (title: string) => {
    const titleToMatch = title.toLowerCase().trim();
    const matchingIds = items
      .filter(item => item.title.toLowerCase().trim() === titleToMatch)
      .map(item => item.id);

    const updated = items.filter(item => item.title.toLowerCase().trim() !== titleToMatch);
    const updatedCompletion = { ...completion };
    matchingIds.forEach(id => {
      delete updatedCompletion[id];
    });
    syncToCloudAndLocal(updated, updatedCompletion);
  };

  // Toggle Completion handler
  const handleToggleCompletion = (itemId: string, date: string) => {
    const currentItemCompletions = completion[itemId] || {};
    const isCompleted = !!currentItemCompletions[date];

    const updatedCompletion = {
      ...completion,
      [itemId]: {
        ...currentItemCompletions,
        [date]: !isCompleted
      }
    };

    syncToCloudAndLocal(items, updatedCompletion);
  };


  // Calculate high-level quick statistics
  const quickStats = useMemo(() => {
    const todayActive = items.filter(i => {
      // check if active today
      const d = new Date(selectedDate + 'T12:00:00');
      if (selectedDate < i.date) return false;
      if (!i.isRecurring || i.recurringPattern === 'none') return i.date === selectedDate;
      if (i.recurringPattern === 'daily') return true;
      if (i.recurringPattern === 'weekly') {
        return new Date(i.date + 'T12:00:00').getDay() === d.getDay();
      }
      return false;
    });

    const completedToday = todayActive.filter(i => !!completion[i.id]?.[selectedDate]);
    
    return {
      total: todayActive.length,
      completed: completedToday.length,
      percentage: todayActive.length > 0 ? Math.round((completedToday.length / todayActive.length) * 100) : 0
    };
  }, [items, completion, selectedDate]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col" id="app-root">
      {/* Header Bar */}
      <header className="bg-white border-b border-slate-100/80 sticky top-0 z-40 px-4 py-4 md:px-8" id="main-app-header">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Logo / Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-100">
              <CalendarIcon className="w-5.5 h-5.5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-800 tracking-tight font-display">Schedule<span className="text-blue-600">Tracker</span></h1>
              <p className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase">PWA Companion</p>
            </div>
          </div>

          {/* Quick Header Widget */}
          <div className="hidden sm:flex items-center gap-4 bg-slate-50 border border-slate-100 rounded-full px-4 py-1.5" id="header-quick-stats">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
              <CheckCircle className="w-4 h-4 text-emerald-500" />
              <span>Today:</span>
              <span className="text-slate-800 font-bold">{quickStats.completed}/{quickStats.total} Done</span>
            </div>
            <div className="h-3 w-px bg-slate-200" />
            <div className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
              {quickStats.percentage}% complete
            </div>
          </div>

          {/* Actions / GitHub Note */}
          <div className="flex items-center gap-2">
            <a 
              href="https://github.com" 
              target="_blank" 
              rel="noreferrer"
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-xl transition-all border border-transparent hover:border-slate-100"
              title="Upload to GitHub"
            >
              <Github className="w-5 h-5" />
            </a>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-8 flex flex-col gap-6" id="main-content">
        {/* PWA Installation Instructions Banner */}
        <PWAInstallGuide />

        {/* Cloud Synchronization & Account Hub */}
        <CloudSyncPanel isSyncing={isSyncing} />

        {/* Desktop Layout: Side-by-Side Split Grid */}
        <div className="hidden lg:grid lg:grid-cols-12 gap-8 items-start flex-1" id="desktop-grid-layout">
          {/* Left Column: Daily Schedule Planner */}
          <div className="lg:col-span-5 h-full">
            <DailySchedule
              selectedDate={selectedDate}
              setSelectedDate={setSelectedDate}
              items={items}
              onAddItem={handleAddItem}
              onDeleteItem={handleDeleteItem}
              completion={completion}
              onToggleCompletion={handleToggleCompletion}
            />
          </div>

          {/* Right Column: Weekly Grid Analytics */}
          <div className="lg:col-span-7 h-full">
            <WeeklyStats
              selectedDate={selectedDate}
              setSelectedDate={setSelectedDate}
              items={items}
              completion={completion}
              onDeleteActivityByTitle={handleDeleteActivityByTitle}
            />
          </div>
        </div>

        {/* Mobile Layout: Interactive Tab Switcher */}
        <div className="lg:hidden flex-1 flex flex-col" id="mobile-tabs-layout">
          <AnimatePresence mode="wait">
            {activeTab === 'daily' ? (
              <motion.div
                key="daily-tab"
                initial={{ opacity: 0, x: -15 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 15 }}
                transition={{ duration: 0.15 }}
                className="flex-1 flex flex-col"
              >
                <DailySchedule
                  selectedDate={selectedDate}
                  setSelectedDate={setSelectedDate}
                  items={items}
                  onAddItem={handleAddItem}
                  onDeleteItem={handleDeleteItem}
                  completion={completion}
                  onToggleCompletion={handleToggleCompletion}
                />
              </motion.div>
            ) : (
              <motion.div
                key="weekly-tab"
                initial={{ opacity: 0, x: 15 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -15 }}
                transition={{ duration: 0.15 }}
                className="flex-1 flex flex-col"
              >
                <WeeklyStats
                  selectedDate={selectedDate}
                  setSelectedDate={setSelectedDate}
                  items={items}
                  completion={completion}
                  onDeleteActivityByTitle={handleDeleteActivityByTitle}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Mobile iOS-style Bottom Tab Bar Navigation */}
      <footer className="lg:hidden bg-white border-t border-slate-100/90 pb-safe sticky bottom-0 z-40 shadow-lg" id="mobile-footer-navbar">
        <div className="grid grid-cols-2 h-16 max-w-md mx-auto">
          {/* Daily Schedule Tab Button */}
          <button
            onClick={() => setActiveTab('daily')}
            className={`flex flex-col items-center justify-center gap-1 transition-all border-t-2 py-1 ${
              activeTab === 'daily' 
                ? 'border-blue-600 text-blue-600 font-bold bg-blue-50/20' 
                : 'border-transparent text-slate-400 font-semibold hover:text-slate-600'
            }`}
            style={{ minHeight: '44px' }} // 44px Touch Target compliance
            id="mobile-daily-tab-btn"
          >
            <CalendarIcon className="w-5 h-5" />
            <span className="text-[11px]">Daily Schedule</span>
          </button>

          {/* Weekly Stats Tab Button */}
          <button
            onClick={() => setActiveTab('weekly')}
            className={`flex flex-col items-center justify-center gap-1 transition-all border-t-2 py-1 ${
              activeTab === 'weekly' 
                ? 'border-blue-600 text-blue-600 font-bold bg-blue-50/20' 
                : 'border-transparent text-slate-400 font-semibold hover:text-slate-600'
            }`}
            style={{ minHeight: '44px' }} // 44px Touch Target compliance
            id="mobile-weekly-tab-btn"
          >
            <BarChart3 className="w-5 h-5" />
            <span className="text-[11px]">Weekly Stats</span>
          </button>
        </div>
      </footer>
    </div>
  );
}

import React, { useState, useMemo } from 'react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  X, 
  RotateCw, 
  AlertTriangle, 
  Check, 
  Clock, 
  Calendar,
  Sparkles,
  BookOpen,
  Laptop,
  Tv,
  HelpCircle,
  Heart
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ScheduledItem, CompletionRecord, ActivityCategory, CATEGORY_COLORS } from '../types';
import { 
  formatDateMonthYear, 
  getDayOfWeekName, 
  formatTime12h, 
  addDays, 
  getTodayDateString, 
  isItemActiveOnDate, 
  isTimesOverlapping 
} from '../utils/dateUtils';

interface DailyScheduleProps {
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  items: ScheduledItem[];
  onAddItem: (item: Omit<ScheduledItem, 'id'>) => void;
  onDeleteItem: (id: string) => void;
  completion: CompletionRecord;
  onToggleCompletion: (itemId: string, date: string) => void;
}

function calculateEndTimeFromDuration(start: string, durationMinutes: number): string {
  const [h, m] = start.split(':').map(Number);
  const totalMinutes = h * 60 + m + durationMinutes;
  const endH = Math.floor(totalMinutes / 60) % 24;
  const endM = totalMinutes % 60;
  return `${String(endH).padStart(2, '0')}:${String(endM).padStart(2, '0')}`;
}

function calculateDurationBetween(start: string, end: string): number {
  const [startH, startM] = start.split(':').map(Number);
  const [endH, endM] = end.split(':').map(Number);
  let diff = (endH * 60 + endM) - (startH * 60 + startM);
  if (diff < 0) diff += 24 * 60;
  return diff;
}

export default function DailySchedule({
  selectedDate,
  setSelectedDate,
  items,
  onAddItem,
  onDeleteItem,
  completion,
  onToggleCompletion,
}: DailyScheduleProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ActivityCategory>('Working');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [duration, setDuration] = useState<number | 'custom'>(60);
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurringPattern, setRecurringPattern] = useState<'daily' | 'weekly'>('weekly');
  
  // Quick presets from the images to make testing easy & match user expectations
  const presets = [
    { title: 'Detailing Work', category: 'Working' as ActivityCategory, start: '09:00', end: '10:00' },
    { title: 'Learn AI', category: 'Learning' as ActivityCategory, start: '11:00', end: '11:30', isRecur: true },
    { title: 'Scroll Facebook', category: 'Entertainment' as ActivityCategory, start: '14:45', end: '15:30' },
    { title: 'Reading Books', category: 'Learning' as ActivityCategory, start: '20:00', end: '22:00', isRecur: true },
    { title: 'Doing Exercise', category: 'Health' as ActivityCategory, start: '17:00', end: '17:45' },
    { title: 'Tekla API', category: 'Working' as ActivityCategory, start: '20:41', end: '21:15', isRecur: true },
  ];

  const todayStr = getTodayDateString();

  // Filter items active on selectedDate
  const activeItems = useMemo(() => {
    return items.filter(item => isItemActiveOnDate(item, selectedDate));
  }, [items, selectedDate]);

  // Check overlaps among active items on this specific day
  const overlappingItemIds = useMemo(() => {
    const overlaps = new Set<string>();
    for (let i = 0; i < activeItems.length; i++) {
      for (let j = i + 1; j < activeItems.length; j++) {
        const item1 = activeItems[i];
        const item2 = activeItems[j];
        if (isTimesOverlapping(item1.startTime, item1.endTime, item2.startTime, item2.endTime)) {
          overlaps.add(item1.id);
          overlaps.add(item2.id);
        }
      }
    }
    return overlaps;
  }, [activeItems]);

  // Sort items by start time
  const sortedActiveItems = useMemo(() => {
    return [...activeItems].sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [activeItems]);

  const handlePrevDay = () => {
    setSelectedDate(addDays(selectedDate, -1));
  };

  const handleNextDay = () => {
    setSelectedDate(addDays(selectedDate, 1));
  };

  const handleGoToToday = () => {
    setSelectedDate(todayStr);
  };

  const selectPreset = (preset: typeof presets[0]) => {
    setTitle(preset.title);
    setCategory(preset.category);
    setStartTime(preset.start);
    setEndTime(preset.end);
    setIsRecurring(preset.isRecur || false);
    if (preset.isRecur) {
      setRecurringPattern('weekly');
    }
    const calculatedMinutes = calculateDurationBetween(preset.start, preset.end);
    if ([15, 30, 45, 60, 90, 120].includes(calculatedMinutes)) {
      setDuration(calculatedMinutes);
    } else {
      setDuration('custom');
    }
  };

  const handleStartTimeChange = (newStart: string) => {
    setStartTime(newStart);
    if (duration !== 'custom') {
      const calculatedEnd = calculateEndTimeFromDuration(newStart, duration);
      setEndTime(calculatedEnd);
    }
  };

  const handleDurationChange = (newDurationVal: string) => {
    if (newDurationVal === 'custom') {
      setDuration('custom');
    } else {
      const durMinutes = parseInt(newDurationVal, 10);
      setDuration(durMinutes);
      const calculatedEnd = calculateEndTimeFromDuration(startTime, durMinutes);
      setEndTime(calculatedEnd);
    }
  };

  const handleEndTimeChange = (newEnd: string) => {
    setEndTime(newEnd);
    const calculatedMinutes = calculateDurationBetween(startTime, newEnd);
    if ([15, 30, 45, 60, 90, 120].includes(calculatedMinutes)) {
      setDuration(calculatedMinutes);
    } else {
      setDuration('custom');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onAddItem({
      title: title.trim(),
      category,
      date: selectedDate,
      startTime,
      endTime,
      isRecurring,
      recurringPattern: isRecurring ? recurringPattern : 'none',
    });

    // Reset form
    setTitle('');
    setIsRecurring(false);
    setDuration(60);
    setShowAddForm(false);
  };

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 md:p-8 flex flex-col h-full" id="daily-schedule-card">
      {/* Date Header Slider */}
      <div className="flex items-center justify-between mb-8" id="schedule-header">
        <button 
          onClick={handlePrevDay}
          className="p-3 rounded-full hover:bg-slate-50 border border-slate-100 text-slate-500 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-100"
          title="Previous Day"
          id="prev-day-btn"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div className="text-center flex-1 mx-4" id="current-day-label">
          <p className="text-sm font-medium text-slate-400 capitalize tracking-wide">
            {getDayOfWeekName(selectedDate)}
          </p>
          <h2 className="text-2xl font-bold text-slate-800 mt-0.5">
            {selectedDate === todayStr ? 'Today' : formatDateMonthYear(selectedDate)}
          </h2>
          {selectedDate !== todayStr && (
            <button 
              onClick={handleGoToToday}
              className="mt-1 text-xs font-semibold text-blue-600 hover:text-blue-700 transition-colors bg-blue-50 hover:bg-blue-100 px-2.5 py-1 rounded-full"
              id="today-back-btn"
            >
              Back to Today
            </button>
          )}
        </div>

        <button 
          onClick={handleNextDay}
          className="p-3 rounded-full hover:bg-slate-50 border border-slate-100 text-slate-500 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-100"
          title="Next Day"
          id="next-day-btn"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xs font-bold text-slate-400 tracking-wider uppercase">
          Scheduled
        </h3>
        {!showAddForm && (
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-white hover:bg-blue-600 border border-blue-100 hover:border-blue-600 px-3 py-1.5 rounded-full transition-all duration-200"
            id="open-add-activity-btn"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Activity
          </button>
        )}
      </div>

      {/* Add Form Container */}
      <AnimatePresence>
        {showAddForm && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden mb-6"
            id="add-activity-form-container"
          >
            <form onSubmit={handleSubmit} className="bg-slate-50 rounded-2xl p-5 border border-slate-100 space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <span className="text-sm font-bold text-slate-700 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-blue-500" /> New Activity
                </span>
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                  id="cancel-add-btn"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Presets Grid */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  Quick Presets
                </label>
                <div className="flex flex-wrap gap-1.5 max-h-[110px] overflow-y-auto pr-1">
                  {presets.map((p, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => selectPreset(p)}
                      className="text-xs px-2.5 py-1 rounded-full bg-white border border-slate-200 text-slate-600 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition-all flex items-center gap-1"
                    >
                      {p.category === 'Working' && <Laptop className="w-3 h-3 text-blue-500" />}
                      {p.category === 'Learning' && <BookOpen className="w-3 h-3 text-purple-500" />}
                      {p.category === 'Entertainment' && <Tv className="w-3 h-3 text-amber-500" />}
                      {p.category === 'Health' && <Heart className="w-3 h-3 text-emerald-500 fill-emerald-50" />}
                      {p.title}
                    </button>
                  ))}
                </div>
              </div>

              {/* Activity Name */}
              <div className="space-y-1">
                <label htmlFor="activity-title" className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  Activity Title
                </label>
                <input
                  id="activity-title"
                  type="text"
                  required
                  placeholder="e.g. Detailing Work"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                />
              </div>

              {/* Category, Date & Times */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Category Selection */}
                <div className="space-y-1">
                  <label htmlFor="activity-category" className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                    Category
                  </label>
                  <select
                    id="activity-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ActivityCategory)}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                  >
                    <option value="Working">Working</option>
                    <option value="Learning">Learning</option>
                    <option value="Entertainment">Entertainment</option>
                    <option value="Health">Health</option>
                  </select>
                </div>

                {/* Real Date Selector */}
                <div className="space-y-1">
                  <label htmlFor="activity-date" className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                    Start Date
                  </label>
                  <input
                    id="activity-date"
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                  />
                </div>

                {/* Start Time */}
                <div className="space-y-1">
                  <label htmlFor="activity-start" className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                    Start Time
                  </label>
                  <input
                    id="activity-start"
                    type="time"
                    required
                    value={startTime}
                    onChange={(e) => handleStartTimeChange(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                  />
                </div>

                {/* Select Duration */}
                <div className="space-y-1">
                  <label htmlFor="activity-duration" className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                    Duration
                  </label>
                  <select
                    id="activity-duration"
                    value={duration}
                    onChange={(e) => handleDurationChange(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                  >
                    <option value="15">15 Minutes</option>
                    <option value="30">30 Minutes</option>
                    <option value="45">45 Minutes</option>
                    <option value="60">1 Hour (60m)</option>
                    <option value="90">1.5 Hours (90m)</option>
                    <option value="120">2 Hours (120m)</option>
                    <option value="custom">Custom End Time</option>
                  </select>
                </div>

                {/* End Time */}
                <div className="space-y-1 sm:col-span-2">
                  <label htmlFor="activity-end" className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                    End Time {duration !== 'custom' && <span className="text-blue-500 font-semibold">(Auto-calculated)</span>}
                  </label>
                  <input
                    id="activity-end"
                    type="time"
                    required
                    value={endTime}
                    onChange={(e) => handleEndTimeChange(e.target.value)}
                    className={`w-full px-3.5 py-2 text-sm rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all border ${
                      duration !== 'custom' 
                        ? 'bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed' 
                        : 'bg-white border-slate-200 text-slate-800'
                    }`}
                    disabled={duration !== 'custom'}
                  />
                </div>
              </div>

              {/* Recurrence Setup */}
              <div className="bg-white rounded-xl p-3 border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <RotateCw className="w-4 h-4 text-blue-500" />
                  <div>
                    <p className="text-xs font-semibold text-slate-700">Recurring Activity</p>
                    <p className="text-[10px] text-slate-400">Repeats automatically on future dates</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    id="is-recurring-check"
                    type="checkbox"
                    checked={isRecurring}
                    onChange={(e) => setIsRecurring(e.target.checked)}
                    className="w-4 h-4 text-blue-600 focus:ring-blue-500 border-slate-300 rounded"
                  />
                  {isRecurring && (
                    <select
                      value={recurringPattern}
                      onChange={(e) => setRecurringPattern(e.target.value as 'daily' | 'weekly')}
                      className="px-2 py-1 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none"
                    >
                      <option value="daily">Daily</option>
                      <option value="weekly">Weekly</option>
                    </select>
                  )}
                </div>
              </div>

              {/* Save Button */}
              <button
                type="submit"
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-all shadow-sm shadow-blue-200 hover:shadow"
                id="save-activity-btn"
              >
                Add Scheduled Activity
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Scheduled Items List */}
      <div className="flex-1 overflow-y-auto space-y-3.5 max-h-[600px] pr-1" id="scheduled-items-list">
        <AnimatePresence initial={false}>
          {sortedActiveItems.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-16 text-center"
              id="empty-schedule-view"
            >
              <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 mb-3 border border-dashed border-slate-200">
                <Calendar className="w-7 h-7" />
              </div>
              <p className="text-sm font-semibold text-slate-600">No scheduled activities</p>
              <p className="text-xs text-slate-400 mt-1 max-w-[200px]">
                Create a scheduled event or tap a preset to populate your day.
              </p>
              {!showAddForm && (
                <button
                  onClick={() => setShowAddForm(true)}
                  className="mt-4 px-4 py-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-full text-xs font-bold transition-all"
                >
                  Create One Now
                </button>
              )}
            </motion.div>
          ) : (
            sortedActiveItems.map((item) => {
              const isCompleted = !!completion[item.id]?.[selectedDate];
              const isOverlapping = overlappingItemIds.has(item.id);
              const colorConfig = CATEGORY_COLORS[item.category] || CATEGORY_COLORS.Working;

              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.18 }}
                  className={`relative flex items-center justify-between p-4 bg-white rounded-2xl shadow-sm border border-slate-100/90 transition-all hover:shadow hover:border-slate-200/80 ${
                    colorConfig.border
                  } ${isCompleted ? 'bg-slate-50/50' : ''}`}
                  id={`item-${item.id}`}
                >
                  {/* Left content block */}
                  <div className="flex-1 min-w-0 pr-4">
                    {/* Time & Badge Line */}
                    <div className="flex items-center flex-wrap gap-2 text-xs font-semibold text-slate-400 mb-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>
                        {formatTime12h(item.startTime)} – {formatTime12h(item.endTime)}
                      </span>

                      {/* Recurrence Indicator */}
                      {item.isRecurring && (
                        <RotateCw 
                          className="w-3 h-3 text-slate-400 ml-0.5 animate-[spin_8s_linear_infinite]" 
                          title={`Repeats ${item.recurringPattern}`} 
                        />
                      )}

                      {/* Overlap Alarm Indicator */}
                      {isOverlapping && !isCompleted && (
                        <span 
                          className="flex items-center gap-0.5 text-amber-500 bg-amber-50 border border-amber-100 px-1.5 py-0.5 rounded text-[10px] font-bold"
                          title="Schedule Conflict: This overlaps with another activity!"
                        >
                          <AlertTriangle className="w-3 h-3" />
                          <span>Conflict</span>
                        </span>
                      )}
                    </div>

                    {/* Title */}
                    <h4 className={`text-base font-bold tracking-tight text-slate-800 transition-all truncate ${
                      isCompleted ? 'line-through text-slate-400/80' : ''
                    }`}>
                      {item.title}
                    </h4>

                    {/* Category Tag */}
                    <div className="mt-2 flex">
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${colorConfig.badgeBg}`}>
                        {item.category}
                      </span>
                    </div>
                  </div>

                  {/* Action buttons (Right) */}
                  <div className="flex items-center gap-3">
                    {/* Tick box */}
                    <button
                      onClick={() => onToggleCompletion(item.id, selectedDate)}
                      className={`w-7 h-7 rounded-full flex items-center justify-center border transition-all ${
                        isCompleted 
                          ? 'bg-emerald-500 border-emerald-500 text-white shadow-sm shadow-emerald-100 hover:bg-emerald-600 hover:border-emerald-600' 
                          : 'border-slate-200 text-transparent hover:border-slate-400 hover:bg-slate-50'
                      }`}
                      title={isCompleted ? 'Mark Incomplete' : 'Mark Completed'}
                      id={`complete-${item.id}`}
                    >
                      <Check className="w-4 h-4 stroke-[3]" />
                    </button>

                    {/* Delete X */}
                    <button
                      onClick={() => onDeleteItem(item.id)}
                      className="p-1.5 rounded-lg text-slate-300 hover:text-rose-500 hover:bg-rose-50 transition-colors"
                      title="Delete Activity"
                      id={`delete-${item.id}`}
                    >
                      <X className="w-4.5 h-4.5" />
                    </button>
                  </div>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

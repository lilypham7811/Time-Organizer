import React, { useMemo } from 'react';
import { ChevronLeft, ChevronRight, Check, Award, Hourglass, Calendar, X } from 'lucide-react';
import { ScheduledItem, CompletionRecord, ActivityCategory, CATEGORY_COLORS } from '../types';
import { 
  getWeekDates, 
  getDayOfWeekShort, 
  formatDateShort, 
  addDays, 
  calculateDurationMinutes, 
  formatDuration, 
  isItemActiveOnDate 
} from '../utils/dateUtils';

interface WeeklyStatsProps {
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  items: ScheduledItem[];
  completion: CompletionRecord;
  onDeleteActivityByTitle?: (title: string) => void;
}

export default function WeeklyStats({
  selectedDate,
  setSelectedDate,
  items,
  completion,
  onDeleteActivityByTitle,
}: WeeklyStatsProps) {
  // Generate the 7 days of the week containing the pivot date (Mon - Sun)
  const weekDates = useMemo(() => {
    return getWeekDates(selectedDate);
  }, [selectedDate]);

  // Navigate week back and forth
  const handlePrevWeek = () => {
    setSelectedDate(addDays(selectedDate, -7));
  };

  const handleNextWeek = () => {
    setSelectedDate(addDays(selectedDate, 7));
  };

  // Find all unique activity titles that are active in this week
  const weeklyActivities = useMemo(() => {
    const activityMap = new Map<string, { title: string; category: ActivityCategory; itemIds: Set<string> }>();
    
    // Go through each day of the week and check which scheduled items are active
    weekDates.forEach((dateStr) => {
      items.forEach((item) => {
        if (isItemActiveOnDate(item, dateStr)) {
          const key = item.title.toLowerCase().trim();
          if (!activityMap.has(key)) {
            activityMap.set(key, {
              title: item.title,
              category: item.category,
              itemIds: new Set([item.id]),
            });
          } else {
            activityMap.get(key)!.itemIds.add(item.id);
          }
        }
      });
    });

    // Also include any items that are completed in this week but maybe deleted or altered
    weekDates.forEach((dateStr) => {
      Object.keys(completion).forEach((itemId) => {
        if (completion[itemId]?.[dateStr]) {
          const item = items.find(i => i.id === itemId);
          if (item) {
            const key = item.title.toLowerCase().trim();
            if (!activityMap.has(key)) {
              activityMap.set(key, {
                title: item.title,
                category: item.category,
                itemIds: new Set([item.id]),
              });
            } else {
              activityMap.get(key)!.itemIds.add(item.id);
            }
          }
        }
      });
    });

    return Array.from(activityMap.values());
  }, [items, weekDates, completion]);

  // Calculate stats for each activity in the current week
  const activityRows = useMemo(() => {
    return weeklyActivities.map((act) => {
      const daysCompletions = weekDates.map((dateStr) => {
        // Check if any scheduled item with this title was completed on this date
        const isCompleted = (Array.from(act.itemIds) as string[]).some((id) => {
          return !!completion[id]?.[dateStr];
        });
        return { date: dateStr, isCompleted };
      });

      // Calculate total duration completed this week
      let totalMinutes = 0;
      weekDates.forEach((dateStr) => {
        items.forEach((item) => {
          // If the item matches this activity title and is active and completed on this date
          if (item.title.toLowerCase().trim() === act.title.toLowerCase().trim() &&
              isItemActiveOnDate(item, dateStr) &&
              completion[item.id]?.[dateStr]) {
            totalMinutes += calculateDurationMinutes(item.startTime, item.endTime);
          }
        });
      });

      return {
        ...act,
        daysCompletions,
        totalMinutes,
      };
    });
  }, [weeklyActivities, weekDates, items, completion]);

  // General weekly highlights
  const totalCompletedTasksThisWeek = useMemo(() => {
    let count = 0;
    weekDates.forEach((dateStr) => {
      Object.keys(completion).forEach((itemId) => {
        if (completion[itemId]?.[dateStr]) {
          count++;
        }
      });
    });
    return count;
  }, [weekDates, completion]);

  const totalCompletedHoursThisWeek = useMemo(() => {
    let totalMinutes = 0;
    weekDates.forEach((dateStr) => {
      items.forEach((item) => {
        if (isItemActiveOnDate(item, dateStr) && completion[item.id]?.[dateStr]) {
          totalMinutes += calculateDurationMinutes(item.startTime, item.endTime);
        }
      });
    });
    return formatDuration(totalMinutes);
  }, [weekDates, items, completion]);

  // Formatted header date range, e.g. "Jun 22 – Jun 28"
  const dateRangeDisplay = useMemo(() => {
    if (weekDates.length < 7) return '';
    const start = weekDates[0];
    const end = weekDates[6];
    return `${formatDateShort(start)} – ${formatDateShort(end)}`;
  }, [weekDates]);

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 md:p-8 flex flex-col h-full" id="weekly-stats-card">
      {/* Weekly Stats Header */}
      <div className="mb-6 flex flex-col gap-4">
        <div>
          <h2 className="text-3xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
            Weekly Stats
          </h2>
          <p className="text-sm text-slate-400 font-medium">Analyze your schedules and daily accomplishments</p>
        </div>

        {/* Week Switcher */}
        <div className="flex items-center justify-between bg-slate-50 border border-slate-100 rounded-2xl p-2.5" id="week-navigator">
          <button
            onClick={handlePrevWeek}
            className="p-2 rounded-xl hover:bg-white text-slate-500 hover:text-slate-800 transition-all hover:shadow-sm"
            title="Previous Week"
            id="prev-week-btn"
          >
            <ChevronLeft className="w-4.5 h-4.5" />
          </button>
          
          <span className="text-sm font-bold text-slate-700" id="week-range-label">
            {dateRangeDisplay}
          </span>

          <button
            onClick={handleNextWeek}
            className="p-2 rounded-xl hover:bg-white text-slate-500 hover:text-slate-800 transition-all hover:shadow-sm"
            title="Next Week"
            id="next-week-btn"
          >
            <ChevronRight className="w-4.5 h-4.5" />
          </button>
        </div>
      </div>

      {/* Brief Stats Highlight Panel */}
      <div className="mb-6" id="weekly-quick-highlights">
        <div className="bg-blue-50/55 border border-blue-100 rounded-2xl p-4 flex items-center gap-3 max-w-sm">
          <div className="w-10 h-10 rounded-xl bg-blue-500 text-white flex items-center justify-center">
            <Hourglass className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold text-blue-800/60 uppercase tracking-wider">Time Tracked</p>
            <p className="text-xl font-bold text-blue-800">{totalCompletedHoursThisWeek}</p>
          </div>
        </div>
      </div>

      {/* Table Container */}
      <div className="flex-1 flex flex-col min-h-0" id="completed-stats-container">
        <h3 className="text-xs font-bold text-slate-400 tracking-wider uppercase mb-3">
          Completed This Week
        </h3>

        {/* Scrollable table wrapper to support mobile screens nicely */}
        <div className="border border-slate-100 rounded-2xl overflow-hidden bg-white shadow-sm flex-1 overflow-x-auto" id="stats-table-wrapper">
          <table className="w-full text-left border-collapse min-w-[640px]" id="stats-table">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-bold text-slate-400 tracking-wider uppercase">
                <th className="py-4 px-4 font-semibold w-1/4">Activity</th>
                <th className="w-2.5"></th>
                {weekDates.map((dateStr, idx) => {
                  const isCurrentSelected = dateStr === selectedDate;
                  return (
                    <th 
                      key={idx} 
                      className={`py-3 px-2 text-center font-bold relative transition-colors ${
                        isCurrentSelected ? 'bg-slate-100/60 text-slate-800' : ''
                      }`}
                    >
                      <div>{getDayOfWeekShort(dateStr)}</div>
                      <div className="text-[14px] font-bold text-slate-600 mt-0.5">
                        {dateStr.split('-')[2]}
                      </div>
                      {isCurrentSelected && (
                        <div className="absolute top-0 left-0 right-0 h-1 bg-blue-500 rounded-b" />
                      )}
                    </th>
                  );
                })}
                <th className="py-4 px-4 text-center font-bold">Total</th>
              </tr>
            </thead>
            
            <tbody className="divide-y divide-slate-100/70 text-slate-700">
              {activityRows.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-sm text-slate-400 font-medium">
                    No active or completed activities recorded for this week.
                  </td>
                </tr>
              ) : (
                (['Health', 'Learning', 'Working', 'Entertainment'] as ActivityCategory[]).map((cat) => {
                  const rowsForCategory = activityRows.filter(row => row.category === cat);
                  
                  const categoryStyles: Record<ActivityCategory, {
                    rowBg: string;
                    textColor: string;
                    dotColor: string;
                  }> = {
                    Health: {
                      rowBg: 'bg-blue-50/40 border-y border-blue-100/60',
                      textColor: 'text-blue-600',
                      dotColor: 'bg-blue-500',
                    },
                    Learning: {
                      rowBg: 'bg-emerald-50/40 border-y border-emerald-100/60',
                      textColor: 'text-emerald-600',
                      dotColor: 'bg-emerald-500',
                    },
                    Working: {
                      rowBg: 'bg-pink-50/40 border-y border-pink-100/60',
                      textColor: 'text-pink-600',
                      dotColor: 'bg-pink-500',
                    },
                    Entertainment: {
                      rowBg: 'bg-orange-50/40 border-y border-orange-100/60',
                      textColor: 'text-orange-600',
                      dotColor: 'bg-orange-500',
                    },
                  };

                  const styles = categoryStyles[cat] || categoryStyles.Working;

                  return (
                    <React.Fragment key={cat}>
                      {/* Category Header Row */}
                      <tr className={`${styles.rowBg}`} id={`category-header-${cat}`}>
                        <td colSpan={10} className="py-3 px-4">
                          <div className="flex items-center gap-2.5">
                            <span className={`w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full ${styles.dotColor} shrink-0`} />
                            <span className={`text-xs sm:text-sm font-extrabold ${styles.textColor} tracking-wider uppercase`}>
                              {cat}
                            </span>
                            {(() => {
                              const categoryTotalMinutes = rowsForCategory.reduce((sum, row) => sum + row.totalMinutes, 0);
                              return categoryTotalMinutes > 0 ? (
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] sm:text-xs font-extrabold tracking-normal normal-case border ${
                                  cat === 'Health' ? 'bg-blue-50 text-blue-700 border-blue-100' :
                                  cat === 'Learning' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                                  cat === 'Working' ? 'bg-pink-50 text-pink-700 border-pink-100' :
                                  'bg-orange-50 text-orange-700 border-orange-100'
                                }`}>
                                  {formatDuration(categoryTotalMinutes)} total
                                </span>
                              ) : (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] sm:text-xs font-medium tracking-normal normal-case border bg-slate-50 text-slate-400 border-slate-100">
                                  0m
                                </span>
                              );
                            })()}
                          </div>
                        </td>
                      </tr>

                      {rowsForCategory.length === 0 ? (
                        <tr id={`empty-category-${cat}`}>
                          <td colSpan={10} className="py-3 px-8 text-xs text-slate-400/80 italic">
                            No {cat.toLowerCase()} activities recorded for this week.
                          </td>
                        </tr>
                      ) : (
                        rowsForCategory.map((row, rowIdx) => {
                          return (
                            <tr 
                              key={`${cat}-${rowIdx}`} 
                              className="hover:bg-slate-50/40 transition-colors text-sm"
                              id={`stats-row-${cat}-${rowIdx}`}
                            >
                              <td className="py-3 px-6 font-bold text-slate-800">
                                <div className="flex items-center justify-between gap-3 min-w-0">
                                  <span className="truncate flex-1 min-w-0" title={row.title}>{row.title}</span>
                                  {onDeleteActivityByTitle && (
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        onDeleteActivityByTitle(row.title);
                                      }}
                                      className="p-1.5 rounded-lg text-slate-300 hover:text-rose-500 hover:bg-rose-50 transition-colors shrink-0 flex items-center justify-center cursor-pointer"
                                      title={`Delete "${row.title}"`}
                                      aria-label={`Delete "${row.title}"`}
                                    >
                                      <X className="w-4.5 h-4.5" />
                                    </button>
                                  )}
                                </div>
                              </td>
                              
                              <td className="w-2.5"></td>

                              {row.daysCompletions.map((day, cellIdx) => {
                                const isCurrentSelected = day.date === selectedDate;
                                return (
                                  <td 
                                    key={cellIdx} 
                                    className={`py-3.5 px-2 text-center transition-colors ${
                                      isCurrentSelected ? 'bg-slate-100/30' : ''
                                    }`}
                                  >
                                    {day.isCompleted ? (
                                      <div className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100 animate-fade-in" id={`check-cell-${cat}-${rowIdx}-${cellIdx}`}>
                                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                                      </div>
                                    ) : (
                                      <span className="text-slate-200">-</span>
                                    )}
                                  </td>
                                );
                              })}

                              <td className="py-3.5 px-4 text-center font-bold text-slate-800 bg-slate-50/40">
                                {row.totalMinutes > 0 ? (
                                  <span className="inline-block bg-blue-50 text-blue-700 px-2 py-0.5 rounded-lg text-xs font-bold border border-blue-100">
                                    {formatDuration(row.totalMinutes)}
                                  </span>
                                ) : (
                                  <span className="text-xs text-slate-400 font-medium">0m</span>
                                )}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function getTodayDateString(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr + 'T12:00:00'); // Use mid-day to avoid timezone offset issues
  d.setDate(d.getDate() + days);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getDayOfWeekName(dateStr: string): string {
  const d = new Date(dateStr + 'T12:00:00');
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return days[d.getDay()];
}

export function getDayOfWeekShort(dateStr: string): string {
  const d = new Date(dateStr + 'T12:00:00');
  const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  return days[d.getDay()];
}

export function formatDateShort(dateStr: string): string {
  const d = new Date(dateStr + 'T12:00:00');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[d.getMonth()]} ${d.getDate()}`;
}

export function formatDateMonthYear(dateStr: string): string {
  const d = new Date(dateStr + 'T12:00:00');
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return `${months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}

// Get Monday to Sunday for the week of the given date
export function getWeekDates(pivotDateStr: string): string[] {
  const d = new Date(pivotDateStr + 'T12:00:00');
  const day = d.getDay(); // 0 is Sunday, 1 is Monday, etc.
  
  // Calculate offset to get to Monday (if Sun, we go back 6 days. If Mon, we go back 0. If Tue, back 1, etc.)
  const offsetToMonday = day === 0 ? -6 : 1 - day;
  
  const monday = new Date(d);
  monday.setDate(d.getDate() + offsetToMonday);
  
  const dates: string[] = [];
  for (let i = 0; i < 7; i++) {
    const nextDay = new Date(monday);
    nextDay.setDate(monday.getDate() + i);
    const year = nextDay.getFullYear();
    const month = String(nextDay.getMonth() + 1).padStart(2, '0');
    const dateNum = String(nextDay.getDate()).padStart(2, '0');
    dates.push(`${year}-${month}-${dateNum}`);
  }
  return dates;
}

// Convert "HH:MM" (24-hour) to AM/PM string, e.g., "14:30" -> "2:30 PM"
export function formatTime12h(time24: string): string {
  if (!time24 || !time24.includes(':')) return '';
  const [hourStr, minStr] = time24.split(':');
  let hour = parseInt(hourStr, 10);
  const min = minStr;
  const ampm = hour >= 12 ? 'PM' : 'AM';
  hour = hour % 12;
  hour = hour ? hour : 12; // the hour '0' should be '12'
  return `${hour}:${min} ${ampm}`;
}

// Calculates duration between "HH:MM" start and "HH:MM" end
export function calculateDurationMinutes(startTime: string, endTime: string): number {
  const [sh, sm] = startTime.split(':').map(Number);
  const [eh, em] = endTime.split(':').map(Number);
  
  let startTotal = sh * 60 + sm;
  let endTotal = eh * 60 + em;
  
  // If end time is less than start time, assume it overflows to the next day
  if (endTotal < startTotal) {
    endTotal += 24 * 60;
  }
  
  return endTotal - startTotal;
}

// Formats minutes into e.g. "1h 30m" or "45m"
export function formatDuration(minutes: number): string {
  if (minutes <= 0) return '0m';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h > 0 && m > 0) {
    return `${h}h ${m}m`;
  } else if (h > 0) {
    return `${h}h`;
  } else {
    return `${m}m`;
  }
}

// Check if two time ranges overlap on the same day
export function isTimesOverlapping(
  start1: string,
  end1: string,
  start2: string,
  end2: string
): boolean {
  const [sh1, sm1] = start1.split(':').map(Number);
  const [eh1, em1] = end1.split(':').map(Number);
  const [sh2, sm2] = start2.split(':').map(Number);
  const [eh2, em2] = end2.split(':').map(Number);
  
  const s1 = sh1 * 60 + sm1;
  const e1 = eh1 * 60 + em1;
  const s2 = sh2 * 60 + sm2;
  const e2 = eh2 * 60 + em2;
  
  // They overlap if the start of one is before the end of another and vice versa
  return s1 < e2 && s2 < e1;
}

// Checks if a scheduled item is active on a target date
export function isItemActiveOnDate(item: { date: string; isRecurring: boolean; recurringPattern: 'daily' | 'weekly' | 'none' }, targetDateStr: string): boolean {
  if (targetDateStr < item.date) return false; // cannot be scheduled before start date
  
  if (!item.isRecurring || item.recurringPattern === 'none') {
    return item.date === targetDateStr;
  }
  
  if (item.recurringPattern === 'daily') {
    return true;
  }
  
  if (item.recurringPattern === 'weekly') {
    const startDay = new Date(item.date + 'T12:00:00').getDay();
    const targetDay = new Date(targetDateStr + 'T12:00:00').getDay();
    return startDay === targetDay;
  }
  
  return false;
}

// Time utility functions for the Employee Time Tracking System
export const formatTimeWithSeconds = (date: Date): string => {
  return date.toLocaleTimeString('es-ES', { 
    hour12: false, 
    hour: '2-digit', 
    minute: '2-digit',
    second: '2-digit'
  });
};

export const formatTimeHHMM = (date: Date): string => {
  return date.toLocaleTimeString('es-ES', { 
    hour12: false, 
    hour: '2-digit', 
    minute: '2-digit'
  });
};

export const formatDate = (date: Date): string => {
  return date.toLocaleDateString('es-ES');
};

export const formatDateISO = (date: Date): string => {
  return date.toISOString().split('T')[0];
};

export const formatFullDate = (date: Date): string => {
  return date.toLocaleDateString('es-ES', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });
};

export const formatDayOfWeek = (date: Date): string => {
  return date.toLocaleDateString('es-ES', { weekday: 'long' });
};

export const parseTimeWithSeconds = (timeStr: string): { hours: number; minutes: number; seconds: number } => {
  const parts = timeStr.split(':');
  return {
    hours: parseInt(parts[0] || '0', 10),
    minutes: parseInt(parts[1] || '0', 10),
    seconds: parseInt(parts[2] || '0', 10)
  };
};

export const createDateFromTimeString = (dateStr: string, timeStr: string): Date => {
  const { hours, minutes, seconds } = parseTimeWithSeconds(timeStr);
  const date = new Date(dateStr);
  date.setHours(hours, minutes, seconds, 0);
  return date;
};

export const validateTime = (hours: number, minutes: number, seconds: number = 0): boolean => {
  return hours >= 0 && hours <= 23 && 
         minutes >= 0 && minutes <= 59 && 
         seconds >= 0 && seconds <= 59;
};

export const calculateTotalHours = (clockIn: string, clockOut: string): number => {
  if (!clockIn || !clockOut) return 0;
  
  const inTime = parseTimeWithSeconds(clockIn);
  const outTime = parseTimeWithSeconds(clockOut);
  
  const inTotalSeconds = inTime.hours * 3600 + inTime.minutes * 60 + inTime.seconds;
  const outTotalSeconds = outTime.hours * 3600 + outTime.minutes * 60 + outTime.seconds;
  
  let diffSeconds = outTotalSeconds - inTotalSeconds;
  
  if (diffSeconds < 0) {
    diffSeconds += 24 * 3600;
  }
  
  return Math.round((diffSeconds / 3600) * 100) / 100;
};
export interface Employee {
  id: string;
  name: string;
  employeeId: string;
  department: string;
  createdAt: string;
}

export interface TimeRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  date: string;
  clockIn?: string;
  clockOut?: string;
  dayOfWeek: string;
  totalHours?: number;
}

export interface DayRecord {
  date: string;
  dayOfWeek: string;
  clockIn?: string;
  clockOut?: string;
  totalHours?: number;
}
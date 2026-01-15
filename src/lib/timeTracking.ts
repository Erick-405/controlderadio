import { Employee, TimeRecord } from '@/types/employee';
import { formatTimeWithSeconds, formatDate, formatFullDate, calculateTotalHours } from '@/utils/timeUtils';

const EMPLOYEES_KEY = 'employees';
const TIME_RECORDS_KEY = 'timeRecords';

// Helper function to calculate hours between two time strings with seconds
const calculateTotalHoursInternal = (clockIn: string, clockOut: string): number => {
  if (!clockIn || !clockOut) return 0;
  
  // Parse time strings (HH:MM:SS format)
  const parseTime = (timeStr: string) => {
    const parts = timeStr.split(':');
    return {
      hours: parseInt(parts[0]) || 0,
      minutes: parseInt(parts[1]) || 0,
      seconds: parseInt(parts[2]) || 0
    };
  };

  const inTime = parseTime(clockIn);
  const outTime = parseTime(clockOut);
  
  // Convert to total seconds
  const inTotalSeconds = inTime.hours * 3600 + inTime.minutes * 60 + inTime.seconds;
  const outTotalSeconds = outTime.hours * 3600 + outTime.minutes * 60 + outTime.seconds;
  
  // Calculate difference in seconds
  let diffSeconds = outTotalSeconds - inTotalSeconds;
  
  // Handle overnight shifts
  if (diffSeconds < 0) {
    diffSeconds += 24 * 3600; // Add 24 hours in seconds
  }
  
  // Convert back to hours with 3 decimal places for precision
  return Math.round((diffSeconds / 3600) * 1000) / 1000;
};

export const getEmployees = (): Employee[] => {
  const stored = localStorage.getItem(EMPLOYEES_KEY);
  return stored ? JSON.parse(stored) : [];
};

export const saveEmployees = (employees: Employee[]): void => {
  localStorage.setItem(EMPLOYEES_KEY, JSON.stringify(employees));
};

export const addEmployee = (employee: Omit<Employee, 'id' | 'createdAt'>): Employee => {
  const employees = getEmployees();
  const newEmployee: Employee = {
    ...employee,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
  };
  employees.push(newEmployee);
  saveEmployees(employees);
  return newEmployee;
};

export const updateEmployee = (employeeId: string, updates: Partial<Omit<Employee, 'id' | 'createdAt'>>): Employee | null => {
  const employees = getEmployees();
  const employeeIndex = employees.findIndex(emp => emp.id === employeeId);
  
  if (employeeIndex === -1) {
    return null;
  }

  const updatedEmployee = { ...employees[employeeIndex], ...updates };
  employees[employeeIndex] = updatedEmployee;
  saveEmployees(employees);
  
  // Update time records with new employee name if name was changed
  if (updates.name) {
    const timeRecords = getTimeRecords();
    const updatedRecords = timeRecords.map(record => 
      record.employeeId === employeeId 
        ? { ...record, employeeName: updates.name! }
        : record
    );
    saveTimeRecords(updatedRecords);
  }
  
  return updatedEmployee;
};

export const deleteEmployee = (employeeId: string): boolean => {
  const employees = getEmployees();
  const filteredEmployees = employees.filter(emp => emp.id !== employeeId);
  
  if (filteredEmployees.length === employees.length) {
    return false;
  }
  
  // Also delete all time records for this employee
  const timeRecords = getTimeRecords();
  const filteredRecords = timeRecords.filter(record => record.employeeId !== employeeId);
  saveTimeRecords(filteredRecords);
  
  saveEmployees(filteredEmployees);
  return true;
};

export const getTimeRecords = (): TimeRecord[] => {
  const stored = localStorage.getItem(TIME_RECORDS_KEY);
  return stored ? JSON.parse(stored) : [];
};

export const saveTimeRecords = (records: TimeRecord[]): void => {
  localStorage.setItem(TIME_RECORDS_KEY, JSON.stringify(records));
};

export const deleteTimeRecord = (recordId: string): boolean => {
  const records = getTimeRecords();
  const filteredRecords = records.filter(record => record.id !== recordId);
  
  if (filteredRecords.length === records.length) {
    return false;
  }
  
  saveTimeRecords(filteredRecords);
  return true;
};

export const updateTimeRecord = (recordId: string, updates: Partial<TimeRecord>): TimeRecord | null => {
  const records = getTimeRecords();
  const recordIndex = records.findIndex(record => record.id === recordId);
  
  if (recordIndex === -1) {
    return null;
  }

  const updatedRecord = { ...records[recordIndex], ...updates };
  
  // Recalculate total hours if both times are present
  if (updatedRecord.clockIn && updatedRecord.clockOut) {
    updatedRecord.totalHours = calculateTotalHoursInternal(updatedRecord.clockIn, updatedRecord.clockOut);
  } else {
    updatedRecord.totalHours = null;
  }
  
  records[recordIndex] = updatedRecord;
  saveTimeRecords(records);
  return updatedRecord;
};

export const clockIn = (employeeId: string, employeeName: string, customTime?: Date): TimeRecord => {
  const records = getTimeRecords();
  const now = customTime || new Date();
  const dateStr = formatDate(now);
  const timeStr = formatTimeWithSeconds(now);
  const dayOfWeek = now.toLocaleDateString('es-ES', { weekday: 'long' });

  // Check if employee already has an incomplete record (clocked in but not out) for today
  const existingIncompleteRecord = records.find(
    record => record.employeeId === employeeId && 
              record.date === dateStr && 
              record.clockIn && 
              !record.clockOut
  );

  if (existingIncompleteRecord) {
    throw new Error('El empleado ya ha marcado entrada hoy y no ha marcado salida');
  }

  const newRecord: TimeRecord = {
    id: Date.now().toString(),
    employeeId,
    employeeName,
    date: dateStr,
    clockIn: timeStr,
    dayOfWeek,
    clockOut: null,
    totalHours: null,
  };

  records.push(newRecord);
  saveTimeRecords(records);
  return newRecord;
};

export const clockOut = (employeeId: string, customTime?: Date): TimeRecord => {
  const records = getTimeRecords();
  const now = customTime || new Date();
  const timeStr = formatTimeWithSeconds(now);

  // Find the most recent record for this employee that has clockIn but no clockOut
  const recordToUpdate = records
    .filter(record => 
      record.employeeId === employeeId && 
      record.clockIn && 
      !record.clockOut
    )
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];

  if (!recordToUpdate) {
    throw new Error('No se encontró registro de entrada para este empleado');
  }

  // Verify employee still exists
  const employees = getEmployees();
  const employee = employees.find(emp => emp.id === employeeId);
  
  if (!employee) {
    throw new Error('Empleado no encontrado. Es posible que haya sido eliminado.');
  }

  recordToUpdate.clockOut = timeStr;
  
  // Calculate total hours using the improved function
  if (recordToUpdate.clockIn) {
    recordToUpdate.totalHours = calculateTotalHoursInternal(recordToUpdate.clockIn, timeStr);
  }

  // Update employee name in case it changed
  recordToUpdate.employeeName = employee.name;

  saveTimeRecords(records);
  return recordToUpdate;
};

export const getEmployeeStatus = (employeeId: string): 'out' | 'in' => {
  const records = getTimeRecords();
  const today = formatDate(new Date());
  
  // Find all records for today for this employee
  const todayRecords = records
    .filter(record => record.employeeId === employeeId && record.date === today)
    .sort((a, b) => {
      // Sort by creation time (using the record ID which is timestamp-based)
      const timeA = parseInt(a.id);
      const timeB = parseInt(b.id);
      return timeB - timeA; // Most recent first
    });

  if (todayRecords.length === 0) return 'out';

  // Check the most recent record for today
  const latestRecord = todayRecords[0];
  
  // If the latest record has clock in but no clock out, employee is 'in'
  if (latestRecord.clockIn && !latestRecord.clockOut) return 'in';
  
  // If the latest record has both clock in and out, employee is 'out'
  return 'out';
};

export const getTodayRecords = (): TimeRecord[] => {
  const records = getTimeRecords();
  const today = formatDate(new Date());
  return records.filter(record => record.date === today);
};

export const getEmployeeRecords = (employeeId: string): TimeRecord[] => {
  const records = getTimeRecords();
  return records.filter(record => record.employeeId === employeeId)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
};

// Helper function to normalize text for CSV export (remove accents and special characters)
const normalizeText = (text: string): string => {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Remove diacritics
    .replace(/[^\w\s-]/g, ''); // Remove special characters except spaces and hyphens
};

export const exportToExcel = (): void => {
  const records = getTimeRecords();
  const employees = getEmployees();
  
  // Use normalized headers without accents
  const headers = ['Empleado', 'ID Empleado', 'Departamento', 'Fecha', 'Dia', 'Entrada', 'Salida', 'Horas Totales'];
  
  const csvContent = [
    headers.join(','),
    ...records.map(record => {
      const employee = employees.find(emp => emp.id === record.employeeId);
      return [
        `"${record.employeeName}"`, // Wrap in quotes to handle commas in names
        `"${employee?.employeeId || ''}"`,
        `"${employee?.department || ''}"`,
        `"${record.date}"`,
        `"${normalizeText(record.dayOfWeek)}"`, // Normalize day of week
        `"${record.clockIn || ''}"`,
        `"${record.clockOut || ''}"`,
        `"${record.totalHours?.toString() || ''}"`
      ].join(',');
    })
  ].join('\n');

  // Create blob with UTF-8 BOM to ensure proper encoding
  const BOM = '\uFEFF';
  const blob = new Blob([BOM + csvContent], { 
    type: 'text/csv;charset=utf-8;' 
  });
  
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `control_horarios_${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
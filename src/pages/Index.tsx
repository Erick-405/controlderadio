import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Clock, Users, Calendar, LogIn, LogOut, Building, EyeOff } from 'lucide-react';
import { Employee, TimeRecord as TimeRecordType } from '@/types/employee';
import { 
  getEmployees, 
  getTimeRecords, 
  clockIn, 
  clockOut, 
  getEmployeeStatus, 
  getTodayRecords
} from '@/lib/timeTracking';
import { useSystemTime } from '@/hooks/useSystemTime';
import { useAdminMode } from '@/hooks/useAdminMode';
import { formatTimeWithSeconds, formatFullDate } from '@/utils/timeUtils';
import EmployeeForm from '@/components/EmployeeForm';
import EditEmployeeForm from '@/components/EditEmployeeForm';
import TimeRecord from '@/components/TimeRecord';
import ExportButton from '@/components/ExportButton';
import EditTimeDialog from '@/components/EditTimeDialog';
import SystemClock from '@/components/SystemClock';
import EditTitleDialog from '@/components/EditTitleDialog';
import { toast } from 'sonner';

export default function Index() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [timeRecords, setTimeRecords] = useState<TimeRecordType[]>([]);
  const [todayRecords, setTodayRecords] = useState<TimeRecordType[]>([]);
  const [systemTitle, setSystemTitle] = useState('Sistema de Control de Horarios');

  const { currentTime } = useSystemTime();
  const { adminModeEnabled, historialClickCount, handleHistorialTabClick } = useAdminMode();

  useEffect(() => {
    loadData();
    // Load saved title from localStorage
    const savedTitle = localStorage.getItem('systemTitle');
    if (savedTitle) {
      setSystemTitle(savedTitle);
    }
  }, []);

  const loadData = () => {
    setEmployees(getEmployees());
    setTimeRecords(getTimeRecords());
    setTodayRecords(getTodayRecords());
  };

  const handleTitleUpdate = (newTitle: string) => {
    setSystemTitle(newTitle);
    localStorage.setItem('systemTitle', newTitle);
  };

  const handleClockIn = (employee: Employee) => {
    try {
      clockIn(employee.id, employee.name, currentTime);
      toast.success(`${employee.name} ha marcado entrada`);
      loadData();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Error al marcar entrada');
    }
  };

  const handleClockOut = (employee: Employee) => {
    try {
      const record = clockOut(employee.id, currentTime);
      toast.success(`${employee.name} ha marcado salida a las ${formatTimeWithSeconds(currentTime)}`);
      loadData();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Error al marcar salida');
    }
  };

  const handleAdminClockOut = (record: TimeRecordType) => {
    try {
      const updatedRecord = clockOut(record.employeeId, currentTime);
      toast.success(`${record.employeeName} ha marcado salida (Admin) a las ${formatTimeWithSeconds(currentTime)}`);
      loadData();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Error al marcar salida');
    }
  };

  const getEmployeeStatusBadge = (employeeId: string) => {
    const status = getEmployeeStatus(employeeId);
    return status === 'in' ? 
      <Badge className="bg-green-500">En trabajo</Badge> : 
      <Badge variant="outline">Fuera</Badge>;
  };

  // FUNCIÓN AUXILIAR PARA ORDENAR REGISTROS POR FECHA Y HORA MÁS RECIENTE
  const sortRecordsByRecent = (records: TimeRecordType[]) => {
    // No mutar el array original y parsear el formato de fecha usado por la app (dd/mm/yyyy)
    const parsed = [...records].sort((a, b) => {
      const parseDateTime = (rec: TimeRecordType) => {
        const dateParts = rec.date.split('/');
        // dateParts esperado ['dd', 'mm', 'yyyy']
        let day = 1, month = 0, year = 1970;
        if (dateParts.length === 3) {
          day = parseInt(dateParts[0], 10) || 1;
          month = (parseInt(dateParts[1], 10) - 1) || 0;
          year = parseInt(dateParts[2], 10) || 1970;
        } else {
          // Fallback: intentar ISO YYYY-MM-DD
          const iso = rec.date.split('-');
          if (iso.length === 3) {
            year = parseInt(iso[0], 10) || 1970;
            month = (parseInt(iso[1], 10) - 1) || 0;
            day = parseInt(iso[2], 10) || 1;
          }
        }

        // Usar la hora de salida si existe, sino la de entrada
        const timeStr = rec.clockOut || rec.clockIn || '00:00:00';
        const timeParts = timeStr.split(':').map(p => parseInt(p || '0', 10));
        const hours = timeParts[0] || 0;
        const minutes = timeParts[1] || 0;
        const seconds = timeParts[2] || 0;

        return new Date(year, month, day, hours, minutes, seconds).getTime();
      };

      return parseDateTime(b) - parseDateTime(a); // Más reciente primero
    });

    return parsed;
  };

  const renderTimeRecordWithActions = (record: TimeRecordType, allowClockOut: boolean = false, isHistoryTab: boolean = false) => {
    const canClockOut = record.clockIn && !record.clockOut;
    const showClockOutInHistory = isHistoryTab && adminModeEnabled && canClockOut;
    
    return (
      <Card key={record.id} className="mb-3">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium flex items-center">
              <Users className="w-4 h-4 mr-2" />
              {record.employeeName}
            </CardTitle>
            <div className="flex items-center space-x-2">
              {record.clockIn && record.clockOut ? (
                <Badge variant="secondary">Completo</Badge>
              ) : record.clockIn ? (
                <Badge variant="default">En trabajo</Badge>
              ) : (
                <Badge variant="outline">Pendiente</Badge>
              )}
              {adminModeEnabled && (
                <Badge variant="destructive" className="text-xs">
                  <EyeOff className="w-3 h-3 mr-1" />
                  Admin v24
                </Badge>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="grid grid-cols-2 gap-4 text-sm mb-4">
            <div className="flex items-center">
              <Calendar className="w-4 h-4 mr-2 text-muted-foreground" />
              <span>{record.date} - {record.dayOfWeek}</span>
            </div>
            <div className="flex items-center">
              <Clock className="w-4 h-4 mr-2 text-muted-foreground" />
              <span className="font-mono">
                {record.clockIn ? `Entrada: ${record.clockIn}` : 'Sin entrada'}
              </span>
            </div>
            {record.clockOut && (
              <div className="flex items-center col-span-1">
                <Clock className="w-4 h-4 mr-2 text-muted-foreground" />
                <span className="font-mono">Salida: {record.clockOut}</span>
              </div>
            )}
            {record.totalHours && (
              <div className="flex items-center col-span-1">
                <span className="font-medium">
                  Total: {record.totalHours}h
                </span>
              </div>
            )}
          </div>
          
          <div className="flex space-x-2">
            {(allowClockOut && canClockOut) && (
              <Button
                onClick={() => {
                  try {
                    clockOut(record.employeeId, currentTime);
                    toast.success(`${record.employeeName} ha marcado salida a las ${formatTimeWithSeconds(currentTime)}`);
                    loadData();
                  } catch (error) {
                    toast.error('Error al marcar salida');
                  }
                }}
                variant="outline"
                size="sm"
                className="flex-1"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Marcar Salida
              </Button>
            )}

            {showClockOutInHistory && (
              <Button
                onClick={() => handleAdminClockOut(record)}
                variant="outline"
                size="sm"
                className="flex-1"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Salida Admin ({formatTimeWithSeconds(currentTime).slice(0, 8)})
              </Button>
            )}

            {adminModeEnabled && (
              <EditTimeDialog 
                record={record} 
                onRecordUpdated={loadData}
              />
            )}
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center">
              <h1 className="text-4xl font-bold text-gray-900">
                {systemTitle}{adminModeEnabled && ' v24.0'}
              </h1>
              {adminModeEnabled && (
                <EditTitleDialog 
                  currentTitle={systemTitle}
                  onTitleUpdate={handleTitleUpdate}
                />
              )}
            </div>
            {adminModeEnabled && (
              <Badge variant="destructive" className="animate-pulse">
                <EyeOff className="w-4 h-4 mr-2" />
                Modo Admin v24.0 - Estado Corregido
              </Badge>
            )}
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4 text-gray-600">
              <div className="flex items-center">
                <Calendar className="w-5 h-5 mr-2" />
                <span>{formatFullDate(currentTime)}</span>
              </div>
              <SystemClock currentTime={currentTime} />
            </div>
            <ExportButton />
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Empleados</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{employees.length}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Presentes Hoy</CardTitle>
              <LogIn className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {employees.filter(emp => getEmployeeStatus(emp.id) === 'in').length}
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Registros Hoy</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{todayRecords.length}</div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="employees" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="employees">Empleados</TabsTrigger>
            <TabsTrigger value="today">Registros de Hoy</TabsTrigger>
            <TabsTrigger 
              value="history" 
              onClick={handleHistorialTabClick}
              className="relative"
            >
              Historial
              {historialClickCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                  {historialClickCount}
                </span>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="employees" className="space-y-6">
            <EmployeeForm onEmployeeAdded={loadData} />
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {employees.map((employee) => (
                <Card key={employee.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{employee.name}</CardTitle>
                      {getEmployeeStatusBadge(employee.id)}
                    </div>
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Building className="w-4 h-4 mr-1" />
                      {employee.department}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      ID: {employee.employeeId}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex space-x-2">
                        <Button
                          onClick={() => handleClockIn(employee)}
                          disabled={getEmployeeStatus(employee.id) === 'in'}
                          className="flex-1"
                          size="sm"
                        >
                          <LogIn className="w-4 h-4 mr-2" />
                          Entrada
                        </Button>
                        <Button
                          onClick={() => handleClockOut(employee)}
                          disabled={getEmployeeStatus(employee.id) === 'out'}
                          variant="outline"
                          className="flex-1"
                          size="sm"
                        >
                          <LogOut className="w-4 h-4 mr-2" />
                          Salida
                        </Button>
                      </div>
                      
                      <div className="flex justify-center">
                        <EditEmployeeForm 
                          employee={employee} 
                          onEmployeeUpdated={loadData}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {employees.length === 0 && (
              <Card className="text-center py-8">
                <CardContent>
                  <Users className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">
                    No hay empleados registrados. Agrega el primer empleado para comenzar.
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="today" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  Registros de Hoy
                  {adminModeEnabled && (
                    <Badge variant="outline" className="text-xs">
                      Modo Admin v24.0: Estado Corregido
                    </Badge>
                  )}
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  Puedes marcar la salida directamente desde aquí para empleados que están trabajando.
                  {adminModeEnabled && " En modo administrador solo puedes editar horarios de salida para mantener la integridad."}
                </p>
              </CardHeader>
              <CardContent>
                {todayRecords.length > 0 ? (
                  <div className="space-y-4">
                    {/* CAMBIO: Ordenar registros de hoy por hora más reciente */}
                    {sortRecordsByRecent(todayRecords).map((record) => renderTimeRecordWithActions(record, true, false))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Clock className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-muted-foreground">
                      No hay registros para el día de hoy.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="history" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  Historial Completo
                  {adminModeEnabled && (
                    <Badge variant="destructive" className="text-xs animate-pulse">
                      <EyeOff className="w-3 h-3 mr-1" />
                      Admin v24 - Estado Corregido
                    </Badge>
                  )}
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  {adminModeEnabled 
                    ? "Modo administrador v24.0 activado. Solo edición de horarios de salida disponible."
                    : "Registro permanente de todos los horarios de empleados."
                  }
                </p>
              </CardHeader>
              <CardContent>
                {timeRecords.length > 0 ? (
                  <div className="space-y-4 max-h-96 overflow-y-auto">
                    {/* CAMBIO: Ordenar historial completo por fecha y hora más reciente */}
                    {sortRecordsByRecent(timeRecords).map((record) => renderTimeRecordWithActions(record, false, true))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Calendar className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-muted-foreground">
                      No hay registros en el historial.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
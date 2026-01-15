import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Clock, Calendar, User, LogOut } from 'lucide-react';
import { TimeRecord as TimeRecordType } from '@/types/employee';
import { clockOut } from '@/lib/timeTracking';
import { toast } from 'sonner';

interface TimeRecordProps {
  record: TimeRecordType;
  onRecordUpdated?: () => void;
  showActions?: boolean;
  allowClockOut?: boolean;
}

export default function TimeRecord({ 
  record, 
  onRecordUpdated, 
  showActions = false,
  allowClockOut = false
}: TimeRecordProps) {

  const getStatusBadge = () => {
    if (record.clockIn && record.clockOut) {
      return <Badge variant="secondary">Completo</Badge>;
    } else if (record.clockIn) {
      return <Badge variant="default">En trabajo</Badge>;
    }
    return <Badge variant="outline">Pendiente</Badge>;
  };

  const handleClockOut = () => {
    try {
      clockOut(record.employeeId);
      toast.success(`${record.employeeName} ha marcado salida`);
      onRecordUpdated?.();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Error al marcar salida');
    }
  };

  const canClockOut = record.clockIn && !record.clockOut;

  return (
    <Card className="mb-3">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium flex items-center">
            <User className="w-4 h-4 mr-2" />
            {record.employeeName}
          </CardTitle>
          {getStatusBadge()}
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
            <span>
              {record.clockIn ? `Entrada: ${record.clockIn}` : 'Sin entrada'}
            </span>
          </div>
          {record.clockOut && (
            <div className="flex items-center col-span-1">
              <Clock className="w-4 h-4 mr-2 text-muted-foreground" />
              <span>Salida: {record.clockOut}</span>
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
        
        {showActions && allowClockOut && canClockOut && (
          <div className="flex justify-center">
            <Button
              onClick={handleClockOut}
              variant="outline"
              size="sm"
              className="w-full"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Marcar Salida
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
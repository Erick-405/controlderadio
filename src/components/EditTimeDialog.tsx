import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Edit, Save, Trash2 } from 'lucide-react';
import { TimeRecord } from '@/types/employee';
import { updateTimeRecord, deleteTimeRecord } from '@/lib/timeTracking';
import { parseTimeWithSeconds, validateTime } from '@/utils/timeUtils';
import { toast } from 'sonner';

interface EditTimeDialogProps {
  record: TimeRecord;
  onRecordUpdated: () => void;
}

export default function EditTimeDialog({ record, onRecordUpdated }: EditTimeDialogProps) {
  const [open, setOpen] = useState(false);
  const [clockOutTime, setClockOutTime] = useState(record.clockOut || '');

  const handleSave = () => {
    try {
      // Only validate and update clock-out time
      if (clockOutTime) {
        const { hours, minutes, seconds } = parseTimeWithSeconds(clockOutTime);
        if (!validateTime(hours, minutes, seconds)) {
          toast.error('Hora de salida inválida');
          return;
        }
      }

      // Update only the clock-out time, keep clock-in unchanged
      const updatedRecord = updateTimeRecord(record.id, {
        clockOut: clockOutTime || null,
      });

      if (updatedRecord) {
        toast.success('Hora de salida actualizada exitosamente');
        onRecordUpdated();
        setOpen(false);
      } else {
        toast.error('Error al actualizar el horario');
      }
    } catch (error) {
      toast.error('Error al guardar los cambios');
    }
  };

  const handleDelete = () => {
    if (window.confirm('¿Está seguro de que desea eliminar este registro? Esta acción no se puede deshacer.')) {
      try {
        const success = deleteTimeRecord(record.id);
        if (success) {
          toast.success('Registro eliminado exitosamente');
          onRecordUpdated();
          setOpen(false);
        } else {
          toast.error('Error al eliminar registro');
        }
      } catch (error) {
        toast.error('Error al eliminar registro');
      }
    }
  };

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);
    if (isOpen) {
      setClockOutTime(record.clockOut || '');
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="flex-1">
          <Edit className="w-4 h-4 mr-2" />
          Editar Salida
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>Editar Hora de Salida - {record.employeeName}</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="text-sm text-muted-foreground">
            Fecha: {record.date} - {record.dayOfWeek}
          </div>

          <div className="space-y-2">
            <Label htmlFor="clockIn">Hora de Entrada (Solo lectura)</Label>
            <Input
              id="clockIn"
              type="text"
              value={record.clockIn || 'Sin entrada'}
              disabled
              className="font-mono bg-gray-50"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="clockOut">Hora de Salida (HH:MM:SS)</Label>
            <Input
              id="clockOut"
              type="time"
              step="1"
              value={clockOutTime}
              onChange={(e) => setClockOutTime(e.target.value)}
              className="font-mono"
            />
          </div>

          <div className="bg-blue-50 p-3 rounded-md">
            <div className="text-sm font-medium mb-2">Vista Previa:</div>
            <div className="text-sm space-y-1">
              <div>Entrada: {record.clockIn || 'No registrada'} (No editable)</div>
              <div>Salida: {clockOutTime || 'No registrada'}</div>
            </div>
          </div>

          <div className="flex space-x-2">
            <Button onClick={handleSave} className="flex-1">
              <Save className="w-4 h-4 mr-2" />
              Guardar Cambios
            </Button>
            <Button onClick={() => setOpen(false)} variant="outline">
              Cancelar
            </Button>
          </div>

          <div className="border-t pt-4">
            <Button 
              onClick={handleDelete} 
              variant="destructive" 
              className="w-full"
              size="sm"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Eliminar Registro
            </Button>
          </div>

          <div className="text-xs text-amber-600 bg-amber-50 p-2 rounded">
            ⚠️ Solo se puede editar la hora de salida. La hora de entrada permanece fija para mantener la integridad de los registros.
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
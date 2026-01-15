import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Clock, Save, X } from 'lucide-react';
import { toast } from 'sonner';

interface EditClockDialogProps {
  currentTime: Date;
  onTimeUpdate: (newTime: Date) => void;
}

export default function EditClockDialog({ currentTime, onTimeUpdate }: EditClockDialogProps) {
  const [open, setOpen] = useState(false);
  const [editedTime, setEditedTime] = useState('');
  const [editedDate, setEditedDate] = useState('');

  useEffect(() => {
    if (open) {
      // Format current time for inputs
      const timeStr = currentTime.toLocaleTimeString('es-ES', { 
        hour12: false, 
        hour: '2-digit', 
        minute: '2-digit' 
      });
      const dateStr = currentTime.toISOString().split('T')[0];
      
      setEditedTime(timeStr);
      setEditedDate(dateStr);
    }
  }, [open, currentTime]);

  const handleSave = () => {
    try {
      if (!editedTime || !editedDate) {
        toast.error('Por favor completa todos los campos');
        return;
      }

      // Parse the edited time and date
      const [hours, minutes] = editedTime.split(':').map(Number);
      const newDate = new Date(editedDate);
      newDate.setHours(hours, minutes, 0, 0);

      // Validate the time
      if (isNaN(newDate.getTime()) || hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
        toast.error('Hora inválida. Usa formato HH:MM (24 horas)');
        return;
      }

      onTimeUpdate(newDate);
      toast.success('Hora del sistema actualizada exitosamente');
      setOpen(false);
    } catch (error) {
      toast.error('Error al actualizar la hora');
    }
  };

  const handleReset = () => {
    const now = new Date();
    onTimeUpdate(now);
    toast.success('Hora restablecida a la hora actual del sistema');
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button 
          variant="ghost" 
          size="sm" 
          className="font-mono text-lg hover:bg-blue-100 transition-colors"
          title="Haz clic para editar la hora del sistema"
        >
          <Clock className="w-4 h-4 mr-2" />
          {currentTime.toLocaleTimeString('es-ES', { hour12: false })}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <Clock className="w-5 h-5 mr-2" />
            Editar Hora del Sistema
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <div className="text-2xl font-mono font-bold text-blue-800">
              {currentTime.toLocaleTimeString('es-ES', { hour12: false })}
            </div>
            <div className="text-sm text-blue-600">
              {currentTime.toLocaleDateString('es-ES', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="editDate">Fecha</Label>
            <Input
              id="editDate"
              type="date"
              value={editedDate}
              onChange={(e) => setEditedDate(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="editTime">Hora (24h)</Label>
            <Input
              id="editTime"
              type="time"
              value={editedTime}
              onChange={(e) => setEditedTime(e.target.value)}
              className="font-mono text-lg"
            />
            <p className="text-xs text-muted-foreground">
              Formato: HH:MM (ejemplo: 14:30 para 2:30 PM)
            </p>
          </div>

          <div className="flex space-x-2">
            <Button onClick={handleSave} className="flex-1">
              <Save className="w-4 h-4 mr-2" />
              Guardar
            </Button>
            <Button onClick={handleReset} variant="outline" className="flex-1">
              <Clock className="w-4 h-4 mr-2" />
              Hora Actual
            </Button>
            <Button onClick={() => setOpen(false)} variant="outline">
              <X className="w-4 h-4" />
            </Button>
          </div>

          <div className="text-xs text-amber-600 bg-amber-50 p-2 rounded">
            ⚠️ Cambiar la hora afectará todos los registros nuevos de entrada y salida
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
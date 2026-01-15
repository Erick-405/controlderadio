import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Clock, Edit } from 'lucide-react';
import { toast } from 'sonner';

interface ClockEditorProps {
  currentTime: Date;
  onTimeChange: (newTime: Date) => void;
}

export default function ClockEditor({ currentTime, onTimeChange }: ClockEditorProps) {
  const [open, setOpen] = useState(false);
  const [editedTime, setEditedTime] = useState(
    currentTime.toLocaleTimeString('es-ES', { hour12: false, hour: '2-digit', minute: '2-digit' })
  );
  const [editedDate, setEditedDate] = useState(
    currentTime.toISOString().split('T')[0]
  );

  const handleSave = () => {
    try {
      const [hours, minutes] = editedTime.split(':').map(Number);
      
      if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
        toast.error('Hora inválida. Use formato HH:MM (00:00 - 23:59)');
        return;
      }

      const newDate = new Date(editedDate);
      newDate.setHours(hours, minutes, 0, 0);
      
      onTimeChange(newDate);
      toast.success('Hora actualizada exitosamente');
      setOpen(false);
    } catch (error) {
      toast.error('Error al actualizar la hora. Verifique el formato.');
    }
  };

  const handleReset = () => {
    const now = new Date();
    onTimeChange(now);
    setEditedTime(now.toLocaleTimeString('es-ES', { hour12: false, hour: '2-digit', minute: '2-digit' }));
    setEditedDate(now.toISOString().split('T')[0]);
    toast.success('Hora restablecida a la actual');
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button 
          variant="ghost" 
          size="sm" 
          className="p-1 h-auto hover:bg-gray-100"
          title="Editar hora del sistema"
        >
          <Edit className="w-3 h-3 ml-1 opacity-60 hover:opacity-100" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <Clock className="w-5 h-5 mr-2" />
            Editor de Hora del Sistema
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="text-sm text-muted-foreground">
            Modifica la hora y fecha que se muestra en el sistema. Esto afectará los registros de entrada y salida.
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
            <Label htmlFor="editTime">Hora (HH:MM)</Label>
            <Input
              id="editTime"
              type="time"
              value={editedTime}
              onChange={(e) => setEditedTime(e.target.value)}
              placeholder="HH:MM"
            />
          </div>

          <div className="bg-gray-50 p-3 rounded-md">
            <div className="text-sm font-medium">Vista previa:</div>
            <div className="text-lg font-mono mt-1">
              {new Date(`${editedDate} ${editedTime}`).toLocaleDateString('es-ES', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </div>
            <div className="text-xl font-mono font-bold">
              {editedTime}
            </div>
          </div>

          <div className="flex space-x-2">
            <Button onClick={handleSave} className="flex-1">
              Aplicar Cambios
            </Button>
            <Button onClick={handleReset} variant="outline" className="flex-1">
              Restablecer Actual
            </Button>
          </div>

          <div className="text-xs text-amber-600 bg-amber-50 p-2 rounded">
            ⚠️ Advertencia: Cambiar la hora del sistema afectará todos los nuevos registros de entrada y salida.
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
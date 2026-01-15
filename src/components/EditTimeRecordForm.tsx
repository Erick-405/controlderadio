import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Edit } from 'lucide-react';
import { TimeRecord } from '@/types/employee';
import { updateTimeRecord } from '@/lib/timeTracking';
import { toast } from 'sonner';
import PasswordDialog from './PasswordDialog';

interface EditTimeRecordFormProps {
  record: TimeRecord;
  onRecordUpdated: () => void;
}

export default function EditTimeRecordForm({ record, onRecordUpdated }: EditTimeRecordFormProps) {
  const [open, setOpen] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [formData, setFormData] = useState({
    clockIn: record.clockIn || '',
    clockOut: record.clockOut || ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordOpen(true);
  };

  const handleConfirmEdit = () => {
    try {
      const updatedRecord = updateTimeRecord(record.id, formData);
      if (updatedRecord) {
        toast.success('Registro actualizado exitosamente');
        setOpen(false);
        onRecordUpdated();
      } else {
        toast.error('Error al actualizar registro');
      }
    } catch (error) {
      toast.error('Error al actualizar registro');
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm">
            <Edit className="w-4 h-4 mr-2" />
            Editar
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar Registro de Tiempo</DialogTitle>
          </DialogHeader>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">
                {record.employeeName} - {record.date}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="clockIn">Hora de Entrada</Label>
                  <Input
                    id="clockIn"
                    type="time"
                    value={formData.clockIn}
                    onChange={(e) => setFormData({ ...formData, clockIn: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="clockOut">Hora de Salida</Label>
                  <Input
                    id="clockOut"
                    type="time"
                    value={formData.clockOut}
                    onChange={(e) => setFormData({ ...formData, clockOut: e.target.value })}
                  />
                </div>
                <div className="flex space-x-2">
                  <Button type="submit" className="flex-1">
                    Guardar Cambios
                  </Button>
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setOpen(false)}
                    className="flex-1"
                  >
                    Cancelar
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </DialogContent>
      </Dialog>

      <PasswordDialog
        open={passwordOpen}
        onOpenChange={setPasswordOpen}
        onConfirm={handleConfirmEdit}
        title="Confirmar Edición de Registro"
        description="Esta acción modificará el registro de tiempo del empleado. Ingrese la contraseña de administrador para continuar."
      />
    </>
  );
}
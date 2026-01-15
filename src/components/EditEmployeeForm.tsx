import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Edit, Save, Trash2 } from 'lucide-react';
import { Employee } from '@/types/employee';
import { updateEmployee, deleteEmployee } from '@/lib/timeTracking';
import { toast } from 'sonner';

interface EditEmployeeFormProps {
  employee: Employee;
  onEmployeeUpdated: () => void;
}

export default function EditEmployeeForm({ employee, onEmployeeUpdated }: EditEmployeeFormProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(employee.name);
  const [employeeId, setEmployeeId] = useState(employee.employeeId);
  const [department, setDepartment] = useState(employee.department);

  const handleSave = () => {
    if (!name.trim() || !employeeId.trim() || !department.trim()) {
      toast.error('Todos los campos son requeridos');
      return;
    }

    const updatedEmployee = updateEmployee(employee.id, {
      name: name.trim(),
      employeeId: employeeId.trim(),
      department: department.trim(),
    });

    if (updatedEmployee) {
      toast.success('Empleado actualizado exitosamente');
      onEmployeeUpdated();
      setOpen(false);
    } else {
      toast.error('Error al actualizar empleado');
    }
  };

  const handleDelete = () => {
    if (window.confirm(`¿Está seguro de que desea eliminar a ${employee.name}? Esta acción no se puede deshacer.`)) {
      try {
        const success = deleteEmployee(employee.id);
        if (success) {
          toast.success(`${employee.name} ha sido eliminado`);
          onEmployeeUpdated();
          setOpen(false);
        } else {
          toast.error('Error al eliminar empleado');
        }
      } catch (error) {
        toast.error('Error al eliminar empleado');
      }
    }
  };

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);
    if (isOpen) {
      setName(employee.name);
      setEmployeeId(employee.employeeId);
      setDepartment(employee.department);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="flex-1">
          <Edit className="w-4 h-4 mr-2" />
          Editar
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>Editar Empleado</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nombre Completo</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej: Juan Pérez"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="employeeId">ID Empleado</Label>
            <Input
              id="employeeId"
              value={employeeId}
              onChange={(e) => setEmployeeId(e.target.value)}
              placeholder="Ej: EMP001"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="department">Departamento</Label>
            <Input
              id="department"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              placeholder="Ej: Recursos Humanos"
            />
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
              Eliminar Empleado
            </Button>
          </div>

          <div className="text-xs text-amber-600 bg-amber-50 p-2 rounded">
            ⚠️ Eliminar un empleado también eliminará todos sus registros de tiempo.
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
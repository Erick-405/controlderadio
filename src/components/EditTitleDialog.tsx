import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Edit, Save, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';

interface EditTitleDialogProps {
  currentTitle: string;
  onTitleUpdate: (newTitle: string) => void;
}

export default function EditTitleDialog({ currentTitle, onTitleUpdate }: EditTitleDialogProps) {
  const [open, setOpen] = useState(false);
  const [editedTitle, setEditedTitle] = useState(currentTitle);

  const handleSave = () => {
    if (!editedTitle.trim()) {
      toast.error('El título no puede estar vacío');
      return;
    }

    if (editedTitle.trim().length > 100) {
      toast.error('El título no puede exceder 100 caracteres');
      return;
    }

    onTitleUpdate(editedTitle.trim());
    toast.success('Título actualizado exitosamente');
    setOpen(false);
  };

  const handleReset = () => {
    const defaultTitle = 'Sistema de Control de Horarios';
    setEditedTitle(defaultTitle);
    onTitleUpdate(defaultTitle);
    toast.success('Título restablecido al valor por defecto');
    setOpen(false);
  };

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);
    if (isOpen) {
      setEditedTitle(currentTitle);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button 
          variant="ghost" 
          size="sm" 
          className="p-1 h-auto hover:bg-red-100 transition-colors"
          title="Editar título del sistema (Modo Admin)"
        >
          <Edit className="w-4 h-4 text-red-600 hover:text-red-800" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <Edit className="w-5 h-5 mr-2" />
            Editar Título del Sistema
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <div className="text-xl font-bold text-blue-800">
              Vista Previa:
            </div>
            <div className="text-2xl font-bold text-gray-900 mt-2">
              {editedTitle || 'Título vacío'}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="titleInput">Título del Sistema</Label>
            <Input
              id="titleInput"
              value={editedTitle}
              onChange={(e) => setEditedTitle(e.target.value)}
              placeholder="Ingrese el nuevo título..."
              className="text-lg"
              maxLength={100}
            />
            <p className="text-xs text-muted-foreground">
              Máximo 100 caracteres. Caracteres restantes: {100 - editedTitle.length}
            </p>
          </div>

          <div className="flex space-x-2">
            <Button onClick={handleSave} className="flex-1">
              <Save className="w-4 h-4 mr-2" />
              Guardar Título
            </Button>
            <Button onClick={handleReset} variant="outline" className="flex-1">
              <RotateCcw className="w-4 h-4 mr-2" />
              Restablecer
            </Button>
          </div>

          <div className="text-xs text-blue-600 bg-blue-50 p-2 rounded">
            💡 Tip: Puedes personalizar el título para identificar diferentes sucursales o departamentos
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
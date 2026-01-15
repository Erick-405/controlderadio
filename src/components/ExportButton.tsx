import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import { exportToExcel } from '@/lib/timeTracking';
import { toast } from 'sonner';

export default function ExportButton() {
  const handleExport = () => {
    try {
      exportToExcel();
      toast.success('Archivo exportado exitosamente');
    } catch (error) {
      toast.error('Error al exportar archivo');
    }
  };

  return (
    <Button onClick={handleExport} variant="outline">
      <Download className="w-4 h-4 mr-2" />
      Exportar a Excel
    </Button>
  );
}
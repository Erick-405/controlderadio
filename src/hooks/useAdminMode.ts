import { useState, useEffect } from 'react';
import { toast } from 'sonner';

export const useAdminMode = () => {
  const [historialClickCount, setHistorialClickCount] = useState(0);
  const [adminModeEnabled, setAdminModeEnabled] = useState(false);

  // Reset click count after 2 seconds of inactivity
  useEffect(() => {
    if (historialClickCount > 0) {
      const timer = setTimeout(() => {
        setHistorialClickCount(0);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [historialClickCount]);

  const handleHistorialTabClick = () => {
    const newCount = historialClickCount + 1;
    setHistorialClickCount(newCount);
    
    if (newCount === 3) {
      setAdminModeEnabled(!adminModeEnabled);
      setHistorialClickCount(0);
      if (!adminModeEnabled) {
        toast.success('🔓 Modo Administrador Activado v24.0', {
          description: 'Estado de empleados corregido y eliminación integrada'
        });
      } else {
        toast.info('🔒 Modo Administrador Desactivado');
      }
    }
  };

  return {
    adminModeEnabled,
    historialClickCount,
    handleHistorialTabClick
  };
};
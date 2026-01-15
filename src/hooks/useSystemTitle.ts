import { useState, useEffect } from 'react';

export const useSystemTitle = () => {
  const [systemTitle, setSystemTitle] = useState('Sistema de Control de Horarios');

  useEffect(() => {
    const savedTitle = localStorage.getItem('systemTitle');
    if (savedTitle) {
      setSystemTitle(savedTitle);
    }
  }, []);

  const handleTitleUpdate = (newTitle: string) => {
    setSystemTitle(newTitle);
    localStorage.setItem('systemTitle', newTitle);
  };

  return {
    systemTitle,
    handleTitleUpdate
  };
};
import { useState, useEffect } from 'react';

export const useSystemTime = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [timeOffset, setTimeOffset] = useState(0); // Offset in milliseconds from real time

  useEffect(() => {
    const timer = setInterval(() => {
      // Real time plus any admin-set offset
      const realTime = new Date();
      const adjustedTime = new Date(realTime.getTime() + timeOffset);
      setCurrentTime(adjustedTime);
    }, 1000);
    
    return () => clearInterval(timer);
  }, [timeOffset]);

  const handleTimeUpdate = (newTime: Date) => {
    // Calculate offset between desired time and real time
    const realTime = new Date();
    const newOffset = newTime.getTime() - realTime.getTime();
    setTimeOffset(newOffset);
    setCurrentTime(newTime);
  };

  return {
    currentTime,
    handleTimeUpdate
  };
};
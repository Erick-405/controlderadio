import { Clock } from 'lucide-react';
import { formatTimeWithSeconds } from '@/utils/timeUtils';

interface SystemClockProps {
  currentTime: Date;
}

export default function SystemClock({ currentTime }: SystemClockProps) {
  return (
    <div className="flex items-center">
      <Clock className="w-5 h-5 mr-2" />
      <span className="font-mono text-lg font-semibold">
        {formatTimeWithSeconds(currentTime)}
      </span>
    </div>
  );
}
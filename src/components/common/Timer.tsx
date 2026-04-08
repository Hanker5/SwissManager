import { useState, useEffect, useCallback } from 'react';
import { formatTime } from '../../utils/helpers';
import { Button } from './Button';

interface TimerProps {
  initialMinutes: number;
  onTimeUp?: () => void;
}

export function Timer({ initialMinutes, onTimeUp }: TimerProps) {
  const [timeRemaining, setTimeRemaining] = useState(initialMinutes * 60);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    if (!isRunning || timeRemaining <= 0) {
      if (timeRemaining <= 0 && onTimeUp) {
        onTimeUp();
      }
      return;
    }

    const interval = setInterval(() => {
      setTimeRemaining((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning, timeRemaining, onTimeUp]);

  const start = useCallback(() => setIsRunning(true), []);
  const pause = useCallback(() => setIsRunning(false), []);
  const reset = useCallback(() => {
    setTimeRemaining(initialMinutes * 60);
    setIsRunning(false);
  }, [initialMinutes]);
  const addTime = useCallback((seconds: number) => {
    setTimeRemaining((prev) => prev + seconds);
  }, []);

  const isWarning = timeRemaining <= 300 && timeRemaining > 60; // Last 5 minutes
  const isCritical = timeRemaining <= 60; // Last minute

  return (
    <div className="flex flex-col items-center gap-3">
      <div
        className={`
          text-4xl font-mono font-bold px-6 py-3 rounded-lg
          ${isCritical ? 'bg-red-100 text-red-700' : ''}
          ${isWarning && !isCritical ? 'bg-yellow-100 text-yellow-700' : ''}
          ${!isWarning && !isCritical ? 'bg-gray-100 text-gray-800' : ''}
        `}
      >
        {formatTime(timeRemaining)}
      </div>

      <div className="flex gap-2">
        {!isRunning ? (
          <Button onClick={start} size="sm">
            Start
          </Button>
        ) : (
          <Button onClick={pause} size="sm" variant="secondary">
            Pause
          </Button>
        )}
        <Button onClick={reset} size="sm" variant="ghost">
          Reset
        </Button>
        <Button onClick={() => addTime(60)} size="sm" variant="ghost">
          +1 min
        </Button>
        <Button onClick={() => addTime(300)} size="sm" variant="ghost">
          +5 min
        </Button>
      </div>
    </div>
  );
}

'use client';

import React from 'react';
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  eachDayOfInterval, 
  startOfWeek, 
  endOfWeek,
  isSameMonth,
  isToday,
  addMonths,
  subMonths,
  isSameDay
} from 'date-fns';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { RoutineLog } from '@/lib/types';

interface RoutineTrackerProps {
  logs: RoutineLog[];
  totalTasks: number;
  currentDate: Date;
  setCurrentDate: (date: Date) => void;
}

export default function RoutineTracker({ logs, totalTasks, currentDate, setCurrentDate }: RoutineTrackerProps) {
  const logsByDate = new Map(logs.map(log => [log.id, log.completedItemIds.length]));

  const firstDayOfMonth = startOfMonth(currentDate);
  const lastDayOfMonth = endOfMonth(currentDate);
  
  const daysInMonth = eachDayOfInterval({
    start: startOfWeek(firstDayOfMonth),
    end: endOfWeek(lastDayOfMonth)
  });

  const getIntensity = (count: number) => {
    if (count === 0 || !totalTasks) return 0;
    const percentage = count / totalTasks;
    if (percentage <= 0) return 0;
    if (percentage < 0.25) return 1;
    if (percentage < 0.5) return 2;
    if (percentage < 0.75) return 3;
    return 4;
  };

  const intensityClasses = [
    'bg-muted/30', // 0%
    'bg-primary/20',
    'bg-primary/50',
    'bg-primary/70',
    'bg-primary',
  ];

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="rounded-lg border bg-card p-4 sm:p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-card-foreground">{format(currentDate, 'MMMM yyyy')}</h2>
        <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" onClick={() => setCurrentDate(subMonths(currentDate, 1))}>
                <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={() => setCurrentDate(addMonths(currentDate, 1))}>
                <ChevronRight className="h-4 w-4" />
            </Button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1 sm:gap-2">
        {weekDays.map(day => (
            <div key={day} className="text-center text-xs font-medium text-muted-foreground">{day}</div>
        ))}
        {daysInMonth.map((day) => {
          const dateString = format(day, 'yyyy-MM-dd');
          const completionCount = logsByDate.get(dateString) || 0;
          const intensity = getIntensity(completionCount);
          const isCurrentMonth = isSameMonth(day, currentDate);
          const isSelected = isSameDay(day, currentDate);
          
          return (
            <TooltipProvider key={dateString} delayDuration={100}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onClick={() => setCurrentDate(day)}
                    className={cn(
                      'aspect-square w-full rounded-md flex items-center justify-center text-xs transition-colors',
                      intensityClasses[intensity],
                      !isCurrentMonth && 'text-muted-foreground/50 bg-transparent hover:bg-muted/30',
                      isCurrentMonth && 'hover:bg-muted/50',
                      isSelected && !isToday(day) && 'ring-2 ring-primary ring-offset-2 ring-offset-card',
                      isToday(day) && 'ring-2 ring-success ring-offset-2 ring-offset-card'
                    )}
                  >
                   {isCurrentMonth ? format(day, 'd') : ''}
                  </button>
                </TooltipTrigger>
                <TooltipContent>
                  <p className="text-xs">
                    {completionCount} of {totalTasks} tasks on {format(day, 'MMM d, yyyy')}
                  </p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          );
        })}
      </div>
    </div>
  );
}

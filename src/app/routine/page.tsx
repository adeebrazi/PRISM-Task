'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import * as LucideIcons from 'lucide-react';
import { format, isWeekend } from 'date-fns';
import {
  collection,
  doc,
  setDoc,
} from 'firebase/firestore';

import { Button } from '@/components/ui/button';
import type { MasterRoutine, RoutineItem, RoutineLog } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import RoutineTracker from '@/components/routine-tracker';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useFirestore, useCollection, useDoc, useMemoFirebase, useUser } from '@/firebase';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { AuthGate } from '@/components/auth-gate';

const { ArrowLeft, Sparkles, CalendarDays, Moon, HelpCircle, Pencil } = LucideIcons;

const defaultWeekdayRoutine: MasterRoutine = {
  sections: [
    {
      id: 'default-weekday-morning',
      title: 'Morning',
      icon: 'Sunrise',
      order: 0,
      items: [
        { id: 'wdm-1', time: '7:00 AM', task: 'Wake up & Check emails' },
        { id: 'wdm-2', time: '8:00 AM', task: 'Commute to work' },
      ],
    },
     {
      id: 'default-weekday-evening',
      title: 'Evening',
      icon: 'Sunset',
      order: 1,
      items: [
        { id: 'wde-1', time: '7:00 PM', task: 'Dinner' },
        { id: 'wde-2', time: '9:00 PM', task: 'Relax' },
      ],
    },
  ],
};

const defaultWeekendRoutine: MasterRoutine = {
  sections: [
    {
      id: 'default-weekend-morning',
      title: 'Morning',
      icon: 'Coffee',
      order: 0,
      items: [
        { id: 'wem-1', time: '9:00 AM', task: 'Sleep in & Relax' },
        { id: 'wem-2', time: '10:00 AM', task: 'Read a book' },
      ],
    },
  ],
};

const DynamicIcon = ({ name, ...props }: { name: string } & LucideIcons.LucideProps) => {
    const IconComponent = LucideIcons[name as keyof typeof LucideIcons] || HelpCircle;
    return <IconComponent {...props} />;
};

function RoutinePageContent() {
  const [currentDate, setCurrentDate] = useState<Date | null>(null);
  const { user } = useUser();
  const firestore = useFirestore();
  const userId = user?.uid;

  const routineLogsQuery = useMemoFirebase(
    () => userId ? collection(firestore, 'users', userId, 'routineLogs') : null,
    [firestore, userId]
  );
  
  const weekdayRoutineRef = useMemoFirebase(() => userId ? doc(firestore, 'users', userId, 'masterRoutines', 'weekday') : null, [firestore, userId]);
  const weekendRoutineRef = useMemoFirebase(() => userId ? doc(firestore, 'users', userId, 'masterRoutines', 'weekend') : null, [firestore, userId]);

  const { data: weekdayRoutineData, isLoading: isLoadingWeekday } = useDoc<MasterRoutine>(weekdayRoutineRef);
  const { data: weekendRoutineData, isLoading: isLoadingWeekend } = useDoc<MasterRoutine>(weekendRoutineRef);
  const { data: routineLogs, isLoading: isLoadingLogs } = useCollection<RoutineLog>(routineLogsQuery);

  useEffect(() => {
    setCurrentDate(new Date());
  }, []);
  
  const isLoading = isLoadingLogs || isLoadingWeekday || isLoadingWeekend;

  if (isLoading || !currentDate) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  const weekdayRoutine = weekdayRoutineData || defaultWeekdayRoutine;
  const weekendRoutine = weekendRoutineData || defaultWeekendRoutine;

  const isCurrentDateWeekend = isWeekend(currentDate);
  const activeMasterRoutine = isCurrentDateWeekend ? weekendRoutine : weekdayRoutine;

  const handleToggleTask = (item: RoutineItem) => {
    if (!userId || !firestore || !currentDate) return;

    const logId = format(currentDate, 'yyyy-MM-dd');
    const logRef = doc(firestore, 'users', userId, 'routineLogs', logId);
    
    const currentLog = routineLogs?.find(l => l.id === logId);
    const currentCompletedIds = currentLog?.completedItemIds || [];
    const isCompleted = currentCompletedIds.includes(item.id);

    const newCompletedItemIds = isCompleted
      ? currentCompletedIds.filter(id => id !== item.id)
      : [...currentCompletedIds, item.id];
      
    const data = { completedItemIds: newCompletedItemIds };

    setDoc(logRef, data, { merge: true })
      .catch((error) => {
        const permissionError = new FirestorePermissionError({
          path: logRef.path,
          operation: 'write',
          requestResourceData: data,
        });
        errorEmitter.emit('permission-error', permissionError);
      });
  };

  const allTasks = activeMasterRoutine.sections.flatMap(s => s.items);
  const routineForDisplay = activeMasterRoutine.sections.sort((a, b) => a.order - b.order);
  const logForCurrentDate = routineLogs?.find(l => l.id === format(currentDate, 'yyyy-MM-dd'));
  const completedIdsForCurrentDate = logForCurrentDate?.completedItemIds || [];

  return (
    <div className="container mx-auto px-4 py-6 sm:py-10">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 sm:mb-8">
            <div className="flex items-center gap-4">
                <Button asChild variant="outline" size="icon">
                    <Link href="/">
                        <ArrowLeft />
                        <span className="sr-only">Back to Dashboard</span>
                    </Link>
                </Button>
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">My Daily Routine</h1>
                    <p className="text-sm text-muted-foreground">Your master routines for weekdays and weekends.</p>
                </div>
            </div>
            <Button asChild>
                <Link href="/routine/edit">
                    <Pencil className="mr-2 h-4 w-4" />
                    Edit Master Routine
                </Link>
            </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 order-2 lg:order-1">
                <Card className="mb-6 bg-card/50">
                    <CardHeader>
                        <div className="flex justify-between items-center">
                            <div>
                                <CardTitle className="flex items-center gap-3">
                                    {isCurrentDateWeekend ? <WeekendIcon /> : <WeekdayIcon />}
                                    {isCurrentDateWeekend ? 'Weekend Routine' : 'Weekday Routine'}
                                </CardTitle>
                                <CardDescription>
                                    {`This is the plan for ${format(currentDate, 'eeee, MMMM do')}.`}
                                </CardDescription>
                            </div>
                        </div>
                    </CardHeader>
                </Card>
                <div className="space-y-4">
                    {routineForDisplay.length > 0 ? (
                    <Accordion type="multiple" defaultValue={routineForDisplay.map(s => s.id)} className="w-full space-y-4">
                        {routineForDisplay.map((section) => (
                            <AccordionItem key={section.id} value={section.id} className="overflow-hidden rounded-lg border-none bg-card text-card-foreground shadow-sm">
                                <AccordionTrigger className="px-4 py-3 data-[state=closed]:rounded-lg data-[state=open]:rounded-t-lg hover:bg-muted/50 hover:no-underline">
                                     <div className="flex items-center gap-4">
                                        <DynamicIcon name={section.icon} className="h-6 w-6 text-primary" />
                                        <span className="text-xl font-semibold">{section.title}</span>
                                    </div>
                                </AccordionTrigger>
                                <AccordionContent className="px-4 pb-4 pt-0">
                                    <ul className="space-y-1 pt-3 border-t">
                                        {section.items.map((item) => {
                                            const isCompleted = completedIdsForCurrentDate.includes(item.id);
                                            return (
                                            <li key={item.id} className="transition-all rounded-lg">
                                                <div className="flex items-center gap-4 p-2 rounded-md hover:bg-muted/50">
                                                    <Checkbox id={`task-${item.id}`} checked={isCompleted} onCheckedChange={() => handleToggleTask(item)} />
                                                    <label htmlFor={`task-${item.id}`} className={cn("flex-grow flex items-center gap-4 cursor-pointer", isCompleted && 'text-muted-foreground line-through')}>
                                                        <span className="w-24 shrink-0 text-sm font-medium text-primary">{item.time}</span>
                                                        <span className="flex-grow text-sm">{item.task}</span>
                                                    </label>
                                                </div>
                                            </li>
                                        );})}
                                    </ul>
                                    {section.items.length === 0 && (
                                        <p className="py-4 text-center text-sm text-muted-foreground">No items in this section.</p>
                                    )}
                                </AccordionContent>
                            </AccordionItem>
                        ))}
                    </Accordion>
                    ) : (
                        <div className="text-center py-16 bg-card rounded-lg shadow-sm border border-dashed">
                            <Sparkles className="mx-auto h-12 w-12 text-muted-foreground/50 mb-4" />
                            <h3 className="text-xl font-semibold mb-2">No Routine Defined</h3>
                            <p className="text-muted-foreground mb-6">Click 'Edit Master Routine' to create one.</p>
                        </div>
                    )}
                </div>
            </div>

            <div className="lg:col-span-1 order-1 lg:order-2">
                <RoutineTracker 
                    logs={routineLogs || []} 
                    totalTasks={allTasks.length} 
                    currentDate={currentDate} 
                    setCurrentDate={(date) => setCurrentDate(date)} 
                />
            </div>
        </div>
    </div>
  );
}

const WeekdayIcon = () => (
    <div className="h-8 w-8 rounded-md bg-primary/10 text-primary flex items-center justify-center">
        <CalendarDays className="h-5 w-5" />
    </div>
)

const WeekendIcon = () => (
    <div className="h-8 w-8 rounded-md bg-accent/10 text-accent flex items-center justify-center">
        <Moon className="h-5 w-5" />
    </div>
)

export default function DailyRoutinePage() {
    return (
        <AuthGate>
          <RoutinePageContent />
        </AuthGate>
    )
}

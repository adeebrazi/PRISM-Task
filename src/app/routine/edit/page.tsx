'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { doc, setDoc } from 'firebase/firestore';
import { useFirestore, useDoc, useMemoFirebase, useUser } from '@/firebase';
import type { MasterRoutine, Routine, RoutineItem } from '@/lib/types';
import { AuthGate } from '@/components/auth-gate';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Plus, Trash2, ArrowLeft, Loader2, Sparkles } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

const defaultWeekdayRoutine: MasterRoutine = {
  sections: [
    { id: 'default-weekday-morning', title: 'Morning', icon: 'Sunrise', order: 0, items: [
      { id: 'wdm-1', time: '7:00 AM', task: 'Wake up & Check emails' },
      { id: 'wdm-2', time: '8:00 AM', task: 'Commute to work' },
    ]},
    { id: 'default-weekday-evening', title: 'Evening', icon: 'Sunset', order: 1, items: [
      { id: 'wde-1', time: '7:00 PM', task: 'Dinner' },
      { id: 'wde-2', time: '9:00 PM', task: 'Relax' },
    ]},
  ],
};

const defaultWeekendRoutine: MasterRoutine = {
  sections: [
    { id: 'default-weekend-morning', title: 'Morning', icon: 'Coffee', order: 0, items: [
      { id: 'wem-1', time: '9:00 AM', task: 'Sleep in & Relax' },
      { id: 'wem-2', time: '10:00 AM', task: 'Read a book' },
    ]},
  ],
};

const deepCopy = <T,>(obj: T): T => {
    if (obj === null || typeof obj !== 'object') { return obj; }
    if (obj instanceof Date) { return new Date(obj.getTime()) as any; }
    if (Array.isArray(obj)) { return obj.map(item => deepCopy(item)) as any; }
    const newObj = {} as T;
    for (const key in obj) {
        if (Object.prototype.hasOwnProperty.call(obj, key)) {
            (newObj as any)[key] = deepCopy(obj[key]);
        }
    }
    return newObj;
};

function EditRoutinePageContent() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const userId = user?.uid;
  
  const weekdayRoutineRef = useMemoFirebase(() => userId ? doc(firestore, 'users', userId, 'masterRoutines', 'weekday') : null, [firestore, userId]);
  const weekendRoutineRef = useMemoFirebase(() => userId ? doc(firestore, 'users', userId, 'masterRoutines', 'weekend') : null, [firestore, userId]);

  const { data: initialWeekdayRoutine, isLoading: isLoadingWeekday } = useDoc<MasterRoutine>(weekdayRoutineRef);
  const { data: initialWeekendRoutine, isLoading: isLoadingWeekend } = useDoc<MasterRoutine>(weekendRoutineRef);

  const [routines, setRoutines] = useState<{ weekday: MasterRoutine; weekend: MasterRoutine; }>({
    weekday: defaultWeekdayRoutine,
    weekend: defaultWeekendRoutine,
  });
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('weekday');

  useEffect(() => {
    setRoutines({
      weekday: deepCopy(initialWeekdayRoutine || defaultWeekdayRoutine),
      weekend: deepCopy(initialWeekendRoutine || defaultWeekendRoutine)
    });
  }, [initialWeekdayRoutine, initialWeekendRoutine]);


  if (isLoadingWeekday || isLoadingWeekend) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }
  
  const handleSave = async () => {
    if (!firestore || !userId) return;
    setIsSaving(true);
    try {
      const weekdayRef = doc(firestore, 'users', userId, 'masterRoutines', 'weekday');
      const weekendRef = doc(firestore, 'users', userId, 'masterRoutines', 'weekend');

      const weekdayPromise = setDoc(weekdayRef, routines.weekday).catch(error => {
        const permissionError = new FirestorePermissionError({ path: weekdayRef.path, operation: 'write', requestResourceData: routines.weekday });
        errorEmitter.emit('permission-error', permissionError);
        throw error;
      });

      const weekendPromise = setDoc(weekendRef, routines.weekend).catch(error => {
        const permissionError = new FirestorePermissionError({ path: weekendRef.path, operation: 'write', requestResourceData: routines.weekend });
        errorEmitter.emit('permission-error', permissionError);
        throw error;
      });
      
      await Promise.all([weekdayPromise, weekendPromise]);
      
      toast({
        title: "Success",
        description: "Your master routines have been saved.",
      });
      router.push('/routine');
    } catch (error) {
      console.error("Failed to save routines:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to save routines. Please try again.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const onCancel = () => {
    router.push('/routine');
  }
  
  const updateRoutine = (type: 'weekday' | 'weekend', updatedSections: Routine[]) => {
      setRoutines(prev => ({
          ...prev,
          [type]: { ...prev[type], sections: updatedSections }
      }))
  }
  
  const handleSectionTitleChange = (type: 'weekday' | 'weekend', sectionIndex: number, title: string) => {
    const newSections = deepCopy(routines[type].sections);
    newSections[sectionIndex].title = title;
    updateRoutine(type, newSections);
  }

  const handleAddItem = (type: 'weekday' | 'weekend', sectionIndex: number) => {
    const newItem: RoutineItem = { id: `new-item-${Date.now()}`, time: '12:00 PM', task: 'New Task' };
    const newSections = deepCopy(routines[type].sections);
    newSections[sectionIndex].items.push(newItem);
    updateRoutine(type, newSections);
  };

  const handleRemoveItem = (type: 'weekday' | 'weekend', sectionIndex: number, itemIndex: number) => {
    const newSections = deepCopy(routines[type].sections);
    newSections[sectionIndex].items.splice(itemIndex, 1);
    updateRoutine(type, newSections);
  };

  const handleItemChange = (
    type: 'weekday' | 'weekend',
    sectionIndex: number,
    itemIndex: number,
    field: 'time' | 'task',
    value: string
  ) => {
    const newSections = deepCopy(routines[type].sections);
    newSections[sectionIndex].items[itemIndex] = {
        ...newSections[sectionIndex].items[itemIndex],
        [field]: value
    };
    updateRoutine(type, newSections);
  };

  const handleAddSection = () => {
    const type = activeTab as 'weekday' | 'weekend';
    const newSection: Routine = {
        id: `new-section-${Date.now()}`,
        title: 'New Section',
        icon: 'Sparkles',
        order: routines[type].sections.length,
        items: [],
    };
    const newSections = [...routines[type].sections, newSection];
    updateRoutine(type, newSections);
  }

  const handleRemoveSection = (type: 'weekday' | 'weekend', sectionIndex: number) => {
      const newSections = deepCopy(routines[type].sections);
      newSections.splice(sectionIndex, 1);
      updateRoutine(type, newSections);
  }

  const renderRoutineSections = (type: 'weekday' | 'weekend') => {
    const routine = routines[type];
    return (
      <div className="space-y-6">
        {routine.sections.map((section, sectionIndex) => (
          <Card key={section.id} className="overflow-hidden shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 bg-muted/50 p-4">
              <Input 
                  value={section.title}
                  onChange={(e) => handleSectionTitleChange(type, sectionIndex, e.target.value)}
                  className="flex-grow min-w-0 border-0 bg-transparent p-0 text-lg font-bold tracking-tight shadow-none focus-visible:ring-0"
              />
              <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0 text-muted-foreground hover:bg-destructive/10 hover:text-destructive" onClick={() => handleRemoveSection(type, sectionIndex)}>
                  <Trash2 className="h-4 w-4" />
                  <span className="sr-only">Remove section</span>
              </Button>
            </CardHeader>
            <CardContent className="p-4">
              <div className="space-y-3">
                {section.items.map((item, itemIndex) => (
                  <div key={item.id} className="flex items-center gap-2">
                    <Input
                      placeholder="Time"
                      value={item.time}
                      onChange={(e) => handleItemChange(type, sectionIndex, itemIndex, 'time', e.target.value)}
                      className="w-24 shrink-0"
                    />
                    <Input
                      placeholder="Task description"
                      value={item.task}
                      onChange={(e) => handleItemChange(type, sectionIndex, itemIndex, 'task', e.target.value)}
                      className="flex-grow min-w-0"
                    />
                    <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive" onClick={() => handleRemoveItem(type, sectionIndex, itemIndex)}>
                      <Trash2 className="h-4 w-4" />
                      <span className="sr-only">Remove item</span>
                    </Button>
                  </div>
                ))}
              </div>
              <Button variant="ghost" size="sm" onClick={() => handleAddItem(type, sectionIndex)} className="mt-4 text-primary hover:text-primary">
                  <Plus className="mr-2 h-4 w-4" /> Add Item
              </Button>
            </CardContent>
          </Card>
        ))}
        {routine.sections.length === 0 && (
          <div className="flex h-full min-h-[200px] flex-col items-center justify-center rounded-md border-2 border-dashed bg-card/50 py-12 text-center">
            <Sparkles className="h-10 w-10 text-muted-foreground/50 mb-4" />
            <h3 className="text-lg font-semibold">No Sections Yet</h3>
            <p className="text-sm text-muted-foreground">Click "Add Section" below to get started.</p>
          </div>
        )}
      </div>
    );
  };
  
  return (
    <div className="flex flex-col h-full">
      <header className="sticky top-0 z-10 flex-shrink-0 border-b bg-card/80 backdrop-blur-sm">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 gap-4">
          <div className="flex items-center gap-2 min-w-0">
            <Button onClick={onCancel} variant="outline" size="icon" className="h-9 w-9 flex-shrink-0">
              <ArrowLeft className="h-5 w-5" />
              <span className="sr-only">Back</span>
            </Button>
            <h1 className="text-lg font-semibold tracking-tight text-foreground truncate">Edit Master Routines</h1>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <Button variant="outline" onClick={onCancel} disabled={isSaving}>Cancel</Button>
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save
            </Button>
          </div>
        </div>
      </header>
      
      <main className="flex-1 overflow-y-auto no-scrollbar">
        <div className="container mx-auto px-4 py-6 sm:py-8">
            <p className="mb-6 text-muted-foreground sm:text-base">
              Set your routines for weekdays and weekends. Add sections and items to build your perfect master routine.
            </p>
            <Tabs defaultValue="weekday" className="w-full" onValueChange={setActiveTab}>
                <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 mb-6">
                    <TabsTrigger value="weekday">Weekday</TabsTrigger>
                    <TabsTrigger value="weekend">Weekend</TabsTrigger>
                </TabsList>
                <TabsContent value="weekday" className="pt-2">
                    {renderRoutineSections('weekday')}
                </TabsContent>
                <TabsContent value="weekend" className="pt-2">
                    {renderRoutineSections('weekend')}
                </TabsContent>
            </Tabs>
        </div>
      </main>
      
      <footer className="sticky bottom-0 z-10 flex-shrink-0 border-t bg-card/80 py-4 px-4 backdrop-blur-sm">
          <div className="container mx-auto">
              <Button variant="outline" onClick={handleAddSection} className="w-full border-dashed">
                  <Plus className="mr-2 h-4 w-4" /> Add Section
              </Button>
          </div>
      </footer>
    </div>
  );
}


export default function EditRoutinePage() {
    return (
        <AuthGate>
            <EditRoutinePageContent />
        </AuthGate>
    );
}

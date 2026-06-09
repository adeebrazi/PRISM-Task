'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { Plus, ListFilter, FilePlus, UserCircle2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import EmojiPicker from 'emoji-picker-react';
import { collection, serverTimestamp } from 'firebase/firestore';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { Task, Category } from '@/lib/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useToast } from '@/hooks/use-toast';
import { useCollection, useFirestore, useMemoFirebase, useUser } from '@/firebase';
import { addCategory, addTask } from '@/lib/firebase-services';
import { seedInitialCategories } from '@/lib/data';
import { DataTable } from '@/components/ui/data-table';
import { getColumns } from '@/components/columns';
import { Skeleton } from './ui/skeleton';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const taskSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  priority: z.enum(['low', 'medium', 'high']),
  category: z.string().min(1, 'Category is required'),
});

const categorySchema = z.object({
  name: z.string().min(1, 'Name is required'),
  emoji: z.string().min(1, 'Emoji is required'),
});

function DataTableToolbar({ table, setOpenAddDialog }: any) {
  const isFiltered = table.getState().columnFilters.length > 0;
  const statuses = ['todo', 'in-progress', 'done'];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center space-x-2">
        <Input
          placeholder="Filter tasks by title..."
          value={(table.getColumn("title")?.getFilterValue() as string) ?? ""}
          onChange={(event) =>
            table.getColumn("title")?.setFilterValue(event.target.value)
          }
          className="h-8 w-[150px] lg:w-[250px]"
        />
        {table.getColumn("status") && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="h-8 border-dashed">
                <ListFilter className="mr-2 h-4 w-4" />
                Status
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuLabel>Filter by status</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {statuses.map((status) => {
                const currentFilters = (table.getColumn("status")?.getFilterValue() as string[]) || [];
                return (
                    <DropdownMenuCheckboxItem
                    key={status}
                    className="capitalize"
                    checked={currentFilters.includes(status)}
                    onCheckedChange={(value) => {
                        const newFilters = value
                        ? [...currentFilters, status]
                        : currentFilters.filter((s) => s !== status);
                        table.getColumn("status")?.setFilterValue(newFilters.length ? newFilters : undefined);
                    }}
                    >
                    {status}
                    </DropdownMenuCheckboxItem>
                )
              })}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
        {isFiltered && (
          <Button
            variant="ghost"
            onClick={() => table.resetColumnFilters()}
            className="h-8 px-2 lg:px-3"
          >
            Reset
            <span className="ml-2 h-4 w-4" />
          </Button>
        )}
      </div>
      <div>
        <Button onClick={() => setOpenAddDialog(true)} size="sm" className="h-8">
          <Plus className="mr-2 h-4 w-4" />
          Add Task
        </Button>
      </div>
    </div>
  );
}


export default function TaskDashboard() {
  const firestore = useFirestore();
  const { user } = useUser();
  const userId = user?.uid;

  const [openAddDialog, setOpenAddDialog] = useState(false);
  const [openAddCategoryDialog, setOpenAddCategoryDialog] = useState(false);
  const { toast } = useToast();

  const tasksQuery = useMemoFirebase(
    () => (userId ? collection(firestore, 'users', userId, 'tasks') : null),
    [firestore, userId]
  );
  const categoriesQuery = useMemoFirebase(
    () => (userId ? collection(firestore, 'users', userId, 'categories') : null),
    [firestore, userId]
  );

  const { data: tasks, isLoading: isLoadingTasks } = useCollection<Task>(tasksQuery);
  const { data: categories, isLoading: isLoadingCategories } = useCollection<Category>(categoriesQuery);
  
  useEffect(() => {
    if (!isLoadingCategories && categories && categories.length === 0 && userId && firestore) {
      seedInitialCategories(firestore, userId).catch(console.error);
    }
  }, [categories, isLoadingCategories, firestore, userId]);

  const form = useForm<z.infer<typeof taskSchema>>({
    resolver: zodResolver(taskSchema),
    defaultValues: { title: '', description: '', priority: 'medium', category: '' },
  });

  const categoryForm = useForm<z.infer<typeof categorySchema>>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: '', emoji: '🙂' },
  });

  const onCategorySubmit = (values: z.infer<typeof categorySchema>) => {
    if (categories?.some((c) => c.name === values.name)) {
      categoryForm.setError('name', { message: 'Category already exists.' });
      return;
    }
    if (userId && firestore) addCategory(firestore, userId, values);
    toast({ title: 'Category created!', description: `${values.emoji} ${values.name} has been added.` });
    categoryForm.reset();
    setOpenAddCategoryDialog(false);
  };

  const onSubmit = (values: z.infer<typeof taskSchema>) => {
    const newTaskData = { ...values, status: 'todo' as const, createdAt: serverTimestamp() };
    if (userId && firestore) addTask(firestore, userId, newTaskData);
    form.reset();
    setOpenAddDialog(false);
    toast({ title: 'Task created!', description: `"${values.title}" has been added.` });
  };
  
  const columns = useMemo(() => {
    if (!firestore || !userId || !categories) return [];
    return getColumns({ categories, firestore, userId });
  }, [categories, firestore, userId]);

  const isLoading = isLoadingTasks || isLoadingCategories;

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex justify-between">
            <Skeleton className="h-8 w-[250px]" />
            <Skeleton className="h-8 w-[100px]" />
        </div>
        <div className="rounded-md border">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
        </div>
      </div>
    );
  }
  
  return (
    <>
      <DataTable data={tasks || []} columns={columns} toolbar={<DataTableToolbar setOpenAddDialog={setOpenAddDialog} />} />

      <Dialog open={openAddDialog} onOpenChange={setOpenAddDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Task</DialogTitle>
            <DialogDescription>
              Fill out the details below to add a new task to your list.
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
              <FormField control={form.control} name="title" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title</FormLabel>
                    <FormControl><Input placeholder="e.g. Finish quarterly report" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField control={form.control} name="description" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description (Optional)</FormLabel>
                    <FormControl><Input placeholder="e.g. Verify line items..." {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="priority" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Priority</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger><SelectValue placeholder="Select priority" /></SelectTrigger></FormControl>
                        <SelectContent>
                          <SelectItem value="low">Low</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="high">High</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField control={form.control} name="category" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category</FormLabel>
                      <div className="flex items-center gap-2">
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl><SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger></FormControl>
                          <SelectContent>
                            {categories?.map((cat) => (
                              <SelectItem key={cat.id} value={cat.id}>
                                <div className="flex items-center gap-2"><span>{cat.emoji}</span><span>{cat.name}</span></div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                         <Button type="button" variant="outline" size="icon" className="h-10 w-10 flex-shrink-0" onClick={() => setOpenAddCategoryDialog(true)}><FilePlus className="h-4 w-4" /></Button>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <DialogFooter className="pt-4">
                <Button type="submit" className="w-full">Create Task</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      
      <Dialog open={openAddCategoryDialog} onOpenChange={setOpenAddCategoryDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Category</DialogTitle>
             <DialogDescription>
              Add a new category to organize your tasks.
            </DialogDescription>
          </DialogHeader>
           <Form {...categoryForm}>
            <form onSubmit={categoryForm.handleSubmit(onCategorySubmit)} className="space-y-4 py-4">
              <FormField control={categoryForm.control} name="name" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Category Name</FormLabel>
                    <FormControl><Input placeholder="e.g. Health" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField control={categoryForm.control} name="emoji" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Emoji</FormLabel>
                    <FormControl>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" className="w-full justify-start text-left font-normal">
                             {field.value ? (
                              <span className="flex items-center gap-3"><span className="text-2xl">{field.value}</span><span className="text-muted-foreground text-sm">Click to change</span></span>
                            ) : (
                              <span>Pick an emoji</span>
                            )}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                           <EmojiPicker onEmojiClick={(emojiData) => { field.onChange(emojiData.emoji); }} theme="light" />
                        </PopoverContent>
                      </Popover>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <DialogFooter className="pt-4">
                  <Button type="submit">Add Category</Button>
               </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </>
  );
}

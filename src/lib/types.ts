import type { FieldValue } from 'firebase/firestore';

export type TaskPriority = "low" | "medium" | "high";
export type TaskStatus = "todo" | "in-progress" | "done";

export type Category = {
  id: string;
  name: string;
  emoji: string;
};

export type Task = {
  id: string;
  title: string;
  description: string;
  priority: TaskPriority;
  category: string;
  status: TaskStatus;
  createdAt: FieldValue;
  dueDate?: FieldValue;
};

export type RoutineItem = {
  id: string;
  time: string;
  task: string;
};

export type Routine = {
  id: string;
  title: string;
  icon: string;
  order: number;
  items: RoutineItem[];
};

export type MasterRoutine = {
  sections: Routine[];
}

export type RoutineLog = {
    id: string; // yyyy-MM-dd
    completedItemIds: string[];
}

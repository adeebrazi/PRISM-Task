
"use client";

import { ColumnDef } from "@tanstack/react-table";
import {
  MoreHorizontal,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Task, Category, TaskPriority, TaskStatus } from "@/lib/types";
import { cn } from "@/lib/utils";
import { deleteTask, updateTaskStatus } from "@/lib/firebase-services";
import type { Firestore } from "firebase/firestore";


type GetColumnsParams = {
  categories: Category[];
  firestore: Firestore;
  userId: string;
};

export const getColumns = ({
  categories,
  firestore,
  userId
}: GetColumnsParams): ColumnDef<Task>[] => {
  
  const ActionCell = ({ row }: { row: any }) => {
    const task = row.original as Task;

    const handleUpdateStatus = (status: TaskStatus) => {
      if (userId) {
        updateTaskStatus(firestore, userId, task.id, { status });
      }
    };
  
    const handleDelete = () => {
      if (userId) {
        deleteTask(firestore, userId, task.id);
      }
    };

    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <span className="sr-only">Open menu</span>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem>Edit</DropdownMenuItem>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>Set Status</DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuItem
                onClick={() => handleUpdateStatus("todo")}
              >
                To Do
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => handleUpdateStatus("in-progress")}
              >
                In Progress
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => handleUpdateStatus("done")}
              >
                Done
              </DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="text-destructive"
            onClick={handleDelete}
          >
            Delete task
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }


  return [
    {
      accessorKey: "title",
      header: "Task",
      cell: ({ row }) => {
        return (
          <div className="flex flex-col">
            <span
              className={cn(
                "font-medium whitespace-normal",
                row.original.status === "done" &&
                  "line-through text-muted-foreground"
              )}
            >
              {row.original.title}
            </span>
            <span className="text-muted-foreground text-xs whitespace-normal">
              {row.original.description}
            </span>
          </div>
        );
      },
      size: 40,
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const status = row.original.status;
        return (
          <Badge
            variant={
              status === "done"
                ? "secondary"
                : status === "in-progress"
                ? "default"
                : "outline"
            }
            className="capitalize"
          >
            {status === "todo"
              ? "To Do"
              : status === "in-progress"
              ? "In Progress"
              : "Done"}
          </Badge>
        );
      },
       filterFn: (row, id, value) => {
        return value.includes(row.getValue(id));
      },
      size: 15,
    },
    {
      accessorKey: "priority",
      header: "Priority",
      cell: ({ row }) => {
        return (
          <Badge
            variant={
              row.original.priority === "high"
                ? "destructive"
                : row.original.priority === "medium"
                ? "secondary"
                : "outline"
            }
            className="capitalize"
          >
            {row.original.priority}
          </Badge>
        );
      },
      filterFn: (row, id, value) => {
        return value.includes(row.getValue(id));
      },
      size: 15,
    },
    {
      accessorKey: "category",
      header: "Category",
      cell: ({ row }) => {
        const category = categories.find(c => c.id === row.original.category);
        return (
          <div className="flex items-center gap-2 text-muted-foreground">
            {category ? (
                <>
                    <span>{category.emoji}</span>
                    <span className="capitalize">{category.name}</span>
                </>
            ) : (
                <span className="capitalize">{row.original.category}</span>
            )}
          </div>
        );
      },
      filterFn: (row, id, value) => {
        return value.includes(row.getValue(id));
      },
      size: 20,
    },
    {
      id: "actions",
      cell: ActionCell,
      size: 10,
    },
  ];
};

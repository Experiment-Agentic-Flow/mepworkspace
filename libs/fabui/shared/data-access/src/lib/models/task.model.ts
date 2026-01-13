// *** IMPORTANT ***
// This shared/data-access model iscurrently only used by the Sandbox projects-demo component and will be dropped in the future.

/**
 * Task Model
 * Represents an individual task within a work package
 */

export interface Task {
  id: string;
  name: string;
  workPackageId: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignedTo: string; // Worker ID
  dueDate: string; // ISO 8601 date string
  completedDate?: string; // ISO 8601 date string
  description: string;
  estimatedHours: number;
  actualHours: number;
  createdAt: string; // ISO 8601 date string
  updatedAt: string; // ISO 8601 date string
}

export type TaskStatus = 'Todo' | 'In Progress' | 'Done' | 'Blocked';

export type TaskPriority = 'Low' | 'Medium' | 'High' | 'Urgent';

export const TASK_STATUSES: TaskStatus[] = ['Todo', 'In Progress', 'Done', 'Blocked'];

export const TASK_PRIORITIES: TaskPriority[] = ['Low', 'Medium', 'High', 'Urgent'];

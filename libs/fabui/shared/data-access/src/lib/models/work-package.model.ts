// *** IMPORTANT ***
// This shared/data-access model iscurrently only used by the Sandbox projects-demo component and will be dropped in the future.

/**
 * Work Package Model
 * Represents a work package within a project
 */

export interface WorkPackage {
  id: string;
  name: string;
  projectId: string;
  project: string; // Project name for display
  status: WorkPackageStatus;
  progress: number; // 0-100
  assy: number; // Assembly count
  startDate: string; // ISO 8601 date string
  dueDate: string; // ISO 8601 date string
  tags: string[];
  activeWorkers: WorkerSummary[];
  assignedWorkerIds: string[];
  description: string;
  createdAt: string; // ISO 8601 date string
  updatedAt: string; // ISO 8601 date string
}

export interface WorkerSummary {
  name: string;
  initials: string;
}

export type WorkPackageStatus = 'Pending' | 'In Progress' | 'On Hold' | 'Completed' | 'Cancelled';

export const WORK_PACKAGE_STATUSES: WorkPackageStatus[] = [
  'Pending',
  'In Progress',
  'On Hold',
  'Completed',
  'Cancelled',
];

/**
 * Project Model
 * Represents a fabrication project in the system
 */

export interface Project {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  startDate: string;  // ISO 8601 date string
  endDate: string;    // ISO 8601 date string
  location: string;
  projectManager: string;  // Worker ID
  tags: string[];
  createdAt: string;  // ISO 8601 date string
  updatedAt: string;  // ISO 8601 date string
}

export type ProjectStatus = 'Planning' | 'In Progress' | 'On Hold' | 'Completed' | 'Cancelled';

export const PROJECT_STATUSES: ProjectStatus[] = [
  'Planning',
  'In Progress',
  'On Hold',
  'Completed',
  'Cancelled'
];


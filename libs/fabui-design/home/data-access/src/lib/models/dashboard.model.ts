import { WorkPackage } from '@hcworkspace/fabui-design/work-packages/data-access';

export interface DashboardMetrics {
  notReleased: number;
  dueThisWeek: number;
  onHold: number;
  overdue: number;
}

export interface DashboardProject {
  id: string;
  name: string;
  slug: string;
  color: string;
  number?: string;
  description?: string;
  location?: string;
  status?: string;
  priority?: string;
  estimatedCompletion?: Date | string;
  generalContractor?: string;
  totalWorkPackages: number;
  completedWorkPackages: number;
  completion: number;
}

export interface DashboardWorkPackage extends WorkPackage {
  projectName: string;
  projectColor?: string;
}

export type IssuePriority = 'CRITICAL' | 'HIGH' | 'NORMAL' | 'LOW';
export type IssueStatus = 'NEW' | 'IN_PROGRESS' | 'BLOCKED' | 'RESOLVED' | 'CLOSED';

export interface DashboardIssue {
  id: string;
  title: string;
  description?: string;
  priority: IssuePriority;
  status: IssueStatus;
  dueDate?: string;
  projectId: string;
  projectName: string;
  projectColor?: string;
  createdOn?: string;
}

export const PRIORITY_CONFIG: Record<
  IssuePriority,
  { label: string; color: string; borderColor: string; icon: string; sortOrder: number }
> = {
  CRITICAL: { label: 'Critical', color: 'danger', borderColor: '#da212c', icon: 'warning', sortOrder: 0 },
  HIGH: { label: 'High', color: 'warning', borderColor: '#e49325', icon: 'warning', sortOrder: 1 },
  NORMAL: { label: 'Normal', color: 'secondary', borderColor: '#90939f', icon: 'info', sortOrder: 2 },
  LOW: { label: 'Low', color: 'secondary', borderColor: '#b7b9c3', icon: 'info_outlined', sortOrder: 3 },
};

export const ISSUE_STATUS_DISPLAY: Record<IssueStatus, string> = {
  NEW: 'New',
  IN_PROGRESS: 'In Progress',
  BLOCKED: 'Blocked',
  RESOLVED: 'Resolved',
  CLOSED: 'Closed',
};

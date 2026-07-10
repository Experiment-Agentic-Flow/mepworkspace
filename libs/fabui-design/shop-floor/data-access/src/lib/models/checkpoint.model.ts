export type Department = 'Fabrication' | 'Shipping' | 'Field';

export type CheckpointStatus = 'Queued' | 'InProgress' | 'Complete' | 'Hold';

export interface Checkpoint {
  id: string;
  name: string;
  department: Department;
  sortOrder: number;
  description?: string;
  icon?: string;
  isDefault: boolean;
  isEnabled: boolean;
}

export const DEPARTMENT_LABELS: Record<Department, string> = {
  Fabrication: 'Fab',
  Shipping: 'Ship',
  Field: 'Field',
};

export const DEPARTMENT_COLORS: Record<Department, string> = {
  Fabrication: '#0063a3',
  Shipping: '#e87722',
  Field: '#1e8a44',
};

export interface AssemblyCheckpointStatus {
  assemblyId: string;
  checkpointId: string;
  status: CheckpointStatus;
  startedAt?: string;
  completedAt?: string;
  workerId?: string;
}

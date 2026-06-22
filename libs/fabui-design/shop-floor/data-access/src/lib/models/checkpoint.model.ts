export type Department = 'Fabrication' | 'Shipping' | 'Field';

export type CheckpointStatus = 'Queued' | 'InProgress' | 'Complete' | 'Hold';

export interface Checkpoint {
  id: string;
  name: string;
  department: Department;
  sortOrder: number;
}

export interface AssemblyCheckpointStatus {
  assemblyId: string;
  checkpointId: string;
  status: CheckpointStatus;
  startedAt?: string;
  completedAt?: string;
  workerId?: string;
}

import { WorkPackage } from '@hcworkspace/fabui-design/work-packages/data-access';
import { CheckpointStatus, Department } from './checkpoint.model';

export interface ShopKanbanTile {
  workPackage: WorkPackage;
  projectName: string;
  projectColor: string;
  queuedAssemblies: number;
  inProgressAssemblies: number;
  doneAssemblies: number;
  holdAssemblies: number;
  departments: Department[];
  lastCompletedAt?: string;
}

export interface ShopKanbanColumn {
  id: 'Queue' | 'InProgress' | 'Done';
  label: string;
  tiles: ShopKanbanTile[];
}

export interface ShopCompletionCandidate {
  workPackageId: string;
  assemblyId: string;
  checkpointId: string;
  status: CheckpointStatus;
}

import { AssemblyCheckpointStatus, Checkpoint } from '../models/checkpoint.model';

export const SHOP_CHECKPOINTS: Checkpoint[] = [
  { id: 'cp-cutting', name: 'Cutting', department: 'Fabrication', sortOrder: 1 },
  { id: 'cp-fitting', name: 'Fitting', department: 'Fabrication', sortOrder: 2 },
  { id: 'cp-welding', name: 'Welding', department: 'Fabrication', sortOrder: 3 },
  { id: 'cp-qa', name: 'QA', department: 'Shipping', sortOrder: 4 },
];

export const SHOP_STATUS_SEED: AssemblyCheckpointStatus[] = [
  { assemblyId: 'assy-hwr-l1-riser', checkpointId: 'cp-cutting', status: 'InProgress' },
  { assemblyId: 'assy-hwr-l2-branch', checkpointId: 'cp-cutting', status: 'Queued' },
  { assemblyId: 'assy-hws-l1-main', checkpointId: 'cp-cutting', status: 'Complete', completedAt: new Date().toISOString() },
];

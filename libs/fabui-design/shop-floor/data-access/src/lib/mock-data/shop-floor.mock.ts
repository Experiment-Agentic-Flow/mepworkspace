import { Checkpoint } from '../models/checkpoint.model';
import { Workflow } from '../models/workflow.model';
import { SHOP_STATUS_SEED, WORK_PACKAGE_UNIT_CHECKPOINT_SEED, getWorkPackageUnitCheckpoint } from './shop-status-seed';

export { SHOP_STATUS_SEED, WORK_PACKAGE_UNIT_CHECKPOINT_SEED, getWorkPackageUnitCheckpoint };

export const SHOP_CHECKPOINTS: Checkpoint[] = [
  { id: 'cp-cutting', name: 'Cutting', department: 'Fabrication', sortOrder: 1, isDefault: true, isEnabled: true },
  { id: 'cp-fitting', name: 'Fitting', department: 'Fabrication', sortOrder: 2, isDefault: false, isEnabled: true },
  { id: 'cp-welding', name: 'Welding', department: 'Fabrication', sortOrder: 3, isDefault: false, isEnabled: true },
  { id: 'cp-qa', name: 'QA', department: 'Fabrication', sortOrder: 4, isDefault: false, isEnabled: true },
  {
    id: 'cp-assembling',
    name: 'Assembling',
    department: 'Fabrication',
    sortOrder: 5,
    isDefault: true,
    isEnabled: true,
  },
  { id: 'cp-shipping', name: 'Shipping', department: 'Shipping', sortOrder: 6, isDefault: true, isEnabled: true },
  { id: 'cp-received', name: 'Received on Site', department: 'Field', sortOrder: 7, isDefault: false, isEnabled: true },
  { id: 'cp-installation', name: 'Installation', department: 'Field', sortOrder: 8, isDefault: false, isEnabled: true },
];

export const DEFAULT_WORKFLOWS: Workflow[] = [
  {
    id: 'wf-copper',
    name: 'Copper Area Workflow',
    workAreaId: 'wa-copper',
    checkpoints: [
      { checkpointId: 'cp-cutting', sortOrder: 1, isRequired: true },
      { checkpointId: 'cp-assembling', sortOrder: 2, isRequired: true },
      { checkpointId: 'cp-shipping', sortOrder: 3, isRequired: true },
    ],
  },
  {
    id: 'wf-carbon-steel',
    name: 'Carbon Steel Area Workflow',
    workAreaId: 'wa-carbon-steel',
    checkpoints: [
      { checkpointId: 'cp-cutting', sortOrder: 1, isRequired: true },
      { checkpointId: 'cp-fitting', sortOrder: 2, isRequired: true },
      { checkpointId: 'cp-welding', sortOrder: 3, isRequired: true },
      { checkpointId: 'cp-qa', sortOrder: 4, isRequired: true },
      { checkpointId: 'cp-shipping', sortOrder: 5, isRequired: true },
    ],
  },
  {
    id: 'wf-pvc',
    name: 'PVC Area Workflow',
    workAreaId: 'wa-pvc',
    checkpoints: [
      { checkpointId: 'cp-cutting', sortOrder: 1, isRequired: true },
      { checkpointId: 'cp-assembling', sortOrder: 2, isRequired: true },
      { checkpointId: 'cp-shipping', sortOrder: 3, isRequired: true },
    ],
  },
  {
    id: 'wf-hangers',
    name: 'Hangers Area Workflow',
    workAreaId: 'wa-hangers',
    checkpoints: [
      { checkpointId: 'cp-assembling', sortOrder: 1, isRequired: true },
      { checkpointId: 'cp-shipping', sortOrder: 2, isRequired: true },
    ],
  },
  {
    id: 'wf-duct',
    name: 'Duct Area Workflow',
    workAreaId: 'wa-duct',
    checkpoints: [
      { checkpointId: 'cp-cutting', sortOrder: 1, isRequired: true },
      { checkpointId: 'cp-assembling', sortOrder: 2, isRequired: true },
      { checkpointId: 'cp-shipping', sortOrder: 3, isRequired: true },
    ],
  },
];

/** Map work area id -> workflow id for seeding shop structure */
export const WORK_AREA_WORKFLOW_IDS: Record<string, string> = {
  'wa-copper': 'wf-copper',
  'wa-carbon-steel': 'wf-carbon-steel',
  'wa-pvc': 'wf-pvc',
  'wa-hangers': 'wf-hangers',
  'wa-duct': 'wf-duct',
};

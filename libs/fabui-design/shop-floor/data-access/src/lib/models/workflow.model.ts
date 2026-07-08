export interface WorkflowCheckpoint {
  checkpointId: string;
  sortOrder: number;
  isRequired: boolean;
}

export interface Workflow {
  id: string;
  name: string;
  workAreaId: string;
  checkpoints: WorkflowCheckpoint[];
}

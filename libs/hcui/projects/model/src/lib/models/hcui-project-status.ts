import { ProjectStatus } from '@hcworkspace/shared/projects/model';

export enum DeleteEstimateForProjectStatus {
  DeleteAllEstimatesForProjectPending,
  DeleteAllEstimatesForProjectSuccess,
  DeleteAllEstimatesForProjectFailed
}

export type HcuiProjectStatus = ProjectStatus | DeleteEstimateForProjectStatus;

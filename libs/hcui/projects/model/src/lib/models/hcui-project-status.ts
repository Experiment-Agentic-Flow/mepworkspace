import { ProjectStatus } from '@hcworkspace/shared/platform/projects/model';

export enum DeleteEstimateForProjectStatus {
  DeleteAllEstimatesForProjectPending,
  DeleteAllEstimatesForProjectSuccess,
  DeleteAllEstimatesForProjectFailed,
}

export type HcuiProjectStatus = ProjectStatus | DeleteEstimateForProjectStatus;

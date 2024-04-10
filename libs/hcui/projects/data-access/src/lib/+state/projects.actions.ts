import { createAction } from '@ngrx/store';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';

export const createProjectFromEstimateCreationSuccess = createAction(
  '[Projects] Create Project From Estimate Creation Success',
  (payload: ProjectResponse) => ({
    payload,
  })
);

export const createProjectFromEstimateCreation = createAction(
  '[Projects] Create Project From Estimate Creation',
  (projectName: string) => ({ projectName })
);

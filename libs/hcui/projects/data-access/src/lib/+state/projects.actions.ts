import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { createAction } from '@ngrx/store';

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

export const setProjectDeletedError = createAction('[Projects] Set Project Deleted Error', (isProjectDeleted: boolean) => ({isProjectDeleted}));

import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { createAction, props } from '@ngrx/store';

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

export const setDeletedProjectError = createAction('[Projects] Set Deleted Project Error');

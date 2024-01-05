import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { createAction, props } from '@ngrx/store';

export const createProjectFromJobCreationSuccess = createAction(
  '[Projects] Create Project From Job Creation Success',
  (payload: ProjectResponse) => ({
    payload,
  })
);

export const createProjectFromJobCreation = createAction(
  '[Projects] Create Project From Job Creation',
  (projectName: string) => ({ projectName })
);

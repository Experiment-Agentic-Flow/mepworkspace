import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { createAction, props } from '@ngrx/store';

export const createProjectForJobSuccess = createAction(
  '[Projects] Create Project For Job Success',
  (payload: ProjectResponse) => ({
    payload,
  })
);

export const createProjectForJob = createAction(
  '[Projects] Create Project For Job',
  (projectName: string) => ({ projectName })
);

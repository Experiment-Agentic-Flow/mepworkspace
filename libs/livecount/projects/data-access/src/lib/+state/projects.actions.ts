import { Project } from '@hcworkspace/shared/platform/projects/model';
import { createAction } from '@ngrx/store';

export const createProjectForJobSuccess = createAction(
  '[Projects] Create Project For Job Success',
  (payload: Project) => ({
    payload,
  })
);

export const createProjectForJob = createAction('[Projects] Create Project For Job', (projectName: string) => ({
  projectName,
}));

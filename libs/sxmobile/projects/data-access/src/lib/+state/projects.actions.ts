import { createAction, props, union } from '@ngrx/store';
import { Paginated, ProcurementProject } from "@hcworkspace/sxmobile/projects/model";

export const loadProjects = createAction('[Projects] Load Projects');

export const loadProjectsSuccess = createAction(
  '[Projects] Load Projects Success',
    props<{ projects: Paginated<ProcurementProject> }>()
);

export const loadProjectsFailure = createAction(
  '[Projects] Load Projects Failure',
  props<{ errorMessage: any }>()
);

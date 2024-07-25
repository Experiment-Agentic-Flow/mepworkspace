import { createAction, props, union } from '@ngrx/store';
import { Paginated, ProcurementProject } from "@hcworkspace/sxmobile/projects/model";

export const loadProjects = createAction(
    '[Projects] Load Projects',
    props<{ pageNumber: number; pageSize: number }>()
);

export const loadProjectsSuccess = createAction(
  '[Projects] Load Projects Success',
    props<{ projects: Paginated<ProcurementProject> }>()
);

export const loadProjectsFailure = createAction(
  '[Projects] Load Projects Failure',
  props<{ errorMessage: any }>()
);

export const refreshProjects = createAction('[Projects] Refresh Projects');

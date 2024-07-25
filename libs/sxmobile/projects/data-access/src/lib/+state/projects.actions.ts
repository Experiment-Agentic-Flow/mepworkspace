import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { createAction, props } from '@ngrx/store';
import { Paginated, ProcurementProject } from '@hcworkspace/sxmobile/projects/model';

export const setProjectsBreadcrumbs = createAction(
  '[Projects] Set Projects BreadCrumbs',
  props<{ projectBreadcrumbs: Breadcrumb[] }>()
);

export const addNewBreadcrumb = createAction(
  '[Projects] Add New Breadcrumb',
  props<{ projectBreadcrumb: Breadcrumb }>()
);

export const projectsBreadcrumbsChanged = createAction(
  '[Projects] Projects Breadcrumbs Changed',
  props<{ index: number }>()
);

export const loadProjects = createAction('[Projects] Load Projects', props<{ pageNumber: number; pageSize: number }>());

export const loadProjectsSuccess = createAction(
  '[Projects] Load Projects Success',
  props<{ projects: Paginated<ProcurementProject> }>()
);

export const loadProjectsFailure = createAction('[Projects] Load Projects Failure', props<{ errorMessage: any }>());

export const refreshProjects = createAction('[Projects] Refresh Projects');

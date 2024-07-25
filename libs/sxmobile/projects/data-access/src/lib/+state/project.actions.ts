import { createAction, props } from '@ngrx/store';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';

export const setProjectsBreadcrumbs = createAction(
  '[Project] Set Projects BreadCrumbs',
  props<{ projectBreadcrumbs: Breadcrumb[] }>()
);

export const addNewBreadcrumb = createAction(
  '[Project] Add New Breadcrumb',
  props<{ projectBreadcrumb: Breadcrumb }>()
);

export const projectsBreadcrumbsChanged = createAction(
  '[Project] Projects Breadcrumbs Changed',
  props<{ index: number }>()
);

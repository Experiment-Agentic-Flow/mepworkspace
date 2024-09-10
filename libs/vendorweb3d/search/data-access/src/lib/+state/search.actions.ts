import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { createAction, props } from '@ngrx/store';

export const setSearchBreadcrumbs = createAction(
  '[Search] Set Search BreadCrumbs',
  props<{ searchBreadcrumbs: Breadcrumb[] }>()
);

export const addNewBreadcrumb = createAction('[Search] Add New Breadcrumb', props<{ searchBreadcrumb: Breadcrumb }>());

export const searchBreadcrumbsChanged = createAction('[Search] Search Breadcrumbs Changed', props<{ index: number }>());

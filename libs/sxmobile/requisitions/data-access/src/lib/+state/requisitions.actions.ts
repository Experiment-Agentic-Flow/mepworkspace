import { createAction, props } from '@ngrx/store';
import { Paginated, RequisitionDetails, RequisitionStatuses } from '@hcworkspace/sxmobile/requisitions/model';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { SxmobileRequisitionsState } from '@hcworkspace/sxmobile/requisitions/data-access';

export const requisitionStateUpdateInit = createAction('[Requisitions] Requisitions State Update Init');
export const updateRequisitionsState = createAction(
  '[Requisitions] Update Requisitions State',
  props<{ restoredState: SxmobileRequisitionsState }>()
);

export const loadRequisitions = createAction(
  '[Requisitions] Load Requisitions',
  props<{
    pageNumber: number;
    pageSize: number;
    status: RequisitionStatuses;
    projectId?: string;
  }>()
);

export const loadRequisitionsSuccess = createAction(
  '[Requisitions] Load Requisitions Success',
  props<{ requisitions: Paginated<RequisitionDetails> }>()
);

export const loadRequisitionsFailure = createAction(
  '[Requisitions] Load Requisitions Failure',
  props<{
    errorMessage: any;
  }>()
);

export const loadRequisitionById = createAction(
  '[Requisitions] Load Requisition By Id',
  props<{
    id: string;
  }>()
);

export const loadRequisitionByIdSuccess = createAction(
  '[Requisitions] Load Requisition By Id Success',
  props<{ requisition: RequisitionDetails }>()
);

export const loadRequisitionByIdFailure = createAction(
  '[Requisitions] Load Requisition By Id Failure',
  props<{
    errorMessage: any;
  }>()
);

export const setRequisitionBreadcrumbs = createAction(
  '[Requisitions] Set Requisition BreadCrumbs',
  props<{ requisitionBreadcrumbs: Breadcrumb[] }>()
);

export const addNewBreadcrumb = createAction(
  '[Requisitions] Add New Breadcrumb',
  props<{ requisitionBreadcrumbs: Breadcrumb }>()
);

export const requisitionBreadcrumbsChanged = createAction(
  '[Requisitions] Requisitions Breadcrumbs Changed',
  props<{ index: number }>()
);

export const setSelectedRequisitionId = createAction(
  '[Requisitions] Set Selected Requisition Id',
  props<{ requisitionId: string }>()
);

export const resetRequisitionDetails = createAction('[Requisitions] Reset Requisition Details');

export const resetRequisitionSummary = createAction('[Requisitions] Reset Requisition Summary');

export const setActiveTabId = createAction('[Requisitions] Set Active Tab Id', props<{ tabId: number }>());

export const resetState = createAction('[Requisitions] Reset Requisitions State');

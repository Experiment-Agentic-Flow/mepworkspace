import { createAction, props } from '@ngrx/store';
import {
  Paginated,
  RequisitionDetails,
  RequisitionStatuses
} from '@hcworkspace/sxmobile/requisitions/model';

export const loadRequisitions = createAction(
  '[Requisitions] Load Requisitions',
  props<{
    pageNumber: number;
    pageSize: number;
    status: RequisitionStatuses;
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

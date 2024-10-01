
import { TypicalLineItemsResponse } from '@hcworkspace/hcui/typicals/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { createAction, props, union } from '@ngrx/store';

export const createTypical = createAction(
  '[Typicals] Create Typical',
  props<{ typicalData: { estimateId: string; name: string } }>()
);

export const createTypicalSuccess = createAction('[Typicals] Create Typical Success', props<{ response: boolean }>());

export const resetTypicalCreated = createAction('[Typicals] Reset Typical Created');

export const checkIsExistingTypical = createAction('[Typicals] Check Is Existing Typical', props<{ typicalData: { estimateId: string; name: string }  }>());

export const isExistingTypical = createAction('[Typicals] Is Existing Typical', props<{ typicalItemExists: boolean }>());

export const editTypical = createAction(
  '[Typicals] Edit Typical',
  props<{ typicalData: { estimateId: string; name: string } }>()
);

export const editTypicalSuccess = createAction('[Typicals] Edit Typical Success', props<{ response: boolean }>());

export const getTypicalLineItems = createAction('[Typicals] Get Typical Line Items',
  props<{ estimateId: string, typicalHeaderId: string }>()
);

export const getTypicalLineItemsSuccess = createAction('[Typicals] Get Typical Line Items Success',
   props<{ response: TypicalLineItemsResponse }>());

const typicalsActions = union({
  createTypical,
  createTypicalSuccess,
  resetTypicalCreated,
  checkIsExistingTypical,
  isExistingTypical,
  editTypical,
  editTypicalSuccess,
  getTypicalLineItems,
  getTypicalLineItemsSuccess
});

export type TypicalsActionsUnion = typeof typicalsActions;

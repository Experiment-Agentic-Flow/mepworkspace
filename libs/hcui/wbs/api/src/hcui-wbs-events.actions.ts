import { WbsTreeResponse } from '@hcworkspace/hcui/wbs/data-access';
import { createAction, props } from '@ngrx/store';
import { TreeResponse } from 'trimble-connect-sdk';

export const createAdditionalTreesForForestSuccess = createAction(
  '[Wbs Api] Create Additional Trees For Forest Success',
  props<{ customerTrees: WbsTreeResponse[] }>()
);

export const setCustomerTrees = createAction(
  '[Wbs Api] Set Customer Trees',
  props<{ customerTrees: TreeResponse[] }>()
);

export const additionalTreesForForestChecked = createAction('[Wbs Api] Additional Trees For Forest Checked');

export const HcuiWbsEvents = {
  createAdditionalTreesForForestSuccess,
  setCustomerTrees,
  additionalTreesForForestChecked,
};

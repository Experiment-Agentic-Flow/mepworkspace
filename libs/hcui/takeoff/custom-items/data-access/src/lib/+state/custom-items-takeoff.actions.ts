import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { createAction, props } from '@ngrx/store';

export const contentSelected = createAction(
  '[Custom Items Takeoff] Content Selected',
  props<{ content: EstimateLineItem }>()
);

export const createCustomItem = createAction('[Custom Items Takeoff] Create Custom Item');

export const takeoffCommitted = createAction('[Custom Items Takeoff] Committed');

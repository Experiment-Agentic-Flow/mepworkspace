import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { createAction, props } from '@ngrx/store';

export const contentSelected = createAction(
  '[Custom Items Takeoff] Content Selected',
  props<{ content: EstimateLineItem }>()
);

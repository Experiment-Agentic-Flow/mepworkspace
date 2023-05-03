import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { createAction, props } from '@ngrx/store';

export const customItemSelected = createAction(
  '[Custom Items Takeoff] Custom Item Selected',
  props<{ content: EstimateLineItem }>()
);

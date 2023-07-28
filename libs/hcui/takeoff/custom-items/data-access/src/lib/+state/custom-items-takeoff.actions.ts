import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { createAction, props } from '@ngrx/store';

export const contentSelected = createAction(
  '[Custom Items Takeoff] Content Selected',
  props<{ content: EstimateLineItem }>()
);

export const createCustomItem = createAction('[Custom Items Takeoff] Create Custom Item');

export const replaceItemInitiated = createAction(
  '[Custom Items Takeoff] Replace Custom Item',
  props<EstimateLineItem>()
);

export const updateSizeDimensions = createAction(
  '[Custom Items Takeoff] Update Size Dimensions',
  props<{ sizeDimensions: string[] }>()
);

export const takeoffCommitted = createAction('[Custom Items Takeoff] Committed');

export const refreshCustomItems = createAction('[Custom Items Takeoff] Refresh Custom Items');

import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { createAction, props } from '@ngrx/store';

export const refreshCustomItems = createAction('[Custom Items Takeoff] Refresh Custom Items');

export const recommendedContentSelected = createAction(
  '[Custom Items Takeoff] Recommended Content Selected',
  props<{ content: EstimateLineItem; annotationCount: number }>()
);

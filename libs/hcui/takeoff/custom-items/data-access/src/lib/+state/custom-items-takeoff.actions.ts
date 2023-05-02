import { ContentItem } from '@hcworkspace/data-models/estimate-models';
import { createAction, props } from '@ngrx/store';

export const customItemSelected = createAction(
  '[Custom Items Takeoff] Custom Item Selected',
  props<{ catalog: string; itemId: string }>()
);

export const customItemDetailsLoaded = createAction(
  '[Custom Items Takeoff] Custom Item Details Loaded',
  props<{ content: ContentItem }>()
);

import { createAction, props } from '@ngrx/store';
import { PsetDefinition } from '@hcworkspace/livecount/quantity-takeoff/model';

export const loadCustomProperties = createAction('[Custom Properties] Load Custom Properties');

export const loadCustomPropertiesSuccess = createAction(
  '[Custom Properties] Load Custom Properties Success',
  props<{ customProperties: PsetDefinition[]; isStorageCreated: boolean }>()
);

export const loadCustomPropertiesFailure = createAction(
  '[Custom Properties] Load Custom Properties Failure',
  props<{ error: unknown }>()
);

export const saveCustomProperties = createAction(
  '[Custom Properties] Save Custom Properties',
  props<{ customProperties: PsetDefinition[]; isStorageCreated: boolean }>()
);

export const saveCustomPropertiesSuccess = createAction(
  '[Custom Properties] Save Custom Properties Success',
  props<{ customProperties: PsetDefinition[] }>()
);

export const saveCustomPropertiesFailure = createAction(
  '[Custom Properties] Save Custom Properties Failure',
  props<{ error: unknown }>()
);

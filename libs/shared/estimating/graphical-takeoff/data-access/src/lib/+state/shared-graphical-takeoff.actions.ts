import { createAction, props } from '@ngrx/store';
import { SharedGraphicalTakeoffEntity } from './shared-graphical-takeoff.models';

/** @deprecated generated code //TODO: replace or remove */
export const initSharedGraphicalTakeoff = createAction('[SharedGraphicalTakeoff Page] Init');

/** @deprecated generated code //TODO: replace or remove */
export const loadSharedGraphicalTakeoffSuccess = createAction(
  '[SharedGraphicalTakeoff/API] Load SharedGraphicalTakeoff Success',
  props<{ sharedGraphicalTakeoff: SharedGraphicalTakeoffEntity[] }>()
);

/** @deprecated generated code //TODO: replace or remove */
export const loadSharedGraphicalTakeoffFailure = createAction(
  '[SharedGraphicalTakeoff/API] Load SharedGraphicalTakeoff Failure',
  props<{ error: any }>()
);

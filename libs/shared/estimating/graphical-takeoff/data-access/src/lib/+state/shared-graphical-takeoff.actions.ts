import { createAction, props } from '@ngrx/store';
import { SharedGraphicalTakeoffEntity } from './shared-graphical-takeoff.models';

export const initSharedGraphicalTakeoff = createAction('[SharedGraphicalTakeoff Page] Init');

export const migrateCompanyStyles = createAction('[SharedGraphicalTakeoff Page] Migrate Company Styles');
export const migrateCompanyStylesSuccess = createAction('[SharedGraphicalTakeoff Page] Migrate Company Styles Success');
export const migrateCompanyStylesFailure = createAction('[SharedGraphicalTakeoff Page] Migrate Company Styles Failure');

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

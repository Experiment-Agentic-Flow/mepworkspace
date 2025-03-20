import { createAction, props } from '@ngrx/store';
import { ManufacturersData } from '@hcworkspace/vendorweb3d/manufacturers/model';
import { ManufacturersState } from './manufacturers.reducer';

export const manufecturersEffectsInit = createAction('[Manufacturers] Init');
export const updateManufecturersState = createAction(
  '[Manufacturers] Update State',
  props<{ restoredState: ManufacturersState }>()
);
export const resetState = createAction('[Manufacturers] Reset Manufacturers State');

export const loadManufacturers = createAction(
  '[Manufacturers] Load Manufacturers',
  props<{ pageNum: number; pageSize: number; apiVer: string }>()
);
export const loadManufacturersSuccess = createAction(
  '[Manufacturers] Load Manufacturers Success',
  props<{
    manufacturersData: ManufacturersData;
  }>()
);
export const loadManufacturersFailure = createAction(
  '[Manufacturers] Load Manufacturers Failure',
  props<{
     // eslint-disable-next-line @typescript-eslint/no-explicit-any
    errorMessage: any;
  }>()
);

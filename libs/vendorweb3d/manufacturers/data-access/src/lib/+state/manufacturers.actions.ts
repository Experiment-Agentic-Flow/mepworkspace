import { createAction, props } from '@ngrx/store';
import { ManufacturersData } from '@hcworkspace/vendorweb3d/manufacturers/model';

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
    errorMessage: any
  }>()
);

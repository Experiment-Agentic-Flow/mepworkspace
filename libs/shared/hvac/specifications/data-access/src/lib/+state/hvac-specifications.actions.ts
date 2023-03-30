import { Gauge, Metal, UpdateMetalRequest } from '@hcworkspace/shared/hvac/specifications/model';
import { createAction, props } from '@ngrx/store';

export const createShop = createAction(
  '[HvacSpecifications] Create Shop',
  props<{ shopName: string }>()
);
export const editMetal = createAction(
  '[HvacSpecifications] Edit Metal',
  props<{ payload: {metalId: string, request: UpdateMetalRequest} }>()
);
export const editMetalSuccess = createAction(
  '[HvacSpecifications] Edit Metal Success',
  props<{ payload: Metal }>()
);
export const editMetalFailure = createAction(
  '[HvacSpecifications] Edit Metal Failure',
  props<{ payload: any }>()
);
export const initializeShop = createAction(
  '[HvacSpecifications] Initialize Shop',
  props<{ shopName: string }>()
);
export const loadGaugesSuccess = createAction(
  '[HvacSpecifications] Load Gauges Success',
  props<{ gauges: Gauge[] }>()
);
export const loadGaugesFailure = createAction(
  '[HvacSpecifications] Load Gauges Failure'
);
export const loadMetals = createAction(
  '[HvacSpecifications] Load Metals',
  props<{ shopId: string }>()
);
export const loadMetalsSuccess = createAction(
  '[HvacSpecifications] Load Metals Success',
  props<{ metals: Metal[] }>()
);
export const loadMetalsFailure = createAction(
  '[HvacSpecifications] Load Metals Failure'
);
export const setGauges = createAction(
  '[HvacSpecifications] Set Gauges',
  props<({gauges: Gauge[] })>()
);
export const setSelectedMaterial = createAction(
  '[HvacSpecifications] Set Selected Material',
  props<({materialId: string })>()
);
export const shopSelectedSuccess = createAction(
  '[HvacSpecifications] Shop Selected Success',
  props<{ selectedShopId: string }>()
);
export const shopSelectedFailure = createAction(
  '[HvacSpecifications] Shops Selected Failure',
  props<{ message: string; error: any }>()
);

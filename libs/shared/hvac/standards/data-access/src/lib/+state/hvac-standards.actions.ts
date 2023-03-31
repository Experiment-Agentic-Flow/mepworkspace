import { Gauge, Metal, UpdateMetalRequest } from '@hcworkspace/shared/hvac/standards/model';
import { createAction, props } from '@ngrx/store';

export const createShop = createAction(
  '[HvacStandards] Create Shop',
  props<{ shopName: string }>()
);
export const editMetal = createAction(
  '[HvacStandards] Edit Metal',
  props<{ payload: {metalId: string, request: UpdateMetalRequest} }>()
);
export const editMetalSuccess = createAction(
  '[HvacStandards] Edit Metal Success',
  props<{ payload: Metal }>()
);
export const editMetalFailure = createAction(
  '[HvacStandards] Edit Metal Failure',
  props<{ payload: any }>()
);
export const initializeShop = createAction(
  '[HvacStandards] Initialize Shop',
  props<{ shopName: string }>()
);
export const loadGaugesSuccess = createAction(
  '[HvacStandards] Load Gauges Success',
  props<{ gauges: Gauge[] }>()
);
export const loadGaugesFailure = createAction(
  '[HvacStandards] Load Gauges Failure'
);
export const loadMetals = createAction(
  '[HvacStandards] Load Metals',
  props<{ shopId: string }>()
);
export const loadMetalsSuccess = createAction(
  '[HvacStandards] Load Metals Success',
  props<{ metals: Metal[] }>()
);
export const loadMetalsFailure = createAction(
  '[HvacStandards] Load Metals Failure'
);
export const setGauges = createAction(
  '[HvacStandards] Set Gauges',
  props<({gauges: Gauge[] })>()
);
export const setSelectedMaterial = createAction(
  '[HvacStandards] Set Selected Material',
  props<({materialId: string })>()
);
export const shopSelectedSuccess = createAction(
  '[HvacStandards] Shop Selected Success',
  props<{ selectedShopId: string }>()
);
export const shopSelectedFailure = createAction(
  '[HvacStandards] Shops Selected Failure',
  props<{ message: string; error: any }>()
);

import { createAction, props } from '@ngrx/store';

export const initializeShop = createAction(
  '[HvacSpecifications] Initialize Shop',
  props<{ shopName: string }>()
);
export const createShop = createAction(
  '[HvacSpecifications] Create Shop',
  props<{ shopName: string }>()
);
export const shopSelectedSuccess = createAction(
  '[HvacSpecifications] Shop Selected Success',
  props<{ selectedShopId: string }>()
);
export const shopSelectedFailure = createAction(
  '[HvacSpecifications] Shops Selected Failure',
  props<{ message: string; error: any }>()
);

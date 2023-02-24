import { createAction, props } from '@ngrx/store';
import { Shop } from '@hcworkspace/shared/hvac/specifications/model'; //TODO -remove when not used

export const initializeShop = createAction(
  '[HvacSpecifications] Initialize Shop',
  props<{ companyName: string }>()
);
export const createShop = createAction(
  '[HvacSpecifications] Create Shop',
  props<{ companyName: string }>()
);
export const shopSelectedSuccess = createAction(
  '[HvacSpecifications] Shop Selected Success',
  props<{ selectedShopId: string; shops: Shop[] }>()
);
export const shopsError = createAction( // TODO - improve behavior (e.g. we may want to handle errors differently for get/create)
'[HvacSpecifications] Shops Error',
  props<{ message: string; error: any }>()
);

import { createAction, props } from '@ngrx/store';
import { Shop } from '@hcworkspace/shared/hvac/specifications/model'; //TODO -remove when not used

export enum HvacSpecificationsActionTypes {
  initializeShop = '[HvacSpecifications] Initialize Shop',
  createShop = '[HvacSpecifications] Create Shop',
  shopSelectedSuccess = '[HvacSpecifications] Shop Selected Success',
  shopsError = '[HvacSpecifications] Shops Error',
}

export const initializeShop = createAction(
  HvacSpecificationsActionTypes.initializeShop,
  props<{ companyName: string }>()
);
export const createShop = createAction(
  HvacSpecificationsActionTypes.createShop,
  props<{ companyName: string }>()
);
export const shopSelectedSuccess = createAction(
  HvacSpecificationsActionTypes.shopSelectedSuccess,
  props<{ selectedShopId: string; shops: Shop[] }>()
);
export const shopsError = createAction( // TODO - improve behavior (e.g. we may want to handle errors differently for get/create)
HvacSpecificationsActionTypes.shopsError,
  props<{ message: string; error: any }>()
);

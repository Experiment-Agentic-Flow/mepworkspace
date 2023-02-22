import { createAction, union } from '@ngrx/store';
import { Shop } from '@hcworkspace/shared/hvac/specifications/model'; //TODO -remove when not used

export const shopsError = createAction('[HvacSpecifications] Shops Error', (payload: { message: string; error: any }) => ({ payload }));
export const shopSelectedSuccess = createAction('[HvacSpecifications] Shop Selected Success', (selectedShopId: string, shops: Shop[]) => ({ selectedShopId, shops }));
export const createShop = createAction('[HvacSpecifications] Create Shop', (companyName: string) => ({ companyName }));
export const initializeShops = createAction('[HvacSpecifications] Initialize Shops', (companyName: string) => ({ companyName }));

const hvacSpecificationsActions = union({
  initializeShops,
  createShop,
  shopSelectedSuccess,
  shopsError, // TODO - improve behavior (e.g. we may want to handle errors differently for get/create)
});

export type HvacSpecificationsActionsUnion = typeof hvacSpecificationsActions;

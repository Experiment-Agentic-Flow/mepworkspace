import { createAction, union } from '@ngrx/store';
import { Shop } from '@hcworkspace/shared/hvac/specifications/model'; //TODO -remove when not used

export const shopsError = createAction('[HvacSpecifications] Shops Error', (payload: { message: string; error: any }) => ({ payload }));
export const shopSelectedSuccess = createAction('[HvacSpecifications] Accepted Terms Success', (selectedShopId: string, shops: Shop[]) => ({ selectedShopId, shops }));
export const initializeShops = createAction('[HvacSpecifications] Initialize Shops', (companyName: string) => ({ companyName }));

const hvacSpecificationsActions = union({
  shopsError,
  shopSelectedSuccess,
  initializeShops
});

export type HvacSpecificationsActionsUnion = typeof hvacSpecificationsActions;

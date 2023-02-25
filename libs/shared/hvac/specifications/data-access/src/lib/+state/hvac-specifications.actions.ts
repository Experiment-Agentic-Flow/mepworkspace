import { createAction, props, union } from '@ngrx/store';
import { Metal, Shop } from '@hcworkspace/shared/hvac/specifications/model'; //TODO -remove when not used

export const shopsError = createAction('[HvacSpecifications] Shops Error', (payload: { message: string; error: any }) => ({ payload }));
export const shopSelectedSuccess = createAction('[HvacSpecifications] Accepted Terms Success', (selectedShopId: string, shops: Shop[]) => ({ selectedShopId, shops }));
export const initializeShops = createAction('[HvacSpecifications] Initialize Shops', (companyName: string) => ({ companyName }));
export const loadMetals = createAction('[HvacSpecifications] Load Metals', props<{ shopId: string }>())
export const loadMetalsSuccess = createAction('[HvacSpecifications] Load Metals Success', props<{ metals: Metal[] }>())
export const loadMetalsFailure = createAction('[HvacSpecifications] Load Metals Failure')

const hvacSpecificationsActions = union({
  shopsError,
  shopSelectedSuccess,
  initializeShops,
  loadMetals,
  loadMetalsSuccess,
  loadMetalsFailure,
});

export type HvacSpecificationsActionsUnion = typeof hvacSpecificationsActions;

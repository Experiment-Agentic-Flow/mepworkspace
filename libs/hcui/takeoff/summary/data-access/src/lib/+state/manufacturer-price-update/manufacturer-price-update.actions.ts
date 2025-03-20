import { createAction, props } from '@ngrx/store';

export const retrievingEstimateLineItems = createAction('[ManufacturerPriceUpdate] Retrieving Estimate Line Items');

export const applyingPrices = createAction('[ManufacturerPriceUpdate] Checking Prices');

export const checkingPrices = createAction('[ManufacturerPriceUpdate] Applying Prices');

export const createManufacturerPriceUpdateConnection = createAction(
  '[ManufacturerPriceUpdate] Create Manufacturer Price Update Connection',
  props<{ manufacturerPriceUpdateId: string }>()
);

export const disconnectManufacturerPriceUpdate = createAction(
  '[ManufacturerPriceUpdate] Disconnect Manufacturer Price Update',
  props<{ manufacturerPriceUpdateId: string }>()
);

export const manufacturerPricingUpdate = createAction(
  '[ManufacturerPriceUpdate] Manufacturer Pricing Update',
  props<{ groupId: string; estimateId: string; acceptMockPriceUpdates: boolean }>()
);

export const applyManufacturerPriceUpdates = createAction(
  '[ManufacturerPriceUpdate] Apply Manufacturer Prices Updates',
  props<{ groupId: string; estimateId: string; requestId: string }>()
);

export const manufacturerPricingUpdateConnected = createAction(
  '[ManufacturerPriceUpdate] Manufacturer Pricing Update Connected'
);

export const manufacturerPricingUpdateDisconnected = createAction(
  '[ManufacturerPriceUpdate] Manufacturer Pricing Update Disconnected'
);

export const pricingUpdateCompleted = createAction('[ManufacturerPriceUpdate] Pricing Update Completed');

export const pricingUpdateFailed = createAction('[ManufacturerPriceUpdate] Pricing Update Failed');

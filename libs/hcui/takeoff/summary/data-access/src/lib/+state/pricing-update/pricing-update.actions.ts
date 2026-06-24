import { createAction, props } from '@ngrx/store';

export const applyingPrices = createAction('[Pricing Update] Applying Prices', props<{ pricingSource: string }>());

export const checkingPrices = createAction('[Pricing Update] Checking Prices', props<{ pricingSource: string }>());

export const createPricingUpdateConnection = createAction(
  '[Pricing Update] Create Pricing Update Connection',
  props<{ pricingUpdateId: string }>()
);

export const disconnectPricingUpdate = createAction(
  '[Pricing Update] Disconnect Pricing Update',
  props<{ pricingUpdateId: string }>()
);

export const applyPricingUpdates = createAction(
  '[Pricing Update] Apply Pricing Updates',
  props<{ pricingUpdateId: string; estimateId: string, overwriteEstimatePrices: boolean }>()
);

export const pricingUpdateConnected = createAction(
  '[Pricing Update] Pricing Update Connected'
);

export const pricingUpdateDisconnected = createAction(
  '[Pricing Update] Pricing Update Disconnected'
);

export const pricingUpdateCompleted = createAction('[Pricing Update] Pricing Update Completed');

export const pricingUpdateFailed = createAction('[Pricing Update] Pricing Update Failed');

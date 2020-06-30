import { createAction, props } from '@ngrx/store';
import { LuckinsItemPriceUpdate } from '@hcworkspace/shared/content-providers/luckins/data-access';

export const luckinsLoadError = createAction('[Luckins] Luckins Load Error', props<{ payload: any }>());

export const checkForPriceUpdates = createAction('[Luckins] Check For Price Updates');

export const priceUpdatesLoaded = createAction(
  '[Luckins] Price Updates Loaded',
  props<{ payload: LuckinsItemPriceUpdate[] }>()
);

export const cancelCheckForPriceUpdates = createAction('[Luckins] Cancel Check For Price Updates');

export const applyPriceUpdate = createAction('[Luckins] Apply Price Update');

export const applyPriceUpdateSuccess = createAction('[Luckins] Apply Price Update Success');

export const applyPriceUpdateFailed = createAction('[Luckins] Apply Price Update Error');

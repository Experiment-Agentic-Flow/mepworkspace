import { ConfigResponse, EmbedToken } from '@hcworkspace/hcui/shared/reports/model';
import { createAction, props } from '@ngrx/store';

export const getQuotationEmbedConfig = createAction('[Reports] Get Quotation Embed Config');

export const getQuotationEmbedConfigSuccess = createAction(
  '[Reports] Get Quotation Embed Config Success',
  props<{ configResponse: ConfigResponse }>()
);

export const getQuotationEmbedConfigFailure = createAction(
  '[Reports] Get Quotation Embed Config Failure',
  props<{ error: any }>()
);

export const refreshTokenSuccess = createAction('[Reports] Refresh Token Success', props<{ embedToken: EmbedToken }>());

export const refreshTokenFailure = createAction('[Reports] Refresh Token Failure', props<{ error: any }>());

export const ReportsActions = {
  getQuotationEmbedConfig,
  getQuotationEmbedConfigSuccess,
  getQuotationEmbedConfigFailure,
  refreshTokenSuccess,
  refreshTokenFailure,
};

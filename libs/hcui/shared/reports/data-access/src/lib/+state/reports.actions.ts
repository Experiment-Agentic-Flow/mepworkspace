import { ReportConfiguration, EmbedToken } from '@hcworkspace/hcui/shared/reports/model';
import { createAction, props } from '@ngrx/store';

export const getQuotationEmbedConfig = createAction('[Reports] Get Quotation Embed Config');

export const getQuotationEmbedConfigSuccess = createAction(
  '[Reports] Get Quotation Embed Config Success',
  props<{ reportConfiguration: ReportConfiguration }>()
);

export const getQuotationEmbedConfigFailure = createAction(
  '[Reports] Get Quotation Embed Config Failure',
  props<{ error: any }>()
);

export const createQuotationReport = createAction(
  '[Reports] Create Quotation Report',
  props<{ estimateId: string; userEstimateId: string; estimateName: string, projectTotal: number, currency: string }>()
);

export const createQuotationReportSuccess = createAction(
  '[Reports] Create Quotation Report Success',
  props<{ quotationId: string; }>()
);

export const createQuotationReportFailure = createAction(
  '[Reports] Create Quotation Report Failure',
  props<{ error: any }>()
);

export const refreshTokenSuccess = createAction('[Reports] Refresh Token Success', props<{ embedToken: EmbedToken }>());

export const refreshTokenFailure = createAction('[Reports] Refresh Token Failure', props<{ error: any }>());

export const resetReportConfiguration = createAction('[Reports] Reset Report Configuration');

export const setCloseoutFinalPrice = createAction('[Reports] Set Closeout Final Price', props<{ closeoutFinalPrice: number }>());

// Action Types
export type RefreshTokenSuccessAction = ReturnType<typeof refreshTokenSuccess>;
export type RefreshTokenFailureAction = ReturnType<typeof refreshTokenFailure>;

export const ReportsActions = {
  getQuotationEmbedConfig,
  getQuotationEmbedConfigSuccess,
  getQuotationEmbedConfigFailure,
  createQuotationReport,
  createQuotationReportSuccess,
  createQuotationReportFailure,
  refreshTokenSuccess,
  refreshTokenFailure,
  resetReportConfiguration,
  setCloseoutFinalPrice
};

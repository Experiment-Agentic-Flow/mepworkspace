import { ConfigResponse } from '@hcworkspace/hcui/shared/reports/model';
import { createAction, props } from '@ngrx/store';

export const getQuotationEmbedConfig = createAction('[Reports] Get Quotation Embed Config');

export const getQuotationEmbedConfigSuccess = createAction(
  '[Reports] Get Quotation Embed Config Success',
  (payload: { configResponse: ConfigResponse }) => payload
);

export const getQuotationEmbedConfigFailure = createAction(
  '[Reports] Get Quotation Embed Config Failure',
  props<{ error: any }>()
);

export const createQuotationReport = createAction(
  '[Reports] Create Quotation Report',
  props<{ estimateId: string; userEstimateId: string; estimateName: string }>()
);

export const createQuotationReportSuccess = createAction(
  '[Reports] Create Quotation Report Success',
  (payload: { quotationId: string }) => payload
);

export const createQuotationReportFailure = createAction(
  '[Reports] Create Quotation Report Failure',
  props<{ error: any }>()
);

export const ReportsActions = {
  getQuotationEmbedConfig,
  getQuotationEmbedConfigSuccess,
  getQuotationEmbedConfigFailure,
  createQuotationReport,
  createQuotationReportSuccess,
  createQuotationReportFailure,
};

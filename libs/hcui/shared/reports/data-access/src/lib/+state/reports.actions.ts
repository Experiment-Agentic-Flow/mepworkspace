import { ConfigResponse } from '@hcworkspace/hcui/shared/reports/model';
import { createAction, props } from '@ngrx/store';

export const createQuotationReport = createAction('[Reports] Create Quotation Report', props<{ estimateId: string }>());

export const createQuotationReportSuccess = createAction(
  '[Reports] Create Quotation Report Success',
  (payload: { configResponse: ConfigResponse }) => payload
);

export const createQuotationReportFailure = createAction(
  '[Reports] Create Quotation Report Failure',
  props<{ error: any }>()
);

export const ReportsActions = {
  createQuotationReport,
  createQuotationReportSuccess,
  createQuotationReportFailure,
};

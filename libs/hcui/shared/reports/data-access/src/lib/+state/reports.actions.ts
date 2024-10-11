import { ConfigResponse } from '@hcworkspace/hcui/shared/reports/model';
import { createAction, props } from '@ngrx/store';

export const createReport = createAction('[Reports] Create report', props<{ estimateId: string }>());

export const createReportSuccess = createAction(
  '[Reports] Get Quotation Embed Config Success',
  (payload: { configResponse: ConfigResponse }) => payload
);

export const createReportFailure = createAction(
  '[Reports] Get Quotation Embed Config Failure',
  props<{ error: any }>()
);

export const ReportsActions = {
  createReport,
  createReportSuccess,
  createReportFailure,
};

import { createAction, props } from '@ngrx/store';
import { Vendorweb3dFittingIssuesState } from './fitting-issues.reducer';
import { ReportFittingIssues } from '@hcworkspace/vendorweb3d/shared/model';

export const fittingIssuesEffectsInit = createAction('[Fitting Issues] Init');

export const updateFittingIssuesState = createAction(
  '[Fitting Issues] Update State',
  props<{ restoredState: Vendorweb3dFittingIssuesState }>()
);
export const resetState = createAction('[Fitting Issues] Reset Fitting Issues State');

export const reportFittingIssueProductInfo = createAction(
  '[Fitting Issues] Report Fitting Issue Product Info',
  props<{ productId: number; fileType: string; fileName: string; applicationVersion: number }>()
);

export const reportFittingIssue = createAction(
  '[Fitting Issues] Report Fitting Issue',
  props<{ formData: FormData }>()
);
export const reportFittingIssueSuccess = createAction('[Fitting Issues] Report Fitting Issue Success');
export const reportFittingIssueFailure = createAction(
  '[Fitting Issues] Report Fitting Issue Failure',
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  props<{ errorMessage: any }>()
);

export const loadReportIssues = createAction('[Fitting Issues] Load Report Issues');
export const loadReportIssuesSuccess = createAction(
  '[Fitting Issues] Load Report Issues Success',
  props<{ reportIssues: ReportFittingIssues[] }>()
);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const loadReportIssuesFailure = createAction(
  '[Fitting Issues] Load Report Issues Failure',
  props<{ errorMessage: any }>()
);

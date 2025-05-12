import { createFeatureSelector, createSelector } from '@ngrx/store';
import { FITTING_ISSUES_FEATURE_KEY, Vendorweb3dFittingIssuesState } from './fitting-issues.reducer';

// Lookup the 'Fitting Issues' feature state managed by NgRx
export const getFittingIssuesState = createFeatureSelector<Vendorweb3dFittingIssuesState>(FITTING_ISSUES_FEATURE_KEY);


const getReportIssues = createSelector(getFittingIssuesState, (state) => state.reportIssues);
const getReportFittingIssueProductInfo = createSelector(
  getFittingIssuesState,
  (state) => state.reportFittingIssueProductInfo
);

export const getReportIssuesLoading = createSelector(
  getFittingIssuesState,
  (state) => state.reportIssues.loading
);

export const getIsReportIssueSuccess = createSelector(
  getFittingIssuesState,
  (state) => state.reportFittingIssue.success
);

export const fittingIssuesQuery = {
  getReportIssues,
  getReportFittingIssueProductInfo,
  getIsReportIssueSuccess,
  getReportIssuesLoading
};

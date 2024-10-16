import { createFeatureSelector, createSelector } from '@ngrx/store';
import { REPORTS_FEATURE_KEY, ReportsState } from './reports.reducer';

const getReportsState = createFeatureSelector<ReportsState>(REPORTS_FEATURE_KEY);

const getConfigResponse = createSelector(getReportsState, (state) => state.configResponse);
const getQuotationId = createSelector(getReportsState, (state) => state.quotationId);

const getReportId = createSelector(getConfigResponse, (configResponse) => configResponse?.id);

export const reportsQuery = {getConfigResponse, getQuotationId, getReportId};

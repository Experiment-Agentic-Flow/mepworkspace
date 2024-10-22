import { createFeatureSelector, createSelector } from '@ngrx/store';
import { REPORTS_FEATURE_KEY, ReportsState } from './reports.reducer';

const getReportsState = createFeatureSelector<ReportsState>(REPORTS_FEATURE_KEY);

const getReportConfiguration = createSelector(getReportsState, (state) => state.reportConfiguration);
const getQuotationId = createSelector(getReportsState, (state) => state.quotationId);
const getReportId = createSelector(getReportConfiguration, (configResponse) => configResponse?.id);
const getEmbedToken = createSelector(getReportConfiguration, (configResponse) => configResponse?.embedToken);

export const reportsQuery = { getReportConfiguration, getQuotationId, getReportId, getEmbedToken };

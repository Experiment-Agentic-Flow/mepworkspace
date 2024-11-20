import { createFeatureSelector, createSelector } from '@ngrx/store';
import { REPORTS_FEATURE_KEY, ReportsState } from './reports.reducer';

const getReportsState = createFeatureSelector<ReportsState>(REPORTS_FEATURE_KEY);

const getReportConfiguration = createSelector(getReportsState, (state) => state.reportConfiguration);
const getQuotationId = createSelector(getReportsState, (state) => state.quotationId);
const getReportId = createSelector(getReportConfiguration, (reportConfiguration) => reportConfiguration?.id);
const getEmbedToken = createSelector(getReportConfiguration, (reportConfiguration) => reportConfiguration?.embedToken);
const getCloseoutFinalPrice = createSelector(getReportsState, (state) => state.closeoutFinalPrice);

export const reportsQuery = { getReportConfiguration, getQuotationId, getReportId, getEmbedToken, getCloseoutFinalPrice };

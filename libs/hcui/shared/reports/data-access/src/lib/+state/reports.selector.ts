import { createFeatureSelector, createSelector } from '@ngrx/store';
import { REPORTS_FEATURE_KEY, ReportsState } from './reports.reducer';

const getReportsState = createFeatureSelector<ReportsState>(REPORTS_FEATURE_KEY);

const getConfigResponse = createSelector(getReportsState, (state) => state.configResponse);

const getQuotationId = createSelector(getReportsState, (state) => state.quotationId);

export const reportsQuery = {getConfigResponse, getQuotationId};

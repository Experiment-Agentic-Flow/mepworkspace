import { createFeatureSelector, createSelector } from "@ngrx/store";
import { ADMIN_ASSIST_FEATURE_KEY, AdminAssistState } from "./admin-assist.reducer";

const getAdminAssistState = createFeatureSelector<AdminAssistState>(ADMIN_ASSIST_FEATURE_KEY);
const getCompanyDetail = createSelector(getAdminAssistState, (state: AdminAssistState) => state.companyDetail);
const getDistributorSummary = createSelector(getAdminAssistState, (state: AdminAssistState) => state.distributorSummary);
const getCompanySearchRequest = createSelector(getAdminAssistState, (state: AdminAssistState) => state.companySearchRequest);
const getCompanySearchResults = createSelector(getAdminAssistState, (state: AdminAssistState) => state.companySearchResults);

export const adminAssistQuery = {
  getCompanyDetail, 
  getDistributorSummary,
  getCompanySearchRequest,
  getCompanySearchResults
};
import { createFeatureSelector, createSelector } from "@ngrx/store";
import { AdminAssistState } from "./admin-assist.reducer";
import { AdminAssistPortalConstants } from "../../../settings/admin-assist-portal-constants";

const getAdminAssistState = createFeatureSelector<AdminAssistState>(AdminAssistPortalConstants.ADMIN_ASSIST_FEATURE_KEY);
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
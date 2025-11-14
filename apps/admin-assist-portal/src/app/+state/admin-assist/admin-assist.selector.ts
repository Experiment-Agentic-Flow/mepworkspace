import { createFeatureSelector, createSelector } from "@ngrx/store";
import { ADMIN_ASSIST_FEATURE_KEY, AdminAssistState } from "./admin-assist.reducer";

const getAdminAssistState = createFeatureSelector<AdminAssistState>(ADMIN_ASSIST_FEATURE_KEY);
const getDistributorsSummary = createSelector(getAdminAssistState, (state: AdminAssistState) => state.distributorsSummary);

export const adminAssistQuery = { 
    getDistributorsSummary
};
import { createFeatureSelector, createSelector } from "@ngrx/store";
import { SharedState } from "./shared.reducer";
import { AdminAssistPortalConstants } from "@hcworkspace/admin-assist-portal/settings/admin-assist-portal-constants";

const getSharedState = createFeatureSelector<SharedState>(AdminAssistPortalConstants.SHARED_FEATURE_KEY);
const getShowModal = createSelector(getSharedState, (state: SharedState) => state.showModal);

export const sharedQuery = {
  getShowModal
};
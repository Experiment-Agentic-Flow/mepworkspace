import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SharedState } from './shared.reducer';
import { AdminAssistPortalConstants } from '@hcworkspace/admin-assist-portal/settings/admin-assist-portal-constants';

const getSharedState = createFeatureSelector<SharedState>(AdminAssistPortalConstants.SHARED_FEATURE_KEY);
const getInfoModal = createSelector(getSharedState, (state: SharedState) => state.infoModal);

export const sharedQuery = {
  getInfoModal,
};

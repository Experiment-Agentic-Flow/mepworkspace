import { createFeatureSelector, createSelector } from '@ngrx/store';
import { LoginOrchestrationState } from './login-orchestration.reducer';
import { AdminAssistPortalConstants } from '../../../settings/admin-assist-portal-constants';

const getLoginOrchestrationState = createFeatureSelector<LoginOrchestrationState>(
  AdminAssistPortalConstants.LOGIN_ORCHESTRATION_FEATURE_KEY
);

const getUserProfile = createSelector(
  getLoginOrchestrationState,
  (state: LoginOrchestrationState) => state.userProfile
);

export const loginOrchestrationQuery = {
  getUserProfile,
};

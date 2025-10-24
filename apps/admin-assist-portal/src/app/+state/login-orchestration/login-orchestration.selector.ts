import { createFeatureSelector, createSelector } from "@ngrx/store";
import { LOGIN_ORCHESTRATION_FEATURE_KEY, LoginOrchestrationState } from "./login-orchestration.reducer";

const getLoginOrchestrationState = createFeatureSelector<LoginOrchestrationState>(LOGIN_ORCHESTRATION_FEATURE_KEY);

const getUserProfile = createSelector(getLoginOrchestrationState, (state: LoginOrchestrationState) => state.userProfile);

export const loginOrchestrationQuery = { 
    getUserProfile
};
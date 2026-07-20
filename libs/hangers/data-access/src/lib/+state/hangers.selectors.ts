/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { createFeatureSelector, createSelector } from '@ngrx/store';
import { HANGERS_FEATURE_KEY, HangersState } from './hangers.reducer';

// Lookup the 'hangers' feature state managed by NgRx
export const getHangersState = createFeatureSelector<HangersState>(HANGERS_FEATURE_KEY);

// Create selectors
export const getAccessToken = createSelector(getHangersState, (state: HangersState) => state.accessToken);

export const getSessionId = createSelector(getHangersState, (state: HangersState) => state.sessionId);

export const getDistributionKey = createSelector(getHangersState, (state: HangersState) => state.distributionKey);

export const getPrepareStatus = createSelector(getHangersState, (state: HangersState) => state.prepareStatus);

export const getProgressStatus = createSelector(getHangersState, (state: HangersState) => state.progressStatus);

export const getIssues = createSelector(getHangersState, (state: HangersState) => state.issues);

export const getPlatformURL = createSelector(getHangersState, (state: HangersState) => state.platformURL);

export const getHangersOptions = createSelector(getHangersState, (state: HangersState) => state.hangersOptions);

export const getHangersOptionsLoaded = createSelector(
  getHangersState,
  (state: HangersState) => state.hangersOptionsLoaded
);

export const getDistributionPreferences = createSelector(
  getHangersState,
  (state: HangersState) => state.distributionPreferences
);

export const getTablePreferences = createSelector(getHangersState, (state: HangersState) => state.table);

export const getTables = createSelector(getHangersState, (state: HangersState) => state.tables);

export const getValidSelection = createSelector(getHangersState, (state: HangersState) => state.validSelection);

export const getSpinnerLabel = createSelector(getHangersState, (state: HangersState) => state.spinnerLabel);

export const getSpinnerVisible = createSelector(getHangersState, (state: HangersState) => state.spinnerVisible);

export const getWarningVisible = createSelector(getHangersState, (state: HangersState) => state.warningVisible);

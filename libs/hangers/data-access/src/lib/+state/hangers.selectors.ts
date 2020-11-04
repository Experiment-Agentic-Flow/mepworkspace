import { createFeatureSelector, createSelector } from '@ngrx/store';
import { HANGERS_FEATURE_KEY, HangersState } from './hangers.reducer';

// Lookup the 'Hangers' feature state managed by NgRx
export const getHangersState = createFeatureSelector<HangersState>(HANGERS_FEATURE_KEY);

// Create selectors
const getAccessToken = createSelector(
  getHangersState,
  (state: HangersState) => state.accessToken);

const getSessionId = createSelector(
  getHangersState,
  (state: HangersState) => state.sessionId);

const getCalculationKey = createSelector(
  getHangersState,
  (state: HangersState) => state.calculationKey);

const getPrepareStatus = createSelector(
  getHangersState,
  (state: HangersState) => state.prepareStatus);

const getProgressStatus = createSelector(
  getHangersState,
  (state: HangersState) => state.progressStatus);

const getIssues = createSelector(
  getHangersState,
  (state: HangersState) => state.issues);

const getPlatformURL = createSelector(
  getHangersState,
  (state: HangersState) => state.platformURL);

const getHangersOptions = createSelector(
  getHangersState,
  (state: HangersState) => state.hangersOptions);

const getHangersOptionsLoaded = createSelector(
  getHangersState,
  (state: HangersState) => state.hangersOptionsLoaded);
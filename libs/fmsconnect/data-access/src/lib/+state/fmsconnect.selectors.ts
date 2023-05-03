import { createFeatureSelector, createSelector } from '@ngrx/store';
import { FMSCONNECT_FEATURE_KEY, FmsconnectState } from './fmsconnect.reducer';

// Lookup the 'Fmsconnect' feature state managed by NgRx
export const selectFmsconnectState = createFeatureSelector<FmsconnectState>(FMSCONNECT_FEATURE_KEY);

const getExplorerConfig = createSelector(selectFmsconnectState, (state: FmsconnectState)=> state.explorerConfig);
const getTokenConfig = createSelector(selectFmsconnectState, (state: FmsconnectState)=> state.tokenConfig);

export const fmsconnectQuery = {
  getExplorerConfig,
  getTokenConfig,
};
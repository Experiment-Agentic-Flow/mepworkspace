import { createFeatureSelector, createSelector } from '@ngrx/store';
import { initialState as mcaaInitialState, McaaState, MCAA_FEATURE_KEY } from './mcaa.reducer';

const getfeatureState = createFeatureSelector<McaaState>(MCAA_FEATURE_KEY);

const getMcaaAuthDetails = createSelector(
    getfeatureState,
    (state: McaaState) => (state.mcaaAuthDetails ? state.mcaaAuthDetails : mcaaInitialState.mcaaAuthDetails)
);

export const mcaaQuery = {
    getMcaaAuthDetails
};

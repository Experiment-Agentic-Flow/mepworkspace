import { createFeatureSelector, createSelector } from "@ngrx/store";
import { AutomaticFittingsState } from "./automatic-fittings.reducer";

export const getAutomaticFittingsState = createFeatureSelector<AutomaticFittingsState>('automaticFittings');

export const getNodeSolverResults = createSelector(
    getAutomaticFittingsState,
    (state: AutomaticFittingsState) => state.nodeSolverResults
);

export const automaticFittingsQuery = {
    getNodeSolverResults,
};
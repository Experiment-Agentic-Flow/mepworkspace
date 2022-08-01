import { createFeatureSelector, createSelector } from "@ngrx/store";
import { AutomaticFittingsState } from "./automatic-fittings.reducer";

export const getAutomaticFittingsState = createFeatureSelector<AutomaticFittingsState>('automaticFittings');

export const getNodeSolverNodes = createSelector(
    getAutomaticFittingsState,
    (state: AutomaticFittingsState) => state.nodeResponse
);

export const automaticFittingsQuery = {
    getNodeSolverNodes,
};
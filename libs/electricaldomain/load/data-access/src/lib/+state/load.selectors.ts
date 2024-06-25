import { createFeatureSelector, createSelector } from '@ngrx/store';
import { LOAD_FEATURE_KEY, LoadState, loadAdapter } from './load.reducer';

// Lookup the 'Load' feature state managed by NgRx
export const getLoadState = createFeatureSelector<LoadState>(LOAD_FEATURE_KEY);

export const fetchedProjectId = createSelector(getLoadState, (state: LoadState) => state.projectId);
export const fetchedLoadId = createSelector(getLoadState, (state: LoadState) => state.loadId);
export const isLoaded = createSelector(getLoadState, (state: LoadState) => state.loaded);
export const fetchedLoad = createSelector(getLoadState, (state: LoadState) => state.loadEntity?.currentState);
export const fetchedRegulation = createSelector(getLoadState, (state: LoadState) => state.loadEntity?.options?.regulation);
export const fetchedLoadTypeOptions = createSelector(getLoadState, (state: LoadState) => state.loadEntity?.options?.loadType);
export const fetchedLoadingSettingsOptions = createSelector(getLoadState, (state: LoadState) => state.loadEntity?.options?.loading);
export const fetchedPhaseOptions = createSelector(getLoadState, (state: LoadState) => state.loadEntity?.options?.phase);
export const is30mARcdRequired = createSelector(getLoadState, (state: LoadState) => state.calculatedValues?.is30mARcdRequired);
export const isAfddRequired = createSelector(getLoadState, (state: LoadState) => state.calculatedValues?.isAfddRequired);
export const earthFaultDisconnectionTimeOptions = createSelector(getLoadState, (state: LoadState) => state.loadEntity?.options?.disconnection);
export const diversityOptions  = createSelector(getLoadState, (state: LoadState) => state.loadEntity?.options?.diversity);
export const cableSizingOptions  = createSelector(getLoadState, (state: LoadState) => state.loadEntity?.options?.cableSizing);
export const voltageDropOptions  = createSelector(getLoadState, (state: LoadState) => state.loadEntity?.options?.voltageDrop);
export const phase = createSelector(getLoadState, (state: LoadState) => state.loadEntity?.currentState?.phase);
export const voltageDrop  = createSelector(getLoadState, (state: LoadState) => state.loadEntity?.currentState?.voltageDrop);
export const truePowerOptions = createSelector(getLoadState, (state: LoadState) => state.loadEntity?.options?.truePowerOptions);
export const supplySecondaryV1Actual = createSelector(getLoadState, (state: LoadState) => state.loadEntity?.options?.voltageDrop?.supplySecondaryV1Actual);
export const voltageDropLimitPercentage = createSelector(getLoadState, (state: LoadState) => state.loadEntity?.currentState?.voltageDrop?.limitPercentage);
export const connectionType = createSelector(getLoadState, (state: LoadState) => state.loadEntity?.currentState?.connectionType);
export const connectionTypeOpts = createSelector(getLoadState, (state: LoadState) => state.loadEntity?.options?.connectionType);
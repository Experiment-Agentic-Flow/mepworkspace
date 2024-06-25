import { createFeatureSelector, createSelector } from '@ngrx/store';
import { DISTRIBUTIONBOARD_FEATURE_KEY,  DistributionBoardState } from './distributionboard.reducer';
import { DistributionBoardOptions, Diversity } from './distributionboard.models';
import { getDbOptions } from './distributionboard.actions';

// Lookup the 'Distributionboard' feature state managed by NgRx
export const getDbState = createFeatureSelector<DistributionBoardState>(DISTRIBUTIONBOARD_FEATURE_KEY);

export const projectId = createSelector(getDbState, (state: DistributionBoardState) => state.projectId);
export const dbId = createSelector(getDbState, (state: DistributionBoardState) => state.dbId);
export const distributionBoard = createSelector(getDbState, (state: DistributionBoardState) => state.distributionBoardEntity?.currentState);
export const isLoaded = createSelector(getDbState, (state: DistributionBoardState) => state.loaded);
export const phase = createSelector(getDbState, (state: DistributionBoardState) => state.distributionBoardEntity?.currentState?.phase);
export const phaseOptions = createSelector(getDbState, (state: DistributionBoardState) => state.distributionBoardEntity?.options?.phase);
export const noOfWays = createSelector(getDbState, (state: DistributionBoardState) => state.distributionBoardEntity?.currentState?.noOfWays);
export const noOfWaysOptions = createSelector(getDbState, (state: DistributionBoardState) => state.distributionBoardEntity?.options?.noOfWays);
export const diversity = createSelector(getDbState, (state: DistributionBoardState) => state.distributionBoardEntity?.currentState?.diversity);
export const diversityOptions = createSelector(getDbState, (state: DistributionBoardState) => state.distributionBoardEntity?.options?.diversity);

export const isApplyEnabled = createSelector(getDbState, (state: DistributionBoardState) => state.isApplyEnabled);
export const isApplying = createSelector(getDbState, (state: DistributionBoardState) => state.isApplying);

export const circuits = createSelector(getDbState, (state: DistributionBoardState) => state.distributionBoardEntity?.options?.circuits);
export const connectionType = createSelector(getDbState, (state: DistributionBoardState) => state.distributionBoardEntity?.currentState?.connectionType);
export const connectionTypeOpts = createSelector(getDbState, (state: DistributionBoardState) => state.distributionBoardEntity?.options?.connectionType);
import { createFeatureSelector, createSelector } from '@ngrx/store';

import * as CommonConstants from 'libs/electricaldomain/common/data-access/src/lib/common.constants';
import { DISTRIBUTIONBOARD_FEATURE_KEY,  DistributionBoardState } from './distributionboard.reducer';
import { Dictionary } from 'libs/electricaldomain/common/data-access/src/lib/common.models';

// Lookup the 'Distributionboard' feature state managed by NgRx
export const getDbState = createFeatureSelector<DistributionBoardState>(DISTRIBUTIONBOARD_FEATURE_KEY);

export const projectId = createSelector(getDbState, (state: DistributionBoardState) => state.projectId);
export const dbId = createSelector(getDbState, (state: DistributionBoardState) => state.dbId);
export const distributionBoard = createSelector(getDbState, (state: DistributionBoardState) => state.distributionBoardEntity?.currentState);
export const isLoaded = createSelector(getDbState, (state: DistributionBoardState) => state.loaded);
export const noOfWays = createSelector(getDbState, (state: DistributionBoardState) => state.distributionBoardEntity?.currentState?.noOfWays);
export const noOfWaysOptions = createSelector(getDbState, (state: DistributionBoardState) => state.distributionBoardEntity?.options?.noOfWays);
export const diversity = createSelector(getDbState, (state: DistributionBoardState) => state.distributionBoardEntity?.currentState?.diversity);
export const diversityOptions = createSelector(getDbState, (state: DistributionBoardState) => state.distributionBoardEntity?.options?.diversity);

export const isApplying = createSelector(getDbState, (state: DistributionBoardState) => state.isApplying);

export const circuits = createSelector(getDbState, (state: DistributionBoardState) => state.distributionBoardEntity?.options?.circuits);
export const connectionType = createSelector(getDbState, (state: DistributionBoardState) => state.distributionBoardEntity?.currentState?.connectionType);
export const connectionTypeOpts = createSelector(getDbState, (state: DistributionBoardState) => state.distributionBoardEntity?.options?.connectionType);

export const selectError = createSelector(
    getDbState,
    (state: DistributionBoardState) => state.error ?? null
);

export const selectValidationErrors = createSelector(
    getDbState,
    (state: DistributionBoardState) => state.validationErrors
);

export const selectDetailsValidationErrors = createSelector(
    selectValidationErrors,
    (validationErrors: Dictionary<string, Dictionary<string, boolean>>) => validationErrors[CommonConstants.Details] ?? {}
);
export const selectHasDetailsValidationErrors = createSelector(
    isLoaded,
    selectDetailsValidationErrors,
    (isLoaded: boolean, validationErrors: Dictionary<string, boolean>) => isLoaded && (Object.keys(validationErrors).length !== 0)
);

export const selectBoardLoadingMethodValidationErrors = createSelector(
    selectValidationErrors,
    (validationErrors: Dictionary<string, Dictionary<string, boolean>>) => validationErrors[CommonConstants.BoardLoadingMethod] ?? {}
);
export const selectHasBoardLoadingMethodValidationErrors = createSelector(
    isLoaded,
    selectBoardLoadingMethodValidationErrors,
    (isLoaded: boolean, validationErrors: Dictionary<string, boolean>) => isLoaded && (Object.keys(validationErrors).length !== 0)
);

export const selectIsInputEnabled = createSelector(
    isLoaded,
    isApplying,
    selectError,
    (isLoaded, isApplying, error) => isLoaded && !isApplying && (error === null)
);

export const isApplyEnabled = createSelector(
    selectIsInputEnabled,
    selectValidationErrors,
    (isInputEnabled, validationErrors) =>
        isInputEnabled && 
        Object.values(validationErrors).every(subDictionary => Object.keys(subDictionary).length === 0)
);

import { createFeatureSelector, createSelector } from '@ngrx/store';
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

export const DetailsValidationErrorsKey = 'Details';

export const selectDetailsValidationErrors = createSelector(
    selectValidationErrors,
    (validationErrors: Dictionary<string, Dictionary<string, boolean>>) => validationErrors[DetailsValidationErrorsKey] ?? {}
);
export const selectHasDetailsValidationErrors = createSelector(
    isLoaded,
    selectDetailsValidationErrors,
    (isLoaded: boolean, validationErrors: Dictionary<string, boolean>) => isLoaded && (Object.keys(validationErrors).length !== 0)
);

export const BoardLoadingMethodValidationErrorsKey = 'BoardLoadingMethod';

export const selectBoardLoadingMethodValidationErrors = createSelector(
    selectValidationErrors,
    (validationErrors: Dictionary<string, Dictionary<string, boolean>>) => validationErrors[BoardLoadingMethodValidationErrorsKey] ?? {}
);
export const selectHasBoardLoadingMethodValidationErrors = createSelector(
    isLoaded,
    selectBoardLoadingMethodValidationErrors,
    (isLoaded: boolean, validationErrors: Dictionary<string, boolean>) => isLoaded && (Object.keys(validationErrors).length !== 0)
);

export const isApplyEnabled = createSelector(
    isLoaded,
    isApplying,
    selectError,
    selectValidationErrors,
    (isLoaded, isApplying, error, validationErrors) =>
        isLoaded && !isApplying && (error === null) && 
        Object.values(validationErrors).every(subDictionary => Object.keys(subDictionary).length === 0)
);

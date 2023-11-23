import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SPLIT_PRIMARY_DRAWING_FEATURE_KEY, PrimaryDrawingState } from './split-primary-drawing.reducer';

const getPrimaryDrawingState = createFeatureSelector<PrimaryDrawingState>(SPLIT_PRIMARY_DRAWING_FEATURE_KEY);

const getIsPrimaryDrawingDetached = createSelector(getPrimaryDrawingState, (state) => state.isPrimaryDrawingDetached);

const getIsLinkingInProgress = createSelector(getPrimaryDrawingState, (state) => state.isLinkingInProgress);

export const primaryDrawingQuery = { getIsPrimaryDrawingDetached, getIsLinkingInProgress };

import {createFeatureSelector, createSelector} from '@ngrx/store';
import {SCALES_FEATURE_KEY, ScalesState} from './scales.reducer';

const getScalesState = createFeatureSelector<ScalesState>(SCALES_FEATURE_KEY);
const getScales = createSelector(getScalesState,(state: ScalesState) => state.scales);
const isScalesLoading = createSelector(getScalesState,(state: ScalesState) => state.scalesLoaded);

export const scalesQuery = {
    getScales,
    isScalesLoading
};

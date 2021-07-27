import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SCALES_FEATURE_KEY, ScalesState, ScalesPartialState } from './scales.reducer';

const getScalesState = createFeatureSelector<ScalesPartialState, ScalesState>(SCALES_FEATURE_KEY);
const getScales = createSelector(getScalesState, (state: ScalesState) => state.scales);
const isScalesLoaded = createSelector(getScalesState, (state: ScalesState) => state.scalesLoaded);

const createdScale = createSelector(getScalesState,(state: ScalesState) => state.createSuccess);
const createdScaleError = createSelector(getScalesState,(state: ScalesState) => state.createError);


export const scalesQuery = {
    getScales,
    isScalesLoaded,
    createdScale,
    createdScaleError
};


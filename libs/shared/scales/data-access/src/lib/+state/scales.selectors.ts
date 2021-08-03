import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SCALES_FEATURE_KEY, ScalesState, ScalesPartialState } from './scales.reducer';

const getScalesState = createFeatureSelector<ScalesPartialState, ScalesState>(SCALES_FEATURE_KEY);
const getScales = createSelector(getScalesState, (state: ScalesState) => state.scales);
const isScalesLoaded = createSelector(getScalesState, (state: ScalesState) => state.scalesLoaded);
const isSavingScale = createSelector(getScalesState, (state: ScalesState) => state.isSavingScale);
const isPopupVisible = createSelector(getScalesState, (state) => state.popupVisible);
const disableDeleteScale = createSelector(getScalesState, (state) => state.selectedScale === null);
const selectedScale = createSelector(getScalesState, (state) => state.selectedScale);
const createdScale = createSelector(getScalesState,(state: ScalesState) => state.createSuccess);

export const scalesQuery = {
    getScales,
    createdScale,
    isScalesLoaded,
    isSavingScale,
    isPopupVisible,
    disableDeleteScale,
  selectedScale
};


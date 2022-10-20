import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SCALES_FEATURE_KEY, ScalesState, ScalesPartialState } from './scales.reducer';

const getScalesState = createFeatureSelector<ScalesPartialState, ScalesState>(SCALES_FEATURE_KEY);
const getScales = createSelector(getScalesState, (state: ScalesState) => state.scales);
const isScalesLoaded = createSelector(getScalesState, (state: ScalesState) => state.scalesLoaded);
const isSavingScale = createSelector(getScalesState, (state: ScalesState) => state.isSavingScale);
const isPopupVisible = createSelector(getScalesState, (state) => state.popupVisible);
const createdScale = createSelector(getScalesState, (state: ScalesState) => state.createSuccess);
const getSelectedScaleId = createSelector(getScalesState, (state) => state.selectedScaleId);
const disableDeleteScale = createSelector(getSelectedScaleId, (selectedScaleId) => selectedScaleId === null);

export const scalesQuery = {
  getScales,
  createdScale,
  isScalesLoaded,
  isSavingScale,
  isPopupVisible,
  disableDeleteScale,
  getSelectedScaleId,
};

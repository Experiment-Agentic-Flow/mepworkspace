import { createFeatureSelector, createSelector } from "@ngrx/store";
import { SPINNER_FEATURE_KEY, SpinnerState } from "./spinner.reducer";

const getSpinnerState = createFeatureSelector<SpinnerState>(SPINNER_FEATURE_KEY);
const getShowSpinner = createSelector(getSpinnerState, (state: SpinnerState) => state.showSpinner);

export const spinnerQuery = {
  getShowSpinner
};
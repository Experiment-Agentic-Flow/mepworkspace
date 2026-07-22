import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SpinnerState } from './spinner.reducer';
import { AdminAssistPortalConstants } from '../../../settings/admin-assist-portal-constants';

const getSpinnerState = createFeatureSelector<SpinnerState>(AdminAssistPortalConstants.SPINNER_FEATURE_KEY);
const getShowSpinner = createSelector(getSpinnerState, (state: SpinnerState) => state.showSpinner);

export const spinnerQuery = {
  getShowSpinner,
};

import { Action, createReducer, on } from '@ngrx/store';
import { MeasurementsActions } from './measurements.actions';

export const MEASUREMENTS_FEATURE_KEY = 'measurements';

export interface MeasurementsState {
  isSummaryOpen: boolean;
  trackingMeasurements: boolean;
}

export const initialMeasurementsState: MeasurementsState = {
  isSummaryOpen: false,
  trackingMeasurements: false,
};

const reducer = createReducer(
  initialMeasurementsState,
  on(MeasurementsActions.setIsSummaryOpen, (state, { isOpen }) => {
    return {
      ...state,
      isSummaryOpen: isOpen,

      // If the user interacted with the measurement summary at any point this session, we start tracking
      // measurements. Until then, we avoid making any requests to the server.
      trackingMeasurements: true,
    };
  })
);

export function measurementsReducer(state: MeasurementsState, action: Action) {
  return reducer(state, action);
}

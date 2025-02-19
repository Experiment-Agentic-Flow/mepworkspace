import { initialMeasurementsState, MEASUREMENTS_FEATURE_KEY, MeasurementsState } from './measurements.reducer';
import { getIsSummaryDownloadInProgress, getIsSummaryOpen, getTrackingMeasurements } from './measurements.selectors';

describe('MeasurementsState selectors', () => {
  let state: { [MEASUREMENTS_FEATURE_KEY]: MeasurementsState };

  beforeEach(() => {
    state = {
      [MEASUREMENTS_FEATURE_KEY]: {
        ...initialMeasurementsState,
      },
    };
  });

  it('getIsSummaryOpen() should return the isSummaryOpen', () => {
    state[MEASUREMENTS_FEATURE_KEY].isSummaryOpen = true;
    const result = getIsSummaryOpen(state);
    expect(result).toBe(true);
  });

  it('getTrackingMeasurements() should return the trackingMeasurements', () => {
    state[MEASUREMENTS_FEATURE_KEY].trackingMeasurements = true;
    const result = getTrackingMeasurements(state);
    expect(result).toBe(true);
  });

  it('getIsSummaryDownloadInProgress() should return the isSummaryDownloadInProgress', () => {
    state[MEASUREMENTS_FEATURE_KEY].isSummaryDownloadInProgress = true;
    const result = getIsSummaryDownloadInProgress(state);
    expect(result).toBe(true);
  });
});

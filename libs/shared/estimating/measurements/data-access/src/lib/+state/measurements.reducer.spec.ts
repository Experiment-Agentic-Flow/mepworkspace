import { MeasurementsActions } from './measurements.actions';
import { initialMeasurementsState, measurementsReducer } from './measurements.reducer';

describe('measurementsReducer', () => {
  describe('setIsSummaryOpen', () => {
    it('should set summary state and track measurements if opening', () => {
      let state = measurementsReducer(
        {
          ...initialMeasurementsState,
        },
        MeasurementsActions.setIsSummaryOpen({ isOpen: true })
      );

      expect(state.isSummaryOpen).toBe(true);
      expect(state.trackingMeasurements).toBe(true);

      state = measurementsReducer(state, MeasurementsActions.setIsSummaryOpen({ isOpen: false }));

      expect(state.isSummaryOpen).toBe(false);
      expect(state.trackingMeasurements).toBe(true);
    });
  });

  describe('downloadSummary', () => {
    it('should set summary download in progress with true', () => {
      let state = measurementsReducer(
        {
          ...initialMeasurementsState,
        },
        MeasurementsActions.downloadSummary()
      );

      expect(state.isSummaryDownloadInProgress).toBe(true);
    });
  });

  describe('downloadSummarySuccess', () => {
    it('should set summary download in progress with false', () => {
      let state = measurementsReducer(
        {
          ...initialMeasurementsState,
        },
        MeasurementsActions.downloadSummarySuccess()
      );

      expect(state.isSummaryDownloadInProgress).toBe(false);
    });
  });

  describe('downloadSummaryError', () => {
    it('should set summary download in progress with false', () => {
      let state = measurementsReducer(
        {
          ...initialMeasurementsState,
        },
        MeasurementsActions.downloadSummaryError()
      );

      expect(state.isSummaryDownloadInProgress).toBe(false);
    });
  });
});

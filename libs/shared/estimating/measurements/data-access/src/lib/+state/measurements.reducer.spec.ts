import { initialMeasurementsState, measurementsReducer } from './measurements.reducer';
import { MeasurementsActions } from './measurements.actions';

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
});

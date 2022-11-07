import { initialResultsFilterState, resultsFilterReducer, ResultsFilterState } from './results-filter.reducer';
import * as ResultsFilterActions from './results-filter.actions';

describe('Results Filter Reducer', () => {
  it('should return initial state', () => {
    const action = {} as any;
    const newState = resultsFilterReducer(undefined, action);

    expect(newState).toBe(initialResultsFilterState);
  });

  describe('toggleResultsFilterPanelOpen', () => {
    it('should toggle results filter panel open', () => {
      const initialState: ResultsFilterState = {
        ...initialResultsFilterState,
        isPanelOpen: false,
      };
      const action = ResultsFilterActions.toggleResultsFilterPanelOpen({ isOpen: true });
      const newState = resultsFilterReducer(initialState, action);

      expect(newState.isPanelOpen).toBeTruthy();
    });
  });
});

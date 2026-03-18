import {
  SPLIT_WINDOW_TAKEOFF_FEATURE_KEY,
  SplitWindowTakeoffPartialState,
  SplitWindowTakeoffState,
} from './split-window-takeoff.reducer';
import {
  selectScaleChangeInProgress,
  selectSplitWindowTakeoffState,
  SplitWindowTakeoffSelectors,
} from './split-window-takeoff.selector';

describe('SplitWindowTakeoffSelectors', () => {
  const splitWindowTakeoffState: SplitWindowTakeoffState = {
    scaleChangeInProgress: true,
  };

  const partialState: SplitWindowTakeoffPartialState = {
    [SPLIT_WINDOW_TAKEOFF_FEATURE_KEY]: splitWindowTakeoffState,
  };

  it('should select split window takeoff feature state', () => {
    const result = selectSplitWindowTakeoffState.projector(partialState[SPLIT_WINDOW_TAKEOFF_FEATURE_KEY]);

    expect(result).toEqual(splitWindowTakeoffState);
  });

  it('should select scaleChangeInProgress from feature state', () => {
    const result = selectScaleChangeInProgress.projector(splitWindowTakeoffState);

    expect(result).toBe(true);
  });

  it('SplitWindowTakeoffSelectors.selectScaleChangeInProgress should reference selectScaleChangeInProgress', () => {
    expect(SplitWindowTakeoffSelectors.selectScaleChangeInProgress).toBe(selectScaleChangeInProgress);
  });
});
